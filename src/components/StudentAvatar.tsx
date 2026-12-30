import React, { useRef, useState } from 'react';
import {
  BookOpen,
  Compass,
  Cpu,
  Feather,
  FlaskConical,
  Globe,
  GraduationCap,
  ImagePlus,
  Palette,
  Rocket,
  Sparkles,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import { sanitizeAvatarData } from '../lib/firebase';

export interface PresetAvatarDef {
  id: string;
  label: string;
  gradient: string;
  icon: React.FC<{ className?: string }>;
}

export const PRESET_AVATARS: PresetAvatarDef[] = [
  { id: 'cap', label: 'تخرج', gradient: 'from-blue-600 to-sky-500', icon: GraduationCap },
  { id: 'book', label: 'كتاب', gradient: 'from-emerald-600 to-teal-500', icon: BookOpen },
  { id: 'star', label: 'نجمة', gradient: 'from-amber-500 to-orange-500', icon: Star },
  { id: 'rocket', label: 'انطلاق', gradient: 'from-rose-500 to-orange-500', icon: Rocket },
  { id: 'flask', label: 'علوم', gradient: 'from-cyan-600 to-blue-600', icon: FlaskConical },
  { id: 'cpu', label: 'تقني', gradient: 'from-slate-700 to-slate-900', icon: Cpu },
  { id: 'globe', label: 'عالمي', gradient: 'from-teal-600 to-emerald-600', icon: Globe },
  { id: 'compass', label: 'مسار', gradient: 'from-sky-600 to-cyan-500', icon: Compass },
  { id: 'feather', label: 'أدب', gradient: 'from-amber-600 to-yellow-600', icon: Feather },
  { id: 'trophy', label: 'تفوق', gradient: 'from-yellow-500 to-amber-600', icon: Trophy },
  { id: 'sparkles', label: 'إبداع', gradient: 'from-pink-500 to-rose-600', icon: Sparkles },
  { id: 'palette', label: 'فن', gradient: 'from-orange-500 to-red-500', icon: Palette },
];

const FALLBACK_GRADIENTS = [
  'from-emerald-500 to-teal-600',
  'from-blue-600 to-sky-600',
  'from-amber-500 to-orange-600',
  'from-cyan-600 to-blue-700',
  'from-rose-500 to-orange-500',
  'from-slate-700 to-slate-900',
];

function getInitialGradient(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return FALLBACK_GRADIENTS[Math.abs(hash) % FALLBACK_GRADIENTS.length];
}

export async function compressAvatarFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('يرجى اختيار ملف صورة صالح (JPG أو PNG أو WebP).');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('حجم الصورة كبير جداً (الحد الأقصى 10 ميغابايت).');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة.'));
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      if (!src) {
        reject(new Error('ملف الصورة فارغ.'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('تعذر فتح الصورة، جرّب صورة أخرى.'));
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const size = 80;
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('المتصفح لا يدعم معالجة الصورة.'));
            return;
          }
          // Center square crop
          const minSide = Math.min(img.width, img.height);
          const sx = Math.max(0, (img.width - minSide) / 2);
          const sy = Math.max(0, (img.height - minSide) / 2);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, size, size);
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

          const qualities = [0.68, 0.56, 0.44, 0.32];
          for (const q of qualities) {
            const dataUrl = canvas.toDataURL('image/jpeg', q);
            if (dataUrl.length <= 15500) {
              const safe = sanitizeAvatarData(dataUrl);
              if (safe) {
                resolve(safe);
                return;
              }
            }
          }
          // Fallback smaller resolution if still too large
          const smallCanvas = document.createElement('canvas');
          smallCanvas.width = 64;
          smallCanvas.height = 64;
          const smallCtx = smallCanvas.getContext('2d');
          if (smallCtx) {
            smallCtx.fillStyle = '#ffffff';
            smallCtx.fillRect(0, 0, 64, 64);
            smallCtx.drawImage(img, sx, sy, minSide, minSide, 0, 0, 64, 64);
            const smallUrl = smallCanvas.toDataURL('image/jpeg', 0.45);
            const safeSmall = sanitizeAvatarData(smallUrl);
            if (safeSmall) {
              resolve(safeSmall);
              return;
            }
          }
          reject(new Error('تعذر ضغط الصورة بما يكفي، جرّب صورة أبسط.'));
        } catch {
          reject(new Error('حدث خطأ أثناء معالجة الصورة.'));
        }
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

interface StudentAvatarProps {
  avatarData?: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<StudentAvatarProps['size']>, { box: string; icon: string; text: string }> = {
  xs: { box: 'w-7 h-7 rounded-xl', icon: 'w-3.5 h-3.5', text: 'text-[11px]' },
  sm: { box: 'w-9 h-9 rounded-xl', icon: 'w-4 h-4', text: 'text-sm' },
  md: { box: 'w-11 h-11 rounded-2xl', icon: 'w-5 h-5', text: 'text-base' },
  lg: { box: 'w-14 h-14 rounded-2xl', icon: 'w-7 h-7', text: 'text-xl' },
};

export const StudentAvatar: React.FC<StudentAvatarProps> = ({
  avatarData,
  name,
  size = 'md',
  className = '',
}) => {
  const safeAvatar = sanitizeAvatarData(avatarData);
  const sz = SIZE_CLASSES[size];

  if (safeAvatar && safeAvatar.startsWith('data:image/')) {
    return (
      <img
        src={safeAvatar}
        alt={name || 'صورة الطالب'}
        className={`${sz.box} object-cover shrink-0 shadow-xs border border-slate-200/70 dark:border-slate-700/70 bg-slate-100 dark:bg-slate-800 ${className}`}
      />
    );
  }

  if (safeAvatar && safeAvatar.startsWith('preset:')) {
    const presetId = safeAvatar.slice('preset:'.length);
    const preset = PRESET_AVATARS.find((p) => p.id === presetId);
    if (preset) {
      const Icon = preset.icon;
      return (
        <div
          className={`${sz.box} shrink-0 flex items-center justify-center text-white shadow-xs bg-gradient-to-br ${preset.gradient} ${className}`}
          title={preset.label}
        >
          <Icon className={sz.icon} />
        </div>
      );
    }
  }

  const initial = (name || 'ط').trim().charAt(0).toUpperCase() || 'ط';
  return (
    <div
      className={`${sz.box} shrink-0 font-black ${sz.text} flex items-center justify-center text-white shadow-xs bg-gradient-to-br ${getInitialGradient(name || 'ط')} ${className}`}
    >
      {initial}
    </div>
  );
};

interface AvatarPickerProps {
  value?: string;
  name: string;
  onChange: (nextAvatar: string | undefined) => void;
}

export const AvatarPicker: React.FC<AvatarPickerProps> = ({ value, name, onChange }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const safeValue = sanitizeAvatarData(value);
  const isCustomImage = Boolean(safeValue?.startsWith('data:image/'));

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    setIsProcessing(true);
    try {
      const compressed = await compressAvatarFile(file);
      onChange(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحميل الصورة.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <StudentAvatar avatarData={safeValue} name={name} size="lg" />
          <div className="min-w-0">
            <span className="text-xs font-black text-slate-900 dark:text-white block">
              صورة الطالب لتمييزك
            </span>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
              ارفع صورة من جهازك أو اختر رمزاً مميزاً
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => inputRef.current?.click()}
            className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-[11px] font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            <span>{isProcessing ? 'جاري الضغط...' : isCustomImage ? 'تغيير الصورة' : 'رفع صورة'}</span>
          </button>
          {safeValue && (
            <button
              type="button"
              onClick={() => {
                setError(null);
                onChange(undefined);
              }}
              className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-red-100 dark:hover:bg-red-950/60 text-slate-600 hover:text-red-600 dark:text-slate-300 cursor-pointer transition-colors"
              title="إزالة الصورة والعودة للحرف الأول"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {error && (
        <p className="text-[11px] font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl px-2.5 py-1.5">
          {error}
        </p>
      )}

      <div>
        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 block mb-2">
          أو اختر صورة رمزية جاهزة:
        </span>
        <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
          {PRESET_AVATARS.map((preset) => {
            const token = `preset:${preset.id}`;
            const isSelected = safeValue === token;
            const Icon = preset.icon;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setError(null);
                  onChange(token);
                }}
                title={preset.label}
                aria-label={preset.label}
                className={`aspect-square rounded-xl flex items-center justify-center text-white bg-gradient-to-br ${preset.gradient} cursor-pointer transition-transform active:scale-95 ${
                  isSelected
                    ? 'ring-2 ring-offset-2 ring-blue-600 dark:ring-offset-slate-950 scale-105 shadow-md'
                    : 'opacity-85 hover:opacity-100'
                }`}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
