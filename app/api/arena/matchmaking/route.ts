import { NextRequest, NextResponse } from 'next/server';
import { getCombatQuestionPool, type QuizQuestion } from '@/src/data/masteryQuizzes';
import type { LevelId, SubjectId } from '@/src/data/svtCurriculum';

interface QueueTicket {
  playerId: string;
  displayName: string;
  rankPoints: number;
  subjectFilter: SubjectId | 'ALL';
  levelFilter: LevelId | 'ALL';
  joinedAt: number;
}

interface RoomPlayerState {
  playerId: string;
  displayName: string;
  rankPoints: number;
  hp: number;
  correctCount: number;
  lastAnswerTurn: number;
  lastAnswerCorrect: boolean | null;
}

interface MatchRoom {
  roomId: string;
  createdAt: number;
  players: [RoomPlayerState, RoomPlayerState];
  questions: QuizQuestion[];
  currentTurn: number;
  status: 'active' | 'finished';
  winnerId: string | 'draw' | null;
}

interface ArenaStore {
  queue: Map<string, QueueTicket>;
  rooms: Map<string, MatchRoom>;
  playerToRoom: Map<string, string>;
}

declare global {
  var __marocScienceArena: ArenaStore | undefined;
}

function getArenaStore(): ArenaStore {
  if (!globalThis.__marocScienceArena) {
    globalThis.__marocScienceArena = {
      queue: new Map(),
      rooms: new Map(),
      playerToRoom: new Map(),
    };
  }
  return globalThis.__marocScienceArena;
}

function pickRandomQuestions(
  subjectFilter: SubjectId | 'ALL',
  levelFilter: LevelId | 'ALL',
  count = 6
): QuizQuestion[] {
  const pool = [...getCombatQuestionPool(subjectFilter, levelFilter)];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}

function cleanupStaleEntries(store: ArenaStore) {
  const now = Date.now();
  for (const [pid, ticket] of store.queue.entries()) {
    if (now - ticket.joinedAt > 30_000) {
      store.queue.delete(pid);
    }
  }
  for (const [rid, room] of store.rooms.entries()) {
    if (now - room.createdAt > 15 * 60_000) {
      store.rooms.delete(rid);
      for (const p of room.players) {
        if (store.playerToRoom.get(p.playerId) === rid) {
          store.playerToRoom.delete(p.playerId);
        }
      }
    }
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = typeof body?.action === 'string' ? body.action : '';
    const playerId = typeof body?.playerId === 'string' ? body.playerId.trim().slice(0, 80) : '';

    if (!playerId) {
      return NextResponse.json({ error: 'معرف اللاعب مطلوب.' }, { status: 400 });
    }

    const store = getArenaStore();
    cleanupStaleEntries(store);

    if (action === 'join') {
      const displayName =
        typeof body?.displayName === 'string' && body.displayName.trim()
          ? body.displayName.trim().slice(0, 40)
          : 'تلميذ مغربي';
      const rankPoints = Math.max(0, Math.floor(Number(body?.rankPoints) || 0));
      const subjectFilter: SubjectId | 'ALL' =
        body?.subjectFilter === 'SVT' || body?.subjectFilter === 'PC'
          ? body.subjectFilter
          : 'ALL';
      const levelFilter: LevelId | 'ALL' =
        body?.levelFilter === 'tc' || body?.levelFilter === '1bac' || body?.levelFilter === '2bac'
          ? body.levelFilter
          : 'ALL';

      // Clear any previous room association
      store.playerToRoom.delete(playerId);
      store.queue.delete(playerId);

      // Find another waiting player
      let opponent: QueueTicket | null = null;
      for (const ticket of store.queue.values()) {
        if (ticket.playerId !== playerId) {
          opponent = ticket;
          break;
        }
      }

      if (opponent) {
        store.queue.delete(opponent.playerId);
        const roomId = `room-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
        const questions = pickRandomQuestions(subjectFilter, levelFilter, 6);

        const room: MatchRoom = {
          roomId,
          createdAt: Date.now(),
          players: [
            {
              playerId: opponent.playerId,
              displayName: opponent.displayName,
              rankPoints: opponent.rankPoints,
              hp: 100,
              correctCount: 0,
              lastAnswerTurn: -1,
              lastAnswerCorrect: null,
            },
            {
              playerId,
              displayName,
              rankPoints,
              hp: 100,
              correctCount: 0,
              lastAnswerTurn: -1,
              lastAnswerCorrect: null,
            },
          ],
          questions,
          currentTurn: 0,
          status: 'active',
          winnerId: null,
        };

        store.rooms.set(roomId, room);
        store.playerToRoom.set(opponent.playerId, roomId);
        store.playerToRoom.set(playerId, roomId);

        return NextResponse.json({
          status: 'matched',
          room,
        });
      }

      store.queue.set(playerId, {
        playerId,
        displayName,
        rankPoints,
        subjectFilter,
        levelFilter,
        joinedAt: Date.now(),
      });

      return NextResponse.json({
        status: 'waiting',
        queuedPlayers: store.queue.size,
      });
    }

    if (action === 'poll') {
      const roomId =
        typeof body?.roomId === 'string' && body.roomId
          ? body.roomId
          : store.playerToRoom.get(playerId);

      if (roomId) {
        const room = store.rooms.get(roomId);
        if (room) {
          return NextResponse.json({ status: 'matched', room });
        }
      }

      if (store.queue.has(playerId)) {
        return NextResponse.json({
          status: 'waiting',
          queuedPlayers: store.queue.size,
        });
      }

      return NextResponse.json({ status: 'idle' });
    }

    if (action === 'submit-answer') {
      const roomId =
        typeof body?.roomId === 'string' && body.roomId
          ? body.roomId
          : store.playerToRoom.get(playerId);
      const turnIndex = Number(body?.turnIndex);
      const selectedOption = Number(body?.selectedOption);

      if (!roomId) {
        return NextResponse.json({ error: 'الغرفة غير موجودة.' }, { status: 404 });
      }
      const room = store.rooms.get(roomId);
      if (!room) {
        return NextResponse.json({ error: 'انتهت صلاحية المباراة.' }, { status: 404 });
      }
      if (room.status === 'finished') {
        return NextResponse.json({ status: 'matched', room });
      }

      const meIdx = room.players.findIndex((p) => p.playerId === playerId);
      if (meIdx === -1) {
        return NextResponse.json({ error: 'اللاعب غير مسجل في هذه المباراة.' }, { status: 403 });
      }
      const oppIdx = meIdx === 0 ? 1 : 0;
      const me = room.players[meIdx];
      const opp = room.players[oppIdx];

      if (me.lastAnswerTurn === turnIndex) {
        return NextResponse.json({ status: 'matched', room });
      }

      const question = room.questions[room.currentTurn];
      const isCorrect = Boolean(question) && selectedOption === question.correctIndex;

      me.lastAnswerTurn = room.currentTurn;
      me.lastAnswerCorrect = isCorrect;

      if (isCorrect) {
        me.correctCount += 1;
        opp.hp = Math.max(0, opp.hp - 25);
      } else {
        me.hp = Math.max(0, me.hp - 18);
      }

      // Check immediate KO
      if (opp.hp <= 0 || me.hp <= 0) {
        room.status = 'finished';
        if (me.hp > opp.hp) room.winnerId = me.playerId;
        else if (opp.hp > me.hp) room.winnerId = opp.playerId;
        else room.winnerId = 'draw';
      } else if (me.lastAnswerTurn === room.currentTurn && opp.lastAnswerTurn === room.currentTurn) {
        // Both players answered this turn -> advance turn
        if (room.currentTurn + 1 >= room.questions.length) {
          room.status = 'finished';
          if (me.hp > opp.hp) room.winnerId = me.playerId;
          else if (opp.hp > me.hp) room.winnerId = opp.playerId;
          else room.winnerId = 'draw';
        } else {
          room.currentTurn += 1;
        }
      }

      return NextResponse.json({
        status: 'matched',
        isCorrect,
        room,
      });
    }

    if (action === 'leave') {
      store.queue.delete(playerId);
      const roomId = store.playerToRoom.get(playerId);
      if (roomId) {
        const room = store.rooms.get(roomId);
        if (room && room.status === 'active') {
          const opp = room.players.find((p) => p.playerId !== playerId);
          room.status = 'finished';
          room.winnerId = opp?.playerId ?? null;
        }
        store.playerToRoom.delete(playerId);
      }
      return NextResponse.json({ status: 'left' });
    }

    return NextResponse.json({ error: 'إجراء غير معروف.' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'تعذر معالجة طلب ساحة التحدي.' }, { status: 500 });
  }
}
