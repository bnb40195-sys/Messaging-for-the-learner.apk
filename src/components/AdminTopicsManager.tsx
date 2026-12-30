import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  ImagePlus,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  EXAM_YEARS,
  getSubjectsForProfile,
  LEVEL_PROFILE_OPTIONS,
} from '../data/topics';
import {
  CustomQuestionItem,
  CustomTopicItem,
  deleteCustomQuestion,
  deleteCustomTopic,
  saveCustomQuestion,
  saveCustomTopic,
  subscribeToCustomQuestions,
  subscribeToCustomTopics,
} from '../lib/firebase';

const MAX_TOPIC_IMAGE_LENGTH = 76000;

async function compressTopicImage(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة.'));
    reader.onload = () => {
      const res = typeof reader.result === 'string' ? reader.result : '';
      if (!res) reject(new Error('ملف الصورة فارغ.'));
      else resolve(res);
    };
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onerror = () => reject(new Error('صيغة الصورة غير مدعومة.'));
    el.onload = () => resolve(el);
    el.src = dataUrl;
  });

  const attempts = [
    { maxW: 640, q: 0.78 },
    { maxW: 520, q: 0.65 },
    { maxW: 420, q: 0.55 },
    { maxW: 320, q: 0.45 },
  ];

  for (const { maxW, q } of attempts) {
    const scale = img.width > maxW ? maxW / img.width : 1;
    const targetW = Math.max(1, Math.round(img.width * scale));
    const targetH = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);
    const out = canvas.toDataURL('image/jpeg', q);
    if (out.length <= MAX_TOPIC_IMAGE_LENGTH) {
      return out;
    }
  }

  throw new Error('حجم الصورة كبير جداً. يرجى اختيار صورة أصغر أو لصق رابط https.');
}

export const AdminTopicsManager: React.FC = () => {
  const [selectedProfileId, setSelectedProfileId] = useState<string>('1am');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('1am-math');
  const [subTab, setSubTab] = useState<'topics' | 'questions'>('topics');

  const [customTopics, setCustomTopics] = useState<CustomTopicItem[]>([]);
  const [customQuestions, setCustomQuestions] = useState<CustomQuestionItem[]>([]);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Topic form
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [tTitle, setTTitle] = useState('');
  const [tSummary, setTSummary] = useState('');
  const [tPrompt, setTPrompt] = useState('');
  const [tSolution, setTSolution] = useState('');
  const [tDifficulty, setTDifficulty] = useState<'أساسي' | 'متوسط' | 'تطبيقي'>('أساسي');
  const [tExamYear, setTExamYear] = useState<string>('');
  const [tImageUrl, setTImageUrl] = useState<string>('');
  const [tButtonLabel, setTButtonLabel] = useState<string>('');
  const [tButtonUrl, setTButtonUrl] = useState<string>('');

  // Question form
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [qPrompt, setQPrompt] = useState('');
  const [qOpts, setQOpts] = useState<[string, string, string, string]>(['', '', '', '']);
  const [qCorrect, setQCorrect] = useState<0 | 1 | 2 | 3>(0);
  const [qExplanation, setQExplanation] = useState('');
  const [qExamYear, setQExamYear] = useState<string>('');
  const [qImageUrl, setQImageUrl] = useState<string>('');
  const [isProcessingImg, setIsProcessingImg] = useState(false);

  useEffect(() => {
    const u1 = subscribeToCustomTopics(
      (items) => setCustomTopics(items),
      (err) => console.warn('Failed to subscribe custom topics:', err)
    );
    const u2 = subscribeToCustomQuestions(
      (items) => setCustomQuestions(items),
      (err) => console.warn('Failed to subscribe custom questions:', err)
    );
    return () => {
      u1();
      u2();
    };
  }, []);

  const groupedProfiles = useMemo(() => {
    const map = new Map<string, typeof LEVEL_PROFILE_OPTIONS>();
    for (const opt of LEVEL_PROFILE_OPTIONS) {
      const list = map.get(opt.groupLabel) || [];
      list.push(opt);
      map.set(opt.groupLabel, list);
    }
    return Array.from(map.entries());
  }, []);

  const subjects = useMemo(
    () => getSubjectsForProfile(selectedProfileId),
    [selectedProfileId]
  );

  useEffect(() => {
    if (!subjects.some((s) => s.id === selectedSubjectId)) {
      setSelectedSubjectId(subjects[0]?.id || '');
    }
  }, [subjects, selectedSubjectId]);

  const activeSubject = useMemo(
    () => subjects.find((s) => s.id === selectedSubjectId) || subjects[0],
    [subjects, selectedSubjectId]
  );

  const subjectCustomTopics = useMemo(
    () => customTopics.filter((t) => t.subjectId === selectedSubjectId),
    [customTopics, selectedSubjectId]
  );

  const subjectCustomQuestions = useMemo(
    () => customQuestions.filter((q) => q.subjectId === selectedSubjectId),
    [customQuestions, selectedSubjectId]
  );

  const resetTopicForm = () => {
    setEditingTopicId(null);
    setTTitle('');
    setTSummary('');
    setTPrompt('');
    setTSolution('');
    setTDifficulty('أساسي');
    setTExamYear('');
    setTImageUrl('');
    setTButtonLabel('');
    setTButtonUrl('');
  };

  const resetQuestionForm = () => {
    setEditingQuestionId(null);
    setQPrompt('');
    setQOpts(['', '', '', '']);
    setQCorrect(0);
    setQExplanation('');
    setQExamYear('');
    setQImageUrl('');
  };

  const handleImageFileSelected = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'topic' | 'question'
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      flash('err', 'يرجى اختيار ملف صورة صالح.');
      return;
    }
    setIsProcessingImg(true);
    setStatusMsg(null);
    try {
      const compressed = await compressTopicImage(file);
      if (target === 'topic') setTImageUrl(compressed);
      else setQImageUrl(compressed);
      flash('ok', 'تم تجهيز الصورة وضغطها بنجاح.');
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'تعذر ضغط الصورة.');
    } finally {
      setIsProcessingImg(false);
    }
  };

  const flash = (type: 'ok' | 'err', text: string) => {
    setStatusMsg({ type, text });
    if (type === 'ok') {
      setTimeout(() => {
        setStatusMsg((prev) => (prev?.text === text ? null : prev));
      }, 3500);
    }
  };

  const handleSaveTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubjectId) return;
    setIsSaving(true);
    setStatusMsg(null);
    try {
      await saveCustomTopic({
        id: editingTopicId || undefined,
        profileId: selectedProfileId,
        subjectId: selectedSubjectId,
        title: tTitle,
        summary: tSummary,
        prompt: tPrompt,
        solution: tSolution,
        difficulty: tDifficulty,
        examYear: tExamYear || undefined,
        imageUrl: tImageUrl.trim() || undefined,
        buttonLabel: tButtonLabel.trim() || undefined,
        buttonUrl: tButtonUrl.trim() || undefined,
      });
      flash('ok', editingTopicId ? 'تم تحديث الموضوع بنجاح.' : 'تمت إضافة الموضوع الجديد للطلاب فوراً.');
      resetTopicForm();
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'تعذر حفظ الموضوع. تأكد من صلاحيات المشرف.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteTopic = async (id: string) => {
    try {
      await deleteCustomTopic(id);
      if (editingTopicId === id) resetTopicForm();
      flash('ok', 'تم حذف الموضوع.');
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'تعذر حذف الموضوع.');
    }
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubjectId) return;
    const trimmedOpts = qOpts.map((o) => o.trim());
    if (trimmedOpts.some((o) => !o)) {
      flash('err', 'يرجى ملء جميع الخيارات الأربعة.');
      return;
    }
    const uniqueOpts = new Set(trimmedOpts);
    if (uniqueOpts.size < 4) {
      flash('err', 'يرجى التأكد أن الخيارات الأربعة مختلفة وغير مكررة.');
      return;
    }
    setIsSaving(true);
    setStatusMsg(null);
    try {
      await saveCustomQuestion({
        id: editingQuestionId || undefined,
        profileId: selectedProfileId,
        subjectId: selectedSubjectId,
        prompt: qPrompt,
        options: qOpts,
        correctIndex: qCorrect,
        explanation: qExplanation,
        examYear: qExamYear || undefined,
        imageUrl: qImageUrl.trim() || undefined,
      });
      flash('ok', editingQuestionId ? 'تم تحديث السؤال بنجاح.' : 'تمت إضافة السؤال الجديد للطلاب فوراً.');
      resetQuestionForm();
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'تعذر حفظ السؤال. تأكد من صلاحيات المشرف.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    try {
      await deleteCustomQuestion(id);
      if (editingQuestionId === id) resetQuestionForm();
      flash('ok', 'تم حذف السؤال.');
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'تعذر حذف السؤال.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Profile & Subject Picker */}
      <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-blue-600 dark:text-sky-400" />
            <span>إضافة وتعديل المواضيع والأسئلة حسب المستوى</span>
          </h3>
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
            يصل مباشرة لجميع الطلاب
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              السنة / الشعبة / التخصص:
            </label>
            <select
              value={selectedProfileId}
              onChange={(e) => {
                setSelectedProfileId(e.target.value);
                resetTopicForm();
                resetQuestionForm();
              }}
              className="w-full px-3 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-extrabold text-slate-900 dark:text-white"
            >
              {groupedProfiles.map(([groupLabel, options]) => (
                <optgroup key={groupLabel} label={groupLabel}>
                  {options.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              المادة الدراسية:
            </label>
            <select
              value={selectedSubjectId}
              onChange={(e) => {
                setSelectedSubjectId(e.target.value);
                resetTopicForm();
                resetQuestionForm();
              }}
              className="w-full px-3 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-extrabold text-slate-900 dark:text-white"
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name} ({sub.topics.length} موضوع • {sub.questions.length} سؤال)
                </option>
              ))}
            </select>
          </div>
        </div>

        {activeSubject && (
          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-bold">
            <span className="px-2.5 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-sky-300">
              المواضيع: {activeSubject.topics.length} أساسي + {subjectCustomTopics.length} مضاف
            </span>
            <span className="px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300">
              الأسئلة: {activeSubject.questions.length} أساسي + {subjectCustomQuestions.length} مضاف
            </span>
          </div>
        )}
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          يمكنك هنا إضافة صور ودورات (2021–2026) وأزرار مخصصة داخل المواضيع والأسئلة، كما يمكنك إدارة أزرار وصور الصفحات الأخرى من تبويب «الأزرار والأقسام».
        </p>
      </div>

      {/* Status Alert */}
      {statusMsg && (
        <div
          className={`px-3.5 py-2.5 rounded-2xl border text-xs font-bold flex items-center justify-between gap-2 ${
            statusMsg.type === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
          }`}
        >
          <span>{statusMsg.text}</span>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="p-1 cursor-pointer opacity-70 hover:opacity-100"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Sub-tabs */}
      <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setSubTab('topics')}
          className={`min-h-[42px] rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer ${
            subTab === 'topics'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>إدارة المواضيع ({subjectCustomTopics.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('questions')}
          className={`min-h-[42px] rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer ${
            subTab === 'questions'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>إدارة الأسئلة ({subjectCustomQuestions.length})</span>
        </button>
      </div>

      {subTab === 'topics' ? (
        <div className="space-y-4">
          {/* Topic Form */}
          <form
            onSubmit={handleSaveTopic}
            className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-blue-600" />
                <span>{editingTopicId ? 'تعديل موضوع مضاف' : 'إضافة موضوع جديد'}</span>
              </h4>
              {editingTopicId && (
                <button
                  type="button"
                  onClick={resetTopicForm}
                  className="text-[11px] font-bold text-slate-500 hover:text-slate-700 cursor-pointer"
                >
                  إلغاء التعديل
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="text"
                required
                maxLength={140}
                value={tTitle}
                onChange={(e) => setTTitle(e.target.value)}
                placeholder="عنوان الموضوع (مثال: جمع الكسور)"
                className="sm:col-span-2 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 font-bold text-slate-900 dark:text-white"
              />
              <select
                value={tDifficulty}
                onChange={(e) =>
                  setTDifficulty(e.target.value as 'أساسي' | 'متوسط' | 'تطبيقي')
                }
                className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 font-bold text-slate-900 dark:text-white"
              >
                <option value="أساسي">مستوى: أساسي</option>
                <option value="متوسط">مستوى: متوسط</option>
                <option value="تطبيقي">مستوى: تطبيقي</option>
              </select>
              <select
                value={tExamYear}
                onChange={(e) => setTExamYear(e.target.value)}
                className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 font-bold text-slate-900 dark:text-white"
              >
                <option value="">بدون دورة</option>
                {EXAM_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    دورة {yr}
                  </option>
                ))}
              </select>
            </div>

            <textarea
              rows={2}
              required
              maxLength={400}
              value={tSummary}
              onChange={(e) => setTSummary(e.target.value)}
              placeholder="ملخص الدرس أو القاعدة الأساسية..."
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white resize-y"
            />

            <textarea
              rows={2}
              required
              maxLength={500}
              value={tPrompt}
              onChange={(e) => setTPrompt(e.target.value)}
              placeholder="نص التمرين / السؤال التطبيقي..."
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white resize-y"
            />

            <textarea
              rows={2}
              required
              maxLength={800}
              value={tSolution}
              onChange={(e) => setTSolution(e.target.value)}
              placeholder="الحل النموذجي المفصل..."
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white resize-y"
            />

            {/* Optional Image Attachment */}
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-dashed border-slate-300 dark:border-slate-700 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <ImagePlus className="w-3.5 h-3.5 text-blue-600" />
                  <span>صورة مرفقة مع الموضوع (اختياري)</span>
                </span>
                <label className="px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3 h-3" />
                  <span>{isProcessingImg ? 'جاري الضغط...' : 'رفع صورة'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={isProcessingImg}
                    onChange={(e) => handleImageFileSelected(e, 'topic')}
                  />
                </label>
              </div>
              <input
                type="url"
                value={tImageUrl.startsWith('data:') ? '' : tImageUrl}
                onChange={(e) => setTImageUrl(e.target.value)}
                placeholder={
                  tImageUrl.startsWith('data:')
                    ? 'تم إرفاق صورة مضغوطة من الجهاز'
                    : 'أو الصق رابط صورة يبدأ بـ https://...'
                }
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-[11px]"
              />
              {tImageUrl && (
                <div className="relative inline-block">
                  <img
                    src={tImageUrl}
                    alt="معاينة الصورة"
                    className="max-h-32 rounded-xl border border-slate-200 dark:border-slate-700 object-contain bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setTImageUrl('')}
                    className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center shadow cursor-pointer"
                    title="إزالة الصورة"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Optional Extra Button */}
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <ExternalLink className="w-3.5 h-3.5 text-amber-500" />
                <span>زر إضافي مع الموضوع (اختياري — رابط درس أو تحميل PDF)</span>
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  maxLength={80}
                  value={tButtonLabel}
                  onChange={(e) => setTButtonLabel(e.target.value)}
                  placeholder="نص الزر (مثال: تحميل الموضوع PDF)"
                  className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-[11px] font-bold"
                />
                <input
                  type="url"
                  maxLength={300}
                  value={tButtonUrl}
                  onChange={(e) => setTButtonUrl(e.target.value)}
                  placeholder="رابط الزر (https://...)"
                  className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-[11px]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full min-h-[42px] rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {isSaving
                  ? 'جاري الحفظ...'
                  : editingTopicId
                    ? 'حفظ تعديلات الموضوع'
                    : 'نشر الموضوع للطلاب'}
              </span>
            </button>
          </form>

          {/* Saved Custom Topics List */}
          <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2.5">
            <h4 className="text-xs font-black text-slate-900 dark:text-white">
              المواضيع المضافة لهذه المادة ({subjectCustomTopics.length})
            </h4>
            {subjectCustomTopics.length === 0 ? (
              <p className="text-center text-xs text-slate-500 dark:text-slate-400 py-4">
                لا توجد مواضيع إضافية مضافة بعد لهذه المادة. استعمل النموذج أعلاه للإضافة.
              </p>
            ) : (
              <div className="space-y-2">
                {subjectCustomTopics.map((topic) => (
                  <div
                    key={topic.id}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-black text-slate-900 dark:text-white">
                          {topic.title}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-sky-300 text-[9px] font-bold">
                          {topic.difficulty}
                        </span>
                        {topic.examYear && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[9px] font-black inline-flex items-center gap-0.5">
                            <Calendar className="w-2.5 h-2.5" />
                            دورة {topic.examYear}
                          </span>
                        )}
                        {topic.buttonUrl && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[9px] font-bold inline-flex items-center gap-0.5">
                            <ExternalLink className="w-2.5 h-2.5" />
                            زر مرفق
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2">
                        {topic.summary}
                      </p>
                      {topic.imageUrl && (
                        <img
                          src={topic.imageUrl}
                          alt={topic.title}
                          className="h-16 rounded-lg border border-slate-200 dark:border-slate-800 object-cover bg-white mt-1"
                        />
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTopicId(topic.id);
                          setTTitle(topic.title);
                          setTSummary(topic.summary);
                          setTPrompt(topic.prompt);
                          setTSolution(topic.solution);
                          setTDifficulty(topic.difficulty);
                          setTExamYear(topic.examYear || '');
                          setTImageUrl(topic.imageUrl || '');
                          setTButtonLabel(topic.buttonLabel || '');
                          setTButtonUrl(topic.buttonUrl || '');
                        }}
                        className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-300 cursor-pointer"
                        title="تعديل"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTopic(topic.id)}
                        className="p-2 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-600 cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Question Form */}
          <form
            onSubmit={handleSaveQuestion}
            className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-emerald-600" />
                <span>{editingQuestionId ? 'تعديل سؤال مضاف' : 'إضافة سؤال جديد (اختيار من متعدد)'}</span>
              </h4>
              {editingQuestionId && (
                <button
                  type="button"
                  onClick={resetQuestionForm}
                  className="text-[11px] font-bold text-slate-500 hover:text-slate-700 cursor-pointer"
                >
                  إلغاء التعديل
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <textarea
                rows={2}
                required
                maxLength={400}
                value={qPrompt}
                onChange={(e) => setQPrompt(e.target.value)}
                placeholder="اكتب نص السؤال هنا..."
                className="sm:col-span-3 w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 font-bold text-slate-900 dark:text-white resize-y"
              />
              <select
                value={qExamYear}
                onChange={(e) => setQExamYear(e.target.value)}
                className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 font-bold text-slate-900 dark:text-white h-fit"
              >
                <option value="">بدون دورة</option>
                {EXAM_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    دورة {yr}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <span className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                الخيارات الأربعة (اختر الإجابة الصحيحة بالزر الدائري):
              </span>
              {([0, 1, 2, 3] as const).map((idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correctOption"
                    checked={qCorrect === idx}
                    onChange={() => setQCorrect(idx)}
                    className="w-4 h-4 accent-emerald-600 cursor-pointer shrink-0"
                    title={`تحديد الخيار ${idx + 1} كإجابة صحيحة`}
                  />
                  <input
                    type="text"
                    required
                    maxLength={200}
                    value={qOpts[idx]}
                    onChange={(e) => {
                      const next = [...qOpts] as [string, string, string, string];
                      next[idx] = e.target.value;
                      setQOpts(next);
                    }}
                    placeholder={`الخيار ${idx + 1}${qCorrect === idx ? ' (الإجابة الصحيحة)' : ''}`}
                    className={`flex-1 px-3 py-2 rounded-xl border text-slate-900 dark:text-white ${
                      qCorrect === idx
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-400 font-bold'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-700'
                    }`}
                  />
                </div>
              ))}
            </div>

            <textarea
              rows={2}
              required
              maxLength={500}
              value={qExplanation}
              onChange={(e) => setQExplanation(e.target.value)}
              placeholder="شرح مختصر يظهر للطالب بعد الإجابة..."
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white resize-y"
            />

            {/* Optional Question Image */}
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-dashed border-slate-300 dark:border-slate-700 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <ImagePlus className="w-3.5 h-3.5 text-emerald-600" />
                  <span>صورة توضيحية للسؤال (اختياري)</span>
                </span>
                <label className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3 h-3" />
                  <span>{isProcessingImg ? 'جاري الضغط...' : 'رفع صورة'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={isProcessingImg}
                    onChange={(e) => handleImageFileSelected(e, 'question')}
                  />
                </label>
              </div>
              <input
                type="url"
                value={qImageUrl.startsWith('data:') ? '' : qImageUrl}
                onChange={(e) => setQImageUrl(e.target.value)}
                placeholder={
                  qImageUrl.startsWith('data:')
                    ? 'تم إرفاق صورة مضغوطة من الجهاز'
                    : 'أو الصق رابط صورة يبدأ بـ https://...'
                }
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-[11px]"
              />
              {qImageUrl && (
                <div className="relative inline-block">
                  <img
                    src={qImageUrl}
                    alt="معاينة صورة السؤال"
                    className="max-h-32 rounded-xl border border-slate-200 dark:border-slate-700 object-contain bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setQImageUrl('')}
                    className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center shadow cursor-pointer"
                    title="إزالة الصورة"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full min-h-[42px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {isSaving
                  ? 'جاري الحفظ...'
                  : editingQuestionId
                    ? 'حفظ تعديلات السؤال'
                    : 'نشر السؤال للطلاب'}
              </span>
            </button>
          </form>

          {/* Saved Custom Questions List */}
          <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2.5">
            <h4 className="text-xs font-black text-slate-900 dark:text-white">
              الأسئلة المضافة لهذه المادة ({subjectCustomQuestions.length})
            </h4>
            {subjectCustomQuestions.length === 0 ? (
              <p className="text-center text-xs text-slate-500 dark:text-slate-400 py-4">
                لا توجد أسئلة إضافية مضافة بعد لهذه المادة. استعمل النموذج أعلاه للإضافة.
              </p>
            ) : (
              <div className="space-y-2">
                {subjectCustomQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="text-xs font-black text-slate-900 dark:text-white">
                          {q.prompt}
                        </p>
                        {q.examYear && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[9px] font-black inline-flex items-center gap-0.5">
                            <Calendar className="w-2.5 h-2.5" />
                            دورة {q.examYear}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                        الصحيح: {q.options[q.correctIndex]}
                      </p>
                      {q.imageUrl && (
                        <img
                          src={q.imageUrl}
                          alt="صورة السؤال"
                          className="h-16 rounded-lg border border-slate-200 dark:border-slate-800 object-cover bg-white mt-1"
                        />
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingQuestionId(q.id);
                          setQPrompt(q.prompt);
                          setQOpts([...q.options] as [string, string, string, string]);
                          setQCorrect(q.correctIndex);
                          setQExplanation(q.explanation);
                          setQExamYear(q.examYear || '');
                          setQImageUrl(q.imageUrl || '');
                        }}
                        className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-300 cursor-pointer"
                        title="تعديل"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="p-2 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-600 cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
