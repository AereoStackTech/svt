import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

interface TutorGlossaryTerm {
  fr: string;
  ar: string;
  definitionAr: string;
}

interface TutorLessonContext {
  levelAr: string;
  trackLabel: string;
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

function buildOfflineStudyGuideResponse(
  message: string,
  ctx?: TutorLessonContext
): string {
  const lower = message.toLowerCase();
  const lessonTitle = ctx
    ? `${ctx.titleAr} (${ctx.titleFr})`
    : 'منهاج علوم الحياة والأرض (SVT / PC)';

  const termsBlock =
    ctx && ctx.glossary.length > 0
      ? ctx.glossary
          .slice(0, 5)
          .map((g) => `- **${g.fr}** — ${g.ar}: ${g.definitionAr}`)
          .join('\n')
      : '- **Observation / Déduction / Explication** — الملاحظة، الاستنتاج، والتفسير المنهجي.';

  const pointsBlock =
    ctx && ctx.keyPoints.length > 0
      ? ctx.keyPoints
          .slice(0, 4)
          .map((pt, i) => `${i + 1}. ${pt}`)
          .join('\n')
      : '1. ابدأ بفهم المصطلحات الفرنسية الأساسية في الدرس.\n2. اربط دائماً بين الوثيقة والمعطى العلمي.\n3. تدرب على التمارين التطبيقية مع التحقق من الحل.';

  if (lower.includes('مصطلح') || lower.includes('فرنس') || lower.includes('glossary')) {
    return [
      `### قاموس المصطلحات الفرنسية الأساسية — ${lessonTitle}`,
      '',
      'إليك أهم مصطلحات **BIOF** التي تحتاج إتقانها في هذا الدرس:',
      '',
      termsBlock,
      '',
      '#### نصيحة سريعة للحفظ',
      'عند قراءة نص التمرين بالفرنسية، ضع خطاً تحت هذه المصطلحات المفتاحية واربط كل مصطلح بآليته العلمية قبل صياغة الجواب.',
      '',
      '#### سؤال سريع للتحقق من فهمك',
      ctx && ctx.glossary[0]
        ? `حاول أن تشرح بأسلوبك الخاص معنى مصطلح **${ctx.glossary[0].fr}** ومتى نستعمله في التمارين؟`
        : 'ما الفرق بين الملاحظة (Observation) والتفسير (Explication) في وثيقة علمية؟',
    ].join('\n');
  }

  if (lower.includes('تمرين') || lower.includes('تطبيق') || lower.includes('تصحيح')) {
    if (ctx?.sampleExercise) {
      return [
        `### تمرين تطبيقي مع التصحيح — ${lessonTitle}`,
        '',
        `**نص التمرين:**`,
        ctx.sampleExercise.questionAr,
        '',
        '**خطوات الحل المنهجية:**',
        ...ctx.sampleExercise.solutionSteps.map((s, idx) => `${idx + 1}. ${s}`),
        '',
        `**الجواب النهائي:** ${ctx.sampleExercise.finalAnswerAr}`,
        '',
        '#### سؤال للتحقق الذاتي',
        'ما هي الكلمة المفتاحية بالفرنسية التي اعتمدنا عليها للوصول إلى هذا الاستنتاج؟',
      ].join('\n');
    }
  }

  if (lower.includes('لخص') || lower.includes('أهم الأفكار') || lower.includes('ملخص')) {
    return [
      `### ملخص مركّز لأهم أفكار درس: ${lessonTitle}`,
      '',
      ctx?.summaryAr ??
        'يركز هذا الدرس على المفاهيم الأساسية المقررة في المنهاج المغربي لمادة علوم الحياة والأرض.',
      '',
      '#### النقط الأساسية التي يجب ضبطها:',
      pointsBlock,
      '',
      '#### مصطلحات BIOF لا غنى عنها:',
      termsBlock,
      '',
      '#### سؤال سريع للتحقق',
      'أي نقطة من النقط أعلاه تحتاج فيها إلى مثال تطبيقي إضافي؟',
    ].join('\n');
  }

  return [
    `### شرح مبسط لدرس: ${lessonTitle}`,
    '',
    ctx?.summaryAr ??
      'مرحباً بك! يسعدني مساعدتك في فهم دروس علوم الحياة والأرض (SVT / PC) بأسلوب مبسط وواضح.',
    '',
    '#### أهم المحاور خطوة بخطوة:',
    pointsBlock,
    '',
    '#### المصطلحات الفرنسية المفتاحية (BIOF):',
    termsBlock,
    '',
    '#### سؤال للتحقق من فهمك:',
    ctx && ctx.glossary[0]
      ? `بناءً على هذا الشرح، كيف توظف مفهوم **${ctx.glossary[0].fr}** (${ctx.glossary[0].ar}) في الإجابة على سؤال في الفرض؟`
      : 'هل تود أن نتدرب الآن على تمرين تطبيقي أو نشرح مصطلحاً محدداً؟',
  ].join('\n');
}

async function generateTutorReplyWithRetry(
  ai: GoogleGenAI,
  promptContents: string,
  systemInstruction: string
): Promise<{ text: string; modelUsed: string }> {
  const attempts: Array<{
    model: string;
    thinkingLevel?: ThinkingLevel;
    delayBeforeMs: number;
  }> = [
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayBeforeMs: 0 },
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayBeforeMs: 700 },
    { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, delayBeforeMs: 400 },
    { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, delayBeforeMs: 900 },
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
          ...(attempt.thinkingLevel
            ? { thinkingConfig: { thinkingLevel: attempt.thinkingLevel } }
            : {}),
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
    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    const useOfflineGuide = Boolean(body?.useOfflineGuide);
    const lessonContext = body?.lessonContext as TutorLessonContext | undefined;
    const history = Array.isArray(body?.history)
      ? (body.history as ChatHistoryMessage[]).slice(-6)
      : [];

    if (!message || message.length > 2000) {
      return NextResponse.json(
        { error: 'يرجى كتابة سؤال واضح لا يتجاوز 2000 حرف.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    const hasConfiguredKey =
      Boolean(apiKey) && apiKey !== 'MY_GEMINI_API_KEY' && apiKey !== 'your_api_key_here';

    if (!hasConfiguredKey || useOfflineGuide) {
      const guideText = buildOfflineStudyGuideResponse(message, lessonContext);
      return NextResponse.json({
        mode: 'offline-guide',
        notice: !hasConfiguredKey
          ? 'وضع الدليل الدراسي المحلي نشط حالياً (لم يتم ربط مفتاح Gemini API بعد). الإجابات مستخلصة مباشرة من محتوى الدرس الحالي.'
          : 'تم عرض الملخص الدراسي المحلي المستخلص من محتوى الدرس الحالي.',
        text: guideText,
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

    const contextSummary = lessonContext
      ? [
          `المستوى: ${lessonContext.levelAr}`,
          `المسلك: ${lessonContext.trackLabel}`,
          `الوحدة: ${lessonContext.unitTitleAr} (${lessonContext.unitTitleFr})`,
          `الدرس الحالي: ${lessonContext.titleAr} — ${lessonContext.titleFr}`,
          `ملخص الدرس: ${lessonContext.summaryAr}`,
          lessonContext.keyPoints.length > 0
            ? `أهم الأفكار:\n- ${lessonContext.keyPoints.join('\n- ')}`
            : '',
          lessonContext.glossary.length > 0
            ? `مصطلحات BIOF في الدرس:\n${lessonContext.glossary
                .map((g) => `- ${g.fr}: ${g.ar}`)
                .join('\n')}`
            : '',
        ]
          .filter(Boolean)
          .join('\n')
      : 'السياق: منهاج علوم الحياة والأرض بالتعليم الثانوي التأهيلي المغربي (الجذع المشترك، الأولى باك، الثانية باك مسلكي SVT و PC).';

    const systemInstruction = `أنت أستاذة مغربية خبيرة ومشجعة في مادة علوم الحياة والأرض (SVT - BIOF) للتعليم الثانوي التأهيلي (الجذع المشترك، الأولى باكالوريا، والثانية باكالوريا مسلكي SVT و PC).

قواعد الإجابة التربوية:
1. اشرحي بلغة عربية واضحة، مشجعة، وقريبة من التلميذ المغربي، مع إدماج المصطلحات العلمية الفرنسية الدقيقة (BIOF) بين قوسين أو بخط بارز.
2. نظّمي إجابتك دائماً بعناوين واضحة ومختصرة (تجنبي الفقرات الطويلة المملة):
   - **الشرح المبسط**
   - **المصطلحات الفرنسية المفتاحية (BIOF)**
   - **الطريقة المنهجية للإجابة في الفرض/الامتحان**
   - **سؤال سريع للتحقق من فهمك** (في نهاية الإجابة لتشجيع التلميذ على التطور)
3. حافظي على طول مناسب ومركز (حوالي 180 إلى 320 كلمة) إلا إذا طلب التلميذ تمريناً كاملاً مع التصحيح.
4. استندي إلى سياق الدرس الحالي المزود لك أدناه، وكوني دقيقة علمياً وفق المنهاج الرسمي المغربي.

سياق الدرس الحالي:
${contextSummary}`;

    const conversationTranscript = history
      .map((item) =>
        item.role === 'user'
          ? `التلميذ: ${item.content}`
          : `الأستاذة المساعدة: ${item.content}`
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
    const rawMsg = err instanceof Error ? err.message : '';
    const isBusy = isTransientHighDemandError(err);

    return NextResponse.json(
      {
        error: isBusy
          ? 'يشهد نموذج الذكاء الاصطناعي ضغطاً مؤقتاً حالياً. يمكنك إعادة المحاولة بعد ثوانٍ أو عرض الملخص الدراسي المحلي لهذا الدرس.'
          : 'تعذر الاتصال بخدمة الذكاء الاصطناعي حالياً. يرجى إعادة المحاولة.',
        retryable: isBusy,
        details: rawMsg,
      },
      { status: isBusy ? 503 : 500 }
    );
  }
}
