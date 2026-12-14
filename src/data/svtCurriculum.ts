export type LevelId = 'tc' | '1bac' | '2bac';
export type SubjectId = 'SVT' | 'PC';
export type Model3DType = 'geology' | 'dna' | 'cell' | 'atom' | 'wave' | 'circuit' | 'ecosystem';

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

export interface RecommendedChannelHint {
  channelName: string;
  titleAr: string;
  searchQuery: string;
  durationHint: string;
  focusTag: string;
}

export interface Lesson {
  id: string;
  level: LevelId;
  subject: SubjectId;
  unitId: string;
  unitTitleAr: string;
  unitTitleFr: string;
  model3d: Model3DType;
  modelCaptionAr: string;
  modelCaptionFr: string;
  order: number;
  titleAr: string;
  titleFr: string;
  durationMinutes: number;
  difficulty: 'أساسي' | 'متوسط' | 'وطني / جهوي';
  summaryAr: string;
  summarySheetPoints: string[];
  sections: LessonSection[];
  glossary: GlossaryItem[];
  didYouKnow: {
    titleAr: string;
    contentAr: string;
    moroccanContext?: string;
  };
  exercises: ExerciseItem[];
  curatedVideoHints: RecommendedChannelHint[];
}

export interface LevelMeta {
  id: LevelId;
  titleAr: string;
  shortAr: string;
  titleFr: string;
  descriptionAr: string;
}

export const LEVELS_META: LevelMeta[] = [
  {
    id: 'tc',
    titleAr: 'الجذع المشترك العلمي',
    shortAr: 'الجذع المشترك',
    titleFr: 'Tronc Commun Scientifique (TCS BIOF)',
    descriptionAr:
      'الأساس المتين في علم البيئة والتوالد النباتي (SVT) إلى جانب التجاذب الكوني، النموذج الذري، والمول (PC).',
  },
  {
    id: '1bac',
    titleAr: 'الأولى باكالوريا علوم',
    shortAr: 'الأولى باك',
    titleFr: '1ère Année Bac Sciences (1BAC BIOF)',
    descriptionAr:
      'الظواهر الجيولوجية الخارجية والخريطة الجيولوجية والتركيب الضوئي (SVT)، والشغل والطاقة والمواصلة والأكسدة-اختزال (PC).',
  },
  {
    id: '2bac',
    titleAr: 'الثانية باكالوريا — SVT و PC',
    shortAr: 'الثانية باك',
    titleFr: '2ème Année Bac — SVT & PC (BIOF)',
    descriptionAr:
      'إعداد شامل للامتحان الوطني: التنفس والخبر الوراثي وتكتونية الصفائح (SVT)، والموجات والنووي والدارات RC/RLC (PC).',
  },
];

export const SCIENCE_CURRICULUM: Lesson[] = [
  // =========================================================================
  // TRONC COMMUN SCIENTIFIQUE (الجذع المشترك العلمي)
  // =========================================================================
  {
    id: 'tc-svt-eco',
    level: 'tc',
    subject: 'SVT',
    unitId: 'tc-svt-u1',
    unitTitleAr: 'الوحدة 1 (SVT): علم البيئة',
    unitTitleFr: "Unité 1 (SVT) : L'écologie",
    model3d: 'ecosystem',
    modelCaptionAr: 'نموذج ثلاثي الأبعاد للتطبق العمودي للغابة وطبقات التربة (الأطلس المتوسط)',
    modelCaptionFr: 'Modèle 3D : Stratification verticale forestière et horizons du sol',
    order: 1,
    titleAr: 'الخرجة الإيكولوجية، العوامل البيئية وتدفق الطاقة',
    titleFr: "Sortie écologique, facteurs édaphiques/climatiques et flux d'énergie",
    durationMinutes: 30,
    difficulty: 'أساسي',
    summaryAr:
      'إتقان تقنيات الجرد الميداني (التربيع والمساحة الدنيا)، دراسة خصائص التربة والأخطوط المطر-حراري لـ Bagnouls-Gaussen و Emberger، وتتبع انتقال المادة والطاقة في السلاسل الغذائية.',
    summarySheetPoints: [
      'المساحة الدنيا للجرد (Aire minimale) تُحدد بتقنية التربيع حتى يستقر عدد الأنواع النباتية.',
      'معامل التردد F = (n / N) × 100؛ منحنى أحادي المنوال يعني وسطاً متجانساً.',
      'فترة الجفاف في الأخطوط المطر-حراري تتحقق عندما يكون P ≤ 2T.',
      'الحاصل المطر-حراري لأمبيرجي: Q2 = 2000·P / (M² - m²) بدرجات الكلفن.',
      'المنتجون اليخضوريون يحولون الطاقة الضوئية إلى مادة عضوية تنتقل عبر المستهلكين والمحللين.',
    ],
    sections: [
      {
        headingAr: 'التقنيات الميدانية والتطبق العمودي',
        headingFr: 'Quadrillage, aire minimale et stratification verticale',
        bodyAr:
          'تتوزع النباتات عمودياً حسب طولها وحاجتها للإضاءة في خمس طبقات: الشجرية، الشجيرية، العشبية، الحزازية، والتحت أرضية. ونحسب معامل التردد F لتحديد الأنواع المميزة للوسط.',
        keyPoints: [
          'الحميلة البيئية (Écosystème) = المحيا الفيزيائي (Biotope) + العشيرة الإحيائية (Biocénose).',
          'الأنواع ذات التردد F ≥ 80% (الفئة V) هي الأنواع المميزة للوسط الطبيعي.',
        ],
      },
      {
        headingAr: 'العوامل التربوية والمناخية وتوزيع النباتات بالمغرب',
        headingFr: "Facteurs édaphiques et climagramme d'Emberger",
        bodyAr:
          'تتحكم طبيعة التربة (القوام، النفاذية، الحموضة pH) والمناخ في توزيع الغابات المغربية؛ فالبلوط الفليني نافر للكلس (Calcifuge)، بينما يتطلب الأرز الأطلسي طابقاً رطباً بشتاء بارد.',
        keyPoints: [
          'قاعدة الجفاف: P ≤ 2T على الأخطوط المطر-حراري (Diagramme ombrothermique).',
          'الطوابق البيومناخية: رطب، شبه رطب، شبه جاف، جاف، وصحراوي.',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Écosystème',
        ar: 'الحميلة البيئية',
        definitionAr: 'وحدة بيئية تتكون من المحيا (الوسط الفيزيائي) والعشيرة الإحيائية والتفاعلات بينهما.',
      },
      {
        fr: 'Aire minimale',
        ar: 'المساحة الدنيا للجرد',
        definitionAr: 'أصغر مساحة تضم أغلب الأنواع النباتية الممثلة لوسط طبيعي معين.',
      },
      {
        fr: 'Plante calcifuge',
        ar: 'نبات نافر للكلس',
        definitionAr: 'نبات لا ينمو في التربة الكلسية مثل البلوط الفليني في غابة المعمورة.',
      },
      {
        fr: 'Diagramme ombrothermique',
        ar: 'الأخطوط المطر-حراري',
        definitionAr: 'تمثيل بياني يربط التساقطات P بالحرارة T بسلم P = 2T لتحديد أشهر الجفاف.',
      },
    ],
    didYouKnow: {
      titleAr: 'التنوع البيومناخي الفريد في المغرب',
      contentAr:
        'يضم المغرب جميع الطوابق البيومناخية لـ Emberger من الرطب البارد في إفران والأطلس المتوسط إلى الصحراوي الحار في الجنوب، مما يفسر غنى غطائه النباتي (الأرز، الأركان، البلوط الفليني).',
      moroccanContext: 'غابة المعمورة والأطلس المتوسط',
    },
    exercises: [
      {
        id: 'tc-svt-eco-ex1',
        titleAr: 'تطبيق: حساب معامل التردد وتحديد فترة الجفاف',
        type: 'تطبيقي',
        questionAr:
          'في دراسة لمحطة مناخية، بلغت الحرارة المتوسطة لشهر غشت T = 28°C والتساقطات P = 6 mm. هل هذا الشهر جاف؟ كما وُجد شجر الأرز في 4 جرود من أصل 5، احسب تردده F.',
        frenchKeywords: ['Diagramme ombrothermique', 'P ≤ 2T', 'Indice de fréquence'],
        hintAr: 'قارن P مع 2T، واحسب F = (n/N) × 100.',
        solutionSteps: [
          'نحسب 2T = 2 × 28 = 56. بما أن P = 6 mm أصغر من 56 (P ≤ 2T)، فإن شهر غشت شهر جاف.',
          'معامل التردد لشجر الأرز: F = (4 / 5) × 100 = 80% ← ينتمي للفئة V، فهو نوع مميز للوسط.',
        ],
        finalAnswerAr: 'شهر غشت جاف لأن P ≤ 2T، وتردد شجر الأرز هو 80% (نوع مميز).',
      },
    ],
    curatedVideoHints: [
      {
        channelName: 'YOUSVT',
        titleAr: 'شرح درس الخرجة الإيكولوجية والعوامل المناخية — الجذع المشترك BIOF',
        searchQuery: 'YOUSVT Tronc Commun sortie ecologique facteurs climatiques Emberger',
        durationHint: '18 د',
        focusTag: 'شرح كامل BIOF',
      },
      {
        channelName: 'SVT FAB',
        titleAr: 'تمارين محلولة في الأخطوط المطر-حراري وحاصل أمبيرجي Q2',
        searchQuery: 'SVT Tronc commun BIOF diagramme ombrothermique quotient Emberger exercices',
        durationHint: '14 د',
        focusTag: 'تمارين تطبيقية',
      },
    ],
  },
  {
    id: 'tc-pc-grav',
    level: 'tc',
    subject: 'PC',
    unitId: 'tc-pc-u1',
    unitTitleAr: 'الوحدة 1 (PC): الميكانيك — التجاذب الكوني والحركة',
    unitTitleFr: 'Unité 1 (PC) : Mécanique — Gravitation universelle et mouvement',
    model3d: 'atom',
    modelCaptionAr: 'نموذج ثلاثي الأبعاد للحركة المدارية وقوة التجاذب المركزية',
    modelCaptionFr: 'Modèle 3D : Trajectoire orbitale et force centrale attractive',
    order: 2,
    titleAr: 'التجاذب الكوني، السرعة، ومبدأ القصور',
    titleFr: "La gravitation universelle, mouvement et principe d'inertie",
    durationMinutes: 30,
    difficulty: 'أساسي',
    summaryAr:
      'فهم قانون نيوتن للتجاذب الكوني، العلاقة بين الوزن وقوة الجاذبية، نسبية الحركة وحساب السرعة المتوسطة واللحظية، وتطبيق مبدأ القصور.',
    summarySheetPoints: [
      'شدة قوة التجاذب الكوني: F = G · (mA · mB) / d² حيث G = 6.67 × 10⁻¹¹ N·m²·kg⁻².',
      'شدة الثقالة على ارتفاع h من سطح الأرض: g(h) = G · MT / (RT + h)².',
      'الوزن P = m · g يُساوي قوة التجاذب المطبقة من طرف الأرض على الجسم.',
      'مبدأ القصور (Principe d’inertie): في معلم غاليلي، إذا كان مجموع القوى منعدماً فإن مركز القصور G يكون ساكناً أو في حركة مستقيمية منتظمة.',
    ],
    sections: [
      {
        headingAr: 'قانون التجاذب الكوني لنيوتن وتغير شدة الثقالة',
        headingFr: 'Loi de gravitation universelle et intensité de pesanteur',
        bodyAr:
          'يتجاذب كل جسمين ماديين ذوي كتلتين mA و mB بقوتين متقابلتين لهما نفس الشدة تتناسب طردياً مع جداء الكتلتين وعكسياً مع مربع المسافة بين مركزيهما.',
        keyPoints: [
          'العلاقة بين الثقالة على سطح الأرض g0 وعلى ارتفاع h: g(h) = g0 · [RT / (RT + h)]².',
          'الكتلة m مقدار ثابت لا يتغير بالمكان، بينما الوزن P يتغير حسب الارتفاع والكوكب.',
        ],
      },
      {
        headingAr: 'نسبية الحركة ومبدأ القصور',
        headingFr: "Relativité du mouvement et principe d'inertie",
        bodyAr:
          'لوصف حركة جسم يجب اختيار جسم مرجعي (Référentiel) ومعلم فضاء وزمن. تحدد طبيعة المسار والسرعة نوع الحركة (مستقيمية منتظمة، متسارعة، أو متباطئة).',
        keyPoints: [
          'السرعة اللحظية في النقطة Mi: Vi = (Mi-1 Mi+1) / (2τ).',
          'عندما يكون ∑F = 0 فإن متجهة السرعة VG تبقى ثابتة (مبدأ القصور).',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Gravitation universelle',
        ar: 'التجاذب الكوني',
        definitionAr: 'تأثير بيني تجاذبي عن بعد بين جميع الأجسام ذات الكتلة في الكون.',
      },
      {
        fr: 'Intensité de pesanteur (g)',
        ar: 'شدة الثقالة',
        definitionAr: 'مقدار فيزيائي وحدته N/kg يتناقص كلما ارتفعنا عن سطح الأرض.',
      },
      {
        fr: "Principe d'inertie",
        ar: 'مبدأ القصور',
        definitionAr: 'كل جسم معزول أو شبه معزول ميكانيكياً يحافظ على سكونه أو حركته المستقيمية المنتظمة.',
      },
      {
        fr: 'Référentiel',
        ar: 'الجسم المرجعي',
        definitionAr: 'جسم صلب يُنسب إليه موضع وحركة الأجسام الأخرى.',
      },
    ],
    didYouKnow: {
      titleAr: 'القمر الاصطناعي المغربي محمد السادس A و B',
      contentAr:
        'يدور القمران الاصطناعيان المغربيان على ارتفاع يقارب 695 km فوق سطح الأرض، وتنخفض شدة الثقالة في مدارهما بنسبة تقارب 19% مقارنة بسطح الأرض وفق قانون التجاذب الكوني.',
      moroccanContext: 'البرنامج الفضائي المغربي لرصد الأرض',
    },
    exercises: [
      {
        id: 'tc-pc-grav-ex1',
        titleAr: 'تطبيق: حساب شدة الثقالة على ارتفاع h من سطح الأرض',
        type: 'تطبيقي',
        questionAr:
          'نعتبر قمراً اصطناعياً يدور على ارتفاع h = RT (يساوي شعاع الأرض). علماً أن شدة الثقالة على سطح الأرض g0 = 9.8 N/kg، احسب شدة الثقالة g(h) في مدار القمر الاصطناعي.',
        frenchKeywords: ['Intensité de pesanteur', 'Altitude h', 'Rayon terrestre RT'],
        hintAr: 'استعمل العلاقة g(h) = g0 · (RT / (RT + h))² وعوّض h بـ RT.',
        solutionSteps: [
          'نعلم أن: g(h) = g0 × [RT / (RT + h)]².',
          'بما أن h = RT، فإن RT + h = 2·RT، ومنه النسبة RT / (2·RT) = 1/2.',
          'إذن g(h) = 9.8 × (1/2)² = 9.8 / 4 = 2.45 N/kg.',
        ],
        finalAnswerAr: 'شدة الثقالة على ارتفاع يساوي شعاع الأرض هي g(h) = 2.45 N/kg.',
      },
    ],
    curatedVideoHints: [
      {
        channelName: 'Prof Adrdour',
        titleAr: 'درس التجاذب الكوني La gravitation universelle — الجذع المشترك BIOF',
        searchQuery: 'Tronc commun BIOF physique la gravitation universelle cours exercices',
        durationHint: '22 د',
        focusTag: 'شرح + تمارين PC',
      },
      {
        channelName: 'Top Physique Chimie',
        titleAr: 'مبدأ القصور Principe d’inertie مع تمارين الفروض',
        searchQuery: 'Tronc commun BIOF principe d inertie exercices corriges physique',
        durationHint: '16 د',
        focusTag: 'تحضير للفرض',
      },
    ],
  },
  {
    id: 'tc-pc-mole',
    level: 'tc',
    subject: 'PC',
    unitId: 'tc-pc-u2',
    unitTitleAr: 'الوحدة 2 (PC): الكيمياء — بنية الذرة وكمية المادة',
    unitTitleFr: "Unité 2 (PC) : Chimie — Modèle de l'atome et la mole",
    model3d: 'atom',
    modelCaptionAr: 'نموذج ثلاثي الأبعاد للذرة: النواة (بروتونات ونيوترونات) وطبقات الإلكترونات K, L, M',
    modelCaptionFr: "Modèle 3D : Structure atomique (noyau et couches électroniques K, L, M)",
    order: 3,
    titleAr: 'النموذج الذري، التوزيع الإلكتروني، وكمية المادة (المول)',
    titleFr: "Modèle de l'atome, répartition électronique et quantité de matière",
    durationMinutes: 30,
    difficulty: 'أساسي',
    summaryAr:
      'فهم مكونات الذرة (العدد الذري Z وعدد النويات A)، قواعد التوزيع الإلكتروني على الطبقات K و L و M، وإتقان حساب كمية المادة n والتركيز المولي C.',
    summarySheetPoints: [
      'الذرة متعادلة كهربائياً: عدد الإلكترونات = عدد البروتونات = Z، وعدد النيوترونات N = A - Z.',
      'التوزيع الإلكتروني: الطبقة K تتسع لـ 2 إلكترون، و L لـ 8، و M لـ 8 (إلى غاية Z=18).',
      'كمية المادة: n = N / NA = m / M = V / Vm (حيث NA = 6.02 × 10²³ mol⁻¹).',
      'التركيز المولي لمحلول: C = n / V، وعلاقة التخفيف: Ci · Vi = Cf · Vf.',
    ],
    sections: [
      {
        headingAr: 'بنية الذرة والتوزيع الإلكتروني',
        headingFr: 'Noyau, électrons et structure électronique',
        bodyAr:
          'تتركز كتلة الذرة في نواتها الموجبة المكونة من بروتونات ونيوترونات، وتدور حولها سحابة إلكترونية سالبة. تحدد إلكترونات الطبقة الخارجية التكافؤ والروابط الكيميائية للذرة.',
        keyPoints: [
          'النظائر (Isotopes) هي ذرات لها نفس العدد الذري Z وتختلف في عدد النويات A.',
          'قاعدة الثنائية (Duet) والثمانية (Octet) تفسر تحول الذرات إلى أيونات مستقرة.',
        ],
      },
      {
        headingAr: 'المول، الكتلة المولية، والتركيز المولي',
        headingFr: 'La mole, masse molaire et concentration molaire',
        bodyAr:
          'المول هو وحدة قياس كمية المادة ويحتوي دائماً على عدد أفوكادرو NA من الدقائق (ذرات، جزيئات، أو أيونات).',
        keyPoints: [
          'للأجسام الصلبة والسائلة: n = m / M = (ρ · V) / M.',
          'للغازات في ظروف معلومة للحجم المولي Vm: n = Vgaz / Vm.',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Numéro atomique (Z)',
        ar: 'العدد الذري',
        definitionAr: 'عدد البروتونات في نواة الذرة وهو الذي يميز العنصر الكيميائي.',
      },
      {
        fr: 'La mole (mol)',
        ar: 'المول',
        definitionAr: 'كمية مادة تضم 6.02 × 10²³ دقيقة متماثلة (ثابتة أفوكادرو NA).',
      },
      {
        fr: 'Masse molaire (M)',
        ar: 'الكتلة المولية',
        definitionAr: 'كتلة مول واحد من نوع كيميائي وحدتها g/mol.',
      },
      {
        fr: 'Dilution',
        ar: 'التخفيف',
        definitionAr: 'إضافة الماء المقطر إلى محلول لتقليص تركيزه مع انحفاظ كمية المادة المذابة.',
      },
    ],
    didYouKnow: {
      titleAr: 'ضخامة عدد أفوكادرو (NA)',
      contentAr:
        'قطرة ماء واحدة (حوالي 0.05 g) تحتوي على أكثر من 1.67 مليار تريليون جزيئة ماء (1.67 × 10²¹ جزيئة H₂O)، لذلك ابتكر الكيميائيون وحدة المول لتسهيل الحسابات المخبرية.',
    },
    exercises: [
      {
        id: 'tc-pc-mole-ex1',
        titleAr: 'تطبيق: حساب كمية المادة والتركيز المولي لمحلول ملحي',
        type: 'تطبيقي',
        questionAr:
          'نذيب كتلة m = 5.85 g من كلورور الصوديوم NaCl في الماء للحصول على محلول حجمه V = 200 mL. احسب كمية المادة n ثم التركيز المولي C. (نعطي: M(Na)=23 g/mol و M(Cl)=35.5 g/mol).',
        frenchKeywords: ['Quantité de matière', 'Masse molaire', 'Concentration molaire'],
        hintAr: 'احسب أولاً الكتلة المولية M(NaCl) وحوّل الحجم من mL إلى اللتر L.',
        solutionSteps: [
          'الكتلة المولية: M(NaCl) = 23 + 35.5 = 58.5 g/mol.',
          'كمية المادة: n = m / M = 5.85 / 58.5 = 0.1 mol.',
          'التركيز المولي: V = 200 mL = 0.2 L، ومنه C = n / V = 0.1 / 0.2 = 0.5 mol/L.',
        ],
        finalAnswerAr: 'كمية المادة هي n = 0.1 mol، والتركيز المولي للمحلول هو C = 0.5 mol/L.',
      },
    ],
    curatedVideoHints: [
      {
        channelName: 'Top Physique Chimie',
        titleAr: 'شرح درس كمية المادة La mole والتركيز المولي — Tronc Commun BIOF',
        searchQuery: 'Tronc commun BIOF chimie la mole quantite de matiere concentration molaire',
        durationHint: '20 د',
        focusTag: 'شرح كامل BIOF',
      },
      {
        channelName: 'Keza Maroc',
        titleAr: 'التوزيع الإلكتروني وقاعدة الثمانية مع تمارين تطبيقية',
        searchQuery: 'Tronc commun BIOF modele de l atome repartition electronique K L M',
        durationHint: '15 د',
        focusTag: 'أساسيات الكيمياء',
      },
    ],
  },

  // =========================================================================
  // 1ère ANNÉE BAC SCIENCES (الأولى باكالوريا علوم تجريبية ورياضية)
  // =========================================================================
  {
    id: '1bac-svt-geo',
    level: '1bac',
    subject: 'SVT',
    unitId: '1bac-svt-u1',
    unitTitleAr: 'الوحدة 1 (SVT): الظواهر الجيولوجية الخارجية',
    unitTitleFr: 'Unité 1 (SVT) : Les phénomènes géologiques externes',
    model3d: 'geology',
    modelCaptionAr: 'نموذج ثلاثي الأبعاد لطبقات رسوبية مائلة وفالق يوضح المبادئ الاستراتغرافية',
    modelCaptionFr: 'Modèle 3D : Strates sédimentaires, faille et principes stratigraphiques',
    order: 1,
    titleAr: 'الجيوديناميكية الخارجية، المبادئ الاستراتغرافية، والخريطة الجيولوجية',
    titleFr: 'Géodynamique externe, principes stratigraphiques et carte géologique',
    durationMinutes: 40,
    difficulty: 'وطني / جهوي',
    summaryAr:
      'إعادة بناء الجغرافيا القديمة للأحواض الرسوبية المغربية (حوض الفوسفاط بأولاد عبدون)، تطبيق المبادئ الخمسة للاستراتغرافيا للتأريخ النسبي، وقراءة الخريطة وإنجاز المقطع الجيولوجي.',
    summarySheetPoints: [
      'مورفوسكوبية المرو: NU (نقل قصير)، EL مدملكة براقة (نقل مائي)، RM مستديرة غير براقة (نقل ريحي).',
      'المبادئ الاستراتغرافية الخمسة: التراكب، الاستمرارية، التماثل الاستحاثي، التقاطع، والتضمن.',
      'المستحاثة الاستراتغرافية الجيدة (الأمونيت، ثلاثي الفصوص): امتداد زمني قصير وامتداد جغرافي واسع.',
      'على الخريطة الجيولوجية: حدود موازية لمنحنيات المستوى تعني بنية أفقية، وشكل V في الوديان يحدد اتجاه الميلان.',
      'الطية المحدبة (Anticlinal) نواتها أقدم طبقة، والطية المقعرة (Synclinal) نواتها أحدث طبقة.',
    ],
    sections: [
      {
        headingAr: 'الدراسة الإحصائية والمورفوسكوبية وتشكل الفوسفاط',
        headingFr: 'Granulométrie, morphoscopie du quartz et phosphatogenèse',
        bodyAr:
          'تسمح دراسة حبات المرو بالمكبر الزوجي ومبيان هولستروم (Hjulström) بتحديد عامل النقل ووسط الترسب. أما فوسفاط المغرب (خريبكة واليوسفية) فتشكل في بحر دافئ قليل العمق غني بالتيارات الصاعدة (Upwelling).',
        keyPoints: [
          'حبات EL السائدة (>60%) تدل على وسط شاطئي أو نهري؛ وحبات RM تدل على وسط صحراوي ريحي.',
          'مبيان هولستروم يحدد مجالات الحت والنقل والترسب حسب قد الحبيبات وسرعة التيار.',
        ],
      },
      {
        headingAr: 'المبادئ الاستراتغرافية والخريطة الجيولوجية',
        headingFr: 'Datation relative et réalisation de la coupe géologique',
        bodyAr:
          'لترتيب الأحداث الجيولوجية من الأقدم إلى الأحدث نجمع بين مبدأ التراكب ومبدأ التقاطع (الفالق أو سطح التنافر أحدث من الطبقات التي يقطعها) ومبدأ التماثل الاستحاثي.',
        keyPoints: [
          'التنافر الزاوي (Discordance angulaire) يشهد على تعاقب: ترسب ← طي/ميلان ← حت ← تجاوز بحري وترسب أفقي جديد.',
          'لإنجاز مقطع جيولوجي: ارسم الجانبية الطبوغرافية أولاً، ثم أسقط حدود الطبقات واحترم اتجاه الميلان (Pendage).',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Principe de superposition',
        ar: 'مبدأ التراكب',
        definitionAr: 'في سلسلة غير مشوهة، الطبقة السفلى أقدم من الطبقة التي تعلوها.',
      },
      {
        fr: 'Principe de recoupement',
        ar: 'مبدأ التقاطع',
        definitionAr: 'كل فالق أو عرق صهاري أو سطح حت أحدث من الطبقات التي يقطعها.',
      },
      {
        fr: 'Discordance angulaire',
        ar: 'التنافر الزاوي',
        definitionAr: 'توضع طبقات أفقية حديثة فوق طبقات مائلة أو مطوية قديمة يفصل بينهما سطح حت.',
      },
      {
        fr: 'Anticlinal / Synclinal',
        ar: 'طية محدبة / طية مقعرة',
        definitionAr: 'طية محدبة قلبها أقدم الطبقات؛ وطية مقعرة قلبها أحدث الطبقات.',
      },
    ],
    didYouKnow: {
      titleAr: 'ثلاثيات الفصوص بتافيلالت وفوسفاط أولاد عبدون',
      contentAr:
        'يُعد المغرب متحفاً جيولوجياً مفتوحاً: تحتوي مناجم خريبكة على أسنان قروش وزواحف بحرية من نهاية الكريتاسي، بينما تُؤرخ ثلاثيات الفصوص بأرفود طبقات الحقب الأول عالمياً.',
      moroccanContext: 'خريبكة (أولاد عبدون) وتافيلالت (أرفود)',
    },
    exercises: [
      {
        id: '1bac-svt-geo-ex1',
        titleAr: 'تمرين جهوي: استرداد التاريخ الجيولوجي لتنافر زاوي',
        type: 'جهوي',
        questionAr:
          'يضم مقطع جيولوجي طبقات مائلة (A ثم B ثم C) مقطوعة بفالق F، يعلوها سطح حت S ثم طبقتان أفقيتان (D ثم E) غير مقطوعتين بالفالق. رتب الأحداث من الأقدم إلى الأحدث مع ذكر المبدأ.',
        frenchKeywords: ['Superposition', 'Recoupement', 'Discordance angulaire'],
        hintAr: 'لاحظ أن الفالق يقطع A,B,C ولا يقطع D,E، وسطح الحت S يقطع الفالق أيضاً.',
        solutionSteps: [
          '1. ترسب A ثم B ثم C بالتتالي (مبدأ التراكب).',
          '2. تشوه تكتوني أدى لميلان الطبقات ثم حدوث الفالق F (مبدأ التقاطع: F أحدث من A,B,C).',
          '3. تراجع بحري وحت شكل السطح S الذي يقطع الفالق F (مبدأ التقاطع).',
          '4. تجاوز بحري وترسب الطبقتين الأفقيتين D ثم E فوق التنافر الزاوي (مبدأ التراكب).',
        ],
        finalAnswerAr: 'ترسب (A←B←C) ← ميلان ← فالق F ← حت S ← ترسب (D←E).',
      },
    ],
    curatedVideoHints: [
      {
        channelName: 'YOUSVT',
        titleAr: 'سلسلة الظواهر الجيولوجية الخارجية والمبادئ الاستراتغرافية — 1BAC BIOF',
        searchQuery: 'YOUSVT 1bac BIOF phenomenes geologiques externes principes stratigraphiques',
        durationHint: '25 د',
        focusTag: 'قناة YOUSVT',
      },
      {
        channelName: 'SVT FAB',
        titleAr: 'طريقة إنجاز المقطع الجيولوجي Coupe géologique خطوة بخطوة',
        searchQuery: '1bac BIOF carte geologique coupe geologique methode facile',
        durationHint: '19 د',
        focusTag: 'منهجية الفرض',
      },
    ],
  },
  {
    id: '1bac-svt-photo',
    level: '1bac',
    subject: 'SVT',
    unitId: '1bac-svt-u2',
    unitTitleAr: 'الوحدة 2 (SVT): إنتاج المادة العضوية والتركيب الضوئي',
    unitTitleFr: 'Unité 2 (SVT) : Production de la matière organique et photosynthèse',
    model3d: 'cell',
    modelCaptionAr: 'نموذج ثلاثي الأبعاد للخلية النباتية والبلاستيدات الخضراء وتدفق الطاقة',
    modelCaptionFr: 'Modèle 3D : Cellule végétale, chloroplastes et échanges cellulaires',
    order: 2,
    titleAr: 'آليات امتصاص الماء والأملاح المعدنية وتفاعلات التركيب الضوئي',
    titleFr: 'Absorption hydrominérale, osmose et photosynthèse',
    durationMinutes: 35,
    difficulty: 'متوسط',
    summaryAr:
      'دراسة ظاهرة الأسموز والبلزمة والامتلاء وحساب الضغط الأسموزي، ثم تتبع المرحلة المضاءة والمرحلة الكيميائية (دورة كالفن) داخل البلاستيدة الخضراء.',
    summarySheetPoints: [
      'الأسموز (Osmose): انتقال الماء من الوسط الأقل تركيزاً (Hypotonique) إلى الأكثر تركيزاً (Hypertonique).',
      'الضغط الأسموزي: Π = i · C · R · T (حيث R = 0.082 و T بالكلفن = °C + 273).',
      'النقل النشيط (Transport actif) ينقل الأيونات عكس منحدر التركيز باستهلاك ATP.',
      'المرحلة المضاءة في التيلاكويد تنتج ATP و NADPH,H⁺ وتطرح O₂ الناتج عن أكسدة الماء.',
      'المرحلة الكيميائية (دورة كالفن) في الستروما تثبت CO₂ لإنتاج المادة العضوية.',
    ],
    sections: [
      {
        headingAr: 'تبادلات الماء والذوائب على مستوى الخلية النباتية',
        headingFr: 'Osmose, plasmolyse, turgescence et transport actif',
        bodyAr:
          'يتغير مظهر الفجوة حسب تركيز الوسط الخارجي: في وسط منخفض التوتر يدخل الماء فتصبح الخلية ممتلئة (Turgescente)، وفي وسط مرتفع التوتر يخرج الماء فتتبلزم الخلية (Plasmolysée).',
        keyPoints: [
          'الانتشار الحر والميسر (Diffusion) يتم وفق منحدر التركيز دون استهلاك طاقة.',
          'التوازن الأسموزي يتحقق في وسط متساوي التوتر (Isotonique).',
        ],
      },
      {
        headingAr: 'بنية البلاستيدة الخضراء وآلية التركيب الضوئي',
        headingFr: 'Chloroplaste : phase claire et cycle de Calvin',
        bodyAr:
          'تلتقط الصبغات اليخضورية الطاقة الضوئية لأكسدة الماء وتركيب مركبات طاقية (ATP و NADPH,H⁺) تُستعمل في الستروما لاختزال CO₂ إلى سكريات.',
        keyPoints: [
          'المعادلة الإجمالية: 6CO₂ + 6H₂O + ضوء → C₆H₁₂O₆ + 6O₂.',
          'تستمر المرحلة الكيميائية لفترة وجيزة في الظلام ما دامت جزيئات ATP و NADPH متوفرة.',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Osmose',
        ar: 'ظاهرة الأسموز',
        definitionAr: 'انتقال الماء عبر غشاء نصف نافذ من الوسط الأقل تركيزاً نحو الوسط الأكثر تركيزاً.',
      },
      {
        fr: 'Plasmolyse / Turgescence',
        ar: 'البلزمة / الامتلاء',
        definitionAr: 'انكماش الفجوة لخروج الماء (بلزمة) أو انتفاخها لدخول الماء (امتلاء).',
      },
      {
        fr: 'Thylakoïde / Stroma',
        ar: 'التيلاكويد / الستروما',
        definitionAr: 'التيلاكويد مقر المرحلة المضاءة، والستروما مقر دورة كالفن في البلاستيدة الخضراء.',
      },
    ],
    didYouKnow: {
      titleAr: 'مصدر الأكسجين الذي نتنفسه',
      contentAr:
        'أثبتت تجارب النظير المشع للأكسجين (¹⁸O) أن غاز O₂ الذي تطرحه النباتات خلال التركيب الضوئي يأتي حصرياً من تفكك جزيئات الماء H₂O وليس من غاز CO₂.',
    },
    exercises: [
      {
        id: '1bac-svt-photo-ex1',
        titleAr: 'تطبيق: حساب الضغط الأسموزي وتوقع سلوك الخلية',
        type: 'تطبيقي',
        questionAr:
          'احسب الضغط الأسموزي Π لمحلول سكروز تركيزه C = 0.2 mol/L عند درجة حرارة 27°C (السكروز لا يتأين إذن i=1 و R=0.082). إذا كان الضغط الأسموزي داخل خلية هو 3 atm، فماذا يحدث لها؟',
        frenchKeywords: ['Pression osmotique', 'Milieu hypertonique', 'Plasmolyse'],
        hintAr: 'حوّل 27°C إلى الكلفن (T = 300 K) ثم قارن الضغط الخارجي بالداخلي.',
        solutionSteps: [
          'نحول الحرارة: T = 27 + 273 = 300 K.',
          'نحسب الضغط الخارجي: Π = 1 × 0.2 × 0.082 × 300 = 4.92 atm.',
          'بما أن الضغط الخارجي (4.92 atm) أكبر من الداخلي (3 atm)، فالوسط الخارجي مرتفع التوتر فيخرج الماء وتتبلزم الخلية.',
        ],
        finalAnswerAr: 'الضغط الأسموزي هو 4.92 atm، وتصبح الخلية مبلزمة (Plasmolysée).',
      },
    ],
    curatedVideoHints: [
      {
        channelName: 'YOUSVT',
        titleAr: 'شرح مبسط للأسموز والبلزمة والتركيب الضوئي — 1BAC BIOF',
        searchQuery: 'YOUSVT 1bac BIOF osmose plasmolyse photosynthese cycle de calvin',
        durationHint: '24 د',
        focusTag: 'قناة YOUSVT',
      },
    ],
  },
  {
    id: '1bac-pc-work',
    level: '1bac',
    subject: 'PC',
    unitId: '1bac-pc-u1',
    unitTitleAr: 'الوحدة 1 (PC): الشغل، القدرة، والطاقة الحركية',
    unitTitleFr: "Unité 1 (PC) : Travail, puissance et énergie cinétique",
    model3d: 'wave',
    modelCaptionAr: 'نموذج ثلاثي الأبعاد لانتقال الطاقة الميكانيكية والحركة التوافقية',
    modelCaptionFr: 'Modèle 3D : Transfert énergétique et dynamique mécanique',
    order: 3,
    titleAr: 'شغل وقدرة قوة ومبرهنة الطاقة الحركية',
    titleFr: "Travail et puissance d'une force & théorème de l'énergie cinétique",
    durationMinutes: 35,
    difficulty: 'متوسط',
    summaryAr:
      'حساب شغل قوة ثابتة وشغل الوزن والاحتكاك، حساب القدرة الميكانيكية، وتطبيق مبرهنة الطاقة الحركية لتحديد السرعة أو شدة قوة الاحتكاك.',
    summarySheetPoints: [
      'شغل قوة ثابتة: WAB(F) = F · AB · cos(α) وحدته الجول (J).',
      'شغل الوزن لا يتعلق بالمسار المتبع: WAB(P) = m · g · (zA - zB).',
      'شغل قوة مقاومة (مثل الاحتكاك f): WAB(f) = -f · AB (شغل مقاوم سالب).',
      'الطاقة الحركية لجسم في إزاحة: Ec = ½ · m · v²، ولجسم في دوران: Ec = ½ · JΔ · ω².',
      'مبرهنة الطاقة الحركية (TEC): ΔEc = Ec(B) - Ec(A) = ∑ WAB(Fext).',
    ],
    sections: [
      {
        headingAr: 'شغل قوة ثابتة وشغل الوزن',
        headingFr: 'Travail moteur, résistant et travail du poids',
        bodyAr:
          'يكون شغل القوة محركاً (Moteur > 0) إذا ساعدت الحركة (α < 90°)، ومقاوماً (Résistant < 0) إذا عاكستها (α > 90°)، ومنعدماً إذا كانت عمودية على الانتقال.',
        keyPoints: [
          'القدرة المتوسطة Pm = W / Δt، والقدرة اللحظية P = F · v · cos(α) بوحدة الواط (W).',
          'شغل رد فعل سطح أملس بدون احتكاك منعدم دائماً لأن R عمودية على المسار.',
        ],
      },
      {
        headingAr: 'مبرهنة الطاقة الحركية وتطبيقاتها',
        headingFr: "Théorème de l'énergie cinétique (TEC)",
        bodyAr:
          'تغير الطاقة الحركية لجسم صلب بين موضعين A و B يساوي المجموع الجبري لأشغال جميع القوى الخارجية المطبقة عليه بين هذين الموضعين.',
        keyPoints: [
          'تُسهل TEC إيجاد السرعة النهائية أو مسافة التوقف دون الحاجة للزمن.',
          'تأكد دائماً من تحويل الكتلة إلى kg والسرعة إلى m/s قبل الحساب.',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Travail moteur / résistant',
        ar: 'شغل محرك / شغل مقاوم',
        definitionAr: 'شغل موجب يزيد الطاقة الحركية للجسم، أو سالب ينقصها مثل شغل الاحتكاك.',
      },
      {
        fr: 'Énergie cinétique (Ec)',
        ar: 'الطاقة الحركية',
        definitionAr: 'الطاقة التي يكتسبها الجسم بسبب حركته وتُعطى بـ ½mv².',
      },
      {
        fr: 'Puissance mécanique',
        ar: 'القدرة الميكانيكية',
        definitionAr: 'سرعة إنجاز الشغل، وحدتها الواط (W = J/s).',
      },
    ],
    didYouKnow: {
      titleAr: 'مسافة الكبح ومضاعفة السرعة',
      contentAr:
        'بما أن الطاقة الحركية تتناسب مع مربع السرعة (v²)، فإن مضاعفة سرعة سيارة مرتين يضاعف مسافة التوقف اللازمة أربع مرات عند نفس قوة الكبح!',
    },
    exercises: [
      {
        id: '1bac-pc-work-ex1',
        titleAr: 'تطبيق: تطبيق مبرهنة الطاقة الحركية على مستوى مائل',
        type: 'تطبيقي',
        questionAr:
          'ينزلق جسم كتلته m = 2 kg بدون سرعة بدئية من نقطة A على مستوى مائل بزاوية α = 30° طوله AB = 4 m بدون احتكاك. احسب سرعته vB عند أسفل المستوى (g = 10 N/kg).',
        frenchKeywords: ['Théorème énergie cinétique', 'Travail du poids', 'Plan incliné'],
        hintAr: 'القوى المطبقة هي P و R؛ شغل R منعدم، وارتفاع النزول h = AB · sin(30°).',
        solutionSteps: [
          'نطبق TEC بين A و B: Ec(B) - Ec(A) = WAB(P) + WAB(R).',
          'لدينا Ec(A) = 0 و WAB(R) = 0، و WAB(P) = m·g·AB·sin(30°) = 2 × 10 × 4 × 0.5 = 40 J.',
          'إذن ½ · m · vB² = 40 ← vB² = 40 ← vB = √40 ≈ 6.32 m/s.',
        ],
        finalAnswerAr: 'سرعة الجسم عند النقطة B هي vB ≈ 6.32 m/s.',
      },
    ],
    curatedVideoHints: [
      {
        channelName: 'Prof Adrdour',
        titleAr: 'درس الشغل والقدرة ومبرهنة الطاقة الحركية — 1BAC BIOF',
        searchQuery: '1bac BIOF physique travail puissance theoreme energie cinetique exercices',
        durationHint: '23 د',
        focusTag: 'شرح + تمارين PC',
      },
    ],
  },
  {
    id: '1bac-pc-chem',
    level: '1bac',
    subject: 'PC',
    unitId: '1bac-pc-u2',
    unitTitleAr: 'الوحدة 2 (PC): المواصلة وتفاعلات الأكسدة-اختزال',
    unitTitleFr: 'Unité 2 (PC) : Conductimétrie et réactions d’oxydoréduction',
    model3d: 'atom',
    modelCaptionAr: 'نموذج ثلاثي الأبعاد لتبادل الإلكترونات في تفاعلات الأكسدة والاختزال',
    modelCaptionFr: 'Modèle 3D : Transfert électronique en oxydoréduction',
    order: 4,
    titleAr: 'المواصلة والموصلية، والتفاعلات الحمضية-القاعدية والأكسدة-اختزال',
    titleFr: 'Conductance, conductivité, réactions acido-basiques et oxydoréduction',
    durationMinutes: 35,
    difficulty: 'متوسط',
    summaryAr:
      'قياس موصلية المحاليل الأيونية بقانون كولروش، موازنة أنصاف معادلات الأكسدة والاختزال، وتحديد المتفاعل المحد عبر الجدول الوصفي لتقدم التفاعل.',
    summarySheetPoints: [
      'المواصلة G = I / U = 1 / R بوحدة السيمنس (S)، وترتبط بالموصلية بـ G = k · σ (حيث k = S/L).',
      'قانون كولروش (Kohlrausch): σ = ∑ λi · [Xi] (التركيز هنا بـ mol/m³ = 10³ mol/L).',
      'الحمض يمنح بروتون H⁺ والقاعدة تكتسب بروتون H⁺ (تعريف برونشتد).',
      'المؤكسد (Ox) يكتسب إلكترونات، والمختزل (Red) يفقد إلكترونات: Ox + n·e⁻ ⇌ Red.',
    ],
    sections: [
      {
        headingAr: 'المواصلة والموصلية وقانون كولروش',
        headingFr: 'Conductance G, conductivité σ et loi de Kohlrausch',
        bodyAr:
          'تسمح المحاليل الأيونية بمرور التيار الكهربائي بفضل هجرة الكاتيونات والأنيونات، وتتناسب موصليتها σ طردياً مع تراكيز الأيونات وموصلياتها المولية الأيونية λi.',
        keyPoints: [
          'تنبيه هام في الوحدات: في علاقة σ = ∑ λi·[Xi]، يجب تحويل التركيز من mol/L إلى mol/m³ بالضرب في 10³.',
        ],
      },
      {
        headingAr: 'تفاعلات الأكسدة-اختزال والجدول الوصفي',
        headingFr: "Réactions d'oxydoréduction et tableau d'avancement",
        bodyAr:
          'لإيجاد المعادلة الحصيلة نكتب نصفي المعادلتين للثنائيتين Ox1/Red1 و Ox2/Red2 ونوازن الذرات والشحنات ثم نساوي عدد الإلكترونات المتبادلة.',
        keyPoints: [
          'التقدم الأقصى xmax هو أصغر قيمة لـ x تعدم أحد المتفاعلات (المتفاعل المحد).',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Conductivité (σ)',
        ar: 'الموصلية',
        definitionAr: 'مقدار يميز قدرة محلول أيوني على توصيل التيار الكهربائي، وحدته S/m.',
      },
      {
        fr: 'Oxydant / Réducteur',
        ar: 'مؤكسد / مختزل',
        definitionAr: 'المؤكسد نوع كيميائي قادر على اكتساب إلكترون أو أكثر، والمختزل قادر على فقده.',
      },
      {
        fr: 'Réactif limitant',
        ar: 'المتفاعل المحد',
        definitionAr: 'المتفاعل الذي يُستهلك كلياً في نهاية التفاعل الكيميائي التام.',
      },
    ],
    didYouKnow: {
      titleAr: 'مراقبة جودة مياه الشرب بالمواصلة',
      contentAr:
        'يستعمل مهندسو المياه مقياس المواصلية (Conductimètre) لقياس نسبة الأملاح المعدنية الذائبة في المياه المغربية خلال ثوانٍ دون الحاجة لتحاليل مخبرية مطولة.',
    },
    exercises: [
      {
        id: '1bac-pc-chem-ex1',
        titleAr: 'تطبيق: كتابة معادلة الأكسدة-اختزال بين الزنك وأيونات النحاس II',
        type: 'تطبيقي',
        questionAr:
          'نغمر صفيحة من الزنك Zn في محلول كبريتات النحاس II الذي يحتوي على أيونات Cu²⁺. اكتب نصفي المعادلتين ثم المعادلة الحصيلة للتفاعل علماً أن الثنائيتين هما Cu²⁺/Cu و Zn²⁺/Zn.',
        frenchKeywords: ['Oxydation', 'Réduction', 'Demi-équation', 'Équation bilan'],
        hintAr: 'الزنك Zn يفقد إلكترونين (أكسدة)، وأيونات Cu²⁺ تكتسب إلكترونين (اختزال).',
        solutionSteps: [
          'نصف معادلة الأكسدة: Zn → Zn²⁺ + 2e⁻.',
          'نصف معادلة الاختزال: Cu²⁺ + 2e⁻ → Cu.',
          'نجمع المعادلتين بعد اختزال 2e⁻: Zn + Cu²⁺ → Zn²⁺ + Cu.',
        ],
        finalAnswerAr: 'المعادلة الحصيلة هي: Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s).',
      },
    ],
    curatedVideoHints: [
      {
        channelName: 'Top Physique Chimie',
        titleAr: 'شرح المواصلة والموصلية Conductimétrie — 1BAC BIOF',
        searchQuery: '1bac BIOF chimie conductance conductivite kohlrausch exercices',
        durationHint: '19 د',
        focusTag: 'شرح + تطبيقات',
      },
    ],
  },

  // =========================================================================
  // 2ème ANNÉE BAC — SVT & PC (الثانية باكالوريا — الإعداد للامتحان الوطني)
  // =========================================================================
  {
    id: '2bac-svt-atp',
    level: '2bac',
    subject: 'SVT',
    unitId: '2bac-svt-u1',
    unitTitleAr: 'الوحدة 1 (2BAC SVT/PC): استهلاك المادة العضوية وتدفق الطاقة',
    unitTitleFr: "Unité 1 (2BAC) : Consommation de la matière organique et ATP",
    model3d: 'cell',
    modelCaptionAr: 'نموذج ثلاثي الأبعاد للميتوكوندري وإنتاج جزيئات ATP عبر السلسلة التنفسية',
    modelCaptionFr: 'Modèle 3D : Mitochondrie, crêtes et phosphorylation oxydative',
    order: 1,
    titleAr: 'التنفس الخلوي، التخمر، ودور العضلة الهيكلية في تحويل الطاقة',
    titleFr: 'Respiration cellulaire, fermentation et contraction musculaire',
    durationMinutes: 45,
    difficulty: 'وطني / جهوي',
    summaryAr:
      'إتقان مراحل هدم الكليكوز (انحلال الكليكوز، دورة كريبس، السلسلة التنفسية والتفسفر المؤكسد)، مقارنة الحصيلة الطاقية (38 ATP مقابل 2 ATP)، وفهم آلية التقلص العضلي في الساركومير.',
    summarySheetPoints: [
      'انحلال الكليكوز (Glycolyse) مرحلة مشتركة ولا هوائية في الجبلة الشفافة تعطي 2 حمض بيروفيك + 2 ATP + 2 NADH,H⁺.',
      'التنفس الخلوي في الميتوكوندري (هدم كلي في وجود O₂) ينتج 38 ATP (أو 36 ATP).',
      'التخمر اللبني والكحولي (هدم جزئي في غياب O₂) ينتج 2 ATP فقط مع حثالة عضوية غنية بالطاقة.',
      'السلسلة التنفسية تُنشئ ممال بروتونات H⁺ ينشط ATP synthase لتركيب ATP.',
      'أثناء التقلص العضلي: يتقارب الحزان Z، يقل طول الشريط I والمنطقة H، ويبقى طول الشريط الداكن A ثابتاً.',
    ],
    sections: [
      {
        headingAr: 'الميتوكوندري والتفسفر المؤكسد',
        headingFr: 'Cycle de Krebs, chaîne respiratoire et synthèse d’ATP',
        bodyAr:
          'في وجود O₂، يتعرض حمض البيروفيك لهدم كلي داخل ماتريس الميتوكوندري (تكون أسيتيل كوأنزيم A ودورة كريبس)، ثم تُؤكسد النواقل المختزلة على مستوى الغشاء الداخلي لإنتاج ATP.',
        keyPoints: [
          'أكسدة النواقل المختزلة تُحرر إلكترونات تنتقل إلى المتقبل النهائي O₂ لإنتاج H₂O.',
          'ضخ بروتونات H⁺ نحو الحيز البيغشائي ثم رجوعها عبر الكرات ذات شمراخ يُمكّن من تفسفر ADP إلى ATP.',
        ],
      },
      {
        headingAr: 'بنية الساركومير ومسالك تجديد ATP في العضلة',
        headingFr: 'Sarcomère, actomyosine et régénération de l’ATP',
        bodyAr:
          'تحرير أيونات Ca²⁺ يسمح بارتباط رؤوس الميوزين بالأكتين، وتحرر حلمأة ATP الطاقة اللازمة لانزلاق الخييطات. تجدد العضلة ATP عبر الفوسفوكرياتين (سريع)، التخمر اللبني (متوسط)، والتنفس (طويل الأمد).',
        keyPoints: [
          'التقلص العضلي يحول الطاقة الكيميائية (ATP) إلى طاقة ميكانيكية وحرارية.',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Glycolyse',
        ar: 'انحلال الكليكوز',
        definitionAr: 'أول مرحلة لا هوائية لهدم الكليكوز في الجبلة الشفافة إلى جزيئتي حمض بيروفيك.',
      },
      {
        fr: 'Phosphorylation oxydative',
        ar: 'التفسفر المؤكسد',
        definitionAr: 'تركيب ATP على مستوى الكرات ذات شمراخ بفضل ممال البروتونات H⁺.',
      },
      {
        fr: 'Sarcomère',
        ar: 'الساركومير',
        definitionAr: 'الوحدة البنيوية والوظيفية المتقلصة في اللييف العضلي، محصورة بين حزين Z.',
      },
    ],
    didYouKnow: {
      titleAr: 'سر تيبس العضلة بعد المجهود الشديد أو غياب ATP',
      contentAr:
        'لا تحتاج العضلة جزيئة ATP للانزلاق فقط، بل تحتاج تثبيت جزيئة ATP جديدة لفصل رأس الميوزين عن الأكتين وحدوث الارتخاء العضلي.',
    },
    exercises: [
      {
        id: '2bac-svt-atp-ex1',
        titleAr: 'تمرين وطني: تأثير مثبط للسلسلة التنفسية (السيانور)',
        type: 'وطني',
        questionAr:
          'عند إضافة مادة السيانور إلى عالق ميتوكوندريات في وسط غني بـ O₂ وحمض البيروفيك، يتوقف استهلاك O₂ وإنتاج ATP فوراً. فسر هذه النتيجة.',
        frenchKeywords: ['Chaîne respiratoire', 'Gradient H+', 'ATP synthase'],
        hintAr: 'توقف انتقال الإلكترونات نحو O₂ يُلغي ممال البروتونات H⁺.',
        solutionSteps: [
          'يثبط السيانور انتقال الإلكترونات عبر السلسلة التنفسية نحو O₂، فيتوقف استهلاك O₂.',
          'يتوقف ضخ بروتونات H⁺ نحو الحيز البيغشائي فينعدم ممال البروتونات.',
          'لا تتدفق بروتونات H⁺ عبر الكرات ذات شمراخ (ATP synthase)، فيتوقف تفسفر ADP إلى ATP.',
        ],
        finalAnswerAr: 'تثبيط السلسلة التنفسية يلغي ممال البروتونات H⁺ الضروري لتنشيط ATP synthase وإنتاج ATP.',
      },
    ],
    curatedVideoHints: [
      {
        channelName: 'YOUSVT',
        titleAr: 'ملخص شامل لاستهلاك المادة العضوية وتدفق الطاقة — 2BAC BIOF',
        searchQuery: 'YOUSVT 2bac BIOF consommation matiere organique respiration fermentation ATP',
        durationHint: '28 د',
        focusTag: 'قناة YOUSVT — وطني',
      },
      {
        channelName: 'SVT FAB',
        titleAr: 'دور العضلة الهيكلية المخططة مع تصحيح تمرين وطني',
        searchQuery: '2bac BIOF SVT role muscle strie squelettique sarcomere examen national',
        durationHint: '21 د',
        focusTag: 'تحضير الوطني',
      },
    ],
  },
  {
    id: '2bac-svt-dna',
    level: '2bac',
    subject: 'SVT',
    unitId: '2bac-svt-u2',
    unitTitleAr: 'الوحدة 2 (2BAC SVT/PC): طبيعة الخبر الوراثي وآلية تعبيره',
    unitTitleFr: "Unité 2 (2BAC) : Nature et expression de l'information génétique",
    model3d: 'dna',
    modelCaptionAr: 'نموذج ثلاثي الأبعاد للولب المضاعف لـ ADN وتكامل القواعد الأزوتية (A-T / C-G)',
    modelCaptionFr: 'Modèle 3D : Double hélice d’ADN et complémentarité des bases A-T / C-G',
    order: 2,
    titleAr: 'بنية ADN، المضاعفة نصف المحافظة، الاستنساخ والترجمة',
    titleFr: 'ADN, réplication semi-conservative, transcription et traduction',
    durationMinutes: 45,
    difficulty: 'وطني / جهوي',
    summaryAr:
      'فهم بنية ADN ومضاعفته نصف المحافظة خلال الطور S، آليات التعبير الوراثي (الاستنساخ في النواة والترجمة في السيتوبلازم)، وتحليل أثر الطفرات في تمارين الامتحان الوطني.',
    summarySheetPoints: [
      'جزيئة ADN لولب مضاعف من نيكليوتيدات متكاملة: A مع T (رابطتان) و C مع G (ثلاث روابط).',
      'تتم مضاعفة ADN بطريقة نصف محافظة خلال الطور S بواسطة أنزيم ADN polymérase.',
      'الاستنساخ (Transcription) في النواة يُركب ARNm مكملاً للولب المنسوخ (مع تعويض T بـ U).',
      'الترجمة (Traduction) في السيتوبلازم عبر الريبوزوم تبدأ بـ AUG وتنتهي عند UAA أو UAG أو UGA.',
      'العلاقة: طفرة في المورثة ← تغير متتالية الأحماض الأمينية ← تغير بنية ووظيفة البروتين ← تغير الصفة.',
    ],
    sections: [
      {
        headingAr: 'المضاعفة نصف المحافظة والانقسام غير المباشر',
        headingFr: 'Réplication semi-conservative et mitose',
        bodyAr:
          'يحافظ الانقسام غير المباشر (Mitose) على الصيغة الصبغية 2n والخبر الوراثي كاملاً في الخليتين البنتين بفضل المضاعفة نصف المحافظة لـ ADN خلال مرحلة السكون.',
        keyPoints: [
          'مراحل الانقسام غير المباشر: التمهيدية (Prophase)، الاستوائية (Métaphase)، الانفصالية (Anaphase)، والنهائية (Télophase).',
        ],
      },
      {
        headingAr: 'من المورثة إلى البروتين: الاستنساخ، الترجمة والطفرات',
        headingFr: 'Transcription, traduction et impact des mutations',
        bodyAr:
          'يُعد سؤال استخراج ARNm والسلسلة الببتيدية وتفسير الطفرة من أكثر الأسئلة المضمونة في الامتحان الوطني لمسلكي SVT و PC.',
        keyPoints: [
          'طفرة استبدال قد تكون صامتة، مغلوطة المعنى، أو بدون معنى (توقف مبكر للبروتين).',
          'طفرة الحذف أو الإضافة تغير إطار القراءة وتؤدي غالباً لبروتين غير وظيفي.',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Réplication semi-conservative',
        ar: 'المضاعفة نصف المحافظة',
        definitionAr: 'كل جزيئة ADN بنت تضم لولباً أصلياً قديماً ولولباً جديداً مكملاً له.',
      },
      {
        fr: 'Transcription',
        ar: 'الاستنساخ',
        definitionAr: 'تركيب جزيئة ARNm داخل النواة انطلاقاً من اللولب المنسوخ لـ ADN.',
      },
      {
        fr: 'Traduction',
        ar: 'الترجمة',
        definitionAr: 'تركيب سلسلة ببتيدية انطلاقاً من وحدات رمزية على ARNm بواسطة الريبوزومات.',
      },
      {
        fr: 'Codon stop',
        ar: 'وحدة رمزية بدون معنى',
        definitionAr: 'إحدى الثلاثيات UAA أو UAG أو UGA التي توقف عملية الترجمة.',
      },
    ],
    didYouKnow: {
      titleAr: 'الدقة المذهلة لأنزيم ADN polymérase',
      contentAr:
        'يُضاعف أنزيم ADN polymérase حوالي 3 مليارات زوج من القواعد في الخلية البشرية بنسبة خطأ أقل من خطأ واحد في كل مليار نيكليوتيد بفضل نظام التصحيح الذاتي!',
    },
    exercises: [
      {
        id: '2bac-svt-dna-ex1',
        titleAr: 'تمرين وطني: استخراج ARNm وتفسير طفرة استبدال',
        type: 'وطني',
        questionAr:
          'قطعة اللولب المنسوخ لحليل عادي هي: 3\'-TAC-GGA-CTT-ATT-5\'. تحولت الثلاثية الثالثة بسبب طفرة إلى CAT. حدد متتالية ARNm العادية والطافرة ونوع الطفرة.',
        frenchKeywords: ['Brin transcrit', 'ARNm', 'Mutation par substitution'],
        hintAr: 'طبّق قاعدة التكامل: T→A ، A→U ، C→G ، G→C.',
        solutionSteps: [
          'ARNm العادي: 5\'-AUG-CCU-GAA-UAA-3\'.',
          'ARNm الطافر: 5\'-AUG-CCU-GUA-UAA-3\'.',
          'نوع الطفرة: طفرة استبدال النيكليوتيد T بـ A أدت لتغير الوحدة الرمزية GAA (Glu) إلى GUA (Val).',
        ],
        finalAnswerAr: 'ARNm الطافر هو AUG-CCU-GUA-UAA؛ طفرة استبدال مغلوطة المعنى غيرت الحمض الأميني Glu بـ Val.',
      },
    ],
    curatedVideoHints: [
      {
        channelName: 'YOUSVT',
        titleAr: 'الخبر الوراثي: الاستنساخ والترجمة والطفرات — 2BAC BIOF',
        searchQuery: 'YOUSVT 2bac BIOF information genetique ADN transcription traduction',
        durationHint: '27 د',
        focusTag: 'قناة YOUSVT — وطني',
      },
    ],
  },
  {
    id: '2bac-svt-tect',
    level: '2bac',
    subject: 'SVT',
    unitId: '2bac-svt-u3',
    unitTitleAr: 'الوحدة الأخيرة (2BAC SVT/PC): السلاسل الجبلية الحديثة',
    unitTitleFr: 'Unité finale (2BAC) : Chaînes de montagnes et tectonique des plaques',
    model3d: 'geology',
    modelCaptionAr: 'نموذج ثلاثي الأبعاد لتقارب الصفائح التكتونية وتشوه الطبقات والسلاسل الجبلية',
    modelCaptionFr: 'Modèle 3D : Convergence des plaques, failles inverses et orogenèse',
    order: 3,
    titleAr: 'سلاسل الطمر والطفو والاصطدام، التحول والكرانيتية',
    titleFr: 'Subduction, obduction, collision, métamorphisme et granitisation',
    durationMinutes: 40,
    difficulty: 'وطني / جهوي',
    summaryAr:
      'التمييز بين مؤشرات سلاسل الطمر والطفو والاصطدام، ربط سحنات التحول بظروف الضغط والحرارة (شيست أزرق، إكلوجيت، غنايس)، وفهم تشكل الكرانيت الأناتيكتي.',
    summarySheetPoints: [
      'الطمر (Subduction): حفرة محيطية، مستوى بينيوف، بركانية أنديزيتية، وتحول دينامي (شيست أزرق وإكلوجيت).',
      'الطفو (Obduction): زحف الغلاف المحيطي فوق القارة مكوناً المركب الأوفيوليتي (Complexe ophiolitique).',
      'الاصطدام (Collision): سدامات وطيات وفوالق معكوسة وأوفيوليت وتحول دينامي حراري (شيست ← ميكاشيست ← غنايس).',
      'الأناتيكتية (Anatexie): انصهار جزئي للغنايس يعطي الميغماتيت ثم الكرانيت الأناتيكتي.',
    ],
    sections: [
      {
        headingAr: 'المميزات البنيوية والصخرية لسلاسل التقارب',
        headingFr: 'Indices tectoniques et pétrographiques des zones de convergence',
        bodyAr:
          'يتيح تحليل الخرائط والمقاطع الجيولوجية استرداد تاريخ السلاسل الجبلية: وجود الأوفيوليت يثبت وجود محيط قديم اختفى، ووجود الإكلوجيت يثبت حدوث طمر سابق.',
        keyPoints: [
          'تنتج الصهارة الأنديزيتية عن الانصهار الجزئي لبريدوتيت الرداء المميه بفعل ماء القشرة المحيطية المنغرزة.',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Complexe ophiolitique',
        ar: 'المركب الأوفيوليتي',
        definitionAr: 'قطعة من الغلاف المحيطي (بريدوتيت، غابرو، بازلت وسادي) طافية فوق القارة.',
      },
      {
        fr: 'Métamorphisme',
        ar: 'التحول',
        definitionAr: 'تغير البنية والتركيب العيداني لصخرة في الحالة الصلبة تحت تأثير الضغط والحرارة.',
      },
      {
        fr: 'Anatexie',
        ar: 'الأناتيكتية',
        definitionAr: 'الانصهار الجزئي لصخرة متحولة (غنايس) في العمق مما يولد صهارة كرانيتية.',
      },
    ],
    didYouKnow: {
      titleAr: 'سلسلة جبال الريف والأطلس الكبير',
      contentAr:
        'تُشكل جبال الريف شمال المغرب مثالاً نموذجياً لسلسلة اصطدام قاري ناتجة عن تقارب الصفيحة الإفريقية والأوراسية.',
      moroccanContext: 'المغرب — جبال الريف والأطلس',
    },
    exercises: [
      {
        id: '2bac-svt-tect-ex1',
        titleAr: 'تمرين وطني: استنتاج نوع السلسلة الجبلية من المؤشرات الصخرية',
        type: 'وطني',
        questionAr:
          'رُصد في سلسلة جبلية وجود مركب أوفيوليتي، سدامات وفوالق معكوسة، وصخور إكلوجيت وغنايس. استنتج نوع السلسلة وتاريخ تشكلها.',
        frenchKeywords: ['Subduction', 'Collision', 'Complexe ophiolitique', 'Éclogite'],
        hintAr: 'اربط كل مؤشر بالظاهرة الموافقة له (إكلوجيت ← طمر؛ أوفيوليت وسدامات ← اصطدام).',
        solutionSteps: [
          'صخور الإكلوجيت تشهد على تحول ضغط مرتفع وحرارة منخفضة (طمر محيطي سابق).',
          'المركب الأوفيوليتي والسدامات والغنايس تشهد على انغلاق المحيط القديم وحدوث اصطدام قاري.',
        ],
        finalAnswerAr: 'سلسلة اصطدام قاري (Chaîne de collision) مسبوقة بظاهرة طمر محيطي.',
      },
    ],
    curatedVideoHints: [
      {
        channelName: 'YOUSVT',
        titleAr: 'الجيولوجيا كاملة في فيديو واحد — السلاسل الجبلية والتحول 2BAC BIOF',
        searchQuery: 'YOUSVT 2bac BIOF geologie chaines de montagnes subduction collision metamorphisme',
        durationHint: '30 د',
        focusTag: 'قناة YOUSVT — وطني',
      },
    ],
  },
  {
    id: '2bac-pc-waves',
    level: '2bac',
    subject: 'PC',
    unitId: '2bac-pc-u1',
    unitTitleAr: 'الوحدة 1 (2BAC PC/SVT): الموجات الميكانيكية والضوئية',
    unitTitleFr: 'Unité 1 (2BAC PC) : Ondes mécaniques et ondes lumineuses',
    model3d: 'wave',
    modelCaptionAr: 'نموذج ثلاثي الأبعاد لانتشار موجة متوالية دورية (طول الموجة λ والدور T)',
    modelCaptionFr: 'Modèle 3D : Propagation d’une onde progressive périodique (λ, T)',
    order: 4,
    titleAr: 'الموجات الميكانيكية المتوالية الدورية وحيود الضوء',
    titleFr: 'Ondes mécaniques progressives périodiques et diffraction de la lumière',
    durationMinutes: 40,
    difficulty: 'وطني / جهوي',
    summaryAr:
      'فهم انتشار الموجات المستعرضة والطولية، حساب سرعة الانتشار والتأخر الزمني τ، العلاقة λ = v·T، وظاهرة حيود الضوء الأحادي اللون وتبدده عبر الموشور.',
    summarySheetPoints: [
      'الموجة تنقل الطاقة دون نقل المادة؛ سرعة الانتشار v = d / Δt تتعلق بخصائص الوسط فقط.',
      'التأخر الزمني بين نقطتين M1 و M2: τ = M1M2 / v، وتكتب الاستطالة yM2(t) = yM1(t - τ).',
      'طول الموجة (الدورية المكانية): λ = v · T = v / N.',
      'ظاهرة الحيود (Diffraction): الفرق الزاوي θ = λ / a (حيث a عرض الشق)، و θ = L / (2D) ← L = 2·λ·D / a.',
      'معامل الانكسار في وسط مبدد: n = c / v = λ0 / λ (التردد ν لا يتغير عند الانتقال من وسط لآخر).',
    ],
    sections: [
      {
        headingAr: 'الموجات الميكانيكية المتوالية والدورية',
        headingFr: 'Ondes transversales, longitudinales et retard temporel τ',
        bodyAr:
          'تكون الموجة مستعرضة (مثل الحبل والماء) إذا كان اتجاه التشويه عمودياً على اتجاه الانتشار، وطولية (مثل الصوت والنابض) إذا كانا على نفس الاستقامة.',
        keyPoints: [
          'نقطتان تهتزان على توافق في الطور إذا كانت المسافة بينهما d = k·λ، وعلى تعاكس في الطور إذا كانت d = (k + 0.5)·λ.',
        ],
      },
      {
        headingAr: 'حيود الضوء وتحديد طول الموجة بالليزر',
        headingFr: 'Diffraction par une fente fine et dispersion par prisme',
        bodyAr:
          'تثبت ظاهرة الحيود الطبيعة الموجية للضوء؛ حيث يتناسب عرض البقعة المركزية L عكسياً مع عرض الشق a وطردياً مع طول الموجة λ والمسافة D.',
        keyPoints: [
          'علاقة الامتحان الوطني الشهيرة: L = (2 · λ · D) / a.',
        ],
      },
    ],
    glossary: [
      {
        fr: "Longueur d'onde (λ)",
        ar: 'طول الموجة',
        definitionAr: 'المسافة التي تقطعها الموجة الدورية خلال دور زمني واحد T (λ = v·T).',
      },
      {
        fr: 'Diffraction',
        ar: 'ظاهرة الحيود',
        definitionAr: 'تغير اتجاه انتشار موجة عند اجتيازها شقاً أو حاجزاً أبعاده من رتبة طول الموجة.',
      },
      {
        fr: 'Milieu dispersif',
        ar: 'وسط مبدد',
        definitionAr: 'وسط تتعلق فيه سرعة انتشار الموجة بترددها (مثل الزجاج للضوء والماء للموجات).',
      },
    ],
    didYouKnow: {
      titleAr: 'قياس سُمك شعرة الإنسان بالليزر',
      contentAr:
        'يُعد قياس قطر خيط رفيع أو شعرة عبر عرض البقعة المركزية لحيود الليزر (a = 2λD/L) من أكثر التجارب العملية حضوراً في الامتحان الوطني للفيزياء بالمغرب.',
    },
    exercises: [
      {
        id: '2bac-pc-waves-ex1',
        titleAr: 'تمرين وطني: تحديد عرض شق باستعمال حيود الليزر',
        type: 'وطني',
        questionAr:
          'نضيء شقاً رفيعاً عرضه a بحزمة ليزر طول موجتها λ = 632 nm، فتتكون على شاشة تبعد بـ D = 2 m بقعة مركزية عرضها L = 2.53 cm. احسب عرض الشق a.',
        frenchKeywords: ['Diffraction', 'Tache centrale L', 'Écart angulaire θ'],
        hintAr: 'استعمل العلاقة L = 2·λ·D / a وحوّل جميع الأطوال إلى المتر.',
        solutionSteps: [
          'لدينا θ = λ / a و θ ≈ tan(θ) = L / (2D)، ومنه a = (2 · λ · D) / L.',
          'التحويلات: λ = 632 × 10⁻⁹ m، D = 2 m، L = 2.53 × 10⁻² m.',
          'التطبيق العددي: a = (2 × 632 × 10⁻⁹ × 2) / (2.53 × 10⁻²) ≈ 1.0 × 10⁻⁴ m = 0.1 mm.',
        ],
        finalAnswerAr: 'عرض الشق هو a ≈ 1.0 × 10⁻⁴ m (أي 0.1 mm).',
      },
    ],
    curatedVideoHints: [
      {
        channelName: 'Prof Adrdour',
        titleAr: 'الموجات الميكانيكية والضوئية كاملة مع تمارين الوطني — 2BAC BIOF',
        searchQuery: '2bac BIOF physique ondes mecaniques ondes lumineuses diffraction examen national',
        durationHint: '26 د',
        focusTag: 'وطني PC / SVT',
      },
    ],
  },
  {
    id: '2bac-pc-nuc',
    level: '2bac',
    subject: 'PC',
    unitId: '2bac-pc-u2',
    unitTitleAr: 'الوحدة 2 (2BAC PC/SVT): التحولات النووية',
    unitTitleFr: 'Unité 2 (2BAC PC) : Décroissance radioactive, noyaux et énergie',
    model3d: 'atom',
    modelCaptionAr: 'نموذج ثلاثي الأبعاد للنواة الذرية والنشاط الإشعاعي وتماسك النويات',
    modelCaptionFr: 'Modèle 3D : Noyau radioactif, nucléons et énergie de liaison',
    order: 5,
    titleAr: 'التناقص الإشعاعي، التأريخ بالكربون 14، والكتلة والطاقة',
    titleFr: 'Décroissance radioactive, datation et équivalence masse-énergie',
    durationMinutes: 40,
    difficulty: 'وطني / جهوي',
    summaryAr:
      'قوانين صودي للانحفاظ، أنواع النشاط الإشعاعي (α, β⁻, β⁺, γ)، قانون التناقص الإشعاعي وعمر النصف t1/2، وحساب طاقة الربط والنقص الكتلي بعلاقة أينشتاين E = Δm·c².',
    summarySheetPoints: [
      'قوانين صودي: انحفاظ عدد النويات A وانحفاظ عدد الشحنة Z في كل تحول نووي.',
      'قانون التناقص الإشعاعي: N(t) = N0 · e^(-λt) و a(t) = a0 · e^(-λt).',
      'عمر النصف: t1/2 = ln(2) / λ = τ · ln(2) حيث τ = 1 / λ ثابتة الزمن.',
      'علاقة التأريخ: t = (t1/2 / ln(2)) · ln(a0 / a(t)).',
      'طاقة الربط للنواة: El = [Z·mp + (A-Z)·mn - m(X)] · c²؛ والنواة الأكثر استقراراً هي ذات أكبر طاقة ربط بالنسبة لنوية El/A.',
    ],
    sections: [
      {
        headingAr: 'أنواع الأنشطة الإشعاعية وقانون التناقص',
        headingFr: 'Radioactivité α, β⁻, β⁺ et demi-vie t1/2',
        bodyAr:
          'النشاط الإشعاعي تحول تلقائي وعشوائي وغير مرتقب لنواة غير مستقرة نحو نواة أكثر استقراراً مع انبعاث دقيقة (هيليوم α، إلكترون β⁻، أو بوزيترون β⁺).',
        keyPoints: [
          'النشاط الإشعاعي a(t) = λ · N(t) وحدته البكريل (Bq = تفتت واحد في الثانية).',
        ],
      },
      {
        headingAr: 'علاقة أينشتاين والحصيلة الطاقية للانشطار والاندماج',
        headingFr: 'Défaut de masse, fission et fusion nucléaire',
        bodyAr:
          'يُحرر تفاعل الانشطار (Fission) أو الاندماج (Fusion) طاقة نووية هائلة تُحسب بـ |ΔE| = |Δm| · c² أو بدلالة طاقات الربط El(متفاعلات) - El(نواتج).',
        keyPoints: [
          '1 u = 931.5 MeV/c² (ثابتة أساسية لتسهيل الحساب بـ MeV).',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Demi-vie (t1/2)',
        ar: 'عمر النصف',
        definitionAr: 'المدة الزمنية اللازمة لتفتت نصف عدد النوى المشعة البدئية في عينة.',
      },
      {
        fr: 'Défaut de masse (Δm)',
        ar: 'النقص الكتلي',
        definitionAr: 'الفرق بين مجموع كتل النويات معزولة وكتلة النواة المتماسكة، وهو موجب دائماً.',
      },
      {
        fr: 'Fission / Fusion',
        ar: 'الانشطار / الاندماج النووي',
        definitionAr: 'انقسام نواة ثقيلة (انشطار) أو التحام نواتين خفيفتين (اندماج) لتكوين نواة أكثر استقراراً.',
      },
    ],
    didYouKnow: {
      titleAr: 'التأريخ بالكربون 14 في جبل إيغود بالمغرب',
      contentAr:
        'يُستعمل التأريخ الإشعاعي لتحديد عمر المستحاثات والآثار القديمة؛ وقد مكنت تقنيات التأريخ الإشعاعي من تحديد عمر أقدم إنسان عاقل (Homo sapiens) بجبل إيغود قرب اليوسفية بحوالي 300 ألف سنة!',
      moroccanContext: 'المغرب — موقع جبل إيغود الأثري',
    },
    exercises: [
      {
        id: '2bac-pc-nuc-ex1',
        titleAr: 'تمرين وطني: التأريخ بالكربون 14 لعينة خشب أثرية',
        type: 'وطني',
        questionAr:
          'نسبة نشاط الكربون 14 في عينة خشب أثرية هي a(t) = a0 / 4. علماً أن عمر النصف للكربون 14 هو t1/2 = 5570 سنة، حدد عمر العينة.',
        frenchKeywords: ['Datation au carbone 14', 'Demi-vie t1/2', 'Activité radioactive'],
        hintAr: 'لاحظ أن a0 / 4 = a0 / 2²؛ إذن مرت فترتان من عمر النصف (أو طبّق علاقة ln).',
        solutionSteps: [
          'نطبق علاقة التناقص: a(t) = a0 · e^(-λt) ← t = (t1/2 / ln(2)) · ln(a0 / a(t)).',
          'بما أن a0 / a(t) = 4 = 2²، فإن ln(4) = 2 · ln(2).',
          'نختزل ln(2): t = 2 × t1/2 = 2 × 5570 = 11140 سنة.',
        ],
        finalAnswerAr: 'عمر العينة الأثرية هو 11140 سنة.',
      },
    ],
    curatedVideoHints: [
      {
        channelName: 'Top Physique Chimie',
        titleAr: 'التناقص الإشعاعي والنوى والكتلة والطاقة — ملخص شامل 2BAC BIOF',
        searchQuery: '2bac BIOF physique decroissance radioactive noyaux masse energie exercices',
        durationHint: '25 د',
        focusTag: 'وطني PC / SVT',
      },
    ],
  },
  {
    id: '2bac-pc-rc',
    level: '2bac',
    subject: 'PC',
    unitId: '2bac-pc-u3',
    unitTitleAr: 'الوحدة 3 (2BAC PC): الكهرباء — الدارات RC و RL و RLC',
    unitTitleFr: 'Unité 3 (2BAC PC) : Électricité — Dipôles RC, RL et circuit RLC',
    model3d: 'circuit',
    modelCaptionAr: 'نموذج ثلاثي الأبعاد لدارة كهربائية RC / RLC مع مكثف ووشيعة وموصل أومي',
    modelCaptionFr: 'Modèle 3D : Banc électrique RLC (condensateur, bobine, résistor)',
    order: 6,
    titleAr: 'ثنائي القطب RC و RL والتذبذبات الحرة في دارة RLC متوالية',
    titleFr: 'Dipôles RC, RL et oscillations libres dans un circuit RLC série',
    durationMinutes: 45,
    difficulty: 'وطني / جهوي',
    summaryAr:
      'إثبات المعادلة التفاضلية لشحن وتفريغ مكثف، استجابة ثنائي القطب RL لرتبة توتر، حساب ثابتة الزمن τ والطاقة الكهربائية والمغناطيسية، وتحديد الدور الخاص T0 للدارة LC.',
    summarySheetPoints: [
      'علاقة المكثف: q = C · uC و i = dq/dt = C · duC/dt، والطاقة الكهربائية Ee = ½ · C · uC².',
      'ثابتة الزمن لثنائي القطب RC: τ = R · C (عند t = τ يصل الشحن إلى 63% من E).',
      'التوتر بين مربطي وشيعة: uL = L · di/dt + r · i، والطاقة المغناطيسية Em = ½ · L · i².',
      'ثابتة الزمن لثنائي القطب RL: τ = L / Rtot، وشدة التيار الدائمة IP = E / (R + r).',
      'في دارة LC مثالية، الدور الخاص للتذبذبات الحرة: T0 = 2π · √(L · C).',
    ],
    sections: [
      {
        headingAr: 'ثنائي القطب RC: المعادلة التفاضلية وثابتة الزمن τ',
        headingFr: 'Charge et décharge d’un condensateur (RC)',
        bodyAr:
          'بتطبيق قانون إضافية التوترات uR + uC = E نجد المعادلة التفاضلية RC · duC/dt + uC = E، وحلها في حالة الشحن هو uC(t) = E(1 - e^(-t/τ)).',
        keyPoints: [
          'تُحدد ثابتة الزمن τ مبيانياً بتقاطع المماس عند t=0 مع المقارب الأفقي uC = E.',
        ],
      },
      {
        headingAr: 'ثنائي القطب RL والتذبذبات في الدارة RLC',
        headingFr: 'Bobine RL et régime pseudopériodique RLC',
        bodyAr:
          'تؤخر الوشيعة إقامة وانعدام التيار الكهربائي. وعند وجود مقاومة ضعيفة في دارة RLC نحصل على نظام شبه دوري يتناقص فيه الوسع بسبب التبدد بمفعول جول.',
        keyPoints: [
          'عندما تكون المقاومة الكلية منعدمة (دارة LC مثالية)، تنحفظ الطاقة الكلية ET = Ee + Em.',
        ],
      },
    ],
    glossary: [
      {
        fr: 'Constante de temps (τ)',
        ar: 'ثابتة الزمن',
        definitionAr: 'مقدار مميز لسرعة شحن/تفريغ المكثف (τ=RC) أو إقامة التيار في الوشيعة (τ=L/Rtot).',
      },
      {
        fr: 'Inductance (L)',
        ar: 'معامل التحريض',
        definitionAr: 'مقدار يميز الوشيعة ووحدته الهنري (H).',
      },
      {
        fr: 'Période propre (T0)',
        ar: 'الدور الخاص',
        definitionAr: 'دور التذبذبات الكهربائية الحرة غير المخمدة في دارة LC، ويُعطى بـ 2π√(LC).',
      },
    ],
    didYouKnow: {
      titleAr: 'الدارة RLC في الهواتف وأجهزة الاستقبال الإذاعي',
      contentAr:
        'تُستعمل الدارات المتذبذبة RLC لاختيار التردد الإذاعي المطلوب عبر ظاهرة الرنين الكهربائي (Résonance) عندما يتساوى تردد الإشارة مع التردد الخاص للدارة f0 = 1 / (2π√LC).',
    },
    exercises: [
      {
        id: '2bac-pc-rc-ex1',
        titleAr: 'تمرين وطني: تحديد سعة مكثف C والطاقة المخزونة فيه',
        type: 'وطني',
        questionAr:
          'نشحن مكثفاً سعته C عبر موصل أومي مقاومته R = 100 Ω ومولد قوته الكهرمحركة E = 6 V. مبيانياً وجدنا ثابتة الزمن τ = 10 ms. احسب سعة المكثف C والطاقة القصوى Ee(max) المخزونة فيه.',
        frenchKeywords: ['Constante de temps τ', 'Capacité C', 'Énergie électrique'],
        hintAr: 'استعمل C = τ / R و Ee(max) = ½ · C · E² مع تحويل ms إلى ثوانٍ.',
        solutionSteps: [
          'نحول ثابتة الزمن: τ = 10 ms = 10 × 10⁻³ s = 0.01 s.',
          'السعة: C = τ / R = 0.01 / 100 = 10⁻⁴ F = 100 µF.',
          'الطاقة القصوى في النظام الدائم (uC = E = 6 V): Ee(max) = 0.5 × 10⁻⁴ × 6² = 1.8 × 10⁻³ J = 1.8 mJ.',
        ],
        finalAnswerAr: 'سعة المكثف هي C = 100 µF والطاقة المخزونة القصوى هي 1.8 mJ.',
      },
    ],
    curatedVideoHints: [
      {
        channelName: 'Prof Adrdour',
        titleAr: 'شرح ثنائي القطب RC و RL والدارة RLC مع تمارين الوطني — 2BAC BIOF',
        searchQuery: '2bac BIOF physique electricite dipole RC RL RLC equation differentielle',
        durationHint: '29 د',
        focusTag: 'وطني PC',
      },
    ],
  },
];
