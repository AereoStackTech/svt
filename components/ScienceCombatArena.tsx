'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Bot,
  CheckCircle2,
  Flame,
  Loader2,
  Radio,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { getCombatQuestionPool, type QuizQuestion } from '@/src/data/masteryQuizzes';
import type { LevelId, SubjectId } from '@/src/data/svtCurriculum';
import type { StudentProfile } from '@/lib/studentProfile';
import { getRankForPoints, REWARDS } from '@/lib/ranks';
import { getSupabaseClient } from '@/lib/supabaseClient';

interface ScienceCombatArenaProps {
  profile: StudentProfile;
  onFinishMatch: (result: 'win' | 'loss' | 'draw', correctCount: number) => void;
}

type ArenaPhase = 'lobby' | 'searching' | 'battle' | 'result';
type OpponentMode = 'bot' | 'online';

interface CanvasProjectile {
  x: number;
  y: number;
  tx: number;
  ty: number;
  progress: number;
  color: string;
  fromPlayer: boolean;
}

interface CanvasParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

interface FloatingDamage {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

interface ArenaStageState {
  playerHp: number;
  opponentHp: number;
  shake: number;
  playerRecoil: number;
  opponentRecoil: number;
  projectiles: CanvasProjectile[];
  particles: CanvasParticle[];
  floats: FloatingDamage[];
}

const BOT_PROFILES = [
  { name: 'ابن سينا AI', rankPoints: 88, accuracy: 0.72 },
  { name: 'نيوتن الأطلس AI', rankPoints: 64, accuracy: 0.65 },
  { name: 'ماري كوري AI', rankPoints: 118, accuracy: 0.78 },
  { name: 'الخوارزمي AI', rankPoints: 45, accuracy: 0.58 },
];

const TURN_DURATION_SEC = 15;
const MATCHMAKING_TIMEOUT_SEC = 10;

function playArenaSfx(kind: 'attack' | 'hit' | 'win' | 'lose', enabled: boolean) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (kind === 'attack') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.16);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.21);
    } else if (kind === 'hit') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.22);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (kind === 'win') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.1);
      osc.frequency.setValueAtTime(783.99, now + 0.2);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.46);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(310, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.35);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.start(now);
      osc.stop(now + 0.4);
    }
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 600);
  } catch {
    // Ignore audio context block
  }
}

function shuffleAndPick(pool: QuizQuestion[], count = 6): QuizQuestion[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

export default function ScienceCombatArena({
  profile,
  onFinishMatch,
}: ScienceCombatArenaProps) {
  const [phase, setPhase] = useState<ArenaPhase>('lobby');
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'ALL'>('ALL');
  const [levelFilter, setLevelFilter] = useState<LevelId | 'ALL'>('ALL');
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Matchmaking state
  const [searchSecondsLeft, setSearchSecondsLeft] = useState(MATCHMAKING_TIMEOUT_SEC);
  const [opponentMode, setOpponentMode] = useState<OpponentMode>('bot');
  const [opponentName, setOpponentName] = useState('ابن سينا AI');
  const [opponentRankPoints, setOpponentRankPoints] = useState(80);
  const [botAccuracy, setBotAccuracy] = useState(0.68);
  const [onlineRoomId, setOnlineRoomId] = useState<string | null>(null);

  // Battle state
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [playerHp, setPlayerHp] = useState(100);
  const [opponentHp, setOpponentHp] = useState(100);
  const [combo, setCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TURN_DURATION_SEC);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [turnFeedback, setTurnFeedback] = useState<string | null>(null);
  const [matchResult, setMatchResult] = useState<'win' | 'loss' | 'draw' | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<ArenaStageState>({
    playerHp: 100,
    opponentHp: 100,
    shake: 0,
    playerRecoil: 0,
    opponentRecoil: 0,
    projectiles: [],
    particles: [],
    floats: [],
  });
  const reportedRef = useRef(false);

  const playerRank = getRankForPoints(profile.rankPoints);
  const opponentRank = getRankForPoints(opponentRankPoints);

  const spawnCombatVisual = useCallback(
    (fromPlayer: boolean, damage: number, label: string) => {
      const stage = stageRef.current;
      const startX = fromPlayer ? 510 : 130;
      const endX = fromPlayer ? 130 : 510;
      const y = 115;
      const color = fromPlayer ? '#10b981' : '#f43f5e';

      stage.projectiles.push({
        x: startX,
        y,
        tx: endX,
        ty: y,
        progress: 0,
        color,
        fromPlayer,
      });

      window.setTimeout(() => {
        stage.shake = 10;
        if (fromPlayer) {
          stage.opponentRecoil = 16;
        } else {
          stage.playerRecoil = 16;
        }
        for (let i = 0; i < 18; i++) {
          const angle = (Math.PI * 2 * i) / 18 + Math.random() * 0.3;
          const speed = 1.6 + Math.random() * 3.4;
          stage.particles.push({
            x: endX,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            color: i % 2 === 0 ? color : '#fbbf24',
            size: 2.5 + Math.random() * 3.5,
          });
        }
        stage.floats.push({
          x: endX,
          y: y - 24,
          text: `-${damage} HP ${label}`,
          color: fromPlayer ? '#34d399' : '#fb7185',
          life: 1,
        });
      }, 220);
    },
    []
  );

  // Sync HP to canvas stage ref
  useEffect(() => {
    stageRef.current.playerHp = playerHp;
    stageRef.current.opponentHp = opponentHp;
  }, [playerHp, opponentHp]);

  // HTML5 Canvas 2D Battle Animation Loop
  useEffect(() => {
    if (phase !== 'battle' && phase !== 'result') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let tick = 0;

    const render = () => {
      tick += 0.04;
      const stage = stageRef.current;
      const W = 640;
      const H = 210;

      ctx.save();
      if (stage.shake > 0.2) {
        const dx = (Math.random() - 0.5) * stage.shake;
        const dy = (Math.random() - 0.5) * stage.shake;
        ctx.translate(dx, dy);
        stage.shake *= 0.85;
      }

      // Arena gradient backdrop (night observatory laboratory)
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0f172a');
      bg.addColorStop(0.65, '#1e293b');
      bg.addColorStop(1, '#0b1120');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Floor energy grid
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.16)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= W; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 152);
        ctx.lineTo(gx + (gx - W / 2) * 0.25, H);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, 152);
      ctx.lineTo(W, 152);
      ctx.stroke();

      // Center duel emblem ring
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(W / 2, 168, 70, 14, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Decay recoils
      stage.playerRecoil *= 0.84;
      stage.opponentRecoil *= 0.84;

      const bob = Math.sin(tick * 2) * 4;

      // Left Fighter: Opponent (Rose / Amber aura)
      const oppX = 122 - stage.opponentRecoil;
      const oppY = 122 + bob;
      ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
      ctx.beginPath();
      ctx.ellipse(oppX, 162, 34, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Opponent body
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.roundRect(oppX - 20, oppY - 12, 40, 44, 12);
      ctx.fill();
      // Head / Visor
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(oppX, oppY - 26, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(oppX - 8, oppY - 30, 18, 7);
      // Staff orb
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(oppX + 26, oppY - 8 + Math.cos(tick * 3) * 3, 7, 0, Math.PI * 2);
      ctx.fill();

      // Right Fighter: Player (Emerald / Teal aura)
      const plX = 518 + stage.playerRecoil;
      const plY = 122 - bob;
      ctx.fillStyle = 'rgba(16, 185, 129, 0.24)';
      ctx.beginPath();
      ctx.ellipse(plX, 162, 34, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Player body
      ctx.fillStyle = '#059669';
      ctx.beginPath();
      ctx.roundRect(plX - 20, plY - 12, 40, 44, 12);
      ctx.fill();
      // Head / Visor
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(plX, plY - 26, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#34d399';
      ctx.fillRect(plX - 10, plY - 30, 18, 7);
      // Science energy orb
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(plX - 26, plY - 8 + Math.sin(tick * 3) * 3, 7, 0, Math.PI * 2);
      ctx.fill();

      // Projectiles
      stage.projectiles = stage.projectiles.filter((p) => {
        p.progress += 0.08;
        const cx = p.x + (p.tx - p.x) * p.progress;
        const cy = p.y - Math.sin(p.progress * Math.PI) * 34;

        ctx.save();
        ctx.shadowBlur = 16;
        ctx.shadowColor = p.color;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(cx, cy, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        return p.progress < 1;
      });

      // Particles
      stage.particles = stage.particles.filter((pt) => {
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life -= 0.03;
        ctx.globalAlpha = Math.max(0, pt.life);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        return pt.life > 0;
      });

      // Floating Damage Numbers
      stage.floats = stage.floats.filter((fl) => {
        fl.y -= 0.9;
        fl.life -= 0.022;
        ctx.globalAlpha = Math.max(0, fl.life);
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = fl.color;
        ctx.fillText(fl.text, fl.x, fl.y);
        ctx.globalAlpha = 1;
        return fl.life > 0;
      });

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [phase]);

  const startBotBattle = useCallback(() => {
    const bot = BOT_PROFILES[Math.floor(Math.random() * BOT_PROFILES.length)];
    const pool = getCombatQuestionPool(subjectFilter, levelFilter);
    const chosen = shuffleAndPick(pool, 6);

    reportedRef.current = false;
    setOpponentMode('bot');
    setOpponentName(bot.name);
    setOpponentRankPoints(bot.rankPoints);
    setBotAccuracy(bot.accuracy);
    setOnlineRoomId(null);
    setQuestions(chosen);
    setTurnIndex(0);
    setPlayerHp(100);
    setOpponentHp(100);
    setCombo(0);
    setCorrectCount(0);
    setTimeLeft(TURN_DURATION_SEC);
    setSelectedOption(null);
    setTurnFeedback(null);
    setMatchResult(null);
    setPhase('battle');
  }, [levelFilter, subjectFilter]);

  // Matchmaking lifecycle (real server queue + optional Supabase Realtime + 10s Smart Bot fallback)
  useEffect(() => {
    if (phase !== 'searching') return;

    let cancelled = false;
    let remaining = MATCHMAKING_TIMEOUT_SEC;

    const supabase = getSupabaseClient();
    const realtimeChannel = supabase
      ? supabase.channel('morocco-science-arena-lobby', {
          config: { presence: { key: profile.id } },
        })
      : null;

    if (realtimeChannel) {
      realtimeChannel.subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await realtimeChannel.track({
            playerId: profile.id,
            displayName: profile.displayName,
            rankPoints: profile.rankPoints,
          });
        }
      });
    }

    const enterQueue = async () => {
      try {
        const res = await fetch('/api/arena/matchmaking', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'join',
            playerId: profile.id,
            displayName: profile.displayName,
            rankPoints: profile.rankPoints,
            subjectFilter,
            levelFilter,
          }),
        });
        const data = await res.json();
        if (!cancelled && data?.status === 'matched' && data.room) {
          const opp = data.room.players.find(
            (p: { playerId: string }) => p.playerId !== profile.id
          );
          reportedRef.current = false;
          setOpponentMode('online');
          setOnlineRoomId(data.room.roomId);
          setOpponentName(opp?.displayName || 'منافس أونلاين');
          setOpponentRankPoints(opp?.rankPoints ?? 50);
          setQuestions(data.room.questions);
          setTurnIndex(0);
          setPlayerHp(100);
          setOpponentHp(100);
          setCombo(0);
          setCorrectCount(0);
          setTimeLeft(TURN_DURATION_SEC);
          setSelectedOption(null);
          setTurnFeedback(null);
          setMatchResult(null);
          setPhase('battle');
        }
      } catch {
        // Countdown will gracefully fall back to Smart AI Bot
      }
    };

    void enterQueue();

    const interval = window.setInterval(async () => {
      if (cancelled) return;
      remaining -= 1;
      setSearchSecondsLeft(Math.max(0, remaining));

      if (remaining <= 0) {
        window.clearInterval(interval);
        void fetch('/api/arena/matchmaking', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'leave', playerId: profile.id }),
        }).catch(() => {});
        if (!cancelled) {
          startBotBattle();
        }
        return;
      }

      try {
        const res = await fetch('/api/arena/matchmaking', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'poll', playerId: profile.id }),
        });
        const data = await res.json();
        if (!cancelled && data?.status === 'matched' && data.room) {
          window.clearInterval(interval);
          const opp = data.room.players.find(
            (p: { playerId: string }) => p.playerId !== profile.id
          );
          reportedRef.current = false;
          setOpponentMode('online');
          setOnlineRoomId(data.room.roomId);
          setOpponentName(opp?.displayName || 'منافس أونلاين');
          setOpponentRankPoints(opp?.rankPoints ?? 50);
          setQuestions(data.room.questions);
          setTurnIndex(0);
          setPlayerHp(100);
          setOpponentHp(100);
          setCombo(0);
          setCorrectCount(0);
          setTimeLeft(TURN_DURATION_SEC);
          setSelectedOption(null);
          setTurnFeedback(null);
          setMatchResult(null);
          setPhase('battle');
        }
      } catch {
        // Continue countdown
      }
    }, 1000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      if (realtimeChannel && supabase) {
        void supabase.removeChannel(realtimeChannel);
      }
    };
  }, [levelFilter, phase, profile.displayName, profile.id, profile.rankPoints, startBotBattle, subjectFilter]);

  const concludeMatch = useCallback(
    (finalPlayerHp: number, finalOpponentHp: number, finalCorrect: number) => {
      const outcome: 'win' | 'loss' | 'draw' =
        finalPlayerHp > finalOpponentHp
          ? 'win'
          : finalOpponentHp > finalPlayerHp
            ? 'loss'
            : 'draw';

      setMatchResult(outcome);
      setPhase('result');
      playArenaSfx(outcome === 'loss' ? 'lose' : 'win', soundEnabled);

      if (!reportedRef.current) {
        reportedRef.current = true;
        onFinishMatch(outcome, finalCorrect);
      }
    },
    [onFinishMatch, soundEnabled]
  );

  const handleAnswer = useCallback(
    async (optionIdx: number) => {
      if (phase !== 'battle' || selectedOption !== null) return;
      const q = questions[turnIndex];
      if (!q) return;

      setSelectedOption(optionIdx);
      const isCorrect = optionIdx === q.correctIndex;

      let nextPlayerHp = playerHp;
      let nextOpponentHp = opponentHp;
      let nextCombo = combo;
      let nextCorrect = correctCount;

      if (isCorrect) {
        nextCombo = combo + 1;
        nextCorrect = correctCount + 1;
        const dmg = Math.min(34, 22 + (nextCombo - 1) * 4);
        nextOpponentHp = Math.max(0, opponentHp - dmg);
        setCombo(nextCombo);
        setCorrectCount(nextCorrect);
        setOpponentHp(nextOpponentHp);
        spawnCombatVisual(true, dmg, nextCombo >= 2 ? `كومبو x${nextCombo}!` : 'ضربة علمية!');
        playArenaSfx('attack', soundEnabled);
        setTurnFeedback(`إجابة صحيحة! ألحقت ${dmg} ضرراً بالخصم. ${q.explanationAr}`);
      } else {
        nextCombo = 0;
        const selfDmg = 18;
        nextPlayerHp = Math.max(0, playerHp - selfDmg);
        setCombo(0);
        setPlayerHp(nextPlayerHp);
        spawnCombatVisual(false, selfDmg, optionIdx === -1 ? 'انتهى الوقت!' : 'هجوم مضاد!');
        playArenaSfx('hit', soundEnabled);
        setTurnFeedback(
          `${optionIdx === -1 ? 'انتهى وقت الجولة!' : 'إجابة غير صحيحة!'} تلقيت ${selfDmg} ضرراً. ${q.explanationAr}`
        );
      }

      // Online room submission or Smart AI Bot counter-turn
      if (opponentMode === 'online' && onlineRoomId) {
        try {
          await fetch('/api/arena/matchmaking', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'submit-answer',
              playerId: profile.id,
              roomId: onlineRoomId,
              turnIndex,
              selectedOption: optionIdx,
            }),
          });
        } catch {
          // Local visual already updated
        }
      } else if (nextOpponentHp > 0 && nextPlayerHp > 0 && isCorrect) {
        // Smart AI Bot also attempts the turn with probabilistic accuracy
        const botHits = Math.random() < botAccuracy * 0.6;
        if (botHits) {
          const botDmg = 12;
          nextPlayerHp = Math.max(0, nextPlayerHp - botDmg);
          window.setTimeout(() => {
            setPlayerHp(nextPlayerHp);
            spawnCombatVisual(false, botDmg, opponentName);
            playArenaSfx('hit', soundEnabled);
          }, 550);
        }
      }

      // Advance turn or conclude after short visual beat
      window.setTimeout(() => {
        if (nextPlayerHp <= 0 || nextOpponentHp <= 0 || turnIndex + 1 >= questions.length) {
          concludeMatch(nextPlayerHp, nextOpponentHp, nextCorrect);
        } else {
          setTurnIndex((prev) => prev + 1);
          setSelectedOption(null);
          setTurnFeedback(null);
          setTimeLeft(TURN_DURATION_SEC);
        }
      }, 1750);
    },
    [
      botAccuracy,
      combo,
      concludeMatch,
      correctCount,
      onlineRoomId,
      opponentHp,
      opponentMode,
      opponentName,
      phase,
      playerHp,
      profile.id,
      questions,
      selectedOption,
      soundEnabled,
      spawnCombatVisual,
      turnIndex,
    ]
  );

  // Per-turn 15-second countdown timer
  useEffect(() => {
    if (phase !== 'battle' || selectedOption !== null) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          void handleAnswer(-1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [handleAnswer, phase, selectedOption]);

  const currentQuestion = questions[turnIndex];

  return (
    <section className="space-y-5">
      {/* Lobby / Controls Header */}
      <div className="rounded-2xl border border-slate-200 bg-slate-900 p-5 text-white shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500 text-slate-950 shadow-sm">
              <Swords className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-black sm:text-2xl">
                ساحة التحدي العلمي ثنائية الأبعاد (2D Arena)
              </h2>
              <p className="text-xs text-slate-300 sm:text-sm">
                قتال معرفي سريع في SVT والفيزياء والكيمياء — الإجابة الصحيحة تضرب الخصم، والخطأ يخصم من طاقتك!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-700"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4 text-emerald-400" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
            <span>{soundEnabled ? 'الصوت مفعل' : 'الصوت مكتوم'}</span>
          </button>
        </div>
      </div>

      {/* PHASE 1: LOBBY */}
      {phase === 'lobby' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-8">
            <div className="space-y-2">
              <p className="text-xs font-extrabold text-slate-500">1. اختر مادة التحدي</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'ALL' as const, label: 'الكل (SVT + PC)' },
                  { id: 'SVT' as const, label: 'علوم الحياة (SVT)' },
                  { id: 'PC' as const, label: 'الفيزياء والكيمياء' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSubjectFilter(opt.id)}
                    className={`rounded-xl border py-2.5 text-xs font-extrabold transition sm:text-sm ${
                      subjectFilter === opt.id
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-extrabold text-slate-500">2. اختر المستوى الدراسي</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { id: 'ALL' as const, label: 'كل المستويات' },
                  { id: 'tc' as const, label: 'الجذع المشترك' },
                  { id: '1bac' as const, label: 'الأولى باك' },
                  { id: '2bac' as const, label: 'الثانية باك' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLevelFilter(opt.id)}
                    className={`rounded-xl border py-2.5 text-xs font-extrabold transition ${
                      levelFilter === opt.id
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  setSearchSecondsLeft(MATCHMAKING_TIMEOUT_SEC);
                  setPhase('searching');
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-black text-white shadow-sm transition hover:bg-emerald-700"
              >
                <Radio className="h-5 w-5" />
                <span>بحث عن خصم أونلاين (تحويل تلقائي لروبوت ذكي خلال 10ث)</span>
              </button>

              <button
                type="button"
                onClick={startBotBattle}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-5 py-3.5 text-sm font-extrabold text-slate-800 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white"
              >
                <Bot className="h-4 w-4" />
                <span>تدريب فوري ضد AI</span>
              </button>
            </div>
          </div>

          {/* Rewards & Rules card */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <Trophy className="h-5 w-5 text-amber-500" />
              <span>مكافآت النصر في الساحة</span>
            </h3>
            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3.5 py-2.5 font-bold text-emerald-900">
                <span>عند الفوز</span>
                <span className="tabular-nums">
                  +{REWARDS.ARENA_WIN_EXP} EXP · +{REWARDS.ARENA_WIN_RANK} رتبة
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-amber-50 px-3.5 py-2.5 font-bold text-amber-900">
                <span>عند التعادل</span>
                <span className="tabular-nums">
                  +{REWARDS.ARENA_DRAW_EXP} EXP · +{REWARDS.ARENA_DRAW_RANK} رتبة
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-100 px-3.5 py-2.5 font-bold text-slate-700">
                <span>مشاركة / هزيمة</span>
                <span className="tabular-nums">
                  +{REWARDS.ARENA_LOSS_EXP} EXP · +{REWARDS.ARENA_LOSS_RANK} رتبة
                </span>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-500">
              تُضاف نقاط الرتبة مباشرة لرصيدك وترفعك عبر الرتب الست وصولاً إلى أسطورة العلوم (151–250+ نقطة).
            </p>
          </div>
        </div>
      )}

      {/* PHASE 2: MATCHMAKING RADAR (10 SECONDS) */}
      {phase === 'searching' && (
        <div className="flex flex-col items-center justify-center gap-5 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <Loader2 className="h-10 w-10 animate-spin" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-xl font-black text-slate-900">
              جاري البحث عن خصم حقيقي أونلاين...
            </h3>
            <p className="text-sm text-slate-600">
              إذا لم ينضم منافس خلال{' '}
              <span className="font-black tabular-nums text-emerald-700">
                {searchSecondsLeft} ثانية
              </span>
              ، ستبدأ المباراة تلقائياً ضد روبوت ذكي متكيف مع مستواك!
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={startBotBattle}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-emerald-700"
            >
              <Bot className="h-4 w-4" />
              <span>ابدأ الآن ضد الروبوت الذكي</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase('lobby')}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              إلغاء البحث
            </button>
          </div>
        </div>
      )}

      {/* PHASE 3 & 4: LIVE 2D CANVAS BATTLE STAGE */}
      {(phase === 'battle' || phase === 'result') && (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-lg">
            {/* Compact Top HUD */}
            <div className="grid grid-cols-1 gap-3 border-b border-slate-800 bg-slate-900 p-3.5 text-white sm:grid-cols-3 sm:items-center">
              {/* Player HUD */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="flex items-center gap-1.5 text-emerald-400">
                    <Shield className="h-4 w-4" />
                    {profile.displayName} ({playerRank.nameAr})
                  </span>
                  <span className="tabular-nums text-white">{playerHp} / 100</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${playerHp}%` }}
                  />
                </div>
              </div>

              {/* Center Match Info */}
              <div className="flex items-center justify-center gap-3 text-xs font-extrabold">
                <span className="rounded-lg bg-slate-800 px-2.5 py-1 tabular-nums text-slate-200">
                  جولة {Math.min(turnIndex + 1, questions.length)}/{questions.length}
                </span>
                {phase === 'battle' && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 tabular-nums ${
                      timeLeft <= 5
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    <Timer className="h-3.5 w-3.5" />
                    {timeLeft}s
                  </span>
                )}
                {combo >= 2 && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2 py-1 text-emerald-300">
                    <Flame className="h-3.5 w-3.5" />x{combo}
                  </span>
                )}
              </div>

              {/* Opponent HUD */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="flex items-center gap-1.5 text-rose-400">
                    {opponentMode === 'bot' ? (
                      <Bot className="h-4 w-4" />
                    ) : (
                      <Radio className="h-4 w-4" />
                    )}
                    {opponentName} ({opponentRank.nameAr})
                  </span>
                  <span className="tabular-nums text-white">{opponentHp} / 100</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-rose-500 transition-all duration-300"
                    style={{ width: `${opponentHp}%` }}
                  />
                </div>
              </div>
            </div>

            {/* HTML5 2D Canvas */}
            <canvas
              ref={canvasRef}
              width={640}
              height={210}
              className="h-44 w-full object-cover sm:h-52"
            />
          </div>

          {/* Active Turn Question Deck */}
          {phase === 'battle' && currentQuestion && (
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-extrabold text-emerald-700">
                  {currentQuestion.subject === 'SVT'
                    ? 'سؤال SVT — علوم الحياة والأرض'
                    : 'سؤال PC — الفيزياء والكيمياء'}
                </span>
                {currentQuestion.frenchHint && (
                  <span className="font-bold text-slate-500" dir="ltr">
                    {currentQuestion.frenchHint}
                  </span>
                )}
              </div>

              <h3 className="text-base font-extrabold leading-relaxed text-slate-900 sm:text-lg">
                {currentQuestion.questionAr}
              </h3>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {currentQuestion.options.map((opt, idx) => {
                  const answered = selectedOption !== null;
                  const isCorrect = idx === currentQuestion.correctIndex;
                  const isPicked = selectedOption === idx;

                  let style =
                    'border-slate-200 bg-slate-50/70 text-slate-900 hover:border-emerald-500 hover:bg-emerald-50';
                  if (answered) {
                    if (isCorrect) style = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                    else if (isPicked) style = 'border-rose-400 bg-rose-50 text-rose-950';
                    else style = 'border-slate-200 bg-slate-50 text-slate-400';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answered}
                      onClick={() => void handleAnswer(idx)}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3.5 text-right text-sm font-bold transition ${style}`}
                    >
                      <span>{opt}</span>
                      {answered && isCorrect && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      )}
                      {answered && isPicked && !isCorrect && (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                      )}
                    </button>
                  );
                })}
              </div>

              {turnFeedback && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs font-bold leading-relaxed text-slate-800 sm:text-sm">
                  {turnFeedback}
                </div>
              )}
            </motion.div>
          )}

          {/* Result Screen */}
          {phase === 'result' && matchResult && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`rounded-2xl border-2 p-6 text-center shadow-sm ${
                matchResult === 'win'
                  ? 'border-emerald-300 bg-emerald-50/80'
                  : matchResult === 'draw'
                    ? 'border-amber-300 bg-amber-50/80'
                    : 'border-slate-300 bg-white'
              }`}
            >
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-amber-400">
                <Trophy className="h-7 w-7" />
              </div>
              <h3 className="text-2xl font-black text-slate-900">
                {matchResult === 'win'
                  ? 'انتصار علمي ساحق!'
                  : matchResult === 'draw'
                    ? 'تعادل مشرف ومنافسة قوية!'
                    : 'جولة قوية — جرب مجدداً وستنتصر!'}
              </h3>
              <p className="mt-2 text-sm font-bold text-slate-700">
                أجبت بشكل صحيح على <span className="tabular-nums text-emerald-700">{correctCount}</span> من{' '}
                <span className="tabular-nums">{questions.length}</span> أسئلة · المكافأة:{' '}
                <span className="tabular-nums text-emerald-800">
                  +
                  {matchResult === 'win'
                    ? REWARDS.ARENA_WIN_EXP
                    : matchResult === 'draw'
                      ? REWARDS.ARENA_DRAW_EXP
                      : REWARDS.ARENA_LOSS_EXP}{' '}
                  EXP
                </span>{' '}
                و{' '}
                <span className="tabular-nums text-amber-700">
                  +
                  {matchResult === 'win'
                    ? REWARDS.ARENA_WIN_RANK
                    : matchResult === 'draw'
                      ? REWARDS.ARENA_DRAW_RANK
                      : REWARDS.ARENA_LOSS_RANK}{' '}
                  نقطة رتبة
                </span>
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSearchSecondsLeft(MATCHMAKING_TIMEOUT_SEC);
                    setPhase('searching');
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-emerald-700"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>تحدٍ جديد أونلاين</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPhase('lobby')}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-800 transition hover:bg-slate-50"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>العودة لإعدادات الساحة</span>
                </button>
              </div>
            </motion.div>
          )}
        </div>
      )}
    </section>
  );
}
