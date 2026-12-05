export type LevelId = 'tc' | '1bac' | '2bac';
export type TrackId = 'ALL' | 'SVT' | 'PC';
export type UnitTheme = 'geology' | 'biology' | 'ecology';

export interface GlossaryItem {
  fr: string;
  ar: string;
  definitionAr: string;
}

export interface LessonSection {
  headingAr: string;
  headingFr: string;
  bodyAr: string;
  keyPoints: string[];
}

export interface ExerciseItem {
  id: string;
  titleAr: string;
  type: 'تطبيقي' | 'جهوي' | 'وطني';
  questionAr: string;
  frenchKeywords: string[];
  hintAr: string;
  solutionSteps: string[];
  finalAnswerAr: string;
}

export interface DidYouKnowCard {
  titleAr: string;
  contentAr: string;
  moroccanContext?: string;
}

export interface Lesson {
  id: string;
  level: LevelId;
  track: TrackId;
  unitId: string;
  unitTitleAr: string;
  unitTitleFr: string;
  unitTheme: UnitTheme;
  order: number;
  titleAr: string;
  titleFr: string;
  durationMinutes: number;
  difficulty: 'أساسي' | 'متوسط' | 'وطني / جهوي';
  videoUrl: string;
  summaryAr: string;
  sections: LessonSection[];
  glossary: GlossaryItem[];
  didYouKnow: DidYouKnowCard;
  exercises: ExerciseItem[];
}

export interface TeacherNote {
  id: string;
  titleAr: string;
  contentAr: string;
  category: 'توجيه منهجي' | 'تذكير بالامتحان' | 'نصيحة دراسية' | 'مستجدات القسم';
  level: LevelId | 'all';
  track: TrackId;
  pinned: boolean;
  createdAt: string;
}

export interface LevelMeta {
  id: LevelId;
  titleAr: string;
  shortAr: string;
  titleFr: string;
  descriptionAr: string;
  tracks: TrackId[];
}

export const LEVELS_META: LevelMeta[] = [
  {
    id: 'tc',
    titleAr: 'الجذع المشترك العلمي',
    shortAr: 'الجذع المشترك',
    titleFr: 'Tronc Commun Scientifique (TCS BIOF)',
    descriptionAr:
      'بناء الأساس العلمي المتين في علم البيئة، العوامل التربوية والمناخية، وتدفق المادة والطاقة والتوالد عند النباتات.',
    tracks: ['ALL'],
  },
  {
    id: '1bac',
    titleAr: 'الأولى باكالوريا علوم تجريبية',
    shortAr: 'الأولى باك',
    titleFr: '1ère Année Bac Sciences Expérimentales (1BAC BIOF)',
    descriptionAr:
      'استكشاف الظواهر الجيولوجية الخارجية والخريطة الجيولوجية، إلى جانب إنتاج المادة العضوية والتواصل الهرموني والعصبي.',
    tracks: ['ALL', 'SVT', 'PC'],
  },
  {
    id: '2bac',
    titleAr: 'الثانية باكالوريا — مسلكا SVT و PC',
    shortAr: 'الثانية باك',
    titleFr: '2ème Année Bac — Filières SVT & PC (BIOF)',
    descriptionAr:
      'إعداد شامل للامتحان الوطني: استهلاك المادة العضوية، الخبر الوراثي، التوالد والوراثة، التلوث، وتكتونية السلاسل الجبلية.',
    tracks: ['ALL', 'SVT', 'PC'],
  },
];

export const INITIAL_TEACHER_NOTES: TeacherNote[] = [
  {
    id: 'note-1',
    titleAr: 'منهجية التعامل مع وثائق الامتحان الوطني والجهوي',
    contentAr:
      'ابدأ دائماً بقراءة عنوان الوثيقة ومحاور المبيان بدقة قبل صياغة الجواب. استعمل أفعالاً علمية دقيقة مثل: نلاحظ أن (On observe que)، نستنتج أن (On déduit que)، ونفسر ذلك بـ (On explique cela par).',
    category: 'توجيه منهجي',
    level: 'all',
    track: 'ALL',
    pinned: true,
    createdAt: '2026-11-28',
  },
  {
    id: 'note-2',
    titleAr: 'تحضير فرض الوحدة الأولى — الأولى باكالوريا',
    contentAr:
      'يرجى مراجعة المبادئ الاستراتغرافية الخمسة وتمرين إنجاز المقطع الجيولوجي (La coupe géologique) مع التمييز الجيد بين المستحاثات الاستراتغرافية ومستحاثات السحنة قبل الفرض المحروس القادم.',
    category: 'تذكير بالامتحان',
    level: '1bac',
    track: 'ALL',
    pinned: true,
    createdAt: '2026-12-01',
  },
  {
    id: 'note-3',
    titleAr: 'الفرق الأساسي بين مسلكي SVT و PC في الثانية باك',
    contentAr:
      'تلاميذ مسلك PC يركزون على وحدة النفايات المنزلية والتلوث بجانب استهلاك المادة العضوية والخبر الوراثي والجيولوجيا، بينما يتعمق تلاميذ مسلك SVT في الانقسام الاختزالي، القوانين الإحصائية لماندل، والوراثة البشرية والمناعة.',
    category: 'نصيحة دراسية',
    level: '2bac',
    track: 'ALL',
    pinned: false,
    createdAt: '2026-12-02',
  },
];

export const INITIAL_CURRICULUM: Lesson[] = [
  // =========================================================================
  // TRONC COMMUN SCIENTIFIQUE (الجذع المشترك العلمي)
  // =========================================================================
  {
    id: 'tc-eco-1',
    level: 'tc',
    track: 'ALL',
    unitId: 'tc-u1',
    unitTitleAr: 'الوحدة 1: علم البيئة',
    unitTitleFr: "Unité 1 : L'écologie",
    unitTheme: 'ecology',
    order: 1,
    titleAr: 'الخرجة الإيكولوجية ودراسة الوسط الطبيعي',
    titleFr: 'La sortie écologique et étude du milieu naturel',
    durationMinutes: 25,
    difficulty: 'أساسي',
    videoUrl: '',
    summaryAr:
      'يتعرف التلميذ في هذا الدرس على التقنيات الميدانية لدراسة الغطاء النباتي والوحيش، مثل تقنية التربيع وتحديد المساحة الدنيا للجرد والتطبق العمودي للنباتات.',
    sections: [
      {
        headingAr: 'التقنيات الميدانية لجرد الكائنات الحية',
        headingFr: "Techniques d'inventaire sur le terrain",
        bodyAr:
          'تهدف الخرجة الإيكولوجية إلى ملاحظة التنوع البيولوجي في وسط طبيعي (غابة، ضاية، شاطئ) وتحديد العلاقة بين الكائنات الحية ومكونات الوسط الإحيائية واللاإحيائية.',
        keyPoints: [
          'تقنية التربيع (Technique de quadrillage) لتحديد المساحة الدنيا للجرد (Aire minimale).',
          'التوزيع العمودي للنباتات أو التطبق (Stratification verticale): الطبقة الشجرية، الشجيرية، العشبية، الحزازية، والطبقة التحت أرضية.',
          'حساب معامل التردد (Indice de fréquence F) لتحديد الأنواع المميزة والمرافقة والطارئة في الوسط.',
        ],
      },
      {
        headingAr: 'استثمار المعطيات الإحصائية للخرجة',
        headingFr: 'Exploitation statistique des relevés',
        bodyAr:
          'بعد جمع الجرود النباتية، نحسب التردد F = (عدد الجرود التي يوجد بها النوع / مجموع الجرود) × 100، ثم ننجز مدراج ومنحنى التردد لتحديد مدى تجانس الوسط الطبيعي.',
        keyPoints: [
          'منحنى أحادي المنوال (Courbe unimodale) يدل على وسط إيكولوجي متجانس.',
          'منحنى متعدد المنوال (Courbe plurimodale) يدل على وسط غير متجانس أو انتقالي.',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Aire minimale',
        ar: 'المساحة الدنيا للجرد',
        definitionAr: 'أصغر مساحة تحتوي على أغلب الأنواع النباتية الممثلة لوسط طبيعي معين.',
      },
      {
        fr: 'Stratification verticale',
        ar: 'التطبق العمودي',
        definitionAr: 'توزع النباتات في طبقات عمودية مختلفة حسب طولها وحاجتها للضوء.',
      },
      {
        fr: 'Biocénose',
        ar: 'العشيرة الإحيائية',
        definitionAr: 'مجموع الكائنات الحية (نباتات، حيوانات، متعديات مجهرية) التي تعيش في وسط معين.',
      },
      {
        fr: 'Biotope',
        ar: 'المحيا (الوسط الفيزيائي)',
        definitionAr: 'المكونات غير الحية للوسط مثل التربة، الماء، الحرارة، والإضاءة.',
      },
      {
        fr: 'Indice de fréquence',
        ar: 'معامل التردد',
        definitionAr: 'نسبة مئوية تعبر عن مدى تكرار حضور نوع نباتي معين في مجموع الجرود الميدانية.',
      },
    ],
    didYouKnow: {
      titleAr: 'غابة المعمورة وغابات الأرز بالأطلس المتوسط',
      contentAr:
        'تُعد غابة المعمورة قرب الرباط أكبر غابة طبيعية للبلوط الفليني (Chêne-liège) في العالم، وتُشكل مختبراً ميدانياً غنياً لتطبيق تقنيات التربيع ودراسة التطبق النباتي.',
      moroccanContext: 'المغرب — الأطلس المتوسط وغابة المعمورة',
    },
    exercises: [
      {
        id: 'tc-eco-1-ex1',
        titleAr: 'تطبيق: حساب معامل التردد وتحديد تجانس الوسط',
        type: 'تطبيقي',
        questionAr:
          'أُنجزت 5 جرود نباتية في غابة للأرز، فتبين أن شجر الأرز الأطلسي وُجد في الجرود الخمسة، بينما وُجد نبات الزعتر في 2 من الجرود فقط. احسب معامل التردد F لكل نوع وحدد فئته.',
        frenchKeywords: ['Indice de fréquence', 'Relevé floristique', 'Espèce caractéristique'],
        hintAr: 'تذكر العلاقة: F = (n / N) × 100، حيث n هو عدد الجرود التي يظهر فيها النوع و N العدد الإجمالي للجرود.',
        solutionSteps: [
          'بالنسبة للأرز الأطلسي: F = (5 / 5) × 100 = 100% ← ينتمي إلى الفئة V (80% ≤ F ≤ 100%)، وهو نوع مميز للوسط.',
          'بالنسبة لنبات الزعتر: F = (2 / 5) × 100 = 40% ← ينتمي إلى الفئة II (20% ≤ F < 40% أو III عند 40%)، وهو نوع مرافق.',
        ],
        finalAnswerAr: 'الأرز الأطلسي (F = 100%، الفئة V) نوع مميز للغابة، والزعتر (F = 40%) نوع مرافق.',
      },
    ],
  },
  {
    id: 'tc-eco-2',
    level: 'tc',
    track: 'ALL',
    unitId: 'tc-u1',
    unitTitleAr: 'الوحدة 1: علم البيئة',
    unitTitleFr: "Unité 1 : L'écologie",
    unitTheme: 'ecology',
    order: 2,
    titleAr: 'العوامل التربوية والمناخية وتأثيرها على توزيع الكائنات الحية',
    titleFr: 'Les facteurs édaphiques et climatiques',
    durationMinutes: 30,
    difficulty: 'متوسط',
    videoUrl: '',
    summaryAr:
      'دراسة خصائص التربة (القوام، البنية، الحموضة pH، القدرة على الاحتفاظ بالماء) والعوامل المناخية (الأخطوط المطر-حراري والحاصل المطر-حراري لـ Emberger) وتأثيرها في توزيع النباتات بالمغرب.',
    sections: [
      {
        headingAr: 'العوامل التربوية (Les facteurs édaphiques)',
        headingFr: 'Propriétés physiques et chimiques du sol',
        bodyAr:
          'تؤثر طبيعة التربة بشكل مباشر على توزع النباتات؛ فالبلوط الفليني مثلاً نبات نافر للكلس (Calcifuge) يفضل التربة السيليسية الحمضية ذات القدرة المتوسطة على الاحتفاظ بالماء.',
        keyPoints: [
          'قوام التربة (Texture du sol) يُحدد بنسب الطين والطمي والرمل باستعمال مثلث القوام.',
          'النفاذية (Perméabilité) والقدرة على الاحتفاظ بالماء (Capacité de rétention en eau).',
          'تأثير درجة الحموضة pH على امتصاص الأيونات المعدنية ونمو الجذور.',
        ],
      },
      {
        headingAr: 'العوامل المناخية وتصنيف أمبيرجي (Emberger)',
        headingFr: "Diagramme ombrothermique et climagramme d'Emberger",
        bodyAr:
          'يُمكّن الأخطوط المطر-حراري (P = 2T) من تحديد فترة الجفاف السنوية، بينما يسمح الحاصل المطر-حراري Q2 بتحديد المجال البيومناخي لكل منطقة في المغرب.',
        keyPoints: [
          'فترة الجفاف تكون عندما يقع منحنى التساقطات P أسفل منحنى الحرارة T (أي P ≤ 2T).',
          'صيغة أمبيرجي: Q2 = (2000 × P) / (M² - m²) بدرجات الكلفن (K = °C + 273).',
          'المجالات البيومناخية: رطب (Humide)، شبه رطب (Subhumide)، شبه جاف (Semi-aride)، جاف (Aride)، وصحراوي (Saharien).',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Texture du sol',
        ar: 'قوام التربة',
        definitionAr: 'النسب المئوية للعناصر المعدنية في التربة: الرمل (Sable)، الطمي (Limon)، والطين (Argile).',
      },
      {
        fr: 'Plante calcifuge',
        ar: 'نبات نافر للكلس',
        definitionAr: 'نبات لا ينمو في التربة الغنية بالكلس مثل البلوط الفليني.',
      },
      {
        fr: 'Diagramme ombrothermique',
        ar: 'الأخطوط المطر-حراري',
        definitionAr: 'تمثيل بياني يجمع التساقطات الشهرية P والحرارة الشهرية T بسلم P = 2T لتحديد أشهر الجفاف.',
      },
      {
        fr: "Quotient pluviothermique d'Emberger (Q2)",
        ar: 'الحاصل المطر-حراري لأمبيرجي',
        definitionAr: 'مؤشر مناخي يحدد الطابق البيومناخي انطلاقاً من التساقطات السنوية ودرجات الحرارة القصوى والدنيا.',
      },
    ],
    didYouKnow: {
      titleAr: 'لماذا ينمو الأركان في سوس ولا ينمو في إفران؟',
      contentAr:
        'شجرة الأركان (Argania spinosa) متأقلمة مع الطابق البيومناخي الجاف وشبه الجاف بشتاء دافئ، بينما يتطلب الأرز الأطلسي طابقاً رطباً أو شبه رطب بشتاء بارد ومثلج كما في إفران وأزرو.',
      moroccanContext: 'المغرب — التدرج البيومناخي من سوس إلى الأطلس المتوسط',
    },
    exercises: [
      {
        id: 'tc-eco-2-ex1',
        titleAr: 'تطبيق: تحديد فترة الجفاف في محطة مناخية',
        type: 'تطبيقي',
        questionAr:
          'في شهر يوليوز بمحطة مراكش، بلغت الحرارة المتوسطة T = 29°C وكمية التساقطات P = 4 mm. هل يُعتبر هذا الشهر جافاً حسب معيار Bagnouls و Gaussen؟ علل جوابك.',
        frenchKeywords: ['Période de sécheresse', 'P ≤ 2T', 'Diagramme ombrothermique'],
        hintAr: 'قارن قيمة التساقطات P مع ضعف درجة الحرارة 2T.',
        solutionSteps: [
          'نحسب ضعف درجة الحرارة: 2T = 2 × 29 = 58.',
          'نقارن P مع 2T: لدينا P = 4 mm وهي أصغر بكثير من 58 (P ≤ 2T).',
        ],
        finalAnswerAr: 'نعم، شهر يوليوز في مراكش شهر جاف لأن P = 4 mm أصغر من 2T = 58.',
      },
    ],
  },
  {
    id: 'tc-bio-1',
    level: 'tc',
    track: 'ALL',
    unitId: 'tc-u2',
    unitTitleAr: 'الوحدة 2: التوالد عند النباتات',
    unitTitleFr: 'Unité 2 : La reproduction chez les plantes',
    unitTheme: 'biology',
    order: 3,
    titleAr: 'التوالد الجنسي عند النباتات الزهرية (كاسيات البذور)',
    titleFr: 'La reproduction sexuée chez les Angiospermes',
    durationMinutes: 28,
    difficulty: 'أساسي',
    videoUrl: '',
    summaryAr:
      'فهم بنية الزهرة، تشكل الأمشاج الذكرية والأنثوية، آلية الأبر (Pollinisation)، والإخصاب المضاعف الذي يؤدي إلى تشكل البذرة والثمرة.',
    sections: [
      {
        headingAr: 'بنية الزهرة والأعضاء التوالدية',
        headingFr: 'Organisation florale et gamétogenèse',
        bodyAr:
          'تتكون الزهرة الكاملة من أعضاء وقائية (الكأس والتويج) وأعضاء توالدية: الأسدية (Étamines) المنتجة لحبوب اللقاح، والمدقة (Pistil) المحتوية على المبيض والبييضات.',
        keyPoints: [
          'السداة (Étamine) تتكون من خويط ومئبر (Anthère) ينتج حبوب اللقاح.',
          'المدقة (Pistil) تتكون من ميسم وقلم ومبيض يحتوي على الكيس الجنيني (Sac embryonnaire).',
        ],
      },
      {
        headingAr: 'الإخصاب المضاعف وتشكل البذرة',
        headingFr: 'La double fécondation et formation de la graine',
        bodyAr:
          'عند سقوط حبة اللقاح على الميسم، تنبت أنبوب اللقاح لتوصيل مئبريين ذكريين (Anthérozoïdes) نحو الكيس الجنيني لتحقيق إخصاب مضاعف مميز لكاسيات البذور.',
        keyPoints: [
          'اتحاد المشيج الذكري الأول (n) مع البويضة غير المخصبة (Oosphère, n) يعطي البيضة الرئيسية (2n) ← الجنين.',
          'اتحاد المشيج الذكري الثاني (n) مع نواتي الكيس الجنيني (2n) يعطي البيضة الإضافية (3n) ← السويداء (Albumen).',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Angiospermes',
        ar: 'كاسيات البذور',
        definitionAr: 'نباتات زهرية تكون بذورها محمية داخل ثمرة.',
      },
      {
        fr: 'Pollinisation',
        ar: 'الأبر (التلقيح)',
        definitionAr: 'انتقال حبوب اللقاح من مئبر سداة إلى ميسم مدقة عبر الرياح أو الحشرات.',
      },
      {
        fr: 'Double fécondation',
        ar: 'الإخصاب المضاعف',
        definitionAr: 'اندماجان متزامنان يعطيان بيضة رئيسية (2n) وبيضة إضافية ثلاثية الصيغة الصبغية (3n).',
      },
    ],
    didYouKnow: {
      titleAr: 'الربط بين النحل والأمن الغذائي',
      contentAr:
        'أكثر من 75% من المحاصيل الغذائية الكبرى تعتمد على الأبر غير المباشر بواسطة الحشرات (Pollinisation entomophile) لإنتاج البذور والثمار.',
    },
    exercises: [
      {
        id: 'tc-bio-1-ex1',
        titleAr: 'سؤال فهم: الصيغة الصبغية لنواتج الإخصاب المضاعف',
        type: 'تطبيقي',
        questionAr:
          'حدد الصيغة الصبغية لكل من الجنين والسويداء عند نبات زهرِي صيغته الصبغية 2n = 14 صبغياً، مع التعليل.',
        frenchKeywords: ['Formule chromosomique', 'Double fécondation', 'Albumen'],
        hintAr: 'الجنين ينتج عن بيضة رئيسية (2n) والسويداء عن بيضة إضافية (3n).',
        solutionSteps: [
          'بما أن 2n = 14، فإن عدد الصبغيات في كل مشيج هو n = 7.',
          'الجنين ينتج عن اتحاد مشيج ذكري (n=7) مع Oosphère (n=7) ← 2n = 14 صبغياً.',
          'السويداء تنتج عن اتحاد مشيج ذكري (n=7) مع نواتي الكيس الجنيني (n+n=14) ← 3n = 21 صبغياً.',
        ],
        finalAnswerAr: 'الجنين يحتوي على 14 صبغياً (2n)، بينما تحتوي السويداء على 21 صبغياً (3n).',
      },
    ],
  },

  // =========================================================================
  // 1ère ANNÉE BAC SCIENCES EXPÉRIMENTALES (الأولى باكالوريا علوم تجريبية)
  // =========================================================================
  {
    id: '1bac-geo-1',
    level: '1bac',
    track: 'ALL',
    unitId: '1bac-u1',
    unitTitleAr: 'الوحدة 1: الظواهر الجيولوجية الخارجية',
    unitTitleFr: 'Unité 1 : Les phénomènes géologiques externes',
    unitTheme: 'geology',
    order: 1,
    titleAr: 'مقدمة في الجيوديناميكية الخارجية وإنجاز خريطة الجغرافيا القديمة',
    titleFr: 'Introduction à la géodynamique externe et paléogéographie',
    durationMinutes: 35,
    difficulty: 'متوسط',
    videoUrl: '',
    summaryAr:
      'كيف نسترد تاريخ الأحواض الرسوبية القديمة بالمغرب (مثل حوض الفوسفاط بأولاد عبدون) انطلاقاً من الدراسة الإحصائية والمورفوسكوبية لحبات الرمل وظروف الترسب؟',
    sections: [
      {
        headingAr: 'الدراسة الإحصائية والمورفوسكوبية للرواسب',
        headingFr: 'Étude granulométrique et morphoscopique des sédiments',
        bodyAr:
          'تحافظ حبات المرو (Grains de quartz) على آثار عوامل النقل التي تعرضت لها (الماء أو الرياح)، مما يجعلها أرشيفاً حقيقياً لمعرفة ظروف الترسب القديمة.',
        keyPoints: [
          'حبات غير محزة (Non-usés — NU): نقل لمسافة قصيرة جداً أو بواسطة الجليد.',
          'حبات مدملكة براقة (Émoussés-luisants — EL): نقل طويل في وسط مائي (نهري أو شاطئي).',
          'حبات مستديرة غير براقة (Ronds-mats — RM): نقل طويل بواسطة الرياح في وسط صحراوي.',
          'منحنى التردد ومنحنى التراكم (Courbe cumulative) وحساب معامل الترتيب لـ Trask (S0).',
        ],
      },
      {
        headingAr: 'ظروف تشكل الفوسفاط بالمغرب (Phosphatogenèse)',
        headingFr: 'Reconstitution paléogéographique du bassin phosphaté marocain',
        bodyAr:
          'تحتوي طبقات الفوسفاط المغربية (خريبكة، اليوسفية، بنجرير) على مستحاثات أسنان القروش والزواحف البحرية، مما يدل على أصلها البحري الدافئ والقليل العمق.',
        keyPoints: [
          'تيارات بحرية صاعدة (Courants ascendants / Upwelling) غنية بالفوسفور قادمة من الأعماق.',
          'ازدهار العوالق البحرية وتراكم المادة العضوية في أحواض بحرية ضحلة ومفتوحة على المحيط الأطلسي.',
          'تحليل الأشكال الرسوبية (تموجات الرمل، شقوق التيبس) لتحديد اتجاه التيارات القديمة.',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Géodynamique externe',
        ar: 'الجيوديناميكية الخارجية',
        definitionAr: 'مجموع الظواهر التي تحدث على سطح الأرض من حت ونقل وترسب وتصخر.',
      },
      {
        fr: 'Paléogéographie',
        ar: 'الجغرافيا القديمة',
        definitionAr: 'علم يعيد بناء توزيع البحار والقارات والمناخات القديمة انطلاقاً من الصخور الرسوبية.',
      },
      {
        fr: 'Morphoscopie du quartz',
        ar: 'مورفوسكوبية حبات المرو',
        definitionAr: 'فحص شكل ومظهر سطح حبات المرو بالمكبر الزوجي لتحديد عامل ومسافة النقل.',
      },
      {
        fr: 'Courbe cumulative',
        ar: 'المنحنى التراكمي',
        definitionAr: 'مبيان يمثل النسب التراكمية لكتل حبات الرمل حسب قدها لتحديد درجة ترتيب الرمل.',
      },
      {
        fr: 'Diagramme de Hjulström',
        ar: 'مبيان هولستروم',
        definitionAr: 'مبيان يحدد سلوك العناصر الحتاتية (حت، نقل، أو ترسب) حسب قدها وسرعة التيار المائي.',
      },
    ],
    didYouKnow: {
      titleAr: 'المغرب وأكبر احتياطي فوسفاط في العالم',
      contentAr:
        'تشكلت مناجم الفوسفاط المغربية (مثل حوض أولاد عبدون بخريبكة وحوض الكنتور باليوسفية) ما بين نهاية الكريتاسي وبداية الإيوسين قبل حوالي 65 مليون سنة عندما كان بحر دافئ يغمر وسط المغرب.',
      moroccanContext: 'حوض أولاد عبدون (خريبكة) وحوض الكنتور',
    },
    exercises: [
      {
        id: '1bac-geo-1-ex1',
        titleAr: 'تحليل عينة رمل بمبيان المورفوسكوبية',
        type: 'تطبيقي',
        questionAr:
          'أعطت الدراسة المورفوسكوبية لعينة رمل النتائج التالية: 72% حبات مدملكة براقة (EL)، 18% حبات مستديرة غير براقة (RM)، و10% حبات غير محزة (NU). استنتج عامل النقل ووسط ترسب هذا الرمل.',
        frenchKeywords: ['Émoussés-luisants (EL)', 'Ronds-mats (RM)', 'Milieu littoral'],
        hintAr: 'لاحظ النسبة الغالبة (72%) واربطها بعامل النقل المميز لهذا النوع من حبات المرو.',
        solutionSteps: [
          'نلاحظ هيمنة واضحة لحبات المرو المدملكة البراقة (EL) بنسبة 72%، وهي ناتجة عن الاحتكاك المستمر في وسط مائي مضطرب.',
          'وجود نسبة 18% من حبات (RM) يشير إلى تأثير ثانوي للرياح قرب الشاطئ (الكثبان الساحلية).',
        ],
        finalAnswerAr: 'عامل النقل الرئيسي هو الماء (الأمواج والتيارات البحرية)، ووسط الترسب هو وسط شاطئي (Milieu marin littoral).',
      },
    ],
  },
  {
    id: '1bac-geo-2',
    level: '1bac',
    track: 'ALL',
    unitId: '1bac-u1',
    unitTitleAr: 'الوحدة 1: الظواهر الجيولوجية الخارجية',
    unitTitleFr: 'Unité 1 : Les phénomènes géologiques externes',
    unitTheme: 'geology',
    order: 2,
    titleAr: 'المبادئ الاستراتغرافية والتأريخ النسبي للتشكيلات الجيولوجية',
    titleFr: 'Les principes stratigraphiques et la datation relative',
    durationMinutes: 35,
    difficulty: 'وطني / جهوي',
    videoUrl: '',
    summaryAr:
      'إتقان المبادئ الخمسة للاستراتغرافيا لترتيب الطبقات الصخرية والأحداث التكتونية زمنياً، والتمييز بين المستحاثات الاستراتغرافية الجيدة ومستحاثات السحنة وبناء السلم الاستراتغرافي.',
    sections: [
      {
        headingAr: 'المبادئ الاستراتغرافية الهندسية والمستحاثية',
        headingFr: 'Les cinq principes fondamentaux de la stratigraphie',
        bodyAr:
          'يسمح التأريخ النسبي (Datation relative) بتحديد عمر طبقة أو حدث جيولوجي (فالق، طية، اندساس صهاري) مقارنة بالطبقات والأحداث المجاورة دون إعطاء عمر رقمي بالمليون سنة.',
        keyPoints: [
          'مبدأ التراكب (Principe de superposition): في سلسلة غير مشوهة، كل طبقة أحدث من الطبقة التي توجد تحتها وأقدم من التي تعلوها.',
          'مبدأ الاستمرارية (Principe de continuité): للطبقة الرسوبية نفس العمر على طول امتدادها الأفقي إذا كانت محدودة بنفس السقف والقاعدة.',
          'مبدأ التماثل الاستحاثي (Principe d\'identité paléontologique): طبقتان تحتويان على نفس المستحاثات الاستراتغرافية لهما نفس العمر الجيولوجي.',
          'مبدأ التقاطع (Principe de recoupement): كل بنية جيولوجية تقطع بنية أخرى (فالق، عرق صهاري، سطح حت) فهي أحدث منها.',
          'مبدأ التضمن (Principe d\'inclusion): كل قطعة صخرية محبوسة داخل صخرة أخرى فهي أقدم منها.',
        ],
      },
      {
        headingAr: 'المستحاثات الاستراتغرافية ومفهوم الدورة الرسوبية',
        headingFr: 'Fossiles stratigraphiques, lacunes et cycle sédimentaire',
        bodyAr:
          'لا تصلح جميع المستحاثات للتأريخ النسبي؛ يجب التمييز بدقة بين المستحاثات الاستراتغرافية الجيدة ومستحاثات السحنة.',
        keyPoints: [
          'المستحاثة الاستراتغرافية الجيدة (Bon fossile stratigraphique) مثل ثلاثي الفصوص والأمونيت: امتداد زمني قصير (تطور سريع) + امتداد جغرافي واسع.',
          'مستحاثة السحنة (Fossile de faciès): امتداد زمني طويل وتحدد ظروف وسط الترسب القديم وليس العمر الدقيق.',
          'الفجوة الاستراتغرافية (Lacune stratigraphique) تنتج عن توقف الترسب أو عن الحت بعد تراجع بحري (Régression).',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Principe de superposition',
        ar: 'مبدأ التراكب',
        definitionAr: 'الطبقة السفلى أقدم من الطبقة العليا في سلسلة رسوبية لم تتعرض للانقلاب التكتوني.',
      },
      {
        fr: 'Principe de recoupement',
        ar: 'مبدأ التقاطع',
        definitionAr: 'الفالق أو الاندساس الصهاري أحدث من الطبقات التي يقطعها وأقدم من الطبقات التي تغطيه دون أن تتأثر به.',
      },
      {
        fr: 'Fossile stratigraphique',
        ar: 'مستحاثة استراتغرافية',
        definitionAr: 'مستحاثة عاشت لفترة زمنية قصيرة وانتشرت جغرافياً على نطاق واسع (مثل الأمونيت)، وتُستعمل للتأريخ الدقيق.',
      },
      {
        fr: 'Discordance angulaire',
        ar: 'تنافر زاوي',
        definitionAr: 'توضع طبقات رسوبية أفقية حديثة فوق طبقات قديمة مطوية ومائلة تعرضت للحت.',
      },
      {
        fr: 'Transgression / Régression',
        ar: 'تجاوز بحري / تراجع بحري',
        definitionAr: 'التجاوز هو تقدم البحر فوق القارة، والتراجع هو انحساره؛ ويشكلان معاً دورة رسوبية (Cycle sédimentaire).',
      },
    ],
    didYouKnow: {
      titleAr: 'ثلاثيات الفصوص (Trilobites) في الجنوب الشرقي المغربي',
      contentAr:
        'تشتهر مناطق أرفود والريصاني وزاكورة عالمياً بغناها الاستثنائي بمستحاثات ثلاثيات الفصوص التي عاشت في الحقب الأول (Paléozoïque)، وتُستخدم كمرجع دولي لتأريخ الطبقات القديمة.',
      moroccanContext: 'المغرب — تافيلالت (أرفود وزاكورة)',
    },
    exercises: [
      {
        id: '1bac-geo-2-ex1',
        titleAr: 'تمرين نموذجي: استرداد التاريخ الجيولوجي لمنطقة ذات تنافر زاوي',
        type: 'جهوي',
        questionAr:
          'يُظهر مقطع جيولوجي طبقات رسوبية قديمة (A، B، C من الأسفل للأعلى) مائلة ومقطوعة بفالق (F)، وتعلوها عبر سطح حت (S) طبقتان أفقيتان (D ثم E) لم يقطعهما الفالق. رتب هذه الأحداث من الأقدم إلى الأحدث مع ذكر المبدأ المعتمد في كل خطوة.',
        frenchKeywords: ['Superposition', 'Recoupement', 'Discordance angulaire', 'Érosion'],
        hintAr: 'ابدأ بترسب الطبقات السفلى، ثم التشوه التكتوني (الميلان والفالق)، ثم الحت، وأخيراً ترسب الطبقات الأفقية.',
        solutionSteps: [
          '1. ترسب الطبقات A ثم B ثم C بالتتالي (حسب مبدأ التراكب — Principe de superposition).',
          '2. تعرض السلسلة (A, B, C) لحركات تكتونية أدت إلى ميلانها ثم انكسارها بواسطة الفالق F (الفالق أحدث من الطبقات التي يقطعها حسب مبدأ التقاطع).',
          '3. تراجع بحري وتعرض المنطقة للحت مما شكل السطح S الذي يقطع الفالق F والطبقات المائلة (مبدأ التقاطع).',
          '4. تجاوز بحري جديد وترسب الطبقة الأفقية D ثم الطبقة E فوق سطح التنافر الزاوي (مبدأ التراكب).',
        ],
        finalAnswerAr: 'الترتيب الزمني: ترسب (A ← B ← C) ← ميلان الطبقات ← حدوث الفالق F ← الحت (سطح التنافر S) ← ترسب الطبقة D ثم الطبقة E.',
      },
    ],
  },
  {
    id: '1bac-geo-3',
    level: '1bac',
    track: 'ALL',
    unitId: '1bac-u1',
    unitTitleAr: 'الوحدة 1: الظواهر الجيولوجية الخارجية',
    unitTitleFr: 'Unité 1 : Les phénomènes géologiques externes',
    unitTheme: 'geology',
    order: 3,
    titleAr: 'الخريطة الجيولوجية وإنجاز المقطع الجيولوجي',
    titleFr: 'La carte géologique et réalisation de la coupe géologique',
    durationMinutes: 40,
    difficulty: 'وطني / جهوي',
    videoUrl: '',
    summaryAr:
      'قراءة رموز ومفتاح الخريطة الجيولوجية، تحديد بنية الطبقات (أفقية، مائلة، مطوية، مفلوقة) باستعمال علاقة الحدود الجيولوجية بمنحنيات المستوى، ثم إنجاز المقطع الجيولوجي بدقة.',
    sections: [
      {
        headingAr: 'عناصر الخريطة الجيولوجية وتحديد الميلان (Le pendage)',
        headingFr: 'Lecture de la carte géologique et détermination du pendage',
        bodyAr:
          'الخريطة الجيولوجية هي إسقاط لاستسطاحات الطبقات الصخرية (Affleurements) فوق خلفية طبوغرافية تحتوي على منحنيات المستوى (Courbes de niveau).',
        keyPoints: [
          'البنية الأفقية / النضدية (Structure tabulaire): حدود الطبقات موازية لمنحنيات المستوى.',
          'البنية المائلة (Structure monoclinale): حدود الطبقات تتقاطع مع منحنيات المستوى وتُشكل شكل حرف V في الوديان؛ رأس حرف V يشير غالباً إلى اتجاه الميلان (Règle du V).',
          'البنية المطوية (Structure plissée): تكرار متماثل للطبقات حول محور الطية؛ إذا كانت الطبقة الأقدم في المركز فهي طية محدبة (Anticlinal)، وإذا كانت الأحدث في المركز فهي طية مقعرة (Synclinal).',
        ],
      },
      {
        headingAr: 'المراحل المنهجية لإنجاز المقطع الجيولوجي',
        headingFr: "Étapes de réalisation d'une coupe géologique",
        bodyAr:
          'للحصول على النقطة الكاملة في إنجاز المقطع الجيولوجي، يجب احترام خطوات دقيقة بالورق المليمتري.',
        keyPoints: [
          'إنجاز الجانبية الطبوغرافية (Profil topographique) بدقة مع احترام السلم الأفقي والعمودي وتوجيه المقطع.',
          'إسقاط نقاط تقاطع حدود الطبقات والفوالق مع خط المقطع AB على الجانبية الطبوغرافية.',
          'رسم الطبقات في العمق مع احترام السمك الثابت، اتجاه الميلان، والتقاطع الصحيح مع الفوالق، ثم إضافة المفتاح والعنوان والسلم.',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Carte géologique',
        ar: 'الخريطة الجيولوجية',
        definitionAr: 'تمثيل على خلفية طبوغرافية لمختلف الصخور المستسطحة على سطح الأرض بألوان ورموز محددة.',
      },
      {
        fr: 'Courbe de niveau',
        ar: 'منحنى المستوى',
        definitionAr: 'خط يربط جميع النقط التي لها نفس الارتفاع عن سطح البحر، والفرق الثابت بين منحنيين متتاليين يسمى تساوي البعد (Équidistance).',
      },
      {
        fr: 'Pendage',
        ar: 'الميلان (الإنغراس)',
        definitionAr: 'الزاوية التي تشكلها الطبقة الصخرية مع المستوى الأفقي واتجاه انحدارها نحو العمق.',
      },
      {
        fr: 'Anticlinal / Synclinal',
        ar: 'طية محدبة / طية مقعرة',
        definitionAr: 'الطية المحدبة نواتها أقدم الطبقات، والطية المقعرة نواتها أحدث الطبقات.',
      },
      {
        fr: 'Coupe géologique',
        ar: 'المقطع الجيولوجي',
        definitionAr: 'تمثيل عمودي لتوضع الطبقات الصخرية والبنيات التكتونية في باطن الأرض على طول خط AB.',
      },
    ],
    didYouKnow: {
      titleAr: 'قاعدة حرف V في الوديان — سر قراءة الخريطة الجيولوجية',
      contentAr:
        'عندما يعبر وادٍ (نهر) طبقات صخرية مائلة، يرسم خط التماس بين الطبقتين على الخريطة شكل حرف V، ويشير رأس هذا الحرف مباشرة نحو جهة ميلان الطبقة (باستثناء حالة الميلان الضعيف جداً في نفس اتجاه الوادي).',
    },
    exercises: [
      {
        id: '1bac-geo-3-ex1',
        titleAr: 'تطبيق: التمييز بين الطية المحدبة والطية المقعرة على الخريطة',
        type: 'جهوي',
        questionAr:
          'نلاحظ على خريطة جيولوجية تكراراً متماثلاً للاستسطاحات على طول خط AB بالترتيب التالي: [جوراسي (J) — كريتاسي (C) — ثلاثي (T) — كريتاسي (C) — جوراسي (J)]، مع العلم أن الثلاثي (T) أقدم من الجوراسي (J) والجوراسي أقدم من الكريتاسي (C). هل هذه الطية محدبة أم مقعرة؟ انتبه جيداً للترتيب!',
        frenchKeywords: ['Anticlinal', 'Synclinal', 'Affleurement', 'Symétrie'],
        hintAr: 'حدد الطبقة الموجودة في قلب (محور) التكرار المتماثل وقارن عمرها بالطبقات المحيطة بها.',
        solutionSteps: [
          'نلاحظ أن الطبقة الموجودة في مركز التماثل هي الثلاثي (T)، وتحيط بها طبقة الكريتاسي (C) ثم الجوراسي (J) — انتبه: لو كان المركز هو (T) وهو الأقدم، فهي طية محدبة (Anticlinal)؛ أما إذا كان الترتيب العادي (T أقدم ← J ← C أحدث)، فإن وجود (T) الأقدم في المركز يعني أن الطبقات القديمة تبرز في القلب.',
          'بما أن الطبقة المركزية (T) هي الأقدم مقارنة بالطبقات المجاورة، فإن البنية عبارة عن طية محدبة (Pli anticlinal).',
        ],
        finalAnswerAr: 'هي طية محدبة (Anticlinal) لأن قلب الطية يتكون من أقدم طبقة (الثلاثي T).',
      },
    ],
  },
  {
    id: '1bac-bio-1',
    level: '1bac',
    track: 'ALL',
    unitId: '1bac-u2',
    unitTitleAr: 'الوحدة 2: إنتاج المادة العضوية وتدفق الطاقة',
    unitTitleFr: 'Unité 2 : Production de la matière organique et flux d’énergie',
    unitTheme: 'biology',
    order: 4,
    titleAr: 'آليات امتصاص الماء والأملاح المعدنية والتركيب الضوئي',
    titleFr: 'Absorption hydrominérale et mécanismes de la photosynthèse',
    durationMinutes: 35,
    difficulty: 'متوسط',
    videoUrl: '',
    summaryAr:
      'فهم ظاهرة الأسموز (Osmose)، التبادل الخلوي (الانتشار والنقل النشيط)، ثم آليات التركيب الضوئي داخل البلاستيدة الخضراء بمرحلتيه المضاءة والمظلمة.',
    sections: [
      {
        headingAr: 'تبادلات الماء والمواد المذابة على مستوى الخلية',
        headingFr: 'Échanges cellulaires : osmose, diffusion et transport actif',
        bodyAr:
          'تمتص النباتات اليخضورية الماء عبر زغب الامتصاص (Poils absorbants) وفق قوانين فيزيائية وبيولوجية دقيقة.',
        keyPoints: [
          'الأسموز (Osmose): انتقال الماء من الوسط الأقل تركيزاً (Hypotonique) إلى الوسط الأكثر تركيزاً (Hypertonique) عبر غشاء نصف نافذ.',
          'في وسط منخفض التوتر تصبح الخلية ممتلئة (Turgescente)، وفي وسط مرتفع التوتر تصبح مبلزمة (Plasmolysée).',
          'النقل النشيط (Transport actif): نقل الأيونات ضد منحدر التركيز باستهلاك طاقة ATP.',
        ],
      },
      {
        headingAr: 'تفاعلات التركيب الضوئي (La photosynthèse)',
        headingFr: 'Phase photochimique et phase chimique (Cycle de Calvin)',
        bodyAr:
          'تتم المرحلة المضاءة على مستوى أغشية التيلاكويد لإنتاج ATP و NADPH+H+ وطرح O2، بينما تتم المرحلة الكيميائية في الستروما (Stroma) لتثبيت CO2 وإنتاج السكريات.',
        keyPoints: [
          'المعادلة الإجمالية: 6CO₂ + 6H₂O + طاقة ضوئية → C₆H₁₂O₆ + 6O₂.',
          'أكسدة الماء الضوئية (Photolyse de l’eau) هي مصدر الأكسجين O₂ المطروح.',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Osmose',
        ar: 'ظاهرة الأسموز',
        definitionAr: 'انتشار الماء عبر غشاء سيتوبلازمي من الوسط الأقل تركيزاً إلى الوسط الأكثر تركيزاً.',
      },
      {
        fr: 'Plasmolyse / Turgescence',
        ar: 'البلزمة / الامتلاء',
        definitionAr: 'انكماش الفجوة بسبب خروج الماء (بلزمة) أو انتفاخها بسبب دخول الماء (امتلاء).',
      },
      {
        fr: 'Chloroplaste',
        ar: 'البلاستيدة الخضراء',
        definitionAr: 'عضي خلوي يحتوي على اليخضور، مقر تفاعلات التركيب الضوئي.',
      },
    ],
    didYouKnow: {
      titleAr: 'حساب الضغط الأسموزي للخلية',
      contentAr:
        'يُحسب الضغط الأسموزي بالعلاقة P = i · C · R · T (حيث R = 0.082 و T بالكلفن)، وهي علاقة كثيرة الحضور في فروض الأولى باكالوريا علوم تجريبية.',
    },
    exercises: [
      {
        id: '1bac-bio-1-ex1',
        titleAr: 'تطبيق: توقع حالة خلية نباتية في محلول السكروز',
        type: 'تطبيقي',
        questionAr:
          'وُضعت خلايا بشرة البصل ذات تركيز داخلي يعادل 0.3 mol/L في محلول سكروز تركيزه 0.6 mol/L. صف حالة الخلية وفسر الظاهرة.',
        frenchKeywords: ['Milieu hypertonique', 'Osmose', 'Plasmolyse'],
        hintAr: 'قارن تركيز الوسط الخارجي بالوسط الداخلي للخلية وحدد اتجاه حركة الماء.',
        solutionSteps: [
          'تركيز المحلول الخارجي (0.6 mol/L) أكبر من التركيز الداخلي للفجوة (0.3 mol/L)، إذن الوسط الخارجي مرتفع التوتر (Hypertonique).',
          'حسب قانون الأسموز، يخرج الماء من الفجوة نحو الوسط الخارجي فتتقلص الفجوة وينفصل الغشاء السيتوبلازمي عن الجدار الهيكلي.',
        ],
        finalAnswerAr: 'تصبح الخلية مبلزمة (Plasmolysée) نتيجة خروج الماء بالأسْموز نحو الوسط الخارجي الأكثر تركيزاً.',
      },
    ],
  },

  // =========================================================================
  // 2ème ANNÉE BAC — SVT & PC (الثانية باكالوريا — مسلكا SVT و PC)
  // =========================================================================
  {
    id: '2bac-atp-1',
    level: '2bac',
    track: 'ALL',
    unitId: '2bac-u1',
    unitTitleAr: 'الوحدة 1: استهلاك المادة العضوية وتدفق الطاقة',
    unitTitleFr: "Unité 1 : Consommation de la matière organique et flux d'énergie",
    unitTheme: 'biology',
    order: 1,
    titleAr: 'التفاعلات المسؤولة عن تحرير الطاقة الكامنة في المادة العضوية',
    titleFr: 'Respiration cellulaire et fermentation : synthèse d’ATP',
    durationMinutes: 40,
    difficulty: 'وطني / جهوي',
    videoUrl: '',
    summaryAr:
      'المقارنة الدقيقة بين التنفس الخلوي (هدم كلي للكليكوز داخل الميتوكوندري) والتخمر (هدم جزئي في الجبلة الشفافة)، وحساب الحصيلة الطاقية (38 ATP مقابل 2 ATP).',
    sections: [
      {
        headingAr: 'انحلال الكليكوز ومراحل التنفس الخلوي',
        headingFr: 'Glycolyse, cycle de Krebs et phosphorylation oxydative',
        bodyAr:
          'يبدأ هدم الكليكوز دائماً بانحلال الكليكوز (Glycolyse) في الجبلة الشفافة (Hyaloplasme) دون استهلاك O₂ ليعطي جزيئتين من حمض البيروفيك و 2 ATP و 2 NADH,H⁺.',
        keyPoints: [
          'في وجود O₂: يدخل حمض البيروفيك إلى ماتريس الميتوكوندري لتشكيل أسيتيل كوأنزيم A ثم دورة كريبس (Cycle de Krebs).',
          'على مستوى الغشاء الداخلي للميتوكوندري (السلسلة التنفسية): أكسدة النواقل المختزلة (NADH,H⁺ و FADH₂) وتدفق بروتونات H⁺ عبر الكرات ذات شمراخ (ATP synthase) لتفسفر ADP إلى ATP.',
          'الحصيلة الطاقية للتنفس: 38 ATP (أو 36 ATP حسب نوع المكوك)، والمردود الطاقي حوالي 40%.',
        ],
      },
      {
        headingAr: 'التخمر اللبني والتخمر الكحولي',
        headingFr: 'Fermentation lactique et fermentation alcoolique',
        bodyAr:
          'في غياب O₂، يبقى حمض البيروفيك في الجبلة الشفافة ويُختزل لإعادة أكسدة NADH,H⁺ إلى NAD⁺ الضروري لاستمرار انحلال الكليكوز.',
        keyPoints: [
          'التخمر اللبني: C₆H₁₂O₆ + 2ADP + 2Pi → 2 CH₃-CHOH-COOH (حمض لبني) + 2 ATP.',
          'التخمر الكحولي: C₆H₁₂O₆ + 2ADP + 2Pi → 2 C₂H₅OH (إيثانول) + 2CO₂ + 2 ATP.',
          'الحثالة العضوية للتخمر لا تزال تختزن طاقة كيميائية كبيرة، لذلك الحصيلة ضعيفة (2 ATP فقط).',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Glycolyse',
        ar: 'انحلال الكليكوز',
        definitionAr: 'مرحلة مشتركة ولا هوائية تتم في الجبلة الشفافة تحول الكليكوز إلى جزيئتي حمض بيروفيك.',
      },
      {
        fr: 'Mitochondrie',
        ar: 'الميتوكوندري',
        definitionAr: 'عضي خلوي ذو غشائين يشكل مقر التأكسدات التنفسية وإنتاج الجزء الأكبر من ATP.',
      },
      {
        fr: 'Phosphorylation oxydative',
        ar: 'التفسفر المؤكسد',
        definitionAr: 'تركيب ATP على مستوى الكرات ذات شمراخ بفضل ممال البروتونات H⁺ المرتبط بأكسدة النواقل المختزلة.',
      },
      {
        fr: 'Chaîne respiratoire',
        ar: 'السلسلة التنفسية',
        definitionAr: 'مجموعة نواقل إلكترونات مدمجة في الغشاء الداخلي للميتوكوندري تنتهي باختزال O₂ إلى H₂O.',
      },
    ],
    didYouKnow: {
      titleAr: 'سر الشعور بالتعب العضلي أثناء الجري السريع',
      contentAr:
        'عند بذل مجهود عضلي مكثف وسريع، يصبح تزويد العضلة بـ O₂ غير كافٍ، فتلجأ الألياف العضلية إلى التخمر اللبني مما يرفع نسبة الحمض اللبني ويخفض pH العضلة ويسبب العياء العضلي.',
    },
    exercises: [
      {
        id: '2bac-atp-1-ex1',
        titleAr: 'تمرين وطني: تفسير تأثير مادة سامة مثبطة للسلسلة التنفسية',
        type: 'وطني',
        questionAr:
          'عند إضافة مادة السيانور (Cyanure) إلى عالق من الميتوكوندريات في وسط غني بـ O₂ وحمض البيروفيك و ADP+Pi، نلاحظ توقفاً فورياً لاستهلاك O₂ وتوقفاً لإنتاج ATP. فسر هذه النتيجة اعتماداً على معارفك حول السلسلة التنفسية.',
        frenchKeywords: ['Chaîne respiratoire', 'Gradient de H+', 'ATP synthase', 'Dioxygène'],
        hintAr: 'السيانور يثبط آخر مركب في السلسلة التنفسية (سيتوكروم أوكسيداز) المسؤول عن نقل الإلكترونات إلى O₂.',
        solutionSteps: [
          'يثبط السيانور انتقال الإلكترونات عبر السلسلة التنفسية نحو المتقبل النهائي O₂، فيتوقف اختزال O₂ وبالتالي يتوقف استهلاكه.',
          'نتيجة توقف تدفق الإلكترونات، يتوقف ضخ بروتونات H⁺ نحو الحيز البيغشائي، فينعدم ممال البروتونات (Gradient de H⁺).',
          'بغياب ممال H⁺، لا تتدفق البروتونات عبر الكرات ذات شمراخ (ATP synthase)، فيتوقف تفسفر ADP إلى ATP.',
        ],
        finalAnswerAr: 'توقف انتقال الإلكترونات نحو O₂ يُلغي ممال البروتونات H⁺ الضروري لتنشيط أنزيم ATP synthase، مما يوقف إنتاج ATP.',
      },
    ],
  },
  {
    id: '2bac-atp-2',
    level: '2bac',
    track: 'ALL',
    unitId: '2bac-u1',
    unitTitleAr: 'الوحدة 1: استهلاك المادة العضوية وتدفق الطاقة',
    unitTitleFr: "Unité 1 : Consommation de la matière organique et flux d'énergie",
    unitTheme: 'biology',
    order: 2,
    titleAr: 'دور العضلة الهيكلية المخططة في تحويل الطاقة',
    titleFr: 'Rôle du muscle strié squelettique dans la conversion de l’énergie',
    durationMinutes: 35,
    difficulty: 'وطني / جهوي',
    videoUrl: '',
    summaryAr:
      'بنية الساركومير، آلية التقلص العضلي (انزلاق خييطات الأكتين والميوزين بتدخل أيونات Ca²⁺ و ATP)، وطرق تجديد ATP السريعة والمتوسطة والبطيئة.',
    sections: [
      {
        headingAr: 'بنية الساركومير وآلية التقلص العضلي',
        headingFr: 'Structure du sarcomère et mécanisme de la contraction',
        bodyAr:
          'الساركومير هو الوحدة البنيوية والوظيفية للييف العضلي، محصور بين حزين Z متتاليين، ويضم خييطات دقيقة من الأكتين وسميكة من الميوزين.',
        keyPoints: [
          'أثناء التقلص: يتقارب الحزان Z، يقل طول المنطقة H والشريط الفاتح I، بينما يبقى طول الشريط الداكن A ثابتاً.',
          'تحرير Ca²⁺ من الشبكة الساركوبلازمية يُزيل حجب مواقع تثبيت رؤوس الميوزين على الأكتين فتتشكل مركبات الأكتوميوزين.',
          'حلمأة ATP تحرر الطاقة اللازمة لدوران رؤوس الميوزين وانزلاق خييطات الأكتين نحو مركز الساركومير.',
        ],
      },
      {
        headingAr: 'مسالك تجديد ATP في العضلة',
        headingFr: 'Voies de régénération de l’ATP musculaire',
        bodyAr:
          'للحفاظ على استمرارية التقلص، تجدد العضلة مخزونها المحدود من ATP عبر ثلاث طرق متكاملة حسب مدة وشدة المجهود.',
        keyPoints: [
          'مسالك لا هوائية لا لبنية سريعة: تفكك الفوسفوكرياتين (PC + ADP → C + ATP).',
          'مسلك لا هوائي لبني (تخمر لبني): سريع لكنه يسبب تراكم الحمض اللبني.',
          'مسلك هوائي (التنفس الخلوي): بطيء لكنه يضمن مردوداً طاقياً عالياً للمجهودات الطويلة.',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Sarcomère',
        ar: 'الساركومير',
        definitionAr: 'أصغر وحدة وظيفية متقلصة في اللييف العضلي، محصورة بين حزين Z.',
      },
      {
        fr: 'Secousse musculaire',
        ar: 'الرعشة العضلية',
        definitionAr: 'استجابة العضلة لإهاجة واحدة فعالة، تتكون من مرحلة الكمون والتقلص والارتخاء.',
      },
      {
        fr: 'Tétanos parfait / imparfait',
        ar: 'الكزاز التام / غير التام',
        definitionAr: 'التحام تام أو جزئي للرعشات العضلية نتيجة إهاجات متتالية بتردد مرتفع.',
      },
    ],
    didYouKnow: {
      titleAr: 'لماذا يحدث التيبس الجثثي (Rigidité cadavérique)؟',
      contentAr:
        'فك ارتباط رؤوس الميوزين عن خييطات الأكتين لحدوث الارتخاء العضلي يتطلب تثبيت جزيئة ATP جديدة؛ وعند غياب ATP بعد الوفاة تبقى المركبات مرتبطة فتتيبس العضلة.',
    },
    exercises: [
      {
        id: '2bac-atp-2-ex1',
        titleAr: 'تطبيق: التغيرات البنيوية للساركومير أثناء التقلص',
        type: 'وطني',
        questionAr:
          'اذكر العناصر التي يتناقص طولها والعنصر الذي يحافظ على طوله الثابت في الساركومير عند الانتقال من حالة الارتخاء إلى حالة التقلص، وفسر ذلك.',
        frenchKeywords: ['Sarcomère', 'Bande A', 'Bande I', 'Zone H'],
        hintAr: 'فكر في انزلاق الخييطات وليس تقصيرها الفعلي.',
        solutionSteps: [
          'العناصر التي يتقلص طولها: طول الساركومير الكلي (تقارب حزي Z)، طول الشريط الفاتح I، وطول المنطقة H.',
          'العنصر الثابت: طول الشريط الداكن A (الموافق لطول خييطات الميوزين).',
          'التفسير: لا تتقلص الخييطات في حد ذاتها بل تنزلق خييطات الأكتين الدقيقة بين خييطات الميوزين السميكة نحو مركز الساركومير.',
        ],
        finalAnswerAr: 'يتناقص طول الساركومير والشريط I والمنطقة H ويبقى الشريط A ثابتاً بسبب انزلاق خييطات الأكتين بين خييطات الميوزين.',
      },
    ],
  },
  {
    id: '2bac-gen-1',
    level: '2bac',
    track: 'ALL',
    unitId: '2bac-u2',
    unitTitleAr: 'الوحدة 2: طبيعة الخبر الوراثي وآلية تعبيره',
    unitTitleFr: "Unité 2 : Nature et expression de l'information génétique",
    unitTheme: 'biology',
    order: 3,
    titleAr: 'طبيعة الخبر الوراثي، مضاعفة ADN وآلية تعبيره',
    titleFr: 'ADN, réplication semi-conservative, transcription et traduction',
    durationMinutes: 45,
    difficulty: 'وطني / جهوي',
    videoUrl: '',
    summaryAr:
      'فهم بنية جزيئة ADN ومضاعفتها نصف المحافظة خلال الطور S، ثم مراحل التعبير الوراثي من المورثة إلى البروتين (الاستنساخ والترجمة) والعلاقة مورثة – بروتين – صفة.',
    sections: [
      {
        headingAr: 'بنية ADN والمضاعفة نصف المحافظة',
        headingFr: 'Structure de l’ADN et réplication semi-conservative',
        bodyAr:
          'يتكون ADN من لولب مضاعف من لولبين متكاملين من النيكليوتيدات (A مع T، و C مع G). خلال مرحلة السكون (طور S)، يتضاعف ADN وفق آلية نصف محافظة بواسطة أنزيم ADN polymérase.',
        keyPoints: [
          'كل جزيئة ADN بنت تحتفظ بلولب أصلي قديم ولولب جديد مُركب وفق تكامل القواعد الأزوتية.',
          'الانقسام غير المباشر (Mitose) يحافظ على نفس الخبر الوراثي والصيغة الصبغية 2n في الخليتين البنتين.',
        ],
      },
      {
        headingAr: 'من المورثة إلى البروتين: الاستنساخ والترجمة',
        headingFr: 'Transcription (noyau) et Traduction (cytoplasme)',
        bodyAr:
          'تُترجم متتالية النيكليوتيدات في ADN إلى متتالية أحماض أمينية في البروتين عبر وسيط هو ARNm (الحمض النووي الريبوزي الرسول).',
        keyPoints: [
          'الاستنساخ (Transcription) في النواة: تركيب ARNm انطلاقاً من اللولب المنسوخ لـ ADN بتدخل ARN polymérase (مع تعويض T بـ U).',
          'الترجمة (Traduction) في السيتوبلازم عبر الريبوزومات و ARNt: البداية عند الوحدة الرمزية AUG (Met)، الاستطالة، ثم النهاية عند إحدى الوحدات بدون معنى (UAA, UAG, UGA).',
          'الطفرة (Mutation) بالاستبدال أو الحذف أو الإضافة تغير متتالية الأحماض الأمينية مما قد يغير وظيفة البروتين وبالتالي الصفة الوراثية.',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Réplication semi-conservative',
        ar: 'المضاعفة نصف المحافظة',
        definitionAr: 'آلية مضاعفة ADN حيث تحصل كل جزيئة جديدة على لولب قديم ولولب حديث التكوين.',
      },
      {
        fr: 'Transcription',
        ar: 'الاستنساخ',
        definitionAr: 'تركيب جزيئة ARNm مكملة للولب المنسوخ من ADN داخل النواة.',
      },
      {
        fr: 'Traduction',
        ar: 'الترجمة',
        definitionAr: 'تحويل متتالية الوحدات الرمزية في ARNm إلى متتالية أحماض أمينية لتشكيل بروتين.',
      },
      {
        fr: 'Codon / Code génétique',
        ar: 'الوحدة الرمزية / الرمز الوراثي',
        definitionAr: 'ثلاثية نيكليوتيدات في ARNm تقابل حمضاً أمينياً محدداً أو إشارة توقف.',
      },
    ],
    didYouKnow: {
      titleAr: 'قاعدة ذهبية في تمارين الامتحان الوطني',
      contentAr:
        'عند مقارنة حليل عادي وحليل طافر في الامتحان الوطني: استخرج أولاً سلسلة ARNm لكل حليل، ثم السلسلة الببتيدية الموافقة، وحدد بالضبط رقم النيكليوتيد ونوع الطفرة (استبدال، حذف، إضافة) لتأمين العلامة الكاملة.',
    },
    exercises: [
      {
        id: '2bac-gen-1-ex1',
        titleAr: 'تمرين وطني: استخراج ARNm وتحديد نوع الطفرة',
        type: 'وطني',
        questionAr:
          'نعتبر قطعة اللولب المنسوخ لـ ADN لحليل عادي: 3\'-TAC-GGA-CTT-ATT-5\'. حدثت طفرة استبدال في الثلاثية الثالثة فتحولت CTT إلى CAT. أعط متتالية ARNm للقطعة العادية والقطعة الطافرة، ووضح أثر الطفرة.',
        frenchKeywords: ['Brin transcrit', 'ARNm', 'Mutation par substitution', 'Codon'],
        hintAr: 'تذكر قاعدة التكامل عند الاستنساخ: A→U ، T→A ، C→G ، G→C.',
        solutionSteps: [
          'قطعة ARNm العادية: 5\'-AUG-CCU-GAA-UAA-3\' (ملاحظة: UAA وحدة رمزية بدون معنى / توقف).',
          'قطعة ARNm الطافرة: 5\'-AUG-CCU-GUA-UAA-3\'.',
          'أثر الطفرة: تحول الوحدة الرمزية GAA (التي ترمز للحمض الأميني Glu) إلى GUA (التي ترمز للحمض الأميني Val)، وهي طفرة استبدال مغلوطة المعنى تغير حمضاً أمينياً واحداً في البروتين.',
        ],
        finalAnswerAr: 'ARNm العادي: AUG-CCU-GAA-UAA | الطافر: AUG-CCU-GUA-UAA؛ طفرة استبدال أدت إلى تعويض الحمض الأميني Glu بـ Val.',
      },
    ],
  },
  {
    id: '2bac-svt-mendel',
    level: '2bac',
    track: 'SVT',
    unitId: '2bac-u3-svt',
    unitTitleAr: 'الوحدة 3 (SVT): نقل الخبر الوراثي والقوانين الإحصائية',
    unitTitleFr: 'Unité 3 (SVT) : Méiose et lois statistiques de la transmission',
    unitTheme: 'biology',
    order: 4,
    titleAr: 'الانقسام الاختزالي، التخليط الصبغي، والقوانين الإحصائية لماندل',
    titleFr: 'Méiose, brassages chromosomiques et lois de Mendel (SVT)',
    durationMinutes: 45,
    difficulty: 'وطني / جهوي',
    videoUrl: '',
    summaryAr:
      'درس خاص بمسلك SVT: فهم دوري الانقسام الاختزالي والإخصاب في ثبات الصيغة الصبغية وتنوع الأمشاج (التخليط الضمصبغي والبيصبغي)، وتفسير نتائج التزاوجات في الهجونة الأحادية والثنائية.',
    sections: [
      {
        headingAr: 'التخليط الصبغي أثناء الانقسام الاختزالي',
        headingFr: 'Brassage intrachromosomique et interchromosomique',
        bodyAr:
          'يُنتج الانقسام الاختزالي (Méiose) أمشاجاً أحادية الصيغة الصبغية (n) متنوعة وراثياً بفضل آليتين متكاملتين.',
        keyPoints: [
          'التخليط الضمصبغي (Crossing-over) يحدث في الطور التمهيدي I عبر تبادل قطع صبغية بين الصبغيات المتماثلة.',
          'التخليط البيصبغي يحدث في الطور الانفصالي I عبر الهجرة العشوائية والمستقلة للصبغيات المتماثلة نحو القطبين.',
        ],
      },
      {
        headingAr: 'تحليل نتائج الهجونة الثنائية (Dihybridisme)',
        headingFr: 'Gènes indépendants vs gènes liés (Test-cross)',
        bodyAr:
          'يمكّن التزاوج الاختباري (Test-cross: F1 × ثنائي التنحي) من التحقق فوراً من استقلالية أو ارتباط المورثتين.',
        keyPoints: [
          'نسب التزاوج الاختباري 25% لكل مظهر خارجي (4 مظاهر متساوية) ← المورثتان مستقلتان (Gènes indépendants).',
          'نسب الأبوية أكبر بكثير من النسب جديدة التركيب (P >> R) ← المورثتان مرتبطتان مع حدوث عبور صبغي، والمسافة بينهما تُقاس بالسنتيمورغان (cM = %R).',
          'إذا اختلفت نتائج التزاوج العكسي أو تباينت النسب بين الذكور والإناث ← المورثة محمولة على صبغي جنسي (X).',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Brassage intrachromosomique',
        ar: 'التخليط الضمصبغي (العبور)',
        definitionAr: 'تبادل قطع صبغية بين صبغيين متماثلين خلال الطور التمهيدي I للانقسام الاختزالي.',
      },
      {
        fr: 'Test-cross (Croisement test)',
        ar: 'التزاوج الاختباري',
        definitionAr: 'تزاوج فرد هجين F1 مع فرد متشابه الاقتران متنحي لتحديد أنواع ونسب الأمشاج المنتجة من طرف F1.',
      },
      {
        fr: 'Centimorgan (cM)',
        ar: 'السنتيمورغان',
        definitionAr: 'وحدة قياس المسافة بين مورثتين مرتبطتين على نفس الصبغي، حيث 1% من المظاهر جديدة التركيب يساوي 1 cM.',
      },
    ],
    didYouKnow: {
      titleAr: 'مفتاح حل تمارين القوانين الإحصائية في الوطني',
      contentAr:
        'تحقق دائماً من 4 أسئلة بالترتيب: 1) هل F1 متجانس؟ (قانون ماندل الأول)، 2) ما العلاقة بين الحليلات (سيادة تامة، تساوي السيادة، مورثة مميتة)؟، 3) هل المورثة مرتبطة بالجنس؟، 4) هل المورثتان مستقلتان أم مرتبطتان؟',
    },
    exercises: [
      {
        id: '2bac-svt-mendel-ex1',
        titleAr: 'تطبيق وطني: حساب المسافة بين مورثتين مرتبطتين',
        type: 'وطني',
        questionAr:
          'أعطى تزاوج اختباري لذبابة الخل النتائج التالية: 410 ذبابات بمظهر أبوي 1، 410 بمظهر أبوي 2، 90 بمظهر جديد التركيب 1، و90 بمظهر جديد التركيب 2 (المجموع 1000). استنتج تموضع المورثتين واحسب المسافة بينهما.',
        frenchKeywords: ['Gènes liés', 'Crossing-over', 'Distance génétique (cM)'],
        hintAr: 'احسب نسبة المظاهر الأبوية ونسبة المظاهر جديدة التركيب من المجموع (1000).',
        solutionSteps: [
          'نسبة المظاهر الأبوية: (410 + 410) / 1000 = 82%، ونسبة المظاهر جديدة التركيب: (90 + 90) / 1000 = 18%.',
          'بما أن نسبة المظاهر الأبوية أكبر بكثير من جديدة التركيب (82% >> 18%)، فالمورثتان مرتبطتان (Gènes liés) مع حدوث تخليط ضمصبغي (Crossing-over).',
          'المسافة بين المورثتين تساوي نسبة المظاهر جديدة التركيب: d = 18 cM.',
        ],
        finalAnswerAr: 'المورثتان مرتبطتان وتفصلهما مسافة 18 cM (سنتيمورغان).',
      },
    ],
  },
  {
    id: '2bac-pc-poll',
    level: '2bac',
    track: 'PC',
    unitId: '2bac-u3-pc',
    unitTitleAr: 'الوحدة 3 (PC): استعمال المواد العضوية وغير العضوية',
    unitTitleFr: 'Unité 3 (PC) : Utilisation des matières organiques et inorganiques',
    unitTheme: 'ecology',
    order: 4,
    titleAr: 'النفايات المنزلية والتلوث الناتج عن استهلاك المواد الطاقية',
    titleFr: 'Ordures ménagères, valorisation et pollution environnementale (PC)',
    durationMinutes: 35,
    difficulty: 'وطني / جهوي',
    videoUrl: '',
    summaryAr:
      'درس خاص بمسلك PC: تقنيات تدبير وتثمين النفايات المنزلية (إنتاج السماد العضوي، البيوغاز، الترميد)، ومظاهر التلوث الجوي والمائي (الاحتباس الحراري، ثقب الأوزون، التخاصب، والأمطار الحمضية).',
    sections: [
      {
        headingAr: 'تدبير وتثمين النفايات المنزلية',
        headingFr: 'Tri sélectif et valorisation des déchets ménagers',
        bodyAr:
          'تُعد النفايات المنزلية ثروة اقتصادية وطاقية إذا تم فرزها وتثمينها بطرق بيئية مستدامة بدلاً من المطارح العشوائية المنتجة لليكسيفيا (Lixiviat).',
        keyPoints: [
          'إنتاج السماد العضوي (Compostage): تفكيك هوائي للمادة العضوية بواسطة متعديات مجهرية.',
          'إنتاج غاز الميثان (Méthanisation): تخمر لا هوائي ينتج البيوغاز (CH₄) المستعمل لتوليد الكهرباء والتدفئة.',
          'الترميد (Incinération): حرق النفايات في أفران خاصة لإنتاج الطاقة الحرارية والكهربائية وتقليص حجمها بنسبة 90%.',
        ],
      },
      {
        headingAr: 'التلوث البيئي ومؤشرات جودة المياه',
        headingFr: 'Effet de serre, eutrophisation et paramètres DBO5 / DCO',
        bodyAr:
          'يؤدي الاستعمال المفرط للطاقات الأحفورية والمبيدات إلى اختلال التوازنات البيئية وتدهور جودة الهواء والمياه والتربة.',
        keyPoints: [
          'الاحتباس الحراري (Effet de serre): ارتفاع تركز غازات CO₂ و CH₄ و N₂O يرفع درجة حرارة الأرض.',
          'التخاصب (Eutrophisation): إغناء المياه بالنترات والفوسفاط يسبب تكاثر الطحالب وحجب الضوء وموت الكائنات الهوائية.',
          'الطلب البيولوجي على الأكسجين DBO5 والطلب الكيميائي DCO: كلما ارتفعت قيمتهما دلّ ذلك على ارتفاع تلوث المياه بالمادة العضوية.',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Lixiviat',
        ar: 'الليكسيفيا (عصارة النفايات)',
        definitionAr: 'سائل سام ناتج عن تسرب مياه الأمطار عبر النفايات يهدد الفرشة المائية الباطنية.',
      },
      {
        fr: 'Eutrophisation',
        ar: 'ظاهرة التخاصب',
        definitionAr: 'تكاثر مفرط للطحالب في البحيرات بسبب الفوسفاط والنترات يؤدي إلى نقص O₂ وموت الأسماك.',
      },
      {
        fr: 'DBO5',
        ar: 'الطلب البيولوجي على الأكسجين في 5 أيام',
        definitionAr: 'كمية O₂ المستهلكة من طرف المتعديات المجهرية لهدم المادة العضوية في لتر ماء خلال 5 أيام.',
      },
    ],
    didYouKnow: {
      titleAr: 'محطة نور ورزازات والطاقات البديلة بالمغرب',
      contentAr:
        'يُعتبر مركب نور للطاقة الشمسية بورزازات من أكبر المحطات الحرارية الشمسية في العالم، ويُمثل نموذجاً عملياً للانتقال نحو الطاقات المتجددة لتقليص انبعاثات CO₂.',
      moroccanContext: 'المغرب — مركب نور ورزازات للطاقة الشمسية',
    },
    exercises: [
      {
        id: '2bac-pc-poll-ex1',
        titleAr: 'تمرين وطني PC: تقييم جودة مياه نهر انطلاقاً من DBO5 و O₂',
        type: 'وطني',
        questionAr:
          'أظهرت قياسات جودة المياه في محطة نهرية قريبة من مصنع غذائي ارتفاعاً كبيراً في DBO5 (من 3 إلى 48 mg/L) وانخفاضاً حاداً في O₂ المذاب (من 9 إلى 1.8 mg/L). فسر العلاقة بين هاتين القيمتين.',
        frenchKeywords: ['DBO5', 'Matière organique', 'Bactéries aérobies', 'Oxygène dissous'],
        hintAr: 'اربط بين طرح المادة العضوية وتكاثر البكتيريا الهوائية المستهلكة لـ O₂.',
        solutionSteps: [
          'طرح المصنع الغذائي لمياه غنية بالمادة العضوية أدى إلى ارتفاع كبير في الطلب البيولوجي على الأكسجين (DBO5 = 48 mg/L).',
          'تكاثرت البكتيريا الهوائية المحللة للمادة العضوية بشكل مكثف، مما استنزف الأكسجين المذاب في الماء (انخفض إلى 1.8 mg/L).',
        ],
        finalAnswerAr: 'تلوث المياه بالمادة العضوية حفز تكاثر البكتيريا الهوائية، ما رفع DBO5 واستنزف الأكسجين المذاب وهدد الحياة المائية.',
      },
    ],
  },
  {
    id: '2bac-geo-1',
    level: '2bac',
    track: 'ALL',
    unitId: '2bac-u4',
    unitTitleAr: 'الوحدة الأخيرة: الظواهر الجيولوجية المصاحبة لنشوء السلاسل الجبلية',
    unitTitleFr: 'Unité finale : Formation des chaînes de montagnes et tectonique des plaques',
    unitTheme: 'geology',
    order: 5,
    titleAr: 'السلاسل الجبلية الحديثة، التحول والكرانيتية وعلاقتها بتكتونية الصفائح',
    titleFr: 'Chaînes de subduction, obduction, collision et métamorphisme',
    durationMinutes: 45,
    difficulty: 'وطني / جهوي',
    videoUrl: '',
    summaryAr:
      'تحديد المميزات البنيوية والصخرية لسلاسل الطمر والطفو والاصطدام، وفهم ظاهرة التحول (Métamorphisme) وسلاسل السحنات والكرانيتية الأناتيكتية.',
    sections: [
      {
        headingAr: 'أنواع السلاسل الجبلية الحديثة في مناطق التقارب',
        headingFr: 'Subduction, obduction et collision continentale',
        bodyAr:
          'تنشأ السلاسل الجبلية الحديثة على حدود الصفائح المتقاربة نتيجة القوى الانضغاطية (Forces compressives) التي تؤدي إلى تقصير وزيادة سمك الغلاف الصخري.',
        keyPoints: [
          'سلاسل الطمر (Subduction — مثل الأنديز): انغراز غلاف صخري محيطي كثيف تحت غلاف قاري، حفرة محيطية، بركانية أنديزيتية، ومستوى بينيوف (Plan de Benioff).',
          'سلاسل الطفو (Obduction — مثل جبال عُمان): زحف جزء من الغلاف الصخري المحيطي فوق القارة مكوناً المركب الأوفيوليتي (Complexe ophiolitique).',
          'سلاسل الاصطدام (Collision — مثل الهيمالايا والألب): تقارب قارتين بعد اختفاء محيط قديم، وجود سدامات وطيات وفوالق معكوسة وأوفيوليت شاهد على المحيط المختفي.',
        ],
      },
      {
        headingAr: 'التحول والكرانيتية المصاحبة لتشكل السلاسل الجبلية',
        headingFr: 'Métamorphisme régional et granitisation d’anatexie',
        bodyAr:
          'التحول هو تغير البنية والتركيب العيداني لصخرة في الحالة الصلبة تحت تأثير ارتفاع الضغط (P) ودرجة الحرارة (T).',
        keyPoints: [
          'التحول الدينامي (ضغط مرتفع وحرارة منخفضة — سحنة الشيست الأزرق والإكلوجيت) يميز مناطق الطمر.',
          'التحول الدينامي الحراري (ضغط وحرارة مرتفعان: شيست → ميكاشيست → غنايس) يميز مناطق الاصطدام.',
          'عند بلوغ شروط الانصهار الجزئي (Anatexie) للغنايس تتشكل الميغماتيت ثم الكرانيت الأناتيكتي.',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Complexe ophiolitique',
        ar: 'المركب الأوفيوليتي',
        definitionAr: 'قطعة من الغلاف الصخري المحيطي (بريدوتيت، غابرو، بازلت وسادي) موجودة فوق القارة، تشهد على وجود محيط قديم.',
      },
      {
        fr: 'Métamorphisme',
        ar: 'التحول',
        definitionAr: 'تحول عيداني وبنيوي لصخرة في الحالة الصلبة بسبب تغير ظروف الضغط والحرارة.',
      },
      {
        fr: 'Andésite',
        ar: 'الأنديزيت',
        definitionAr: 'صخرة بركانية ذات بنية ميكروليتية مميزة لمناطق الطمر ناتجة عن الانصهار الجزئي للبريدوتيت المميه.',
      },
      {
        fr: 'Anatexie',
        ar: 'الأناتيكتية (الانصهار الجزئي)',
        definitionAr: 'الانصهار الجزئي لصخور قارية متحولة (غنايس) في العمق مما يؤدي إلى تشكل صهارة كرانيتية.',
      },
    ],
    didYouKnow: {
      titleAr: 'سلسلة جبال الريف والأطلس الكبير بالمغرب',
      contentAr:
        'تُعد جبال الريف شمال المغرب جزءاً من سلسلة الاصطدام الألبية الناتجة عن تقارب الصفيحة الإفريقية والصفيحة الأوراسية، وتضم بنيات تكتونية نموذجية من السدامات والطيات والفوالق المعكوسة.',
      moroccanContext: 'المغرب — جبال الريف والأطلس الكبير',
    },
    exercises: [
      {
        id: '2bac-geo-1-ex1',
        titleAr: 'تمرين وطني: استنتاج نوع السلسلة الجبلية من المؤشرات الصخرية',
        type: 'وطني',
        questionAr:
          'في منطقة جبلية حديثة، تم رصد تواجد المركب الأوفيوليتي، فوالق معكوسة وسدامات (Nappes de charriage)، وصخور متحولة من سحنة الشيست الأزرق والإكلوجيت تليها صخور الغنايس. استنتج التاريخ التكتوني لتشكل هذه السلسلة.',
        frenchKeywords: ['Subduction', 'Collision', 'Complexe ophiolitique', 'Schiste bleu', 'Éclogite'],
        hintAr: 'سحنة الشيست الأزرق والإكلوجيت تدل على طمر قديم، والأوفيوليت والسدامات تدل على إغلاق محيط وحدوث اصطدام.',
        solutionSteps: [
          'وجود صخور الشيست الأزرق والإكلوجيت (ضغط مرتفع وحرارة منخفضة) يشهد على حدوث ظاهرة الطمر (Subduction) للغلاف الصخري المحيطي.',
          'وجود المركب الأوفيوليتي يشهد على انغلاق محيط قديم وطَفو جزء من الغلاف المحيطي.',
          'وجود السدامات والفوالق المعكوسة وصخور الغنايس يشهد على اصطدام قاري (Collision) مصحوب بتحول دينامي حراري.',
        ],
        finalAnswerAr: 'هي سلسلة اصطدام (Chaîne de collision) مسبوقة بطمر محيطي ثم انغلاق المحيط القديم.',
      },
    ],
  },
];
