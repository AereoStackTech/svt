import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

interface TutorGlossaryTerm {
  fr: string;
  ar: string;
  definitionAr: string;
}

interface TutorLessonContext {
  levelAr: string;
  subject: 'SVT' | 'PC';
  unitTitleAr: string;
  unitTitleFr: string;
  titleAr: string;
  titleFr: string;
  summaryAr: string;
  keyPoints: string[];
  glossary: TutorGlossaryTerm[];
  sampleExercise?: {
    questionAr: string;
    solutionSteps: string[];
    finalAnswerAr: string;
  };
}

interface ChatHistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface GeneratedExercise {
  titleAr: string;
  difficulty: 'أساسي' | 'متوسط' | 'وطني / جهوي';
  questionAr: string;
  frenchKeywords: string[];
  hintAr: string;
  solutionSteps: string[];
  finalAnswerAr: string;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTransientHighDemandError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('fetch failed') ||
    msg.includes('ECONNRESET')
  );
}

function buildOfflineGeneratedExercise(ctx?: TutorLessonContext): GeneratedExercise {
  const subjectLabel = ctx?.subject === 'PC' ? 'الفيزياء والكيمياء' : 'علوم الحياة والأرض';
  const title = ctx ? `${ctx.titleAr} (${ctx.titleFr})` : subjectLabel;
  const kw = ctx?.glossary.slice(0, 4).map((g) => g.fr) ?? [
    'Observation',
    'Déduction',
    'Explication',
  ];
  const firstPoint =
    ctx?.keyPoints[0] ?? 'تطبيق القواعد والعلاقات العلمية الأساسية المقررة في الدرس.';

  return {
    titleAr: `تمرين تدريبي مولّد — ${ctx?.titleAr ?? subjectLabel}`,
    difficulty: 'متوسط',
    questionAr: `في إطار مراجعة درس "${title}":
1) عرّف المصطلح العلمي "${kw[0]}" باللغة العربية وحدّد دوره في هذا الفصل.
2) انطلاقاً من القاعدة العلمية التالية: (${firstPoint})، اشرح كيف نوظف هذه الآلية لتفسير ظاهرة تجريبية في الفرض المحروس.`,
    frenchKeywords: kw,
    hintAr: `تلميح بدون حرق الجواب: ركّز أولاً على ربط المصطلح الفرنسي "${kw[0]}" بالتعريف الدقيق ثم اذكر السبب والنتيجة بخطوتين واضحتين.`,
    solutionSteps: [
      `تحديد المفهوم المفتاحي (${kw[0]}) وربطه بسياق درس ${ctx?.titleFr ?? subjectLabel}.`,
      `استحضار الخاصية العلمية الأساسية: ${firstPoint}`,
      'صياغة استنتاج علمي دقيق يجمع بين المعطى التجريبي والتفسير النظري.',
    ],
    finalAnswerAr: `الربط المنهجي بين مصطلح (${kw[0]}) والآلية العلمية للدرس يمكّن من تقديم جواب كامل ومنظم يستوفي معايير التصحيح في الامتحانات المغربية.`,
  };
}

function buildOfflineStudyGuideResponse(
  message: string,
  mode: 'chat' | 'hint',
  ctx?: TutorLessonContext
): string {
  const lessonTitle = ctx
    ? `${ctx.titleAr} (${ctx.titleFr})`
    : 'منهاج العلوم المغربي (SVT & PC)';

  const termsBlock =
    ctx && ctx.glossary.length > 0
      ? ctx.glossary
          .slice(0, 5)
          .map((g) => `- **${g.fr}** — ${g.ar}: ${g.definitionAr}`)
          .join('\n')
      : '- **Observation / Déduction / Explication** — الملاحظة، الاستنتاج، والتفسير المنهجي.';

  if (mode === 'hint') {
    return [
      `### تلميح ذكي بدون حرق الجواب — ${lessonTitle}`,
      '',
      'قبل أن نصل للحل النهائي، جرّب اتباع هاتين الخطوتين:',
      `1. راجع المصطلح المفتاحي في سؤالك واربطه بأحد هذه المصطلحات: ${
        ctx?.glossary
          .slice(0, 3)
          .map((g) => `**${g.fr}**`)
          .join(' ، ') ?? '**المعطيات الأساسية**'
      }.`,
      `2. اسأل نفسك: ما العلاقة أو الآلية الرئيسية في درس **${ctx?.titleAr ?? 'العلوم'}** التي تفسّر هذا المعطى؟`,
      '',
      'اكتب محاولتك الآن وسأصححها معك خطوة بخطوة!',
    ].join('\n');
  }

  const pointsBlock =
    ctx && ctx.keyPoints.length > 0
      ? ctx.keyPoints
          .slice(0, 4)
          .map((pt, i) => `${i + 1}. ${pt}`)
          .join('\n')
      : '1. ابدأ بفهم المصطلحات الفرنسية الأساسية.\n2. اربط دائماً بين الوثيقة والمعطى العلمي.\n3. تدرب على التمارين التطبيقية.';

  return [
    `### شرح مبسط (بالعربية + BIOF) — ${lessonTitle}`,
    '',
    ctx?.summaryAr ??
      'مرحباً بك! أنا هنا لمساعدتك في فهم دروس SVT والفيزياء والكيمياء بأسلوب مبسط وقريب.',
    '',
    '#### أهم النقط التي تحتاج ضبطها:',
    pointsBlock,
    '',
    '#### المصطلحات الفرنسية المفتاحية (BIOF):',
    termsBlock,
    '',
    '#### سؤال سريع للتثبيت:',
    ctx && ctx.glossary[0]
      ? `واش تقدر تشرح ليا بكلماتك شنو كيعني **${ctx.glossary[0].fr}** (${ctx.glossary[0].ar})؟`
      : 'شنو أكثر فقرة بغيتي نشرحها ليك بتفصيل أكثر؟',
  ].join('\n');
}

async function generateTutorReplyWithRetry(
  ai: GoogleGenAI,
  promptContents: string,
  systemInstruction: string
): Promise<{ text: string; modelUsed: string }> {
  const attempts: Array<{
    model: string;
    thinkingLevel: ThinkingLevel;
    delayBeforeMs: number;
  }> = [
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayBeforeMs: 0 },
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayBeforeMs: 650 },
    { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, delayBeforeMs: 350 },
    { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, delayBeforeMs: 850 },
  ];

  let lastError: unknown = null;

  for (const attempt of attempts) {
    if (attempt.delayBeforeMs > 0) {
      await sleep(attempt.delayBeforeMs);
    }

    try {
      const response = await ai.models.generateContent({
        model: attempt.model,
        contents: promptContents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: attempt.thinkingLevel },
        },
      });

      const text = response.text?.trim();
      if (text) {
        return { text, modelUsed: attempt.model };
      }
      lastError = new Error('Empty model response');
    } catch (err: unknown) {
      lastError = err;
      if (!isTransientHighDemandError(err)) {
        throw err;
      }
    }
  }

  throw lastError ?? new Error('All Gemini tutor attempts failed');
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const mode =
      body?.mode === 'generate-exercise'
        ? 'generate-exercise'
        : body?.mode === 'hint'
          ? 'hint'
          : 'chat';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    const useOfflineGuide = Boolean(body?.useOfflineGuide);
    const difficultyPref =
      typeof body?.difficulty === 'string' ? body.difficulty : 'متوسط';
    const lessonContext = body?.lessonContext as TutorLessonContext | undefined;
    const history = Array.isArray(body?.history)
      ? (body.history as ChatHistoryMessage[]).slice(-6)
      : [];

    if (mode !== 'generate-exercise' && (!message || message.length > 2000)) {
      return NextResponse.json(
        { error: 'يرجى كتابة سؤال واضح لا يتجاوز 2000 حرف.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    const hasConfiguredKey =
      Boolean(apiKey) && apiKey !== 'MY_GEMINI_API_KEY' && apiKey !== 'your_api_key_here';

    const contextSummary = lessonContext
      ? [
          `المستوى: ${lessonContext.levelAr}`,
          `المادة: ${lessonContext.subject === 'PC' ? 'الفيزياء والكيمياء (PC)' : 'علوم الحياة والأرض (SVT)'}`,
          `الوحدة: ${lessonContext.unitTitleAr} (${lessonContext.unitTitleFr})`,
          `الدرس الحالي: ${lessonContext.titleAr} — ${lessonContext.titleFr}`,
          `ملخص الدرس: ${lessonContext.summaryAr}`,
          lessonContext.keyPoints.length > 0
            ? `أهم الأفكار:\n- ${lessonContext.keyPoints.join('\n- ')}`
            : '',
          lessonContext.glossary.length > 0
            ? `مصطلحات BIOF:\n${lessonContext.glossary
                .map((g) => `- ${g.fr}: ${g.ar}`)
                .join('\n')}`
            : '',
        ]
          .filter(Boolean)
          .join('\n')
      : 'السياق: منهاج العلوم المغربي (SVT و PC) للجدع المشترك، الأولى باكالوريا، والثانية باكالوريا.';

    // MODE 1: Structured Exercise Generator
    if (mode === 'generate-exercise') {
      if (!hasConfiguredKey || useOfflineGuide) {
        return NextResponse.json({
          mode: 'offline-guide',
          exercise: buildOfflineGeneratedExercise(lessonContext),
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const genPrompt = `أنشئ تمريناً تطبيقياً جديداً ومبتكراً وفق المنهاج المغربي (BIOF) بمستوى صعوبة "${difficultyPref}" خاصاً بالدرس التالي:
${contextSummary}
${message ? `طلب إضافي من التلميذ: ${message}` : ''}

يجب أن يكون التمرين واضحاً بالعربية مع إدماج المصطلحات الفرنسية العلمية الدقيقة، وأن يحتوي على تلميح ذكي لا يحرق الجواب النهائي، وخطوات حل منظمة، وجواب نهائي دقيق.`;

      const modelsToTry = [
        { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
        { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL },
      ];

      for (const attempt of modelsToTry) {
        try {
          const response = await ai.models.generateContent({
            model: attempt.model,
            contents: genPrompt,
            config: {
              thinkingConfig: { thinkingLevel: attempt.thinkingLevel },
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  titleAr: { type: Type.STRING },
                  difficulty: { type: Type.STRING },
                  questionAr: { type: Type.STRING },
                  frenchKeywords: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  hintAr: { type: Type.STRING },
                  solutionSteps: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  finalAnswerAr: { type: Type.STRING },
                },
                required: [
                  'titleAr',
                  'difficulty',
                  'questionAr',
                  'frenchKeywords',
                  'hintAr',
                  'solutionSteps',
                  'finalAnswerAr',
                ],
              },
            },
          });

          const rawText = response.text?.trim();
          if (rawText) {
            const parsed = JSON.parse(rawText) as Partial<GeneratedExercise>;
            const validDiff =
              parsed.difficulty === 'أساسي' ||
              parsed.difficulty === 'متوسط' ||
              parsed.difficulty === 'وطني / جهوي'
                ? parsed.difficulty
                : 'متوسط';
            return NextResponse.json({
              mode: 'gemini',
              model: attempt.model,
              exercise: {
                titleAr: parsed.titleAr || `تمرين جديد — ${lessonContext?.titleAr ?? 'العلوم'}`,
                difficulty: validDiff,
                questionAr: parsed.questionAr || '',
                frenchKeywords: Array.isArray(parsed.frenchKeywords)
                  ? parsed.frenchKeywords.slice(0, 6)
                  : [],
                hintAr: parsed.hintAr || 'ركز على المعطيات والعلاقات الأساسية في الدرس.',
                solutionSteps: Array.isArray(parsed.solutionSteps) ? parsed.solutionSteps : [],
                finalAnswerAr: parsed.finalAnswerAr || '',
              },
            });
          }
        } catch (err) {
          if (!isTransientHighDemandError(err)) {
            break;
          }
        }
      }

      return NextResponse.json({
        mode: 'offline-guide',
        exercise: buildOfflineGeneratedExercise(lessonContext),
      });
    }

    // MODE 2 & 3: Chat or Hint-Without-Spoiling Tutor
    if (!hasConfiguredKey || useOfflineGuide) {
      return NextResponse.json({
        mode: 'offline-guide',
        text: buildOfflineStudyGuideResponse(message, mode, lessonContext),
      });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const systemInstruction =
      mode === 'hint'
        ? `أنت أستاذ مغربي خبير في مادتي SVT والفيزياء والكيمياء (PC - BIOF) للتعليم الثانوي التأهيلي.
المهمة: التلميذ يطلب **تلميحاً فقط (Hint)** دون حرق الجواب النهائي!
القواعد الصارمة:
1. لا تعطِ النتيجة الرقمية النهائية أو الجواب الكامل أبداً.
2. قدّم تلميحاً ذكياً ومشجعاً بالعربية الفصحى المبسطة أو بلمسة دارجة مغربية مهذبة، مع ذكر المصطلح الفرنسي المفتاحي (BIOF) أو القانون الذي يجب استحضاره.
3. اختم بسؤال توجيهي بسيط يدفع التلميذ لاكتشاف الحل بنفسه.
4. حافظ على الإيجاز (80 إلى 140 كلمة).

سياق الدرس الحالي:
${contextSummary}`
        : `أنت أستاذ مغربي خبير ومشجع في مادتي علوم الحياة والأرض (SVT) والفيزياء والكيمياء (PC - BIOF) للجدع المشترك والأولى باك والثانية باك بالمغرب.

قواعد الإجابة التربوية:
1. اشرح بلغة عربية واضحة ودافئة (ويمكنك استخدام عبارات قريبة من الدارجة المغربية المهذبة عند التبسيط إذا طلب التلميذ ذلك أو لتقريب الفهم)، مع إدماج المصطلحات العلمية الفرنسية الدقيقة (BIOF) بخط بارز.
2. إذا طرح التلميذ سؤال تمرين ولم يطلب الحل الكامل مباشرة، وجّهه أولاً وأعطه تلميحاً قبل الحل ليتعلم بنفسه.
3. نظّم الإجابة بعناوين قصيرة وواضحة:
   - **الشرح المبسط**
   - **المصطلحات الفرنسية المفتاحية (BIOF)**
   - **نصيحة للامتحان / الفرض**
   - **سؤال سريع باش نتاكدو من الفهم**
4. حافظ على إجابة مركزة (160 إلى 280 كلمة).

سياق الدرس الحالي:
${contextSummary}`;

    const conversationTranscript = history
      .map((item) =>
        item.role === 'user' ? `التلميذ: ${item.content}` : `الأستاذ المساعد: ${item.content}`
      )
      .join('\n\n');

    const promptContents = conversationTranscript
      ? `${conversationTranscript}\n\nالتلميذ: ${message}`
      : message;

    const { text, modelUsed } = await generateTutorReplyWithRetry(
      ai,
      promptContents,
      systemInstruction
    );

    return NextResponse.json({
      mode: 'gemini',
      model: modelUsed,
      text,
    });
  } catch (err: unknown) {
    const isBusy = isTransientHighDemandError(err);
    return NextResponse.json(
      {
        error: isBusy
          ? 'يشهد نموذج الذكاء الاصطناعي ضغطاً مؤقتاً حالياً. يمكنك المحاولة بعد ثوانٍ أو استخدام وضع الملخص المحلي.'
          : 'تعذر الاتصال بالمساعد الذكي حالياً. يرجى المحاولة مجدداً.',
        retryable: isBusy,
      },
      { status: isBusy ? 503 : 500 }
    );
  }
}
