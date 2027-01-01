export type SectionKey =
  | 'platforms'
  | 'registration'
  | 'documents'
  | 'homework'
  | 'middle'
  | 'secondary'
  | 'centers'
  | 'students'
  | 'app-topics'
  | 'chat'
  | 'level-detail'
  | (string & {});

export type SectionAccentColor = 'blue' | 'emerald' | 'amber' | 'rose' | 'slate';

export type CustomSectionEntryType =
  | 'url'
  | 'text'
  | 'image'
  | 'section'
  | 'file'
  | 'phone';

export interface InternalSectionOption {
  key: string;
  label: string;
  group?: string;
}

export interface ButtonOverride {
  label?: string;
  subtitle?: string;
  actionType?: 'default' | 'url' | 'text' | 'section';
  url?: string;
  textTitle?: string;
  textBody?: string;
  sectionTarget?: string;
  hidden?: boolean;
}

export type ButtonOverridesMap = Record<string, Record<string, ButtonOverride>>;
export type ButtonOrdersMap = Record<string, string[]>;

export interface CustomSectionEntry {
  id: string;
  type: CustomSectionEntryType;
  title: string;
  subtitle?: string;
  url?: string;
  textBody?: string;
  imageUrl?: string;
  sectionTarget?: string;
  phoneNumber?: string;
  accentColor?: SectionAccentColor;
  displayMode?: 'card' | 'button';
}

export type SectionEntriesMap = Record<string, CustomSectionEntry[]>;

export interface SectionHeaderOverride {
  title?: string;
  subtitle?: string;
  note?: string;
}

export type SectionHeadersMap = Record<string, SectionHeaderOverride>;

export interface HomeCustomWidget {
  id: string;
  type: 'text' | 'image' | 'url';
  title?: string;
  body?: string;
  imageUrl?: string;
  url?: string;
  accent?: 'blue' | 'emerald' | 'amber' | 'slate';
}

export interface HeroOverride {
  badge?: string;
  title?: string;
  subtitle?: string;
  imageUrl?: string;
}

export interface HomeCountdownOverride {
  title?: string;
  desc?: string;
  daysLabel?: string;
  targetDateIso?: string;
  syncWithCalendar?: boolean;
}

export interface HomeCalendarMilestone {
  num: string;
  title: string;
  dateText: string;
  durationText: string;
  startDateIso?: string;
  endDateIso?: string;
  isPrimary?: boolean;
  badgeText?: string;
}

export interface HomeCalendarOverride {
  badge?: string;
  title?: string;
  subtitle?: string;
  sectionLabel?: string;
  milestones?: HomeCalendarMilestone[];
  noteTitle?: string;
  noteBody?: string;
}

export interface HomeSupportOverride {
  badge?: string;
  title?: string;
  subtitle?: string;
  card1Title?: string;
  card1Desc?: string;
  card2Title?: string;
  card2Desc?: string;
}

export interface HomeBlocksContentOverride {
  countdown?: HomeCountdownOverride;
  calendar?: HomeCalendarOverride;
  support?: HomeSupportOverride;
}

export const DEFAULT_CALENDAR_MILESTONES: HomeCalendarMilestone[] = [
  {
    num: '01',
    title: 'فرض المراقبة الذاتية رقم 01',
    dateText: 'من 22 ديسمبر 2026 إلى 21 جانفي 2027',
    durationText: 'المدة: 31 يوماً',
    startDateIso: '2026-12-22',
    endDateIso: '2027-01-21',
  },
  {
    num: '02',
    title: 'نشر إجابات فرض المراقبة الذاتية رقم 01',
    dateText: 'من 11 جانفي 2027 إلى 11 فيفري 2027',
    durationText: 'المدة: 32 يوماً',
    startDateIso: '2027-01-11',
    endDateIso: '2027-02-11',
  },
  {
    num: '03',
    title: 'الفرض الإلكتروني الرسمي',
    dateText: 'من 22 فيفري 2027 إلى 25 مارس 2027',
    durationText: 'المدة: 32 يوماً',
    startDateIso: '2027-02-22',
    endDateIso: '2027-03-25',
    isPrimary: true,
    badgeText: 'إجباري',
  },
  {
    num: '04',
    title: 'فرض المراقبة الذاتية رقم 02',
    dateText: 'من 15 مارس 2027 إلى 15 أفريل 2027',
    durationText: 'المدة: 32 يوماً',
    startDateIso: '2027-03-15',
    endDateIso: '2027-04-15',
  },
  {
    num: '05',
    title: 'نشر إجابات فرض المراقبة الذاتية رقم 02',
    dateText: 'من 12 أفريل 2027 إلى 29 أفريل 2027',
    durationText: 'المدة: 18 يوماً',
    startDateIso: '2027-04-12',
    endDateIso: '2027-04-29',
  },
];

const ARABIC_MONTH_MAP: Record<string, number> = {
  جانفي: 1,
  يناير: 1,
  فيفري: 2,
  فبراير: 2,
  مارس: 3,
  أفريل: 4,
  افريل: 4,
  أبريل: 4,
  ابريل: 4,
  ماي: 5,
  مايو: 5,
  جوان: 6,
  يونيو: 6,
  جويلية: 7,
  يوليو: 7,
  أوت: 8,
  اوت: 8,
  أغسطس: 8,
  اغسطس: 8,
  سبتمبر: 9,
  أكتوبر: 10,
  اكتوبر: 10,
  نوفمبر: 11,
  ديسمبر: 12,
};

function toIsoDate(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function parseArabicDateRange(dateText: string): { startIso?: string; endIso?: string } {
  if (!dateText) return {};
  const normalized = dateText.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  const monthNames = Object.keys(ARABIC_MONTH_MAP).join('|');
  const re = new RegExp(`(\\d{1,2})\\s+(${monthNames})\\s+(\\d{4})`, 'g');
  const matches: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(normalized)) !== null) {
    const day = Number(m[1]);
    const month = ARABIC_MONTH_MAP[m[2]];
    const year = Number(m[3]);
    if (month && day >= 1 && day <= 31 && year >= 2020 && year <= 2040) {
      matches.push(toIsoDate(year, month, day));
    }
  }
  if (matches.length >= 2) return { startIso: matches[0], endIso: matches[1] };
  if (matches.length === 1) return { startIso: matches[0], endIso: matches[0] };
  return {};
}

function isoToLocalMs(iso: string, endOfDay = false): number | null {
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  if (endOfDay) {
    return new Date(parts[0], parts[1] - 1, parts[2], 23, 59, 59, 999).getTime();
  }
  return new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0, 0).getTime();
}

export function getMilestoneDates(milestone: HomeCalendarMilestone): {
  startIso?: string;
  endIso?: string;
  startMs: number | null;
  endMs: number | null;
} {
  const parsed = parseArabicDateRange(milestone.dateText);
  const startIso = milestone.startDateIso || parsed.startIso;
  const endIso = milestone.endDateIso || parsed.endIso;
  return {
    startIso,
    endIso,
    startMs: startIso ? isoToLocalMs(startIso, false) : null,
    endMs: endIso ? isoToLocalMs(endIso, true) : null,
  };
}

export interface MilestoneStatusInfo {
  state: 'active' | 'upcoming' | 'ended' | 'unknown';
  daysDiff: number;
  badgeText: string;
}

export function getMilestoneStatus(
  milestone: HomeCalendarMilestone,
  nowMs: number = Date.now()
): MilestoneStatusInfo {
  const { startMs, endMs } = getMilestoneDates(milestone);
  if (startMs === null || endMs === null) {
    return { state: 'unknown', daysDiff: 0, badgeText: '' };
  }
  const dayMs = 1000 * 60 * 60 * 24;
  if (nowMs >= startMs && nowMs <= endMs) {
    const left = Math.max(0, Math.ceil((endMs - nowMs) / dayMs));
    return {
      state: 'active',
      daysDiff: left,
      badgeText: left <= 1 ? 'جارٍ الآن · آخر يوم' : `جارٍ الآن · متبقٍ ${left} ي`,
    };
  }
  if (nowMs < startMs) {
    const until = Math.max(1, Math.ceil((startMs - nowMs) / dayMs));
    return {
      state: 'upcoming',
      daysDiff: until,
      badgeText: until === 1 ? 'يبدأ غداً' : `بعد ${until} ي`,
    };
  }
  return { state: 'ended', daysDiff: 0, badgeText: 'منتهٍ' };
}

export interface ActiveCalendarCountdown {
  mode: 'active' | 'upcoming' | 'exam';
  milestoneNum?: string;
  label: string;
  statusBadge: string;
  dateRangeText: string;
  targetDescription: string;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  progressPercent: number;
  examDaysLeft: number;
  activeCount: number;
}

function splitDuration(diffMs: number) {
  const clamped = Math.max(0, diffMs);
  const totalSeconds = Math.floor(clamped / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

export function computeCalendarCountdown(
  milestones: HomeCalendarMilestone[],
  fallbackExamIso?: string,
  nowMs: number = Date.now(),
  manualOptions?: {
    enabled: boolean;
    title: string;
    desc: string;
  }
): ActiveCalendarCountdown {
  const examIso = fallbackExamIso || '2027-05-05';
  const examMs = isoToLocalMs(examIso, false) ?? new Date(2027, 4, 5, 0, 0, 0, 0).getTime();
  const examDaysLeft = Math.max(0, Math.ceil((examMs - nowMs) / (1000 * 60 * 60 * 24)));

  if (manualOptions?.enabled) {
    const parts = splitDuration(examMs - nowMs);
    return {
      mode: 'exam',
      label: manualOptions.title,
      statusBadge: 'موعد مخصص',
      dateRangeText: manualOptions.desc,
      targetDescription: 'الوقت المتبقي للموعد المحدد',
      ...parts,
      progressPercent: 0,
      examDaysLeft,
      activeCount: 0,
    };
  }

  const enriched = milestones
    .map((m) => ({ m, ...getMilestoneDates(m) }))
    .filter((x): x is { m: HomeCalendarMilestone; startIso?: string; endIso?: string; startMs: number; endMs: number } =>
      x.startMs !== null && x.endMs !== null
    );

  const activeItems = enriched
    .filter((x) => nowMs >= x.startMs && nowMs <= x.endMs)
    .sort((a, b) => a.endMs - b.endMs);

  if (activeItems.length > 0) {
    const current = activeItems[0];
    const parts = splitDuration(current.endMs - nowMs);
    const total = Math.max(1, current.endMs - current.startMs);
    const progressPercent = Math.min(100, Math.max(0, Math.round(((nowMs - current.startMs) / total) * 100)));
    return {
      mode: 'active',
      milestoneNum: current.m.num,
      label: current.m.title,
      statusBadge: current.m.isPrimary ? 'جارٍ الآن · إجباري' : 'تقويم جارٍ الآن',
      dateRangeText: current.m.dateText,
      targetDescription: 'الوقت المتبقي لانتهاء هذه المحطة',
      ...parts,
      progressPercent,
      examDaysLeft,
      activeCount: activeItems.length,
    };
  }

  const upcomingItems = enriched
    .filter((x) => nowMs < x.startMs)
    .sort((a, b) => a.startMs - b.startMs);

  if (upcomingItems.length > 0) {
    const next = upcomingItems[0];
    const parts = splitDuration(next.startMs - nowMs);
    return {
      mode: 'upcoming',
      milestoneNum: next.m.num,
      label: next.m.title,
      statusBadge: next.m.isPrimary ? 'المحطة القادمة · إجباري' : 'المحطة القادمة',
      dateRangeText: next.m.dateText,
      targetDescription: 'الوقت المتبقي لانطلاق هذه المحطة',
      ...parts,
      progressPercent: 0,
      examDaysLeft,
      activeCount: 0,
    };
  }

  const parts = splitDuration(examMs - nowMs);
  return {
    mode: 'exam',
    label: manualOptions?.title || 'امتحان إثبات المستوى',
    statusBadge: 'بعد انتهاء التقويمات',
    dateRangeText: manualOptions?.desc || `الموعد المقرر: ${examIso}`,
    targetDescription: 'الوقت المتبقي للامتحان النهائي',
    ...parts,
    progressPercent: 0,
    examDaysLeft,
    activeCount: 0,
  };
}

const STORAGE_KEYS = {
  buttonOverrides: 'onefd_button_overrides_v1',
  buttonOrders: 'onefd_button_orders_v1',
  sectionEntries: 'onefd_section_entries_v1',
  sectionHeaders: 'onefd_section_headers_v1',
  homeWidgets: 'onefd_home_widgets_v1',
  heroOverride: 'onefd_hero_override_v1',
  homeBlocksContent: 'onefd_home_blocks_content_v1',
  showInlineAdminTools: 'onefd_show_inline_admin_tools_v1',
};

export function sortItemsByOrder<T>(
  items: T[],
  getId: (item: T) => string,
  order?: string[]
): T[] {
  if (!order || order.length === 0) return items;
  const rank = new Map<string, number>();
  order.forEach((id, idx) => rank.set(id, idx));
  return [...items].sort((a, b) => {
    const rA = rank.has(getId(a)) ? rank.get(getId(a))! : Number.MAX_SAFE_INTEGER;
    const rB = rank.has(getId(b)) ? rank.get(getId(b))! : Number.MAX_SAFE_INTEGER;
    if (rA !== rB) return rA - rB;
    return 0;
  });
}

export function normalizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
    return '';
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
    return '';
  }
  return `https://${trimmed}`;
}

export function sanitizePhoneHref(raw: string): string {
  const cleaned = raw.trim().replace(/^tel:/i, '').replace(/[^\d+]/g, '');
  if (!cleaned || !/\d/.test(cleaned)) return '';
  return `tel:${cleaned}`;
}

export function sanitizeImageSrc(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:image/')) return trimmed;
  if (trimmed.startsWith('/')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return normalizeExternalUrl(trimmed);
}

export function loadButtonOverrides(): ButtonOverridesMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.buttonOverrides);
    const parsed = raw ? (JSON.parse(raw) as ButtonOverridesMap) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveButtonOverrides(data: ButtonOverridesMap): void {
  try {
    localStorage.setItem(STORAGE_KEYS.buttonOverrides, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSectionEntries(): SectionEntriesMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.sectionEntries);
    const parsed = raw ? (JSON.parse(raw) as SectionEntriesMap) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveSectionEntries(data: SectionEntriesMap): void {
  try {
    localStorage.setItem(STORAGE_KEYS.sectionEntries, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSectionHeaders(): SectionHeadersMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.sectionHeaders);
    const parsed = raw ? (JSON.parse(raw) as SectionHeadersMap) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveSectionHeaders(data: SectionHeadersMap): void {
  try {
    localStorage.setItem(STORAGE_KEYS.sectionHeaders, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadHomeWidgets(): HomeCustomWidget[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.homeWidgets);
    const parsed = raw ? (JSON.parse(raw) as HomeCustomWidget[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHomeWidgets(data: HomeCustomWidget[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.homeWidgets, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadHeroOverride(): HeroOverride {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.heroOverride);
    const parsed = raw ? (JSON.parse(raw) as HeroOverride) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveHeroOverride(data: HeroOverride): void {
  try {
    localStorage.setItem(STORAGE_KEYS.heroOverride, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadHomeBlocksContent(): HomeBlocksContentOverride {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.homeBlocksContent);
    const parsed = raw ? (JSON.parse(raw) as HomeBlocksContentOverride) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveHomeBlocksContent(data: HomeBlocksContentOverride): void {
  try {
    localStorage.setItem(STORAGE_KEYS.homeBlocksContent, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadButtonOrders(): ButtonOrdersMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.buttonOrders);
    const parsed = raw ? (JSON.parse(raw) as ButtonOrdersMap) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveButtonOrders(data: ButtonOrdersMap): void {
  try {
    localStorage.setItem(STORAGE_KEYS.buttonOrders, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadShowInlineAdminTools(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.showInlineAdminTools) === '1';
  } catch {
    return false;
  }
}

export function saveShowInlineAdminTools(show: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEYS.showInlineAdminTools, show ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
}

export async function compressImageToDataUrl(file: File, maxWidth = 1000): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('ملف الصورة فارغ.'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('صيغة الصورة غير مدعومة.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        try {
          const isPng = file.type === 'image/png' && file.size < 250 * 1024;
          const out = isPng
            ? canvas.toDataURL('image/png')
            : canvas.toDataURL('image/jpeg', 0.82);
          resolve(out);
        } catch {
          resolve(result);
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
