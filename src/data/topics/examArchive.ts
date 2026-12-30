import { EXAM_YEARS, ExamYear, StudyTopicItem } from './types';

interface YearTopicTemplate {
  focus: string;
  prompt: string;
  solution: string;
  difficulty: 'أساسي' | 'متوسط' | 'تطبيقي';
}

/* مواضيع مراجعة ونماذج تدريبية مرتبة حسب الدورات 2021 / 2022 / 2023 / 2024 / 2025 / 2026 لجميع مواد BEM و BAC */
const BEM_ARCHIVE_BY_SLUG: Record<string, Record<ExamYear, YearTopicTemplate>> = {
  math: {
    '2021': {
      focus: 'حساب PGCD لاختزال كسر + نشر وتحليل متطابقة شهيرة + وضعية إدماجية حول المساحات والدالة التآلفية.',
      prompt: 'احسب PGCD(220, 140) واختزل الكسر 140/220، ثم حلّل E = (x + 3)² - 16.',
      solution: 'PGCD(220, 140) = 20 فيكون الكسر المختزل 7/11. والتحليل: E = (x + 3 - 4)(x + 3 + 4) = (x - 1)(x + 7).',
      difficulty: 'تطبيقي',
    },
    '2022': {
      focus: 'تبسيط الجذور التربيعية + حل معادلة جداء معدوم + تطبيق خاصية طالس وعكسها.',
      prompt: 'اكتب A = √180 - √80 + √5 على شكل a√5، وحل (2x - 6)(x + 1) = 0.',
      solution: 'A = 6√5 - 4√5 + √5 = 3√5. الحلان هما x = 3 أو x = -1.',
      difficulty: 'متوسط',
    },
    '2023': {
      focus: 'المتراجحات وتمثيل الحلول بيانياً + النسب المثلثية في المثلث القائم + حساب إحداثيي شعاع.',
      prompt: 'حل المتراجحة 3x - 5 ≤ x + 3، واحسب cos x إذا كان sin x = 0.8 لزاوية حادة.',
      solution: '2x ≤ 8 إذن x ≤ 4. وcos²x = 1 - 0.64 = 0.36 ومنه cos x = 0.6.',
      difficulty: 'تطبيقي',
    },
    '2024': {
      focus: 'جملة معادلتين في وضعية تسييرية + الأشعة والمعلم المتعامد المتجانس + الدالة الخطية والتآلفية.',
      prompt: 'اشترى تلميذ قلمين وكراساً بـ 110 دج، وقلمين وكراسين بـ 170 دج. جد ثمن القلم والكراس.',
      solution: 'بطرح المعادلتين نجد ثمن الكراس = 60 دج، وبالتعويض 2x = 50 إذن ثمن القلم = 25 دج.',
      difficulty: 'تطبيقي',
    },
    '2025': {
      focus: 'تنطيق مقام جذري + ترييض مشكل هندسي بفيثاغورس وطالس + تمثيل بياني لدالتين خطية وتآلفية.',
      prompt: 'اجعل مقام الكسر 10/√5 عدداً ناطقاً، وجد نقطة تقاطع f(x)=2x مع g(x)=x+3.',
      solution: '10/√5 = (10√5)/5 = 2√5. التقاطع: 2x = x+3 إذن x = 3 وy = 6، النقطة (3 ; 6).',
      difficulty: 'تطبيقي',
    },
    '2026': {
      focus: 'موضوع تدريبي شامل مقترح لدورة 2026: PGCD + جذور + متطابقات + معلم وأشعة + وضعية إدماجية متكاملة.',
      prompt: 'احسب المسافة AB حيث A(-1;2) وB(3;5)، ثم حل المعادلة (x - 2)² - 9 = 0.',
      solution: 'AB = √((3+1)² + (5-2)²) = √(16+9) = 5. والتحليل (x-5)(x+1)=0 فالحلان 5 و-1.',
      difficulty: 'تطبيقي',
    },
  },
  arabic: {
    '2021': {
      focus: 'نص اجتماعي/تربوي حول التضامن — إعراب البدل والتمييز، وتحديد محل الجملة الواقعة حالاً.',
      prompt: 'أعرب ما تحته خط في: «أعجبني المواطنُ إخلاصُه، وهو يسعى للخير».',
      solution: 'إخلاصُه: بدل اشتمال مرفوع. وجملة (يسعى للخير) في محل رفع خبر المبتدأ (هو).',
      difficulty: 'متوسط',
    },
    '2022': {
      focus: 'نص حول التلوث وحماية البيئة — العدد والمعدود، الممنوع من الصرف، والنمط التفسيري/التوجيهي.',
      prompt: 'اكتب بالحروف: «غرسنا (7) شجيرات في (3) حدائقَ عامةٍ».',
      solution: 'غرسنا سبعَ شجيراتٍ في ثلاثِ حدائقَ عامةٍ (حدائقَ مجرور بالفتحة لأنه ممنوع من الصرف).',
      difficulty: 'تطبيقي',
    },
    '2023': {
      focus: 'نص حول العلم والتكنولوجيا — عطف النسق، الجملة الواقعة مفعولاً به ومضافاً إليه، والاستعارة المكنية.',
      prompt: 'بيّن محل الجملة في: «قال الحكيمُ: من اجتهدَ حينَ يضعفُ الآخرونَ نجحَ».',
      solution: 'جملة (يضعف الآخرون) بعد الظرف (حين) في محل جر مضاف إليه، والمقول بعد قال في محل نصب مفعول به.',
      difficulty: 'تطبيقي',
    },
    '2024': {
      focus: 'نص وطني/تاريخي — الاستثناء بـ«غير» و«إلا»، التوكيد المعنوي، والكناية والنمط الحجاجي.',
      prompt: 'أعرب «متخاذلٍ» في: «شارك الجميعُ في بناء الوطن غيرَ متخاذلٍ».',
      solution: 'غيرَ: اسم منصوب على الاستثناء، متخاذلٍ: مضاف إليه مجرور وعلامة جره الكسرة.',
      difficulty: 'متوسط',
    },
    '2025': {
      focus: 'نص حول الإعلام والمطالعة — الجمل التي لا محل لها من الإعراب (صلة الموصول والاعتراضية) والتشبيه.',
      prompt: 'ما محل جملة «يحبّ القراءة» في: «أقدّر التلميذَ الذي يحبُّ القراءةَ»؟',
      solution: 'لا محل لها من الإعراب لأنها صلة الموصول (الذي).',
      difficulty: 'متوسط',
    },
    '2026': {
      focus: 'موضوع تدريبي مقترح لدورة 2026: نص حجاجي حول القيم المواطنة — إعراب مفردات وجمل ووضعية إدماجية متكاملة.',
      prompt: 'استخرج الممنوع من الصرف وعلّل: «سافرنا إلى مساجدَ عريقةٍ مع إبراهيمَ».',
      solution: 'مساجدَ: صيغة منتهى الجموع. إبراهيمَ: علم أعجمي زائد على ثلاثة أحرف.',
      difficulty: 'تطبيقي',
    },
  },
  science: {
    '2021': {
      focus: 'التحولات الكيميائية للهضم (النشا والبروتين) + مسار المغذيات في الطريق الدموي واللمفاوي.',
      prompt: 'فسّر لماذا لا يُمتص النشا مباشرة ويجب تفكيكه إلى غلوكوز.',
      solution: 'لأن النشا جزيء ضخم لا يمر عبر جدار الزغابة المعوية، بينما الغلوكوز مغذٍّ بسيط قابل للامتصاص.',
      difficulty: 'أساسي',
    },
    '2022': {
      focus: 'التنسيق العصبي: الفعل المنعكس النخاعي (القوس الانعكاسية) وتأثير المخدرات على المشابك.',
      prompt: 'ماذا يحدث عند قطع العصب الحركي في قوس انعكاسية؟',
      solution: 'يحدث الإحساس ولا تحدث الحركة لأن الأمر الحركي لا يصل إلى العضو المنفّذ.',
      difficulty: 'متوسط',
    },
    '2023': {
      focus: 'المناعة: الخطوط الدفاعية الثلاثة، التفاعل الالتهابي، ومقارنة الاستجابة الخلطية بالخلوية.',
      prompt: 'فرّق بين دور اللمفاويات LB واللمفاويات LTc.',
      solution: 'LB تنتج أجساماً مضادة في المناعة الخلطية، وLTc تخرب الخلايا المصابة في المناعة الخلوية.',
      difficulty: 'تطبيقي',
    },
    '2024': {
      focus: 'التنفس الخلوي والتخمر + دور مكونات الدم (الكريات الحمراء والبيضاء والصفائح).',
      prompt: 'ما الفرق بين الطاقة الناتجة عن التنفس الخلوي والتخمر؟',
      solution: 'التنفس الخلوي في وجود O₂ يحرر طاقة كبيرة وهدم كلي للغلوكوز، والتخمر يحرر طاقة قليلة وهدم جزئي.',
      difficulty: 'متوسط',
    },
    '2025': {
      focus: 'النمط النووي، تشكل الأمشاج، والصفات الوراثية والاعتلالات الصبغية (التثالث الصبغي 21).',
      prompt: 'كيف نميّز نمطاً نووياً لذكر عن نمط نووي لأنثى؟',
      solution: 'في الزوج الجنسي 23 نجد XY عند الذكر وXX عند الأنثى.',
      difficulty: 'متوسط',
    },
    '2026': {
      focus: 'موضوع تدريبي مقترح لدورة 2026: وضعية إدماجية جامعة حول التلقيح والاستمصال والتغذية المتوازنة.',
      prompt: 'لمعالجة مصاب بلدغة أفعى فوراً: هل نختار اللقاح أم المصل؟ علّل.',
      solution: 'المصل، لأنه يحتوي أجساماً مضادة جاهزة توفر مناعة علاجية فورية سريعة.',
      difficulty: 'تطبيقي',
    },
  },
  physics: {
    '2021': {
      focus: 'التكهرب والشحنة الكهربائية + قواعد الأمن الكهربائي في المنزل (القاطع والمنصهرة والأرضي).',
      prompt: 'فسّر لماذا ينفجر صهر المنصهرة عند ربط عدة أجهزة كبيرة في مأخذ واحد.',
      solution: 'لأن شدة التيار تتجاوز القيمة التي تتحملها المنصهرة فتسخن وتنصهر لحماية الأجهزة.',
      difficulty: 'أساسي',
    },
    '2022': {
      focus: 'التيار المتناوب وقراءة منحنى راسم الاهتزاز المهبطي وحساب Umax وUeff والتواتر f.',
      prompt: 'إذا كان الدور T = 0.02 s، احسب التواتر f.',
      solution: 'f = 1 / T = 1 / 0.02 = 50 Hz.',
      difficulty: 'متوسط',
    },
    '2023': {
      focus: 'المحاليل الشاردية والكشف عن الشوارد + تفاعل حمض كلور الماء مع المعادن.',
      prompt: 'اكتب ناتج تفاعل حمض كلور الماء (H⁺ + Cl⁻) مع الحديد Fe.',
      solution: 'ينتج غاز ثنائي الهيدروجين H₂ ومحلول كلور الحديد الثنائي (Fe²⁺ + 2Cl⁻).',
      difficulty: 'تطبيقي',
    },
    '2024': {
      focus: 'توازن جسم خاضع لقوتين + حساب الثقل P = m×g + دافعة أرخميدس FA.',
      prompt: 'جسم كتلته 0.5 kg في مكان g = 10 N/kg، ثقله الظاهري في الماء 3 N. احسب FA.',
      solution: 'P = 0.5 × 10 = 5 N، إذن FA = 5 - 3 = 2 N.',
      difficulty: 'تطبيقي',
    },
    '2025': {
      focus: 'الانعكاس والمرآة المستوية + التحليل الكهربائي البسيط لمحلول شاردي.',
      prompt: 'في التحليل الكهربائي لكلور النحاس، ماذا يتجه نحو المهبط (-)؟',
      solution: 'تتجه شوارد النحاس الموجبة Cu²⁺ نحو المهبط السالب لتترسب كمعدن النحاس.',
      difficulty: 'متوسط',
    },
    '2026': {
      focus: 'موضوع تدريبي مقترح لدورة 2026: أمن كهربائي + توازن جسم مغمور + موازنة معادلات شاردية.',
      prompt: 'حدّد موضع القاطعة لحماية الشخص عند تغيير المصباح.',
      solution: 'تُركَّب القاطعة على سلك الطور (Phase) فقط لقطع التيار كلياً عند فتحها.',
      difficulty: 'تطبيقي',
    },
  },
  histgeo: {
    '2021': {
      focus: 'تحليل رسالة بولينياك 1830 + المقاومة الشعبية للأمير عبد القادر + موقع وتضاريس الجزائر.',
      prompt: 'اذكر سببين غير حقيقيين (ذريعة) وسببين حقيقيين لاحتلال الجزائر.',
      solution: 'الذريعة: حادثة المروحة والقرصنة. الحقيقيان: استغلال الثروات والأزمة الداخلية الفرنسية.',
      difficulty: 'متوسط',
    },
    '2022': {
      focus: 'الحركة الوطنية الجزائرية (1919-1953) + مجازر 8 ماي 1945 + المناخ والنبات في الجزائر.',
      prompt: 'ما أهم نتيجة سياسية لمجازر 8 ماي 1945م؟',
      solution: 'تأكد الشعب أن الاستقلال لا يُنتزع إلا بالكفاح المسلح لا بالوعود السياسية.',
      difficulty: 'متوسط',
    },
    '2023': {
      focus: 'اندلاع ثورة نوفمبر 1954 ومؤتمر الصومام 1956 + توزيع السكان في الجزائر.',
      prompt: 'اذكر سبب تركز أغلب السكان في الشريط الساحلي الشمالي.',
      solution: 'اعتدال المناخ، السهول الخصبة، توفر المياه، وتركز النشاط الاقتصادي والخدمات.',
      difficulty: 'أساسي',
    },
    '2024': {
      focus: 'استراتيجية الثورة (السياسية والعسكرية) واتفاقيات إيفيان + التنمية الفلاحية والصناعية.',
      prompt: 'ما المبدأ الذي أقرّته اتفاقيات إيفيان يوم 18 مارس 1962؟',
      solution: 'تنظيم استفتاء تقرير المصير، وحدة التراب الوطني، ووقف إطلاق النار يوم 19 مارس.',
      difficulty: 'تطبيقي',
    },
    '2025': {
      focus: 'دراسة الوثيقة التاريخية (بيان أول نوفمبر) + المخاطر الطبيعية الكبرى (الزلازل، الجفاف، التصحر).',
      prompt: 'اذكر حلين للحد من التصحر وزحف الرمال في الجزائر.',
      solution: 'مشروع السد الأخضر، التشجير، وتنظيم الرعي.',
      difficulty: 'متوسط',
    },
    '2026': {
      focus: 'موضوع تدريبي مقترح لدورة 2026: تسلسل مراحل الثورة التحريرية 1954-1962 + الأمن المائي والغذائي.',
      prompt: 'رتّب زمنياً: مؤتمر الصومام، تأسيس OS، عيد النصر، اندلاع الثورة.',
      solution: 'تأسيس OS (1947) ← اندلاع الثورة (1954) ← مؤتمر الصومام (1956) ← عيد النصر (1962).',
      difficulty: 'تطبيقي',
    },
  },
  islamic: {
    '2021': { focus: 'سورة النبأ + الإيمان باليوم الآخر + صلة الرحم.', prompt: 'اذكر أثرين للإيمان باليوم الآخر.', solution: 'الاستقامة ومراقبة الله، وعدم اليأس عند الابتلاء.', difficulty: 'أساسي' },
    '2022': { focus: 'أركان الحج والعمرة + الفرق بينهما + بر الوالدين.', prompt: 'ما الفرق بين طواف الإفاضة وطواف الوداع؟', solution: 'طواف الإفاضة ركن لا يصح الحج دونه، وطواف الوداع واجب يودّع به الحاج البيت.', difficulty: 'متوسط' },
    '2023': { focus: 'الإيمان بالقضاء والقدر + الأخذ بالأسباب + فتح مكة.', prompt: 'ما الدلالة التربوية لقوله ﷺ: «اذهبوا فأنتم الطلقاء»؟', solution: 'التسامح والعفو عند المقدرة وحفظ الدماء.', difficulty: 'متوسط' },
    '2024': { focus: 'خطبة حجة الوداع وحقوق الإنسان + حسن الجوار.', prompt: 'اذكر مبدأين من مبادئ حقوق الإنسان في خطبة الوداع.', solution: 'حرمة الدماء والأموال والأعراض، والمساواة ونبذ العنصرية.', difficulty: 'تطبيقي' },
    '2025': { focus: 'مراجعات شاملة في العقيدة والعبادات والأخلاق الاجتماعية.', prompt: 'كيف يوازن المسلم بين التوكل والأخذ بالأسباب؟', solution: 'يبذل الجهد المطلوب ويعتمد بقلبه على الله وحده.', difficulty: 'متوسط' },
    '2026': { focus: 'نموذج تدريبي مقترح لدورة 2026: سورة النبأ + الحج + القضاء والقدر + السيرة النبوية.', prompt: 'عدّد أركان الحج الأربعة بإيجاز.', solution: 'الإحرام، الوقوف بعرفة، طواف الإفاضة، السعي بين الصفا والمروة.', difficulty: 'تطبيقي' },
  },
  civic: {
    '2021': { focus: 'الصلح والوساطة + هيكلة القضاء العادي والإداري.', prompt: 'ميّز بين المحكمة الابتدائية والمجلس القضائي.', solution: 'المحكمة الابتدائية درجة أولى، والمجلس القضائي درجة ثانية للنظر في الاستئناف.', difficulty: 'أساسي' },
    '2022': { focus: 'الدستور ومبادئ حقوق الإنسان + حماية الطفل.', prompt: 'لماذا يُعد الدستور أسمى قانون في الدولة؟', solution: 'لأنه يحدد نظام الحكم والحقوق والحريات وتلتزم به كل القوانين الأخرى.', difficulty: 'متوسط' },
    '2023': { focus: 'النقابات والأحزاب السياسية + الفرق بينهما.', prompt: 'ما هدف النقابة مقارنة بالحزب السياسي؟', solution: 'النقابة تدافع عن حقوق العمال المهنية، والحزب يهدف للمشاركة السياسية والانتخابات.', difficulty: 'متوسط' },
    '2024': { focus: 'الجمعيات الإنسانية والهلال الأحمر + الخدمة الوطنية.', prompt: 'اذكر دورين للهلال الأحمر الجزائري.', solution: 'الإغاثة في الكوارث، والتضامن الاجتماعي والتبرع بالدم.', difficulty: 'أساسي' },
    '2025': { focus: 'ضمانات المحاكمة العادلة + المواطنة والانتخاب.', prompt: 'اذكر ضمانتين من ضمانات المحاكمة العادلة.', solution: 'علنية الجلسات، الحق في الدفاع (المحامي)، واستقلالية القضاء.', difficulty: 'تطبيقي' },
    '2026': { focus: 'نموذج تدريبي مقترح لدورة 2026: القضاء + الدستور + حقوق الإنسان + العمل التطوعي.', prompt: 'في أي هيئة يُطعن في قرار إداري صادر عن بلدية؟', solution: 'أمام المحكمة الإدارية ثم مجلس الدولة عند الاستئناف.', difficulty: 'تطبيقي' },
  },
  french: {
    '2021': { focus: 'Texte argumentatif sur le tourisme en Algérie — thèse, arguments, cause/conséquence.', prompt: 'Repère la nature logique de «car» et «par conséquent».', solution: '«car» exprime la cause, «par conséquent» exprime la conséquence.', difficulty: 'أساسي' },
    '2022': { focus: 'Texte sur la protection de l’environnement — subordonnée de but et subjonctif.', prompt: 'Transforme : Il trie les déchets pour protéger la nature (avec «afin que»).', solution: 'Il trie les déchets afin que la nature soit protégée.', difficulty: 'متوسط' },
    '2023': { focus: 'Texte sur la tolérance et la solidarité — opposition/concession (bien que / malgré).', prompt: 'Complète : ___ le froid, les bénévoles ont aidé les familles.', solution: 'Malgré le froid (groupe nominal).', difficulty: 'متوسط' },
    '2024': { focus: 'Texte sur le patrimoine culturel — discours direct/indirect et verbes d’opinion.', prompt: 'Transpose : Il affirme : «Notre patrimoine est riche.»', solution: 'Il affirme que notre patrimoine est riche.', difficulty: 'تطبيقي' },
    '2025': { focus: 'Texte argumentatif sur la lecture et les écrans — connecteurs et conditionnel.', prompt: 'Mets au conditionnel : «Si tu lisais, tu (réussir).»', solution: 'Si tu lisais, tu réussirais.', difficulty: 'متوسط' },
    '2026': { focus: 'Modèle d’entraînement 2026 : texte argumentatif complet (compréhension + production écrite).', prompt: 'Donne une formule pour introduire une thèse personnelle.', solution: 'À mon avis / Selon moi / Je pense que...', difficulty: 'تطبيقي' },
  },
  english: {
    '2021': { focus: 'Famous landmarks & outstanding figures — passive voice & comparative.', prompt: 'Turn into passive: «The Romans built Timgad.»', solution: 'Timgad was built by the Romans.', difficulty: 'أساسي' },
    '2022': { focus: 'School memories & childhood — used to, past simple vs continuous.', prompt: 'Complete: While she ___ (walk) to school, she ___ (meet) her friend.', solution: 'was walking / met.', difficulty: 'متوسط' },
    '2023': { focus: 'Citizenship & charity work — conditional type 1 & silent letters.', prompt: 'Complete: If we ___ (help) each other, life ___ (be) better.', solution: 'help / will be.', difficulty: 'متوسط' },
    '2024': { focus: 'Experiences & travel — present perfect (since/for) & prefixes.', prompt: 'Give the opposites using prefixes: possible, polite, honest.', solution: 'impossible, impolite, dishonest.', difficulty: 'أساسي' },
    '2025': { focus: 'Cultural heritage & recipes — sequencers & final -ed pronunciation.', prompt: 'Classify final -ed: visited, cooked, played.', solution: 'visited /ɪd/, cooked /t/, played /d/.', difficulty: 'متوسط' },
    '2026': { focus: 'Practice model 2026: biography, cause/effect, passive voice & integrated writing task.', prompt: 'Rewrite using «so»: «He revised regularly. He got a great mark.»', solution: 'He revised regularly, so he got a great mark.', difficulty: 'تطبيقي' },
  },
};

function getYearLabel(levelLabel: string, year: ExamYear): string {
  return year === '2026'
    ? `نموذج تدريبي مقترح — دورة 2026 (${levelLabel})`
    : `موضوع مراجعة — دورة ${year} (${levelLabel})`;
}

export function getExamArchiveTopics(profileId: string, subjectId: string, subjectName: string): StudyTopicItem[] {
  // BEM (4AM)
  if (profileId === '4am') {
    const slug = subjectId.replace(/^4am-/, '');
    const table = BEM_ARCHIVE_BY_SLUG[slug];
    if (!table) return [];
    return EXAM_YEARS.map((year) => {
      const tpl = table[year];
      return {
        id: `${subjectId}-exam-${year}`,
        title: getYearLabel('BEM', year),
        summary: tpl.focus,
        prompt: tpl.prompt,
        solution: tpl.solution,
        difficulty: tpl.difficulty,
        examYear: year,
      };
    });
  }

  // BAC (3AS — all 15 streams & specialties)
  if (profileId.startsWith('3as-')) {
    const cleanName = subjectName.replace(/\s*\(.*?\)\s*/g, '').trim();
    const isLitMath = profileId === '3as-philo' || profileId.startsWith('3as-lang_') || profileId.startsWith('3as-art_');
    const isGestMath = profileId === '3as-gest';

    return EXAM_YEARS.map((year) => {
      let summary = '';
      let prompt = '';
      let solution = '';
      const diff: 'أساسي' | 'متوسط' | 'تطبيقي' = year === '2026' ? 'تطبيقي' : 'متوسط';

      if (subjectId.includes('-math')) {
        if (isLitMath) {
          summary = `محاور دورة ${year}: القسمة الإقليدية والموافقات في ℤ، المتتاليات الحسابية والهندسية، ودراسة كثير حدود من الدرجة 3.`;
          prompt = `احسب باقي قسمة ${20 + Number(year.slice(2))} على 7، ثم اكتب عبارة الحد العام لمتتالية حسابية حدها الأول 3 وأساسها 2.`;
          solution = `الباقي هو ${(20 + Number(year.slice(2))) % 7}. وعبارة الحد العام: Uₙ = 3 + 2n.`;
        } else if (isGestMath) {
          summary = `محاور دورة ${year}: المتتاليات التراجعية، الاحتمالات، ودراسة دالة أسية أو لوغاريتمية بتطبيق اقتصادي (تكلفة/ربح).`;
          prompt = `إذا كانت دالة الكلفة C(x) = eˣ - 2x، احسب C′(x) وحدّد القيمة الحدية.`;
          solution = `C′(x) = eˣ - 2، تنعدم عند x = ln(2) حيث تبلغ الكلفة قيمتها الدنيا.`;
        } else {
          summary = `محاور دورة ${year}: دراسة دالة أسية/لوغاريتمية شاملة، متتاليات وتراجع، احتمالات، وأعداد مركبة أو حساب تكاملي.`;
          prompt = `حل المعادلة e²ˣ - 3eˣ + 2 = 0 ثم احسب lim(x→+∞) (eˣ / x).`;
          solution = `بوضع t = eˣ نجد t=1 أو t=2 ومنه x=0 أو x=ln(2). والنهاية بالتزايد المقارن تساوي +∞.`;
        }
      } else if (subjectId.includes('-physics')) {
        summary = `محاور دورة ${year}: المتابعة الزمنية لتفاعل كيميائي، التحولات النووية، الدارة RC وRL، الميكانيك (سقوط/أقمار)، والأحماض والأسس.`;
        prompt = `دارة RC فيها R = 200 Ω وC = 500 μF. احسب ثابت الزمن τ وزمن بلوغ الشحن 99%.`;
        solution = `τ = 200 × 500 × 10⁻⁶ = 0.1 s. وزمن الشحن التام تقريباً 5τ = 0.5 s.`;
      } else if (subjectId.includes('-science')) {
        summary = `محاور دورة ${year}: تركيب البروتين، العلاقة بين البنية والوظيفة، الإنزيمات، المناعة أو الاتصال العصبي، والتركيب الضوئي.`;
        prompt = `اشرح دور الـ ARNm والريبوزوم خلال مرحلة الترجمة.`;
        solution: 'ينقل ARNm الشفرة الوراثية من النواة، ويقرؤها الريبوزوم لربط الأحماض الأمينية وتشكيل سلسلة ببتيدية.';
      } else if (subjectId.includes('-arabic')) {
        summary = `محاور دورة ${year}: شعر المنفى أو الثورة الجزائرية أو الحزن والألم، النثر العلمي المتأدب/المقال، وإعراب المفردات والجمل.`;
        prompt = `بيّن محل جملة جواب الشرط في: «إذا أخلصتَ في عملِك فإنّ النجاحَ حليفُك».`;
        solution: 'جملة (فإن النجاح حليفك) لا محل لها من الإعراب لأن «إذا» أداة شرط غير جازمة.';
      } else if (subjectId.includes('-philo')) {
        summary = `محاور دورة ${year}: مقال جدلي أو استقصاء بالوضع أو تحليل نص في الإشكالات الفلسفية (الإدراك، اللغة، الشعور، الأخلاق، العلوم).`;
        prompt = `اذكر خطوات منهجية الاستقصاء بالوضع بإيجاز.`;
        solution: 'طرح المشكلة (فكرة شائعة + نقيضها + سؤال الدفاع)، منطق الأطروحة، نقد الخصوم والدفاع، والخاتمة.';
      } else if (subjectId.includes('-histgeo')) {
        summary = `محاور دورة ${year}: الحرب الباردة، الثورة الجزائرية وتدويل القضية، حركات التحرر، العالم المتقدم والمتخلف، والتكتلات الاقتصادية.`;
        prompt = `اذكر أبرز أسباب نجاح الثورة الجزائرية وتوقيع اتفاقيات إيفيان.`;
        solution: 'صمود الشعب والالتفاف حول FLN، العمل الدبلوماسي الدولي، وتصاعد الخسائر الاقتصادية والعسكرية لفرنسا.';
      } else if (subjectId.includes('-islamic')) {
        summary = `محاور دورة ${year}: العقيدة ووسائل تثبيتها، مقاصد الشريعة، مصادر التشريع، الميراث، الربا، والمعاملات المالية.`;
        prompt = `ما الفرق بين الإجماع والقياس كمصدرين للتشريع الإسلامي؟`;
        solution: 'الإجماع اتفاق المجتهدين على حكم شرعي، والقياس إلحاق نازلة بأصل منصوص لاشتراكهما في العلة.';
      } else if (subjectId.includes('-french')) {
        summary = `محاور دورة ${year}: texte historique / débat d’idées / appel — visée communicative, substituts, et compte rendu objectif.`;
        prompt = `Cite les éléments essentiels de l’introduction d’un compte rendu objectif.`;
        solution: 'Titre (si présent), auteur, source, thème principal, type de texte et visée communicative.';
      } else if (subjectId.includes('-english')) {
        summary = `محاور دورة ${year}: Ancient Civilizations / Ethics in Business / Education / Astronomy — grammar & essay writing.`;
        prompt = `Rewrite using «I wish»: «Students regret not revising early.»`;
        solution: 'I wish students had revised early.';
      } else {
        summary = `موضوع تخصص ${cleanName} — دورة ${year}: مراجعة شاملة لأهم المسائل والتمارين النموذجية المعتمدة في المنهاج الرسمي.`;
        prompt = `اذكر المحور الأساسي الأكثر تكراراً في مادة ${cleanName} ومنهجية حل وضعياته.`;
        solution = 'قراءة المعطيات بدقة، كتابة القوانين والخطوات المنهجية بوضوح، التحقق من الوحدات، وتقديم استنتاج منظم.';
      }

      return {
        id: `${subjectId}-exam-${year}`,
        title: getYearLabel('BAC', year),
        summary,
        prompt,
        solution,
        difficulty: diff,
        examYear: year,
      };
    });
  }

  return [];
}
