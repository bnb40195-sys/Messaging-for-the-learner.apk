import { SubjectTopicsBank } from './types';

function makeBacSubject(
  prefix: string,
  slug: string,
  name: string,
  color: string,
  description: string,
  topics: Array<[string, string, string, string, 'أساسي' | 'متوسط' | 'تطبيقي']>,
  questions: Array<[string, [string, string, string, string], 0 | 1 | 2 | 3, string]>
): SubjectTopicsBank {
  return {
    id: `${prefix}-${slug}`,
    name,
    color,
    description,
    topics: topics.map(([title, summary, prompt, solution, difficulty], idx) => ({
      id: `${prefix}-${slug}-t${idx + 1}`,
      title,
      summary,
      prompt,
      solution,
      difficulty,
    })),
    questions: questions.map(([prompt, options, correctIndex, explanation], idx) => ({
      id: `${prefix}-${slug}-q${idx + 1}`,
      prompt,
      options,
      correctIndex,
      explanation,
    })),
  };
}

export const S3AS_ISLAMIC = makeBacSubject(
  '3as',
  'islamic',
  'العلوم الإسلامية (بكالوريا - جميع الشعب)',
  'from-emerald-700 to-green-600',
  'العقيدة الإسلامية، مقاصد الشريعة، مصادر التشريع (الإجماع والقياس والمصلحة المرسلة)، المساواة والعدالة، الربا، الميراث، والوقف.',
  [
    ['العقيدة الإسلامية وأثرها على الفرد والمجتمع', 'التصديق الجازم بوجود الله وملائكته وكتبه ورسله واليوم الآخر والقدر، وأثرها الاستقرار النفسي والاستقامة.', 'اذكر أثرين للعقيدة على الفرد.', 'تعرّف الإنسان على ذاته وغايته، والطمأنينة والاستقرار النفسي.', 'أساسي'],
    ['وسائل القرآن الكريم في تثبيت العقيدة', 'إثارة العقل والوجدان، التذكير بمراقبة الله، رسم الصور المحببة للمؤمنين والمنفرة للكافرين، ومناقشة الانحرافات.', 'اذكر الوسيلة في قوله تعالى: «أفلا ينظرون إلى الإبل كيف خُلقت».', 'إثارة العقل والوجدان بالتأمل في الكون.', 'متوسط'],
    ['مقاصد الشريعة الإسلامية', 'الضروريات الخمس (الدين، النفس، العقل، النسل، المال)، ثم الحاجيات، ثم التحسينيات.', 'رتّب المقاصد الضرورية من حيث الأولوية.', 'حفظ الدين، ثم النفس، ثم العقل، ثم النسل، ثم المال.', 'أساسي'],
    ['مصادر التشريع الإسلامي (الإجماع والقياس والمصلحة المرسلة)', 'المصادر التبعية تكمل القرآن والسنة لمعالجة النوازل المستجدة.', 'أعط مثالاً عن المصلحة المرسلة.', 'جمع القرآن الكريم في عهد أبي بكر وتوثيق عقود الزواج.', 'تطبيقي'],
    ['المساواة أمام أحكام الشريعة والعدالة القضائية', 'الناس سواسية أمام القانون الشرعي ولا فضل لأحد إلا بالتقوى، وحرمة الشفاعة في الحدود.', 'ما أثر الشفاعة في الحدود على المجتمع؟', 'انتشار الجريمة والظلم وفقدان الثقة في القضاء.', 'متوسط'],
    ['أحكام الربا وأنواعه', 'ربا الفضل (زيادة في أحد العوضين المتحدين جنساً)، ربا النسيئة (تأخير مع زيادة أو في الأصناف الربوية)، وربا الديون.', 'ما علة تحريم الربا في النقدين؟', 'الثمنية (مطلق الثمنية).', 'تطبيقي'],
    ['من أحكام الأسرة: الميراث', 'أسبابه (النسب، الزواج الصحيح)، موانعه (القتل، الكفر)، والفروض المقدرة (1/2، 1/4، 1/8، 2/3، 1/3، 1/6).', 'ما الحكمة من مشروعية الميراث؟', 'حفظ المال وتوزيعه بالعدل ومنع تكدس الثروة والنزاعات العائلية.', 'متوسط'],
    ['الوقف وأثره الحضاري والاقتصادي', 'حبس الأصل وتسبيل المنفعة في وجوه الخير؛ له دور في التعليم والصحة والتكافل.', 'ما حكم الوقف؟', 'مستحب وهو من الصدقة الجارية.', 'أساسي'],
    ['من المعاملات المالية الجائزة: الصرف والمرابحة والتقسيط', 'الصرف (بيع نقد بنقد يشترط فيه التقابض في المجلس)، والمرابحة (بيع برأس المال وربح معلوم).', 'ما شرط صحة بيع الصرف؟', 'التقابض الفوري في مجلس العقد، والتماثل إذا اتحد الجنس.', 'تطبيقي'],
    ['الرسالات السماوية والحرية الشخصية وخطبة الوداع', 'وحدة المصدر (الله) ووحدة الغاية (التوحيد والعدل)، وتحريف الكتب السابقة مقابل حفظ القرآن.', 'ما العلاقة بين الرسالات السماوية السابقة والإسلام؟', 'الإسلام مصدق لما سبقه ومهيمن وناسخ للأحكام الجزئية السابقة.', 'متوسط'],
  ],
  [
    ['المقاصد الضرورية الخمسة في الشريعة الإسلامية أولها:', ['حفظ المال', 'حفظ الدين', 'حفظ العقل', 'حفظ النسل'], 1, 'الترتيب المعتمد: الدين، النفس، العقل، النسل، المال.'],
    ['إلحاق مسألة لا نص فيها بمسألة ورد فيها نص لاشتراكهما في العلة هو:', ['الإجماع', 'القياس', 'المصلحة المرسلة', 'العرف'], 1, 'القياس يقوم على أصل، فرع، حكم، وعلة جامعة.'],
    ['اتفاق المجتهدين من أمة محمد ﷺ بعد وفاته على حكم شرعي يُسمى:', ['القياس', 'الإجماع', 'الاستحسان', 'الوقف'], 1, 'الإجماع من مصادر التشريع المتفق عليها.'],
    ['علة تحريم ربا الفضل في الذهب والفضة والأوراق النقدية هي:', ['الطعم والادخار', 'الثمنية', 'الوزن فقط', 'الجمال'], 1, 'علة الربا في النقدين هي مطلق الثمنية.'],
    ['شرط صحة بيع الصرف (تبادل عملة بأخرى مختلفة الجنس) هو:', ['التأجيل', 'التقابض في المجلس', 'التماثل العددي', 'دفع ربح مضاعف'], 1, 'يشترط التقابض الفوري يداً بيد لمنع ربا النسيئة.'],
    ['تدوين الدواوين وتوثيق عقود الزواج من أمثلة:', ['القياس', 'المصلحة المرسلة', 'الربا', 'النسخ'], 1, 'المصلحة المرسلة تحقق منفعة عامة دون نص خاص يمنعها.'],
    ['حكم الشفاعة في الحدود بعد وصول القضية إلى القاضي:', ['واجبة', 'محرمة', 'مستحبة', 'مباحة'], 1, 'نهى النبي ﷺ عن الشفاعة في حدود الله.'],
    ['الوقف يُعد في الشريعة الإسلامية من:', ['الواجبات', 'الصدقة الجارية المستحبة', 'المكروهات', 'المحرمات'], 1, 'ثوابه مستمر ما دام يُنتفع به.'],
    ['من أسباب الميراث المتفق عليها:', ['الجوار', 'القرابة (النسب) والزواج الصحيح', 'الصداقة', 'الشراكة'], 1, 'التركة تُقسم على المستحقين بالنسب أو النكاح أو الولاء.'],
    ['المقصد الذي يحمي العقل من المسكرات والمخدرات هو:', ['الحاجيات', 'الضروريات (حفظ العقل)', 'التحسينيات', 'المباحات'], 1, 'تحريم الخمر والمخدرات لحفظ ضروري العقل.'],
    ['من موانع الميراث المتفق عليها:', ['كبر السن', 'القتل العمد واختلاف الدين', 'السفر', 'تعدد الأبناء'], 1, 'لا يرث القاتل من مقتوله ولا الكافر من المسلم.'],
    ['تهدف الرسالات السماوية جميعها في أصلها إلى:', ['التفرقة', 'التوحيد والعدل والهداية', 'إلغاء العقل', 'الرهبانية'], 1, 'الإسلام دين الأنبياء جميعاً في أصل التوحيد.'],
    ['حرية التعبير في الإسلام مقيدة بـ:', ['المزاج الشخصي', 'عدم الإضرار بالغير واحترام الثوابت والآداب', 'الغيبة', 'التكفير'], 1, 'تنتهي حريتك عند حدود حريات وحقوق الآخرين.'],
    ['القرض بفائدة مشروطة في العقد يُصنف ضمن:', ['المرابحة', 'الربا المحرم', 'الوقف', 'التقسيط'], 1, 'كل قرض جرّ نفعاً مشروطاً فهو ربا.'],
    ['بيع المرابحة الشرعي يشترط فيه:', ['إخفاء الثمن الأول', 'معرفة رأس المال والربح المعلوم', 'زيادة الفائدة عند التأخر', 'الجهالة'], 1, 'يقوم على الشفافية في الكلفة والربح.'],
    ['مبدأ المساواة في حديث المرأة المخزومية يؤكد:', ['التمييز الطبقي', 'تطبيق القانون على الجميع بلا محاباة', 'العفو المطلق', 'إلغاء العقوبة'], 1, 'قال ﷺ: «لو أن فاطمة بنت محمد سرقت لقطعت يدها».'],
    ['من فوائد الصحة النفسية والجسمية في القرآن:', ['ترك العلاج', 'التوازن والوقاية والاعتدال والعفة', 'القلق الدائم', 'الانزواء'], 1, 'القرآن يرشد لحفظ النفس والعقل والبدن.'],
    ['تحفظ الشريعة النسل عن طريق:', ['الرهبانية', 'تشريع الزواج وتحريم الفواحش', 'القطيعة', 'ترك النفقة'], 1, 'الزواج الحلال يضمن استمرار الأسرة والمجتمع السليم.'],
    ['وسيلة «التذكير بقدرة الله ومراقبته» تنتمي لـ:', ['أنواع الميراث', 'وسائل القرآن في تثبيت العقيدة', 'شروط الصرف', 'مقاصد التحسينيات'], 1, 'توقظ الإحساس برقابة الله في السر والعلن.'],
    ['قواعد التجويد والآداب والأخلاق التكميلية تندرج غالباً تحت:', ['الضروريات', 'التحسينيات', 'موانع الميراث', 'الربا'], 1, 'التحسينيات ترفع مستوى الحياة بالأخلاق والجمال.'],
  ]
);

export const S3AS_FRENCH = makeBacSubject(
  '3as',
  'french',
  'اللغة الفرنسية (بكالوريا - جميع الشعب)',
  'from-rose-600 to-orange-500',
  'Le texte historique، le débat d’idées (argumentatif)، l’appel (exhortatif)، la visée communicative، et les temps/connecteurs.',
  [
    ['Le texte historique et l’objectivité de l’auteur', 'Présence de dates, lieux, faits réels, témoignages; effacement de l’auteur (pronom «il/on», voix passive) ou implication.', 'Qu’est-ce qu’une visée informative dans un texte historique ?', 'Informer objectivement le lecteur sur un événement passé ou rendre hommage.', 'أساسي'],
    ['Le débat d’idées : thèse, antithèse et concession', 'Le texte argumentatif confronte deux points de vue à l’aide de connecteurs (mais, cependant, certes...mais).', 'Quel est le rôle du mot «Certes» suivi de «mais» ?', 'Accorder un argument adverse (concession) avant de le réfuter.', 'تطبيقي'],
    ['Le texte exhortatif (L’appel)', 'Utilise l’impératif, le subjonctif, les verbes performatifs (appeler, inviter, exhorter) pour inciter à agir.', 'Identifie la visée de l’appel.', 'Pousser le destinataire à agir pour une cause humanitaire ou citoyenne.', 'تطبيقي'],
    ['Les procédés explicatifs et argumentatifs', 'Définition, illustration (exemple), reformulation, comparaison, raisonnement déductif ou inductif.', 'Quel est le rôle des deux-points dans un paragraphe explicatif ?', 'Annoncer une explication, une définition ou une énumération.', 'متوسط'],
    ['La modalisation et la subjectivité', 'Adjectifs mélioratifs/péjoratifs, adverbes (heureusement, hélas), verbes d’opinion et conditionnel d’incertitude.', 'Que traduit le conditionnel dans un article de presse ?', 'Une information non confirmée ou une réserve journalistique.', 'متوسط'],
    ['La nominalisation et la tournure passive', 'Transformer une phrase verbale en groupe nominal pour condenser un titre; transformer à la voix passive.', 'Nominalise : «Les Algériens ont libéré le pays.»', 'La libération du pays par les Algériens.', 'أساسي'],
    ['Les substituts lexicaux et grammaticaux', 'Pronoms personnels/relatifs/démonstratifs et synonymes/périphrases évitant la répétition.', 'Quelle est la fonction des substituts ?', 'Assurer la cohérence et la progression thématique du texte.', 'أساسي'],
    ['Le discours direct et indirect dans le récit historique', 'Respecter la concordance des temps lorsque le verbe introducteur est au passé.', 'Transforme : L’historien a écrit : «Ce peuple a résisté.»', 'L’historien a écrit que ce peuple avait résisté.', 'تطبيقي'],
    ['Le compte rendu objectif / critique', 'Introduction (accroche + auteur + source + thème + visée), résumé fidèle à la 3e personne, et critique (pour les langues/philo).', 'Quel pronom emploie-t-on dans un compte rendu objectif ?', 'La 3e personne (l’auteur affirme, il explique...), sans «je».', 'تطبيقي'],
    ['La production écrite argumentative (plan dialectique ou analytique)', 'Structurer un essai cohérent avec introduction, 2–3 arguments illustrés et conclusion.', 'Cite 3 connecteurs pour conclure.', 'En conclusion, en somme, finalement, ainsi.', 'أساسي'],
  ],
  [
    ['Dans un texte historique, l’absence de «je» et «nous» traduit :', ['la subjectivité', 'l’objectivité de l’auteur', 'l’ordre', 'la colère'], 1, 'L’auteur s’efface pour présenter les faits avec neutralité.'],
    ['Le texte de l’appel (exhortatif) vise principalement à :', ['faire rire', 'inciter le lecteur à agir', 'raconter un mythe', 'décrire un tableau'], 1, 'Il pousse à une action solidaire, sociale ou écologique.'],
    ['Dans le compte rendu objectif, il est interdit d’utiliser :', ['les connecteurs logiques', 'le pronom «je» et son opinion personnelle', 'la 3e personne', 'le présent'], 1, 'Le compte rendu objectif reste neutre et fidèle au texte.'],
    ['Le conditionnel journalistique sert souvent à :', ['affirmer un fait sûr', 'exprimer une réserve / information non confirmée', 'donner un ordre', 'exprimer un souhait'], 1, 'Ex : «Le traité serait signé demain.»'],
    ['La nominalisation du verbe «indépendant / libérer» donne :', ['libérer', 'la libération', 'libéré', 'librement'], 1, 'La libération est le nom formé sur le verbe libérer.'],
    ['L’expression «Certes... mais...» marque :', ['la cause', 'la concession suivie de la réfutation', 'le temps', 'le but'], 1, 'On concède d’abord un fait avant d’opposer sa thèse.'],
    ['«Devoir, falloir, il est urgent de» sont des marqueurs de :', ['l’explication', 'l’exhortation (obligation d’agir)', 'la narration', 'la description'], 1, 'Ils exhortent le destinataire à prendre conscience et agir.'],
    ['Quel est le synonyme de «réfuter une thèse» ?', ['approuver', 'rejeter / contester par des arguments', 'répéter', 'ignorer'], 1, 'Réfuter = démontrer la fausseté d’un argument adverse.'],
    ['La voix passive met l’accent sur :', ['l’agent caché', 'l’action subie (le sujet patient)', 'le futur', 'l’impératif'], 1, 'Ex : «La ville fut libérée en 1962.»'],
    ['Un verbe performatif dans un appel est :', ['j’invite / j’exhorte', 'je dors', 'je mange', 'je cours'], 0, 'Il réalise l’acte d’appeler par sa simple énonciation.'],
    ['Un adjectif péjoratif traduit un jugement :', ['positif', 'négatif', 'neutre', 'temporel'], 1, 'Ex : atroce, inhumain, odieux.'],
    ['Dans le texte argumentatif, l’exemple sert à :', ['remplacer la thèse', 'illustrer et concrétiser un argument', 'changer de sujet', 'conclure'], 1, 'L’argument est abstrait, l’exemple le rend concret.'],
    ['«Par conséquent» introduit :', ['la cause', 'la conséquence', 'l’opposition', 'l’hypothèse'], 1, 'Il exprime le résultat logique d’un fait.'],
    ['L’expression «Selon moi» indique :', ['une date', 'une implication explicite (prise de position)', 'un lieu', 'une négation'], 1, 'L’auteur assume explicitement sa thèse.'],
    ['Le mode impératif dans un appel est employé pour :', ['décrire', 'impliquer directement et mobiliser le lecteur', 'raconter le passé', 'hésiter'], 1, 'Ex : «Agissons ensemble !»'],
    ['La périphrase «la guerre de libération» remplace :', ['un verbe', 'un mot pour éviter la répétition (substitut)', 'un adverbe', 'un point'], 1, 'Les substituts assurent la cohésion textuelle.'],
    ['Un texte qui raconte des événements passés avec des dates précises est :', ['historique', 'poétique', 'théâtral', 'fantastique'], 0, 'La chronologie est propre au discours historique.'],
    ['Dans le débat d’idées, les deux thèses opposées sont appelées :', ['titre et sous-titre', 'thèse et antithèse', 'verbe et sujet', 'début et fin'], 1, 'La thèse s’oppose à l’antithèse.'],
    ['«En outre / de plus» servent à :', ['opposer', 'ajouter un nouvel argument', 'conclure', 'interrompre'], 1, 'Connecteurs d’addition argumentatifs.'],
    ['Quel est le temps dominant pour exprimer une vérité générale ou commenter dans le présent ?', ['le présent de l’indicatif', 'le plus-que-parfait', 'le passé simple', 'le subjonctif imparfait'], 0, 'Le présent d’énonciation / vérité générale.'],
  ]
);

export const S3AS_ENGLISH = makeBacSubject(
  '3as',
  'english',
  'اللغة الإنجليزية (بكالوريا - جميع الشعب)',
  'from-slate-700 to-slate-900',
  'Ancient Civilizations، Ethics in Business، Education، Astronomy & Space، Feelings & Emotions، Grammar (unless/wish/passive/reported speech).',
  [
    ['Ancient Civilizations & Heritage', 'Rise and fall of civilizations (Mesopotamia, Egypt, Phoenicia, Numidia, Islamic civilization) — past simple, had to, used to.', 'Why did ancient civilizations flourish near rivers?', 'Because rivers provided fresh water, fertile soil, and transport routes.', 'أساسي'],
    ['Ethics in Business & Fighting Corruption', 'Bribery, embezzlement, fraud, counterfeiting, money laundering, whistleblowing, and child labour.', 'Give the meaning of «bribery».', 'Giving or offering money illegally to gain an unfair advantage.', 'أساسي'],
    ['Providing that / As long as / Unless', 'Providing that = if (condition). Unless = if not (negative condition).', 'Rewrite with «unless»: If we don’t fight corruption, the economy will collapse.', 'Unless we fight corruption, the economy will collapse.', 'تطبيقي'],
    ['Expressing Wish & Regret (I wish...)', 'Wish + past simple (present wish), Wish + past perfect (past regret), Wish + would/could (future desire).', 'Complete: I wish I ___ (revise) harder last year.', 'I wish I had revised harder last year.', 'تطبيقي'],
    ['It’s high time / It’s about time', 'Always followed by subject + past simple to express urgent present need.', 'Rewrite: Citizens should fight fraud now.', 'It’s high time citizens fought fraud.', 'تطبيقي'],
    ['So...that / Such...that (Result)', 'So + adjective/adverb + that. Such + (a/an) + adjective + noun + that.', 'Complete: Corruption is ___ dangerous that it ruins societies.', 'so dangerous that...', 'متوسط'],
    ['Reported Speech (Statements & Questions)', 'Backshift tenses when reporting verb is in the past (is→was, will→would, have→had).', 'Report: He said, «I will obey the law.»', 'He said that he would obey the law.', 'تطبيقي'],
    ['Education in the World & Academic Integrity', 'Distance learning, scholarships, illiteracy, plagiarism, exams, and equal opportunity.', 'What is «plagiarism»?', 'Copying someone else’s work or ideas without giving credit.', 'أساسي'],
    ['Astronomy & Space Exploration', 'Planets, galaxies, satellites, telescopes, benefits vs cost of space missions.', 'Why do scientists launch satellites?', 'For weather forecasting, telecommunications, GPS, and climate monitoring.', 'متوسط'],
    ['Paragraph & Essay Writing for BAC', 'Topic sentence + supporting ideas + linking words (moreover, however, consequently) + concluding sentence.', 'Name 3 contrast linking words.', 'However, although, whereas, in contrast.', 'أساسي'],
  ],
  [
    ['«Unless» is equivalent in meaning to:', ['because', 'if ... not', 'so that', 'therefore'], 1, 'Unless = if not (negative condition).'],
    ['Complete: It’s high time the government ___ strict laws against fraud.', ['passes', 'passed', 'will pass', 'pass'], 1, '«It’s high time» + subject + past simple.'],
    ['Complete: I wish I ___ more time to study yesterday.', ['have', 'had', 'had had', 'will have'], 2, 'Past regret uses «I wish + past perfect (had + P.P)».'],
    ['Complete: He is ___ a corrupt official that nobody trusts him.', ['so', 'such', 'too', 'very'], 1, 'Such + a/an + adjective + singular noun + that.'],
    ['Illegally copying original branded goods is called:', ['trade', 'counterfeiting / piracy', 'charity', 'farming'], 1, 'Counterfeiting means making fake copies of real products.'],
    ['Stealing money entrusted to your care in a company is:', ['bribery', 'embezzlement', 'nepotism', 'honesty'], 1, 'Embezzlement is stealing funds from one’s employer.'],
    ['Complete: The economy will grow ___ we eliminate corruption.', ['unless', 'providing that', 'despite', 'until'], 1, '«Providing that» means «if / on condition that».'],
    ['Reported speech: «We met the manager yesterday,» they said.', ['They said they had met the manager the day before.', 'They said we meet the manager.', 'They said they will meet.', 'They said meet him.'], 0, 'Past simple backshifts to past perfect; yesterday → the day before.'],
    ['Passive voice: Millions of people watch the match.', ['The match watched millions.', 'The match is watched by millions of people.', 'The match was watch.', 'The match watching.'], 1, 'Present simple passive = is/are + past participle.'],
    ['Using someone else’s writing as your own without citing it is:', ['graduation', 'plagiarism', 'cooperation', 'revision'], 1, 'Plagiarism violates academic integrity.'],
    ['Choose the right word: Ancient Egypt flourished ___ the Nile River.', ['along', 'against', 'without', 'above'], 0, 'Fertile land along the Nile made farming possible.'],
    ['«Had better» expresses:', ['past ability', 'strong advice / warning', 'future wish', 'comparison'], 1, 'You had better revise = strong advice (+ bare infinitive).'],
    ['The synonym of «prosperity» is:', ['collapse', 'flourishing / wealth', 'poverty', 'war'], 1, 'Prosperity means economic success and thriving.'],
    ['Complete: Despite ___ hard, he didn’t succeed.', ['work', 'working', 'he worked', 'worked'], 1, '«Despite» is followed by a noun or gerund (V+ing).'],
    ['Favouring relatives in hiring instead of qualified people is:', ['equality', 'nepotism', 'ethics', 'justice'], 1, 'Nepotism is unfair favouritism to family or friends.'],
    ['Astronomy is the scientific study of:', ['oceans', 'stars, planets, and space', 'plants', 'ancient coins'], 1, 'Astronomy explores celestial objects and the universe.'],
    ['Which suffix turns the verb «corrupt» into a noun?', ['-ly', '-tion', '-ful', '-less'], 1, 'Corrupt → corruption.'],
    ['«Consequently» and «therefore» express:', ['cause', 'result / consequence', 'addition', 'time'], 1, 'They introduce the effect of a previous statement.'],
    ['Complete: Neither Ali ___ Karim cheated in the exam.', ['or', 'nor', 'and', 'but'], 1, 'The correlative pair is «neither ... nor».'],
    ['«Fake» is the synonym of:', ['authentic', 'counterfeit / forged', 'genuine', 'legal'], 1, 'Genuine/authentic are opposites; forged/counterfeit are synonyms.'],
  ]
);

export const S3AS_LAW = makeBacSubject(
  '3as-gest',
  'law',
  'القانون (بكالوريا تسيير واقتصاد)',
  'from-indigo-600 to-blue-700',
  'عقد البيع، عقد الشركة، شركات التضامن والمساهمة، علاقات العمل الفردية والجماعية، والميزانية العامة والضرائب.',
  [
    ['عقد البيع وأركانه', 'توافق إرادتين على نقل ملكية شيء مقابل ثمن نقدي؛ أركانه الرضا، المحل، السبب، والشكلية في العقارات.', 'ما أركان عقد البيع الموضوعية؟', 'الرضا، المحل (المبيع والثمن)، والسبب المشروع.', 'أساسي'],
    ['عقد الشركة وأسباب انقضائها', 'التزام شخصين أو أكثر بتقديم حصة من مال أو عمل لاقتسام الربح أو الخسارة.', 'اذكر سببين لانقضاء الشركة.', 'انتهاء المدة، تحقق الغرض، الهلاك الكلي لرأس المال، أو الإفلاس.', 'متوسط'],
    ['شركات الأشخاص (شركة التضامن)', 'تقوم على الاعتبار الشخصي ويكون الشركاء متضامنين ومسؤولين عن الديون حتى في أموالهم الخاصة.', 'ما ميزة مسؤولية الشريك المتضامن؟', 'مسؤولية مطلقة وتضامنية غير محدودة.', 'متوسط'],
    ['شركات الأموال (شركة المساهمة SPA)', 'رأس مالها مقسم إلى أسهم قابلة للتداول وتقتصر مسؤولية المساهم على قيمة أسهمه فقط.', 'ما الحد الأدنى لعدد الشركاء في شركة المساهمة الجزائرية؟', '7 مساهمين على الأقل.', 'تطبيقي'],
    ['علاقات العمل الفردية وعقد العمل', 'يُبرم لمدة غير محددة (الأصل) أو محددة (الاستثناء)، ويحدد حقوق وواجبات العامل والمستخدم.', 'اذكر ثلاث حالات لإنهاء عقد العمل.', 'الاستقالة، التسريح القانوني، التقاعد، أو الوفاة.', 'أساسي'],
    ['علاقات العمل الجماعية والنزاعات (الإضراب والصلح)', 'النزاعات الجماعية تُحل بالمصالحة والوساطة والتحكيم قبل اللجوء للإضراب القانوني.', 'هل يجوز الإضراب في كل القطاعات دون قيود؟', 'لا، يجب احترام الحد الأدنى من الخدمة وحرمة القطاعات الحيوية.', 'تطبيقي'],
    ['الميزانية العامة للدولة', 'وثيقة مالية سنوية تقدر وتأذن بإيرادات ونفقات الدولة للسنة القادمة.', 'اذكر مبدأين من مبادئ الميزانية العامة.', 'السنوية، الوحدة، الشمولية، وعدم التخصيص.', 'أساسي'],
    ['الضرائب والرسوم (IRG / IBS / TVA)', 'اقتطاعات إجبارية لتمويل النفقات العامة، منها المباشرة (على الدخل والأرباح) وغير المباشرة (على الاستهلاك).', 'ميّز بين الضريبة المباشرة وغير المباشرة.', 'المباشرة يدفعها المكلف مباشرة (IRG)، وغير المباشرة تُنقل عبر الأسعار (TVA).', 'تطبيقي'],
  ],
  [
    ['في شركة المساهمة (SPA)، تقتصر مسؤولية الشريك المساهم على:', ['أمواله الخاصة كلها', 'قيمة أسهمه فقط', 'ديون المدير', 'نصف الأرباح'], 1, 'المسؤولية المحدودة من خصائص شركات الأموال.'],
    ['الضريبة على القيمة المضافة (TVA) تُصنَّف ضمن الضرائب:', ['المباشرة', 'غير المباشرة', 'العقارية', 'المعدومة'], 1, 'يتحملها المستهلك النهائي ضمن سعر السلعة أو الخدمة.'],
    ['أصل عقد العمل في القانون الجزائري هو العقد:', ['المحدد المدة', 'غير محدد المدة', 'الشفوي بدون حقوق', 'التجاري'], 1, 'غير المحدد المدة هو الأصل لحماية استقرار العامل.'],
    ['من خصائص شركة التضامن:', ['عدم الاعتبار الشخصي', 'المسؤولية التضامنية والمطلقة للشركاء', 'تقسيم رأس المال لأسهم بالبورصة', 'غياب العقد'], 1, 'يُسأل الشركاء بالتضامن في أموالهم الخاصة عن ديون الشركة.'],
    ['الضريبة على الدخل الإجمالي (IRG) تُصنَّف ضمن:', ['الرسوم الجمركية', 'الضرائب المباشرة', 'الوقف', 'القروض'], 1, 'تُفرض مباشرة على دخل الأفراد.'],
    ['من مبادئ الميزانية العامة للدولة:', ['السرية التامة', 'السنوية والوحدة والشمولية', 'التجديد كل 10 سنوات', 'الاقتطاع العشوائي'], 1, 'تُعدّ الميزانية وتُصادق لمدة سنة مالية واحدة.'],
    ['عقد البيع ينقل:', ['حق الانتفاع المؤقت فقط', 'ملكية المبيع إلى المشتري مقابل ثمن نقدي', 'مجرد وكالة', 'رهن'], 1, 'البيع عقد معاوضة ناقل للملكية.'],
    ['الشكلية (الكتابة الرسمية) في عقد بيع العقار تُعد:', ['شرطاً كمالياً فقط', 'ركناً شكلياً لازماً لصحة العقد', 'غير مطلوبة', 'ممنوعة'], 1, 'يشترط توثيق بيع العقارات لدى الموثق وشهرها.'],
    ['المرحلة الأولى القانونية لحل النزاع الجماعي في العمل هي:', ['الإضراب المباشر', 'المصالحة والوساطة', 'إغلاق المصنع', 'الفصل الجماعي'], 1, 'القانون يفرض اللجوء للمصالحة والوساطة قبل الإضراب.'],
    ['الضريبة على أرباح الشركات تُرمز بـ:', ['TVA', 'IBS', 'IRG', 'TAP'], 1, 'IBS = Impôt sur les Bénéfices des Sociétés.'],
  ]
);

/* ============================= BAC ARTS STREAM (شعبة الفنون الجديدة) ============================= */
export const S3AS_ART_PLASTIC = makeBacSubject(
  '3as-art_plastic',
  'plastic_arts',
  'الفنون التشكيلية (بكالوريا الفنون)',
  'from-rose-600 to-amber-500',
  'عناصر التكوين التشكيلي، نظرية الألوان، المنظور، تاريخ الفن، وتذوق الأعمال التشكيلية الجزائرية والعالمية.',
  [
    ['عناصر التكوين وقواعد التوازن التشكيلي', 'الخط، الشكل، الكتلة، الفضاء، اللون، الملمس، مع الإيقاع والتباين والوحدة.', 'ما الفرق بين الألوان الأساسية والثانوية؟', 'الأساسية (أحمر، أصفر، أزرق) لا تُستخلص من مزج غيرها، والثانوية ناتجة عن مزج لونين أساسيين.', 'أساسي'],
    ['المنظور الخطي والهوائي', 'يُعبّر عن العمق في السطح ثنائي الأبعاد عبر نقطة التلاشي وخط الأفق.', 'متى يُستعمل خط الأفق في الرسم المنظوري؟', 'لتحديد مستوى نظر الراسم واتجاه خطوط التلاشي.', 'متوسط'],
    ['المدارس الفنية الحديثة والفن الجزائري', 'الانطباعية، التكعيبية، التجريدية، ورواد الفن الجزائري مثل محمد راسم وباية محيي الدين.', 'بماذا تميزت أعمال الفنان محمد راسم؟', 'إحياء فن المنمنمات الجزائرية وتصوير التراث والحياة التقليدية بدقة وزخرفة.', 'تطبيقي'],
  ],
  [
    ['الألوان الأساسية في الفن التشكيلي هي:', ['الأخضر والبرتقالي والبنفسجي', 'الأحمر والأصفر والأزرق', 'الأسود والأبيض والرمادي', 'البني والوردي'], 1, 'تُمزج لتكوين باقي الألوان الثانوية والمشتقة.'],
    ['الفنان الجزائري رائد فن المنمنمات هو:', ['محمد راسم', 'بيكاسو', 'فان غوخ', 'ليوناردو دافنشي'], 0, 'أسس محمد راسم مدرسة المنمنمات الجزائرية الحديثة.'],
    ['النقطة التي تتجمع نحوها الخطوط المتوازية في المنظور هي:', ['مركز الدائرة', 'نقطة التلاشي', 'نقطة الأصل', 'خط القاعدة'], 1, 'نقطة التلاشي تقع عادة على خط الأفق.'],
    ['الفنانة الجزائرية صاحبة الرسوم الزاهية المستوحاة من التراث والطبيعة هي:', ['باية محيي الدين', 'موناليزا', 'فريدا كاهلو', 'ديلاكروا'], 0, 'اشتهرت باية بألوانها المشرقة ورموزها التراثية الجزائرية.'],
  ]
);

export const S3AS_ART_MUSIC = makeBacSubject(
  '3as-art_music',
  'music',
  'الموسيقى (بكالوريا الفنون)',
  'from-sky-600 to-indigo-600',
  'النظريات الموسيقية، السلالم والمقامات، الإيقاعات، والأنواع الموسيقية الجزائرية (الأندلسي، الشعبي، الصحراوي).',
  [
    ['المدرج الموسيقي والمفاتيح وقيم الأزمنة', 'يتكون المدرج من 5 أسطر و4 فراغات، وتُحدد الأزمنة بالمستديرة والبيضاء والسوداء وذات السن.', 'كم تساوي النوار (السوداء) مقارنة بالبلانش (البيضاء)؟', 'البيضاء تساوي سوداوين (2 زمنان مقابل زمن واحد).', 'أساسي'],
    ['التراث الموسيقي الجزائري الأصيل', 'المالوف والأندلسي والحوزي والشعبي والقبائلي والشاوي والترقي.', 'اذكر مدرسة من مدارس الموسيقى الأندلسية في الجزائر.', 'مدرسة قسنطينة (المالوف)، مدرسة الجزائر (الصنعة)، مدرسة تلمسان (الغرناطي).', 'متوسط'],
  ],
  [
    ['عدد الأسطر في المدرج الموسيقي هو:', ['4 أسطر', '5 أسطر', '6 أسطر', '7 أسطر'], 1, 'المدرج يتألف من 5 أسطر متوازية و4 فراغات.'],
    ['الموسيقى الأندلسية في قسنطينة تُعرف بـ:', ['المالوف', 'الراي', 'القناوي', 'الموشح الغربي'], 0, 'المالوف التراث الأندلسي العريق لمدينة قسنطينة.'],
    ['عدد العلامات الموسيقية الأساسية في السلم الغربي:', ['5', '7 (دو، ري، مي، فا، صول، لا، سي)', '9', '12'], 1, 'السلم الدياتونيك يضم سبع درجات.'],
    ['المسافة التي تعادل زمنين في ميزان 4/4 تُسمى:', ['السوداء', 'البيضاء (Blanche)', 'ذات السن', 'ذات السنين'], 1, 'البيضاء = زمنان، والمستديرة = أربعة أزمنة.'],
  ]
);

export const S3AS_ART_THEATER = makeBacSubject(
  '3as-art_theater',
  'theater',
  'المسرح (بكالوريا الفنون)',
  'from-amber-600 to-rose-600',
  'تاريخ المسرح العالمي والجزائري، البنية الدرامية، التمثيل والإخراج، والسينوغرافيا.',
  [
    ['البنية الدرامية للنص المسرحي', 'العرض (التمهيد)، العقدة (تأزم الصراع)، الذروة، ثم الحل.', 'ما العنصر المحرك للفعل الدرامي؟', 'الصراع الدرامي بين الشخصيات أو القوى.', 'أساسي'],
    ['المسرح الجزائري وأعلامه', 'رشيد قسنطيني، محيي الدين بشطارزي، ولد عبد الرحمن كاكي، وعبد القادر علولة.', 'اذكر عملاً شهيراً للكاتب كاتب ياسين أو علولة.', '«الأجواد» أو «الأقوال» لعبد القادر علولة، و«الجثة المطوّقة» لكاتب ياسين.', 'متوسط'],
  ],
  [
    ['ما هو العنصر الأساسي الذي يدفع الأحداث المسرحية للأمام؟', ['الديكور وحده', 'الصراع الدرامي', 'الإضاءة فقط', 'الستارة'], 1, 'بدون صراع لا يوجد فعل درامي حقيقي.'],
    ['يُعد من أبرز رواد المسرح الجزائري الشعبي والتجريبي:', ['عبد القادر علولة', 'شكسبير', 'مولير', 'سوفوكليس'], 0, 'قدم علولة «الحلقة» و«القوال» والأجواد.'],
    ['فن تصميم الفضاء المسرحي والديكور والإضاءة يُسمى:', ['الطبوغرافيا', 'السينوغرافيا', 'السيمفونية', 'الفلسفة'], 1, 'السينوغرافيا توظّف العناصر البصرية لخدمة العرض.'],
    ['اللحظة الأعلى توتراً في البنية الدرامية تُسمى:', ['الاستهلال', 'الذروة', 'الهامش', 'الخاتمة'], 1, 'تسبق الذروة الحل مباشرة.'],
  ]
);

export const S3AS_ART_AUDIO = makeBacSubject(
  '3as-art_audio',
  'audiovisual',
  'السمعي البصري (بكالوريا الفنون)',
  'from-cyan-600 to-slate-800',
  'لغة الصورة، زوايا التصوير، اللقطات السينمائية، السيناريو، المونتاج، والصوت.',
  [
    ['أنواع اللقطات وزوايا التصوير', 'اللقطة العامة (تحديد المكان)، المتوسطة (تفاعل الشخصيات)، القريبة (المشاعر)، والزاوية المنخفضة/المرتفعة.', 'ما الدلالة النفسية للقطة القريبة (Close-up)؟', 'إبراز مشاعر الشخصية وتفاصيل تعابير الوجه بعمق.', 'أساسي'],
    ['السيناريو والمونتاج', 'السيناريو يحوّل الفكرة إلى مشاهد وحوار، والمونتاج يركّب اللقطات لبناء الإيقاع والمعنى.', 'ما الفرق بين المونتاج المتوازي والمتعاقب؟', 'المتوازي يعرض حدثين متزامنين في مكانين مختلفين، والمتعاقب يتبع تسلسلاً زمنياً مباشراً.', 'متوسط'],
  ],
  [
    ['اللقطة التي تُستعمل لإظهار تفاصيل الوجه والمشاعر هي:', ['اللقطة العامة جداً', 'اللقطة القريبة (Close-up)', 'اللقطة البعيدة', 'اللقطة الجوية'], 1, 'تُركز اللقطة القريبة على العاطفة والتعابير.'],
    ['المرحلة التي يتم فيها ترتيب ودمج اللقطات والصوت بعد التصوير تُسمى:', ['التجهيز', 'المونتاج (التركيب)', 'الإنتاج الأولي', 'التوزيع'], 1, 'المونتاج يصنع إيقاع الفيلم النهائي.'],
    ['التصوير من زاوية منخفضة (Contre-plongée) يوحي عادة بـ:', ['الضعف والهزيمة', 'القوة والعظمة والسيطرة', 'الفكاهة فقط', 'الضباب'], 1, 'النظر من أسفل لأعلى يعظم الموضوع المصوّر.'],
    ['المخطط المرسوم لتتابع لقطات الفيلم قبل التصوير يُسمى:', ['الستوري بورد (Storyboard)', 'البوستر', 'المانشيت', 'النوتة'], 0, 'لوحة القصة المصورة تساعد الفريق في تخطيط كل لقطة.'],
  ]
);
