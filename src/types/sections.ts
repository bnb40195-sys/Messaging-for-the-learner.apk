export interface AppSectionItem {
  id: string;
  label: string;
  desc: string;
  targetType: 'view' | 'url' | 'text';
  targetValue: string;
  textContent?: string;
  imageUrl?: string;
  iconName:
    | 'home'
    | 'book'
    | 'user'
    | 'users'
    | 'file'
    | 'laptop'
    | 'globe'
    | 'star'
    | 'award'
    | 'map-pin'
    | 'message-circle';
  color: string;
}

export type HomeBlockId = 'hero' | 'countdown' | 'calendar' | 'support';

export interface HomeBlockConfig {
  id: HomeBlockId;
  label: string;
  visible: boolean;
}

export const DEFAULT_OFFICIAL_SITE_URL = 'https://www.onefd.edu.dz/';

export const DEFAULT_SECTIONS: AppSectionItem[] = [
  {
    id: 'home',
    label: 'الواجهة الرئيسية',
    desc: 'البوابة العامة والرزنامة والتنبيهات',
    targetType: 'view',
    targetValue: 'home',
    iconName: 'home',
    color: 'from-blue-600 to-sky-600',
  },
  {
    id: 'platforms',
    label: 'الأرضيات التعليمية (المعلام)',
    desc: 'روابط المتوسط والثانوي (1-2-3 ثانوي)',
    targetType: 'view',
    targetValue: 'platforms',
    iconName: 'book',
    color: 'from-emerald-600 to-teal-600',
  },
  {
    id: 'documents',
    label: 'سحب الوثائق',
    desc: 'إعادة طبع الوثائق، رقم التسجيل، تسجيل الدخول (جديد / سابق)، وأي استفسار',
    targetType: 'view',
    targetValue: 'documents',
    iconName: 'file',
    color: 'from-amber-600 to-orange-600',
  },
  {
    id: 'homework',
    label: 'الفرض الإلكتروني الرسمي',
    desc: 'اجتياز الفروض واحتساب المراقبة المستمرة',
    targetType: 'view',
    targetValue: 'homework',
    iconName: 'laptop',
    color: 'from-slate-700 to-slate-900',
  },
  {
    id: 'app-topics',
    label: 'مواضيع وأسئلة التطبيق',
    desc: 'مواضيع وأسئلة مفصولة 100% حسب كل سنة وشعبة وتخصص',
    targetType: 'view',
    targetValue: 'app-topics',
    iconName: 'award',
    color: 'from-blue-600 to-cyan-600',
  },
  {
    id: 'chat',
    label: 'دردشة الطلاب',
    desc: 'تواصل مباشر بين الطلاب حسب المستوى مع صور مخصصة',
    targetType: 'view',
    targetValue: 'chat',
    iconName: 'message-circle',
    color: 'from-emerald-600 to-teal-600',
  },
  {
    id: 'centers',
    label: 'المراكز الولائية',
    desc: 'عناوين وأرقام هواتف وفاكس المراكز الولائية والولايات التابعة',
    targetType: 'view',
    targetValue: 'centers',
    iconName: 'map-pin',
    color: 'from-cyan-600 to-blue-700',
  },
];

export const DEFAULT_HOME_BLOCKS: HomeBlockConfig[] = [
  { id: 'hero', label: 'بطاقة البوابة الترحيبية', visible: true },
  { id: 'countdown', label: 'العد التنازلي للامتحان', visible: true },
  { id: 'calendar', label: 'رزنامة التقويمات التكوينية', visible: true },
  { id: 'support', label: 'المرافقة البيداغوجية والنفسية', visible: true },
];
