import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  Eye,
  EyeOff,
  FileDown,
  FileText,
  Globe,
  ImagePlus,
  LayoutGrid,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ButtonOverride,
  compressImageToDataUrl,
  CustomSectionEntry,
  CustomSectionEntryType,
  InternalSectionOption,
  normalizeExternalUrl,
  sanitizeImageSrc,
  sanitizePhoneHref,
  SectionAccentColor,
  SectionHeaderOverride,
} from '../lib/customContent';

interface SectionNavContextValue {
  onNavigateToSection?: (sectionKey: string) => void;
  availableSections: InternalSectionOption[];
}

const SectionNavContext = createContext<SectionNavContextValue>({
  availableSections: [],
});

export const SectionNavProvider: React.FC<{
  onNavigateToSection?: (sectionKey: string) => void;
  availableSections: InternalSectionOption[];
  children: React.ReactNode;
}> = ({ onNavigateToSection, availableSections, children }) => (
  <SectionNavContext.Provider value={{ onNavigateToSection, availableSections }}>
    {children}
  </SectionNavContext.Provider>
);

export function useSectionNav() {
  return useContext(SectionNavContext);
}

const ACCENT_STYLES: Record<
  SectionAccentColor,
  {
    label: string;
    swatch: string;
    softBg: string;
    softText: string;
    solidBg: string;
    borderHover: string;
  }
> = {
  blue: {
    label: 'أزرق',
    swatch: 'bg-blue-600',
    softBg: 'bg-blue-50 dark:bg-blue-950/60',
    softText: 'text-blue-600 dark:text-sky-400',
    solidBg: 'bg-blue-600',
    borderHover: 'hover:border-blue-400 dark:hover:border-blue-500',
  },
  emerald: {
    label: 'أخضر',
    swatch: 'bg-emerald-600',
    softBg: 'bg-emerald-50 dark:bg-emerald-950/60',
    softText: 'text-emerald-600 dark:text-emerald-400',
    solidBg: 'bg-emerald-600',
    borderHover: 'hover:border-emerald-400 dark:hover:border-emerald-500',
  },
  amber: {
    label: 'ذهبي',
    swatch: 'bg-amber-500',
    softBg: 'bg-amber-50 dark:bg-amber-950/60',
    softText: 'text-amber-600 dark:text-amber-400',
    solidBg: 'bg-amber-500',
    borderHover: 'hover:border-amber-400 dark:hover:border-amber-500',
  },
  rose: {
    label: 'قرمزي',
    swatch: 'bg-rose-600',
    softBg: 'bg-rose-50 dark:bg-rose-950/60',
    softText: 'text-rose-600 dark:text-rose-400',
    solidBg: 'bg-rose-600',
    borderHover: 'hover:border-rose-400 dark:hover:border-rose-500',
  },
  slate: {
    label: 'داكن',
    swatch: 'bg-slate-700',
    softBg: 'bg-slate-100 dark:bg-slate-800',
    softText: 'text-slate-700 dark:text-slate-300',
    solidBg: 'bg-slate-700 dark:bg-slate-600',
    borderHover: 'hover:border-slate-400 dark:hover:border-slate-500',
  },
};

function getDefaultAccentForType(type: CustomSectionEntryType): SectionAccentColor {
  switch (type) {
    case 'url':
      return 'emerald';
    case 'text':
      return 'blue';
    case 'image':
      return 'blue';
    case 'section':
      return 'amber';
    case 'file':
      return 'rose';
    case 'phone':
      return 'slate';
    default:
      return 'blue';
  }
}

export interface SectionCustomizationContext {
  isAdmin: boolean;
  showInlineTools?: boolean;
  buttonOverrides: Record<string, ButtonOverride>;
  buttonOrder?: string[];
  customEntries: CustomSectionEntry[];
  sectionHeader?: SectionHeaderOverride;
  onSaveButtonOverride: (buttonId: string, next: ButtonOverride) => void;
  onResetButtonOverride: (buttonId: string) => void;
  onMoveButton?: (buttonId: string, dir: 'up' | 'down', defaultIds: string[]) => void;
  onResetSectionOverrides: () => void;
  onSaveCustomEntry: (entry: Omit<CustomSectionEntry, 'id'>, editingId?: string) => void;
  onDeleteCustomEntry: (entryId: string) => void;
  onMoveCustomEntry: (entryId: string, dir: 'up' | 'down') => void;
  onSaveSectionHeader?: (next: SectionHeaderOverride) => void;
  onResetSectionHeader?: () => void;
  onNavigateToSection?: (sectionKey: string) => void;
  availableSections?: InternalSectionOption[];
}

export function useSectionEditor(customization?: SectionCustomizationContext) {
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingButton, setEditingButton] = useState<EditableButtonTarget | null>(null);
  const [isHeaderModalOpen, setIsHeaderModalOpen] = useState(false);
  const [entryModal, setEntryModal] = useState<{
    isOpen: boolean;
    initialType: CustomSectionEntryType;
    editingEntry: CustomSectionEntry | null;
  }>({ isOpen: false, initialType: 'url', editingEntry: null });

  const isAdmin = Boolean(customization?.isAdmin && customization?.showInlineTools !== false);
  const rawIsAdmin = Boolean(customization?.isAdmin);
  const overrides = customization?.buttonOverrides || {};
  const buttonOrder = customization?.buttonOrder || [];
  const entries = customization?.customEntries || [];
  const sectionHeader = customization?.sectionHeader || {};
  const hasHeaderOverride = Boolean(
    sectionHeader.title || sectionHeader.subtitle || sectionHeader.note
  );
  const hasOverrides =
    Object.keys(overrides).length > 0 || buttonOrder.length > 0 || hasHeaderOverride;

  return {
    isAdmin,
    rawIsAdmin,
    isEditMode,
    setIsEditMode,
    editingButton,
    setEditingButton,
    isHeaderModalOpen,
    setIsHeaderModalOpen,
    entryModal,
    setEntryModal,
    overrides,
    buttonOrder,
    entries,
    sectionHeader,
    hasHeaderOverride,
    hasOverrides,
  };
}

interface SectionAdminToolbarProps {
  isAdmin: boolean;
  isEditMode: boolean;
  hasOverrides: boolean;
  onToggleEditMode: () => void;
  onOpenAddEntry: (type: CustomSectionEntryType) => void;
  onResetSectionOverrides: () => void;
  onEditSectionHeader?: () => void;
  hideButtonEditToggle?: boolean;
}

export const SectionAdminToolbar: React.FC<SectionAdminToolbarProps> = ({
  isAdmin,
  isEditMode,
  hasOverrides,
  onToggleEditMode,
  onOpenAddEntry,
  onResetSectionOverrides,
  onEditSectionHeader,
  hideButtonEditToggle = false,
}) => {
  if (!isAdmin) return null;

  return (
    <div className="w-full max-w-md mb-4 p-3 rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-blue-200 dark:border-blue-800/70 shadow-sm space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-black text-blue-700 dark:text-sky-300 flex items-center gap-1.5">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>تعديل هذا القسم ومحتواه</span>
        </span>

        <div className="flex items-center gap-1.5 flex-wrap">
          {onEditSectionHeader && (
            <button
              type="button"
              onClick={onEditSectionHeader}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 text-slate-700 dark:text-slate-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <Pencil className="w-3 h-3" />
              <span>تعديل عنوان القسم</span>
            </button>
          )}

          {!hideButtonEditToggle && (
            <button
              type="button"
              onClick={onToggleEditMode}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer ${
                isEditMode
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-300 hover:bg-blue-100'
              }`}
            >
              <Pencil className="w-3 h-3" />
              <span>{isEditMode ? 'إنهاء تعديل الأزرار' : 'تعديل الأزرار'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => onOpenAddEntry('url')}
          className="py-2 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 shrink-0" />
          <span>زر / موقع</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenAddEntry('text')}
          className="py-2 px-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-pointer"
        >
          <FileText className="w-3.5 h-3.5 shrink-0" />
          <span>إضافة نص</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenAddEntry('image')}
          className="py-2 px-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-pointer"
        >
          <ImagePlus className="w-3.5 h-3.5 shrink-0" />
          <span>إضافة صورة</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenAddEntry('section')}
          className="py-2 px-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-pointer"
        >
          <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
          <span>قسم داخلي</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenAddEntry('file')}
          className="py-2 px-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-pointer"
        >
          <FileDown className="w-3.5 h-3.5 shrink-0" />
          <span>ملف / PDF</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenAddEntry('phone')}
          className="py-2 px-2 rounded-xl bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-pointer"
        >
          <Phone className="w-3.5 h-3.5 shrink-0" />
          <span>اتصال هاتفي</span>
        </button>
      </div>

      {hasOverrides && (
        <button
          type="button"
          onClick={onResetSectionOverrides}
          className="w-full py-1.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
          title="استعادة الإعدادات الافتراضية لهذا القسم"
        >
          <RotateCcw className="w-3 h-3" />
          <span>استعادة الإعدادات الافتراضية للقسم</span>
        </button>
      )}
    </div>
  );
};

interface SectionHeaderEditModalProps {
  isOpen: boolean;
  current?: SectionHeaderOverride;
  defaultTitle: string;
  defaultSubtitle?: string;
  defaultNote?: string;
  onSave: (next: SectionHeaderOverride) => void;
  onReset?: () => void;
  onClose: () => void;
}

export const SectionHeaderEditModal: React.FC<SectionHeaderEditModalProps> = ({
  isOpen,
  current,
  defaultTitle,
  defaultSubtitle = '',
  defaultNote = '',
  onSave,
  onReset,
  onClose,
}) => {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setTitle(current?.title ?? defaultTitle);
    setSubtitle(current?.subtitle ?? defaultSubtitle);
    setNote(current?.note ?? defaultNote);
  }, [isOpen, current, defaultTitle, defaultSubtitle, defaultNote]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      title: title.trim() || defaultTitle,
      subtitle: subtitle.trim(),
      note: note.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Pencil className="w-4 h-4 text-blue-600 dark:text-sky-400" />
            <span>تعديل عنوان ومحتوى القسم</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              عنوان القسم:
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 font-bold text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              الوصف المختصر تحت العنوان (اختياري):
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="اكتب وصفاً مختصراً للقسم..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              ملاحظة أو نص تعريفي إضافي (اختياري):
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="توجيه أو ملاحظة تظهر أعلى القسم..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white resize-y"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>حفظ التعديل</span>
            </button>
            {onReset && (
              <button
                type="button"
                onClick={() => {
                  onReset();
                  onClose();
                }}
                className="px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>افتراضي</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export interface EditableButtonTarget {
  id: string;
  defaultLabel: string;
  defaultSubtitle?: string;
  defaultUrl?: string;
}

interface ButtonEditModalProps {
  target: EditableButtonTarget | null;
  currentOverride?: ButtonOverride;
  availableSections?: InternalSectionOption[];
  onSave: (buttonId: string, next: ButtonOverride) => void;
  onReset: (buttonId: string) => void;
  onClose: () => void;
}

export const ButtonEditModal: React.FC<ButtonEditModalProps> = ({
  target,
  currentOverride,
  availableSections: propSections,
  onSave,
  onReset,
  onClose,
}) => {
  const navCtx = useSectionNav();
  const sectionOptions = propSections && propSections.length > 0 ? propSections : navCtx.availableSections;

  const [label, setLabel] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [actionType, setActionType] = useState<'default' | 'url' | 'text' | 'section'>('default');
  const [url, setUrl] = useState('');
  const [textTitle, setTextTitle] = useState('');
  const [textBody, setTextBody] = useState('');
  const [sectionTarget, setSectionTarget] = useState('');
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!target) return;
    setLabel(currentOverride?.label ?? target.defaultLabel);
    setSubtitle(currentOverride?.subtitle ?? target.defaultSubtitle ?? '');
    setActionType(currentOverride?.actionType ?? (target.defaultUrl ? 'url' : 'default'));
    setUrl(currentOverride?.url ?? target.defaultUrl ?? '');
    setTextTitle(currentOverride?.textTitle ?? target.defaultLabel);
    setTextBody(currentOverride?.textBody ?? '');
    setSectionTarget(currentOverride?.sectionTarget ?? sectionOptions[0]?.key ?? '');
    setHidden(Boolean(currentOverride?.hidden));
  }, [target, currentOverride, sectionOptions]);

  if (!target) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLabel = label.trim() || target.defaultLabel;
    const next: ButtonOverride = {
      label: cleanLabel,
      subtitle: subtitle.trim(),
      actionType,
      url: actionType === 'url' ? normalizeExternalUrl(url) : url.trim(),
      textTitle: textTitle.trim() || cleanLabel,
      textBody: textBody.trim(),
      sectionTarget: actionType === 'section' ? sectionTarget.trim() : undefined,
      hidden,
    };
    onSave(target.id, next);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Pencil className="w-4 h-4 text-blue-600 dark:text-sky-400" />
            <span>تعديل الزر</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              عنوان الزر:
            </label>
            <input
              type="text"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 font-bold text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              وصف مختصر / نص فرعي (اختياري):
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="مثال: رابط البوابة أو شرح مختصر"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              إجراء الزر عند الضغط:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'default', label: 'الافتراضي' },
                  { id: 'url', label: 'فتح موقع' },
                  { id: 'text', label: 'عرض نص' },
                  { id: 'section', label: 'قسم داخلي' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setActionType(opt.id)}
                  className={`py-2 px-2 rounded-xl font-bold cursor-pointer ${
                    actionType === opt.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {actionType === 'url' && (
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                رابط الموقع الجديد:
              </label>
              <input
                type="text"
                inputMode="url"
                dir="ltr"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="www.onefd.edu.dz أو https://..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-left"
              />
            </div>
          )}

          {actionType === 'section' && (
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                اختر القسم الداخلي المستهدف:
              </label>
              {sectionOptions.length > 0 ? (
                <select
                  value={sectionTarget}
                  onChange={(e) => setSectionTarget(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 font-bold text-slate-900 dark:text-white"
                >
                  {sectionOptions.map((sec) => (
                    <option key={sec.key} value={sec.key}>
                      {sec.group ? `${sec.group} · ${sec.label}` : sec.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  dir="ltr"
                  value={sectionTarget}
                  onChange={(e) => setSectionTarget(e.target.value)}
                  placeholder="view:homework"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-left"
                />
              )}
            </div>
          )}

          {actionType === 'text' && (
            <div className="space-y-2.5">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  عنوان النص:
                </label>
                <input
                  type="text"
                  value={textTitle}
                  onChange={(e) => setTextTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  المحتوى النصي:
                </label>
                <textarea
                  rows={4}
                  required
                  value={textBody}
                  onChange={(e) => setTextBody(e.target.value)}
                  placeholder="اكتب النص أو التعليمات التي ستظهر للمتعلم..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white resize-y"
                />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setHidden((v) => !v)}
            className={`w-full py-2 px-3 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
              hidden
                ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            {hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{hidden ? 'هذا الزر مخفي عن الطلاب (اضغط لإظهاره)' : 'الزر ظاهر للجميع (اضغط لإخفائه)'}</span>
          </button>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>حفظ التعديل</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onReset(target.id);
                onClose();
              }}
              className="px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1 cursor-pointer"
              title="إعادة للوضع الافتراضي"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>افتراضي</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface SectionEntryModalProps {
  isOpen: boolean;
  initialType: CustomSectionEntryType;
  editingEntry: CustomSectionEntry | null;
  availableSections?: InternalSectionOption[];
  onSave: (entry: Omit<CustomSectionEntry, 'id'>, editingId?: string) => void;
  onClose: () => void;
}

export const SectionEntryModal: React.FC<SectionEntryModalProps> = ({
  isOpen,
  initialType,
  editingEntry,
  availableSections: propSections,
  onSave,
  onClose,
}) => {
  const navCtx = useSectionNav();
  const sectionOptions = propSections && propSections.length > 0 ? propSections : navCtx.availableSections;

  const [type, setType] = useState<CustomSectionEntryType>(initialType);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [url, setUrl] = useState('');
  const [textBody, setTextBody] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [sectionTarget, setSectionTarget] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [accentColor, setAccentColor] = useState<SectionAccentColor>(
    getDefaultAccentForType(initialType)
  );
  const [displayMode, setDisplayMode] = useState<'card' | 'button'>('card');
  const [isUploading, setIsUploading] = useState(false);
  const [formErr, setFormErr] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setFormErr(null);
    if (editingEntry) {
      setType(editingEntry.type);
      setTitle(editingEntry.title);
      setSubtitle(editingEntry.subtitle || '');
      setUrl(editingEntry.url || '');
      setTextBody(editingEntry.textBody || '');
      setImageUrl(editingEntry.imageUrl || '');
      setSectionTarget(editingEntry.sectionTarget || sectionOptions[0]?.key || '');
      setPhoneNumber(editingEntry.phoneNumber || '');
      setAccentColor(editingEntry.accentColor || getDefaultAccentForType(editingEntry.type));
      setDisplayMode(editingEntry.displayMode || 'card');
    } else {
      setType(initialType);
      setTitle('');
      setSubtitle('');
      setUrl('');
      setTextBody('');
      setImageUrl('');
      setSectionTarget(sectionOptions[0]?.key || '');
      setPhoneNumber('');
      setAccentColor(getDefaultAccentForType(initialType));
      setDisplayMode('card');
    }
  }, [isOpen, initialType, editingEntry, sectionOptions]);

  if (!isOpen) return null;

  const handleTypeChange = (nextType: CustomSectionEntryType) => {
    setType(nextType);
    setFormErr(null);
    if (!editingEntry) {
      setAccentColor(getDefaultAccentForType(nextType));
    }
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormErr(null);
    setIsUploading(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setImageUrl(dataUrl);
    } catch (err) {
      setFormErr(err instanceof Error ? err.message : 'تعذر تحميل الصورة.');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormErr(null);
    const cleanTitle = title.trim();

    if (type === 'url' || type === 'file') {
      if (!cleanTitle) {
        setFormErr('يرجى إدخال عنوان واضح للزر.');
        return;
      }
      const normalized = normalizeExternalUrl(url);
      if (!normalized) {
        setFormErr('يرجى إدخال رابط موقع أو ملف صالح (يبدأ بـ https:// أو اسم النطاق).');
        return;
      }
      onSave(
        {
          type,
          title: cleanTitle,
          subtitle: subtitle.trim() || normalized,
          url: normalized,
          accentColor,
        },
        editingEntry?.id
      );
    } else if (type === 'section') {
      if (!cleanTitle) {
        setFormErr('يرجى إدخال اسم الزر.');
        return;
      }
      const target = sectionTarget.trim();
      if (!target) {
        setFormErr('يرجى اختيار القسم الداخلي المستهدف.');
        return;
      }
      const matchedOpt = sectionOptions.find((o) => o.key === target);
      onSave(
        {
          type: 'section',
          title: cleanTitle,
          subtitle: subtitle.trim() || (matchedOpt ? `الانتقال إلى: ${matchedOpt.label}` : ''),
          sectionTarget: target,
          accentColor,
        },
        editingEntry?.id
      );
    } else if (type === 'phone') {
      if (!cleanTitle) {
        setFormErr('يرجى إدخال اسم الجهة أو الزر.');
        return;
      }
      const safeTel = sanitizePhoneHref(phoneNumber);
      if (!safeTel) {
        setFormErr('يرجى إدخال رقم هاتف صالح.');
        return;
      }
      onSave(
        {
          type: 'phone',
          title: cleanTitle,
          subtitle: subtitle.trim() || phoneNumber.trim(),
          phoneNumber: phoneNumber.trim(),
          accentColor,
        },
        editingEntry?.id
      );
    } else if (type === 'image') {
      const safeImg = sanitizeImageSrc(imageUrl);
      if (!safeImg) {
        setFormErr('يرجى اختيار صورة من جهازك أو إدخال رابط صورة صالح.');
        return;
      }
      const optionalLink = url.trim() ? normalizeExternalUrl(url) : '';
      onSave(
        {
          type: 'image',
          title: cleanTitle || 'صورة توضيحية',
          subtitle: subtitle.trim(),
          imageUrl: safeImg,
          url: optionalLink,
          accentColor,
        },
        editingEntry?.id
      );
    } else {
      if (!cleanTitle || !textBody.trim()) {
        setFormErr('يرجى إدخال عنوان النص ومحتواه.');
        return;
      }
      onSave(
        {
          type: 'text',
          title: cleanTitle,
          subtitle: subtitle.trim(),
          textBody: textBody.trim(),
          displayMode,
          accentColor,
        },
        editingEntry?.id
      );
    }
    onClose();
  };

  const entryTypeMeta: Array<{
    id: CustomSectionEntryType;
    label: string;
    icon: React.ReactNode;
    activeClass: string;
  }> = [
    { id: 'url', label: 'موقع / رابط', icon: <Globe className="w-3.5 h-3.5" />, activeClass: 'bg-emerald-600 text-white' },
    { id: 'text', label: 'نص', icon: <FileText className="w-3.5 h-3.5" />, activeClass: 'bg-blue-600 text-white' },
    { id: 'image', label: 'صورة', icon: <ImagePlus className="w-3.5 h-3.5" />, activeClass: 'bg-sky-600 text-white' },
    { id: 'section', label: 'قسم داخلي', icon: <LayoutGrid className="w-3.5 h-3.5" />, activeClass: 'bg-amber-500 text-white' },
    { id: 'file', label: 'ملف / PDF', icon: <FileDown className="w-3.5 h-3.5" />, activeClass: 'bg-rose-600 text-white' },
    { id: 'phone', label: 'اتصال هاتفي', icon: <Phone className="w-3.5 h-3.5" />, activeClass: 'bg-slate-800 dark:bg-slate-600 text-white' },
  ];

  const modalTitle = (() => {
    if (editingEntry) {
      switch (type) {
        case 'url': return 'تعديل الزر / الموقع';
        case 'image': return 'تعديل الصورة المضافة';
        case 'section': return 'تعديل زر القسم الداخلي';
        case 'file': return 'تعديل رابط الملف / PDF';
        case 'phone': return 'تعديل زر الاتصال الهاتفي';
        default: return 'تعديل النص المضاف';
      }
    }
    switch (type) {
      case 'url': return 'إضافة زر أو موقع جديد';
      case 'image': return 'إضافة صورة جديدة في القسم';
      case 'section': return 'إضافة زر انتقال لقسم داخلي';
      case 'file': return 'إضافة زر ملف أو PDF';
      case 'phone': return 'إضافة زر اتصال هاتفي';
      default: return 'إضافة نص جديد في القسم';
    }
  })();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            {type === 'url' ? (
              <Globe className="w-4 h-4 text-emerald-600" />
            ) : type === 'image' ? (
              <ImagePlus className="w-4 h-4 text-sky-600" />
            ) : type === 'section' ? (
              <LayoutGrid className="w-4 h-4 text-amber-500" />
            ) : type === 'file' ? (
              <FileDown className="w-4 h-4 text-rose-600" />
            ) : type === 'phone' ? (
              <Phone className="w-4 h-4 text-slate-700 dark:text-slate-300" />
            ) : (
              <FileText className="w-4 h-4 text-blue-600" />
            )}
            <span>{modalTitle}</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="grid grid-cols-3 gap-1.5">
            {entryTypeMeta.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTypeChange(item.id)}
                className={`py-2 px-1.5 rounded-xl font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                  type === item.id
                    ? item.activeClass
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            ))}
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              {type === 'image'
                ? 'عنوان الصورة (اختياري):'
                : type === 'text'
                  ? 'عنوان النص:'
                  : type === 'phone'
                    ? 'اسم الجهة / الزر:'
                    : 'اسم الزر:'}
            </label>
            <input
              type="text"
              required={type !== 'image'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                type === 'url'
                  ? 'مثال: بوابة النتائج الرسمية'
                  : type === 'file'
                    ? 'مثال: تحميل نموذج الفرض PDF'
                    : type === 'section'
                      ? 'مثال: الانتقال إلى الفرض الإلكتروني'
                      : type === 'phone'
                        ? 'مثال: رقم المركز الجهوي'
                        : type === 'image'
                          ? 'مثال: توضيح خطوات التسجيل'
                          : 'مثال: تنبيه هام للطلبة'
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 font-bold text-slate-900 dark:text-white"
            />
          </div>

          {(type === 'url' || type === 'file') && (
            <>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {type === 'file' ? 'رابط الملف / PDF:' : 'رابط الموقع (URL):'}
                </label>
                <input
                  type="text"
                  inputMode="url"
                  dir="ltr"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder={type === 'file' ? 'https://.../file.pdf' : 'www.onefd.edu.dz أو https://...'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-left"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  وصف مختصر (اختياري):
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="يظهر تحت اسم الزر"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </>
          )}

          {type === 'section' && (
            <>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  القسم الداخلي المستهدف:
                </label>
                {sectionOptions.length > 0 ? (
                  <select
                    value={sectionTarget}
                    onChange={(e) => setSectionTarget(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 font-bold text-slate-900 dark:text-white"
                  >
                    {sectionOptions.map((sec) => (
                      <option key={sec.key} value={sec.key}>
                        {sec.group ? `${sec.group} · ${sec.label}` : sec.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    dir="ltr"
                    required
                    value={sectionTarget}
                    onChange={(e) => setSectionTarget(e.target.value)}
                    placeholder="view:homework"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-left"
                  />
                )}
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  وصف مختصر (اختياري):
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="مثال: اضغط للانتقال مباشرة"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </>
          )}

          {type === 'phone' && (
            <>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  رقم الهاتف:
                </label>
                <input
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="021 00 00 00"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-left"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  ملاحظة تحت الاسم (اختياري):
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="مثال: متاح من 8:00 إلى 16:00"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </>
          )}

          {type === 'image' && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFilePick}
                className="hidden"
              />
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 px-3 rounded-xl border-2 border-dashed border-sky-300 dark:border-sky-700 bg-sky-50/50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-300 font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>{isUploading ? 'جاري معالجة الصورة...' : 'اختيار صورة من الجهاز'}</span>
              </button>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  أو رابط الصورة (URL):
                </label>
                <input
                  type="text"
                  inputMode="url"
                  dir="ltr"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://.../image.jpg"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-left"
                />
              </div>

              {imageUrl && (
                <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
                  <img
                    src={imageUrl}
                    alt="معاينة الصورة"
                    className="w-full max-h-40 object-contain mx-auto"
                  />
                </div>
              )}

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  وصف تحت الصورة (اختياري):
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="شرح مختصر يظهر أسفل الصورة"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  رابط عند الضغط على الصورة (اختياري):
                </label>
                <input
                  type="text"
                  inputMode="url"
                  dir="ltr"
                  value={url === 'https://' ? '' : url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="www.example.com أو https://..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-left"
                />
              </div>
            </>
          )}

          {type === 'text' && (
            <>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  طريقة العرض في القسم:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDisplayMode('card')}
                    className={`py-2 px-3 rounded-xl font-bold cursor-pointer ${
                      displayMode === 'card'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    بطاقة نصية ظاهرة
                  </button>
                  <button
                    type="button"
                    onClick={() => setDisplayMode('button')}
                    className={`py-2 px-3 rounded-xl font-bold cursor-pointer ${
                      displayMode === 'button'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    زر يفتح النص
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  محتوى النص:
                </label>
                <textarea
                  rows={4}
                  required
                  value={textBody}
                  onChange={(e) => setTextBody(e.target.value)}
                  placeholder="اكتب النص الذي تريد إضافته في هذا القسم..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white resize-y"
                />
              </div>
            </>
          )}

          {/* Accent Color Selector */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              لون الزر / البطاقة:
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {(Object.keys(ACCENT_STYLES) as SectionAccentColor[]).map((colorKey) => {
                const st = ACCENT_STYLES[colorKey];
                const isSelected = accentColor === colorKey;
                return (
                  <button
                    key={colorKey}
                    type="button"
                    onClick={() => setAccentColor(colorKey)}
                    className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50 dark:bg-slate-800 text-slate-900 dark:text-white ring-2 ring-blue-500/30'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <span className={`w-3 h-3 rounded-full ${st.swatch}`} />
                    <span>{st.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {formErr && (
            <p className="text-[11px] font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 px-3 py-2 rounded-xl border border-red-200 dark:border-red-800">
              {formErr}
            </p>
          )}

          <div className="flex items-center gap-2 pt-2">
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{editingEntry ? 'حفظ التعديلات' : 'إضافة في القسم'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface SectionCustomEntriesListProps {
  entries: CustomSectionEntry[];
  isAdmin: boolean;
  isEditMode: boolean;
  onOpenSite: (url: string) => void;
  onShowInfo?: (title: string, body: string) => void;
  onNavigateToSection?: (sectionKey: string) => void;
  onEditEntry: (entry: CustomSectionEntry) => void;
  onDeleteEntry: (entryId: string) => void;
  onMoveEntry: (entryId: string, dir: 'up' | 'down') => void;
}

export const SectionCustomEntriesList: React.FC<SectionCustomEntriesListProps> = ({
  entries,
  isAdmin,
  isEditMode,
  onOpenSite,
  onShowInfo,
  onNavigateToSection,
  onEditEntry,
  onDeleteEntry,
  onMoveEntry,
}) => {
  const navCtx = useSectionNav();
  const handleNavigate = onNavigateToSection || navCtx.onNavigateToSection;

  if (entries.length === 0) return null;

  return (
    <div className="w-full max-w-md flex flex-col gap-3 mt-4">
      {entries.map((entry, idx) => {
        const accent = ACCENT_STYLES[entry.accentColor || getDefaultAccentForType(entry.type)];
        const safeUrl = entry.url ? normalizeExternalUrl(entry.url) : '';
        const safeTel = entry.phoneNumber ? sanitizePhoneHref(entry.phoneNumber) : '';
        const safeImg = entry.imageUrl ? sanitizeImageSrc(entry.imageUrl) : '';

        return (
          <div key={entry.id} className="space-y-1.5">
            {entry.type === 'url' || entry.type === 'file' ? (
              <button
                type="button"
                onClick={() => safeUrl && onOpenSite(safeUrl)}
                className={`w-full min-h-[60px] px-5 py-3 rounded-full bg-white dark:bg-slate-900 hover:bg-blue-50/70 dark:hover:bg-slate-800 text-slate-900 dark:text-white font-bold shadow-sm hover:shadow-md flex items-center justify-between gap-3 transition-all active:scale-[0.98] border border-slate-200 dark:border-slate-800 cursor-pointer ${accent.borderHover}`}
              >
                <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${accent.softBg} ${accent.softText}`}>
                  <ArrowUpRight className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1 text-center">
                  <span className="text-sm sm:text-base font-extrabold block truncate">
                    {entry.title}
                  </span>
                  {entry.subtitle && (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate" dir="auto">
                      {entry.subtitle}
                    </span>
                  )}
                </div>
                <div className={`w-10 h-10 rounded-full text-white flex items-center justify-center shadow-sm shrink-0 ${accent.solidBg}`}>
                  {entry.type === 'file' ? <FileDown className="w-5 h-5" /> : <Globe className="w-5 h-5" />}
                </div>
              </button>
            ) : entry.type === 'section' ? (
              <button
                type="button"
                onClick={() => entry.sectionTarget && handleNavigate?.(entry.sectionTarget)}
                className={`w-full min-h-[60px] px-5 py-3 rounded-full bg-white dark:bg-slate-900 hover:bg-blue-50/70 dark:hover:bg-slate-800 text-slate-900 dark:text-white font-bold shadow-sm hover:shadow-md flex items-center justify-between gap-3 transition-all active:scale-[0.98] border border-slate-200 dark:border-slate-800 cursor-pointer ${accent.borderHover}`}
              >
                <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${accent.softBg} ${accent.softText}`}>
                  <ArrowUpRight className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1 text-center">
                  <span className="text-sm sm:text-base font-extrabold block truncate">
                    {entry.title}
                  </span>
                  {entry.subtitle && (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate" dir="auto">
                      {entry.subtitle}
                    </span>
                  )}
                </div>
                <div className={`w-10 h-10 rounded-full text-white flex items-center justify-center shadow-sm shrink-0 ${accent.solidBg}`}>
                  <LayoutGrid className="w-5 h-5" />
                </div>
              </button>
            ) : entry.type === 'phone' ? (
              <a
                href={safeTel || undefined}
                className={`w-full min-h-[60px] px-5 py-3 rounded-full bg-white dark:bg-slate-900 hover:bg-blue-50/70 dark:hover:bg-slate-800 text-slate-900 dark:text-white font-bold shadow-sm hover:shadow-md flex items-center justify-between gap-3 transition-all active:scale-[0.98] border border-slate-200 dark:border-slate-800 ${accent.borderHover}`}
              >
                <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${accent.softBg} ${accent.softText}`}>
                  <Phone className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1 text-center">
                  <span className="text-sm sm:text-base font-extrabold block truncate">
                    {entry.title}
                  </span>
                  {(entry.subtitle || entry.phoneNumber) && (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate" dir="ltr">
                      {entry.subtitle || entry.phoneNumber}
                    </span>
                  )}
                </div>
                <div className={`w-10 h-10 rounded-full text-white flex items-center justify-center shadow-sm shrink-0 ${accent.solidBg}`}>
                  <Phone className="w-5 h-5" />
                </div>
              </a>
            ) : entry.type === 'image' ? (
              <div className="rounded-3xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-right">
                {safeImg && (
                  <button
                    type="button"
                    onClick={() => safeUrl && onOpenSite(safeUrl)}
                    className={`block w-full ${safeUrl ? 'cursor-pointer' : 'cursor-default'}`}
                  >
                    <img
                      src={safeImg}
                      alt={entry.title || 'صورة القسم'}
                      className="w-full max-h-80 object-cover"
                    />
                  </button>
                )}
                {(entry.title || entry.subtitle) && (
                  <div className="p-3.5 space-y-1">
                    {entry.title && (
                      <h4 className="text-xs font-black text-slate-900 dark:text-white">
                        {entry.title}
                      </h4>
                    )}
                    {entry.subtitle && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-300">
                        {entry.subtitle}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ) : entry.displayMode === 'button' ? (
              <button
                type="button"
                onClick={() => onShowInfo?.(entry.title, entry.textBody || '')}
                className={`w-full min-h-[60px] px-5 py-3 rounded-full bg-white dark:bg-slate-900 hover:bg-blue-50/70 dark:hover:bg-slate-800 text-slate-900 dark:text-white font-bold shadow-sm hover:shadow-md flex items-center justify-between gap-3 transition-all active:scale-[0.98] border border-slate-200 dark:border-slate-800 cursor-pointer ${accent.borderHover}`}
              >
                <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${accent.softBg} ${accent.softText}`}>
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1 text-center">
                  <span className="text-sm sm:text-base font-extrabold block truncate">
                    {entry.title}
                  </span>
                  {entry.subtitle && (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">
                      {entry.subtitle}
                    </span>
                  )}
                </div>
                <div className={`w-10 h-10 rounded-full text-white flex items-center justify-center shadow-sm shrink-0 ${accent.solidBg}`}>
                  <FileText className="w-5 h-5" />
                </div>
              </button>
            ) : (
              <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1.5 text-right">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${accent.softBg} ${accent.softText}`}>
                    <FileText className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    {entry.title}
                  </h3>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line pr-1">
                  {entry.textBody}
                </p>
              </div>
            )}

            {isAdmin && isEditMode && (
              <div className="flex items-center justify-end gap-1.5 px-2">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => onMoveEntry(entry.id, 'up')}
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                  title="تحريك للأعلى"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === entries.length - 1}
                  onClick={() => onMoveEntry(entry.id, 'down')}
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                  title="تحريك للأسفل"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onEditEntry(entry)}
                  className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Pencil className="w-3 h-3" />
                  <span>تعديل</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteEntry(entry.id)}
                  className="px-2.5 py-1 rounded-lg bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>حذف</span>
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
