import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ExternalLink,
  Eye,
  EyeOff,
  GraduationCap,
  HelpCircle,
  RefreshCw,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  CustomQuestionItem,
  CustomTopicItem,
  subscribeToCustomQuestions,
  subscribeToCustomTopics,
} from '../lib/firebase';
import {
  EXAM_YEARS,
  ExamYear,
  getSubjectsForProfile,
  LEVEL_PROFILE_OPTIONS,
  LevelProfileOption,
  SubjectTopicsBank,
  TopicQuizQuestion,
} from '../data/topics';
import { getExamArchiveTopics } from '../data/topics/examArchive';
import {
  SectionAdminToolbar,
  SectionCustomEntriesList,
  SectionCustomizationContext,
  SectionEntryModal,
  SectionHeaderEditModal,
  useSectionEditor,
} from './SectionCustomEditor';

interface AppTopicsPageProps {
  onBack: () => void;
  onOpenSite?: (url: string) => void;
  onShowInfo?: (title: string, body: string) => void;
  customization?: SectionCustomizationContext;
}

interface TopicsProgressState {
  selectedProfileId: string;
  completedTopicIds: string[];
  bestQuizScores: Record<string, number>;
}

const PROGRESS_STORAGE_KEY = 'onefd_topics_progress_v2';

function loadProgress(): TopicsProgressState {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) {
      return { selectedProfileId: '1am', completedTopicIds: [], bestQuizScores: {} };
    }
    const parsed = JSON.parse(raw) as Partial<TopicsProgressState>;
    const validProfile = LEVEL_PROFILE_OPTIONS.some((p) => p.id === parsed.selectedProfileId)
      ? parsed.selectedProfileId!
      : '1am';
    return {
      selectedProfileId: validProfile,
      completedTopicIds: Array.isArray(parsed.completedTopicIds)
        ? parsed.completedTopicIds.filter((x): x is string => typeof x === 'string')
        : [],
      bestQuizScores:
        parsed.bestQuizScores && typeof parsed.bestQuizScores === 'object'
          ? parsed.bestQuizScores
          : {},
    };
  } catch {
    return { selectedProfileId: '1am', completedTopicIds: [], bestQuizScores: {} };
  }
}

function saveProgress(state: TopicsProgressState) {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const AppTopicsPage: React.FC<AppTopicsPageProps> = ({
  onBack,
  onOpenSite,
  onShowInfo,
  customization,
}) => {
  const editor = useSectionEditor(customization);
  const [progress, setProgress] = useState<TopicsProgressState>(() => loadProgress());
  const [sectionMode, setSectionMode] = useState<'all' | 'bem' | 'bac'>(() => {
    const p = loadProgress().selectedProfileId;
    if (p === '4am') return 'bem';
    if (p.startsWith('3as-')) return 'bac';
    return 'all';
  });
  const [lastBacProfileId, setLastBacProfileId] = useState<string>(() => {
    const p = loadProgress().selectedProfileId;
    return p.startsWith('3as-') ? p : '3as-sci';
  });
  const [customTopics, setCustomTopics] = useState<CustomTopicItem[]>([]);
  const [customQuestions, setCustomQuestions] = useState<CustomQuestionItem[]>([]);
  const [subjectSearch, setSubjectSearch] = useState('');
  const [activeSubjectId, setActiveSubjectId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'topics' | 'quiz'>('topics');
  const [yearFilter, setYearFilter] = useState<'all' | ExamYear>('all');
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});

  // Quiz state
  const [quizQuestions, setQuizQuestions] = useState<TopicQuizQuestion[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    const u1 = subscribeToCustomTopics(
      (items) => setCustomTopics(items),
      () => {}
    );
    const u2 = subscribeToCustomQuestions(
      (items) => setCustomQuestions(items),
      () => {}
    );
    return () => {
      u1();
      u2();
    };
  }, []);

  const currentProfile: LevelProfileOption = useMemo(
    () =>
      LEVEL_PROFILE_OPTIONS.find((p) => p.id === progress.selectedProfileId) ||
      LEVEL_PROFILE_OPTIONS[0],
    [progress.selectedProfileId]
  );

  const groupedProfiles = useMemo(() => {
    const groups = new Map<string, LevelProfileOption[]>();
    for (const option of LEVEL_PROFILE_OPTIONS) {
      const existing = groups.get(option.groupLabel) || [];
      existing.push(option);
      groups.set(option.groupLabel, existing);
    }
    return Array.from(groups.entries());
  }, []);

  const bacProfiles = useMemo(
    () => LEVEL_PROFILE_OPTIONS.filter((p) => p.yearCode === '3as'),
    []
  );

  const customTopicIdSet = useMemo(
    () => new Set(customTopics.map((t) => t.id)),
    [customTopics]
  );

  const customQuestionIdSet = useMemo(
    () => new Set(customQuestions.map((q) => q.id)),
    [customQuestions]
  );

  const subjects: SubjectTopicsBank[] = useMemo(() => {
    const base = getSubjectsForProfile(currentProfile.id);
    return base.map((sub) => {
      const archiveTopics = getExamArchiveTopics(currentProfile.id, sub.id, sub.name);
      const extraTopics = customTopics
        .filter((t) => t.subjectId === sub.id)
        .map((t) => ({
          id: t.id,
          title: t.title,
          summary: t.summary,
          prompt: t.prompt,
          solution: t.solution,
          difficulty: t.difficulty,
          examYear: t.examYear,
          imageUrl: t.imageUrl,
          buttonLabel: t.buttonLabel,
          buttonUrl: t.buttonUrl,
        }));
      const extraQuestions = customQuestions
        .filter((q) => q.subjectId === sub.id)
        .map((q) => ({
          id: q.id,
          prompt: q.prompt,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation,
          examYear: q.examYear,
          imageUrl: q.imageUrl,
        }));
      return {
        ...sub,
        topics: [...sub.topics, ...archiveTopics, ...extraTopics],
        questions: [...sub.questions, ...extraQuestions],
      };
    });
  }, [currentProfile.id, customTopics, customQuestions]);

  const filteredSubjects = useMemo(() => {
    const q = subjectSearch.trim().toLowerCase();
    if (!q) return subjects;
    return subjects.filter(
      (s) => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)
    );
  }, [subjects, subjectSearch]);

  const activeSubject = useMemo(
    () => subjects.find((s) => s.id === activeSubjectId) || null,
    [subjects, activeSubjectId]
  );

  const startQuizForSubject = (subject: SubjectTopicsBank) => {
    setQuizQuestions(shuffleArray(subject.questions));
    setQuizIndex(0);
    setSelectedAnswer(null);
    setCorrectCount(0);
    setQuizFinished(false);
  };

  const handleSelectProfile = (nextId: string) => {
    setProgress((prev) => ({ ...prev, selectedProfileId: nextId }));
    if (nextId.startsWith('3as-')) setLastBacProfileId(nextId);
    setActiveSubjectId(null);
    setSubjectSearch('');
    setYearFilter('all');
    setRevealedSolutions({});
  };

  const handleSwitchSectionMode = (mode: 'all' | 'bem' | 'bac') => {
    setSectionMode(mode);
    setActiveSubjectId(null);
    setSubjectSearch('');
    setYearFilter('all');
    setRevealedSolutions({});
    if (mode === 'bem') {
      setProgress((prev) => ({ ...prev, selectedProfileId: '4am' }));
    } else if (mode === 'bac') {
      setProgress((prev) => ({ ...prev, selectedProfileId: lastBacProfileId || '3as-sci' }));
    }
  };

  const handleOpenSubject = (subject: SubjectTopicsBank, tab: 'topics' | 'quiz' = 'topics') => {
    setActiveSubjectId(subject.id);
    setActiveTab(tab);
    setYearFilter('all');
    setRevealedSolutions({});
    startQuizForSubject(subject);
  };

  const activeSubjectHasYears = useMemo(
    () => Boolean(activeSubject?.topics.some((t) => Boolean(t.examYear))),
    [activeSubject]
  );

  const visibleTopics = useMemo(() => {
    if (!activeSubject) return [];
    if (yearFilter === 'all') return activeSubject.topics;
    return activeSubject.topics.filter((t) => t.examYear === yearFilter);
  }, [activeSubject, yearFilter]);

  const toggleTopicCompleted = (topicId: string) => {
    setProgress((prev) => {
      const exists = prev.completedTopicIds.includes(topicId);
      const nextIds = exists
        ? prev.completedTopicIds.filter((id) => id !== topicId)
        : [...prev.completedTopicIds, topicId];
      return { ...prev, completedTopicIds: nextIds };
    });
  };

  const handleAnswer = (optionIdx: number) => {
    if (selectedAnswer !== null || !activeSubject) return;
    const currentQ = quizQuestions[quizIndex];
    if (!currentQ) return;
    setSelectedAnswer(optionIdx);
    if (optionIdx === currentQ.correctIndex) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNextQuestion = () => {
    if (!activeSubject) return;
    if (quizIndex + 1 >= quizQuestions.length) {
      const score20 = Math.round((correctCount / Math.max(1, quizQuestions.length)) * 20);
      setQuizFinished(true);
      setProgress((prev) => {
        const bestPrev = prev.bestQuizScores[activeSubject.id] ?? 0;
        if (score20 <= bestPrev) return prev;
        return {
          ...prev,
          bestQuizScores: { ...prev.bestQuizScores, [activeSubject.id]: score20 },
        };
      });
    } else {
      setQuizIndex((idx) => idx + 1);
      setSelectedAnswer(null);
    }
  };

  const totalTopicsInProfile = useMemo(
    () => subjects.reduce((acc, s) => acc + s.topics.length, 0),
    [subjects]
  );
  const completedInProfile = useMemo(
    () =>
      subjects.reduce(
        (acc, s) => acc + s.topics.filter((t) => progress.completedTopicIds.includes(t.id)).length,
        0
      ),
    [subjects, progress.completedTopicIds]
  );

  return (
    <div className="min-h-full pb-16 max-w-3xl mx-auto space-y-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            if (activeSubject) {
              setActiveSubjectId(null);
            } else {
              onBack();
            }
          }}
          className="flex items-center justify-center w-11 h-11 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          title="رجوع"
        >
          <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
        </button>

        <div className="text-center min-w-0">
          <h1 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center justify-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600 dark:text-sky-400 shrink-0" />
            <span className="truncate">
              {activeSubject
                ? activeSubject.name
                : editor.sectionHeader.title || 'مواضيع وأسئلة التطبيق'}
            </span>
          </h1>
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block truncate">
            {activeSubject
              ? currentProfile.label
              : editor.sectionHeader.subtitle || 'مصنّفة بدقة حسب كل سنة وشعبة وتخصص منفرد'}
          </span>
        </div>

        <div className="w-11 shrink-0" />
      </div>

      {/* Admin Customization Toolbar */}
      {!activeSubject && (
        <div className="flex flex-col items-center">
          <SectionAdminToolbar
            isAdmin={editor.isAdmin}
            isEditMode={editor.isEditMode}
            hasOverrides={editor.hasOverrides}
            hideButtonEditToggle={editor.entries.length === 0}
            onToggleEditMode={() => editor.setIsEditMode((v) => !v)}
            onOpenAddEntry={(type) =>
              editor.setEntryModal({ isOpen: true, initialType: type, editingEntry: null })
            }
            onEditSectionHeader={() => editor.setIsHeaderModalOpen(true)}
            onResetSectionOverrides={() => customization?.onResetSectionOverrides()}
          />
          {editor.sectionHeader.note && (
            <div className="w-full mb-2 p-3.5 rounded-2xl bg-blue-50/80 dark:bg-blue-950/35 border border-blue-200 dark:border-blue-800 text-xs text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
              {editor.sectionHeader.note}
            </div>
          )}
        </div>
      )}

      {/* Level / Stream / Specialty Selector View */}
      {!activeSubject ? (
        <>
          {/* 3 Section Switcher Tabs: All Years / BEM / BAC */}
          <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <button
              type="button"
              onClick={() => handleSwitchSectionMode('all')}
              className={`min-h-[42px] px-2 rounded-xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                sectionMode === 'all'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">السنوات الدراسية</span>
            </button>

            <button
              type="button"
              onClick={() => handleSwitchSectionMode('bem')}
              className={`min-h-[42px] px-2 rounded-xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                sectionMode === 'bem'
                  ? 'bg-gradient-to-l from-amber-500 to-orange-600 text-white shadow-xs'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-amber-50 dark:hover:bg-slate-800'
              }`}
            >
              <Award className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">قسم BEM</span>
            </button>

            <button
              type="button"
              onClick={() => handleSwitchSectionMode('bac')}
              className={`min-h-[42px] px-2 rounded-xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                sectionMode === 'bac'
                  ? 'bg-gradient-to-l from-rose-600 to-orange-600 text-white shadow-xs'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-rose-50 dark:hover:bg-slate-800'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">قسم BAC</span>
            </button>
          </div>

          {sectionMode === 'bem' && (
            <div className="p-4 rounded-3xl bg-gradient-to-l from-amber-500 to-orange-600 text-white shadow-sm flex items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-lg bg-white/20 text-[10px] font-black inline-block">
                    شهادة التعليم المتوسط • 4AM BEM
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-black/20 text-[10px] font-black inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    دورات 2021–2026
                  </span>
                </div>
                <h2 className="text-sm sm:text-base font-black">تحضيرات ومواضيع BEM الرسمية</h2>
                <p className="text-[11px] text-white/90 font-semibold">
                  9 مواد • 10 مواضيع و20 سؤالاً تفاعلياً في كل مادة + دورات 2021–2026
                </p>
              </div>
              <Award className="w-10 h-10 text-white/85 shrink-0" />
            </div>
          )}

          {sectionMode === 'bac' && (
            <div className="p-4 rounded-3xl bg-gradient-to-l from-rose-600 to-orange-600 text-white shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-lg bg-white/20 text-[10px] font-black inline-block">
                      شهادة البكالوريا • 3AS BAC
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-black/20 text-[10px] font-black inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      دورات 2021–2026
                    </span>
                  </div>
                  <h2 className="text-sm sm:text-base font-black">قسم البكالوريا لجميع الشعب والتخصصات ({bacProfiles.length})</h2>
                </div>
                <GraduationCap className="w-10 h-10 text-white/85 shrink-0" />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {bacProfiles.map((bp) => {
                  const isActive = currentProfile.id === bp.id;
                  return (
                    <button
                      key={bp.id}
                      type="button"
                      onClick={() => handleSelectProfile(bp.id)}
                      className={`px-2.5 py-1.5 rounded-xl text-[10px] sm:text-[11px] font-black cursor-pointer transition-all ${
                        isActive
                          ? 'bg-white text-rose-700 shadow-xs'
                          : 'bg-white/15 hover:bg-white/25 text-white'
                      }`}
                    >
                      {bp.shortLabel.replace(/^BAC\s+/, '')}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label
                htmlFor="topics-profile-select"
                className="text-xs sm:text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                <span>
                  {sectionMode === 'bem'
                    ? 'قسم BEM — السنة الرابعة متوسط'
                    : sectionMode === 'bac'
                      ? 'اختر شعبة وتخصص البكالوريا (BAC)'
                      : 'اختر المستوى والشعبة والتخصص'}
                </span>
              </label>
              <span
                className={`px-2.5 py-1 rounded-xl text-[10px] font-black text-white bg-gradient-to-l ${currentProfile.accent}`}
              >
                {currentProfile.badgeText} • {subjects.length} مواد
              </span>
            </div>

            {sectionMode !== 'bem' && (
              <select
                id="topics-profile-select"
                value={currentProfile.id}
                onChange={(e) => handleSelectProfile(e.target.value)}
                className="w-full px-3.5 py-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              >
                {sectionMode === 'bac'
                  ? bacProfiles.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))
                  : groupedProfiles.map(([groupLabel, options]) => (
                      <optgroup key={groupLabel} label={groupLabel}>
                        {options.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </optgroup>
                    ))}
              </select>
            )}

            <div className="flex items-center justify-between gap-3 pt-1 text-[11px] font-bold text-slate-600 dark:text-slate-400">
              <span>
                منهاج رسمي مفصول 100% لسنة: <strong className="text-slate-900 dark:text-white">{currentProfile.shortLabel}</strong>
              </span>
              <span className="text-emerald-700 dark:text-emerald-400 tabular-nums">
                الإنجاز: {completedInProfile} / {totalTopicsInProfile}
              </span>
            </div>

            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-l from-emerald-500 to-teal-500 transition-all duration-300"
                style={{
                  width: `${
                    totalTopicsInProfile > 0
                      ? Math.round((completedInProfile / totalTopicsInProfile) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          {/* Search Subjects */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={subjectSearch}
              onChange={(e) => setSubjectSearch(e.target.value)}
              placeholder="ابحث عن مادة داخل هذا المستوى..."
              className="w-full pr-10 pl-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </div>

          {/* Subject Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredSubjects.map((subject) => {
              const doneCount = subject.topics.filter((t) =>
                progress.completedTopicIds.includes(t.id)
              ).length;
              const bestScore = progress.bestQuizScores[subject.id];

              return (
                <div
                  key={subject.id}
                  className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${subject.color} text-white flex items-center justify-center shrink-0 shadow-xs`}
                      >
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <div className="flex items-center gap-1 flex-wrap justify-end">
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold">
                          {doneCount}/{subject.topics.length} مواضيع
                        </span>
                        {bestScore !== undefined && (
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-black tabular-nums">
                            {bestScore}/20
                          </span>
                        )}
                      </div>
                    </div>

                    <h2 className="text-sm font-black text-slate-900 dark:text-white leading-snug">
                      {subject.name}
                    </h2>
                    <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                      {subject.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenSubject(subject, 'topics')}
                      className="min-h-[40px] px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>المواضيع</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenSubject(subject, 'quiz')}
                      className="min-h-[40px] px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>الأسئلة ({subject.questions.length})</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {editor.entries.length > 0 && (
            <div className="flex flex-col items-center">
              <SectionCustomEntriesList
                entries={editor.entries}
                isAdmin={editor.isAdmin}
                isEditMode={editor.isEditMode}
                onOpenSite={(url) => onOpenSite?.(url)}
                onShowInfo={onShowInfo}
                onEditEntry={(entry) =>
                  editor.setEntryModal({ isOpen: true, initialType: entry.type, editingEntry: entry })
                }
                onDeleteEntry={(id) => customization?.onDeleteCustomEntry(id)}
                onMoveEntry={(id, dir) => customization?.onMoveCustomEntry(id, dir)}
              />
            </div>
          )}
        </>
      ) : (
        /* Active Subject Details: Topics Tab & Interactive Quiz Tab */
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <button
              type="button"
              onClick={() => setActiveTab('topics')}
              className={`min-h-[42px] rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'topics'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>المواضيع والحلول ({activeSubject.topics.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('quiz')}
              className={`min-h-[42px] rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'quiz'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <HelpCircle className="w-4 h-4" />
              <span>اختبار الأسئلة ({activeSubject.questions.length})</span>
            </button>
          </div>

          {activeTab === 'topics' ? (
            <div className="space-y-3">
              {activeSubjectHasYears && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => setYearFilter('all')}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-black whitespace-nowrap cursor-pointer transition-colors ${
                      yearFilter === 'all'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    الكل ({activeSubject.topics.length})
                  </button>
                  {EXAM_YEARS.map((yr) => {
                    const count = activeSubject.topics.filter((t) => t.examYear === yr).length;
                    if (count === 0) return null;
                    const active = yearFilter === yr;
                    return (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => setYearFilter(yr)}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-black whitespace-nowrap cursor-pointer transition-colors inline-flex items-center gap-1 ${
                          active
                            ? yr === '2026'
                              ? 'bg-gradient-to-l from-amber-500 to-orange-600 text-white shadow-xs'
                              : 'bg-blue-600 text-white shadow-xs'
                            : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <Calendar className="w-3 h-3" />
                        <span>{yr === '2026' ? '2026 مقترح' : yr}</span>
                        <span className="opacity-75">({count})</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {visibleTopics.length === 0 ? (
                <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-xs font-bold text-slate-500 dark:text-slate-400">
                  لا توجد مواضيع مطابقة لهذه الدورة حالياً.
                </div>
              ) : (
                visibleTopics.map((topic, idx) => {
                  const isDone = progress.completedTopicIds.includes(topic.id);
                  const isRevealed = Boolean(revealedSolutions[topic.id]);

                  return (
                    <div
                      key={topic.id}
                      className={`p-4 rounded-3xl border shadow-xs space-y-3 transition-colors ${
                        isDone
                          ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/70'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-7 h-7 rounded-xl bg-blue-600 text-white text-xs font-black flex items-center justify-center shrink-0 tabular-nums">
                            {idx + 1}
                          </span>
                          <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white leading-snug">
                            {topic.title}
                          </h3>
                        </div>
                        <div className="flex items-center gap-1 shrink-0 flex-wrap justify-end">
                          {topic.examYear && (
                            <span
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-black inline-flex items-center gap-0.5 ${
                                topic.examYear === '2026'
                                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                                  : 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                              }`}
                            >
                              <Calendar className="w-2.5 h-2.5" />
                              {topic.examYear === '2026' ? 'مقترح 2026' : `دورة ${topic.examYear}`}
                            </span>
                          )}
                          {customTopicIdSet.has(topic.id) && (
                            <span className="px-2 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-black">
                              مضاف
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold">
                            {topic.difficulty}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {topic.summary}
                      </p>

                      {topic.imageUrl && (
                        <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
                          <img
                            src={topic.imageUrl}
                            alt={topic.title}
                            loading="lazy"
                            className="w-full max-h-72 object-contain mx-auto"
                          />
                        </div>
                      )}

                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1">
                        <span className="text-[10px] font-black text-blue-700 dark:text-sky-400 block">
                          سؤال تطبيقي:
                        </span>
                        <p className="text-xs font-bold text-slate-900 dark:text-white leading-relaxed">
                          {topic.prompt}
                        </p>
                      </div>

                      {isRevealed && (
                        <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-1">
                          <span className="text-[10px] font-black text-emerald-700 dark:text-emerald-300 block">
                            الحل النموذجي:
                          </span>
                          <p className="text-xs font-bold text-emerald-900 dark:text-emerald-100 leading-relaxed">
                            {topic.solution}
                          </p>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedSolutions((prev) => ({
                              ...prev,
                              [topic.id]: !prev[topic.id],
                            }))
                          }
                          className="px-3 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 text-blue-700 dark:text-sky-300 border border-blue-200 dark:border-blue-800 text-[11px] font-extrabold flex items-center gap-1.5 cursor-pointer"
                        >
                          {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          <span>{isRevealed ? 'إخفاء الحل' : 'عرض الحل'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleTopicCompleted(topic.id)}
                          className={`px-3 py-2 rounded-xl text-[11px] font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors ${
                            isDone
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isDone ? 'تمت المراجعة' : 'تحديد كمكتمل'}</span>
                        </button>

                        {topic.buttonUrl && (
                          onOpenSite ? (
                            <button
                              type="button"
                              onClick={() => onOpenSite(topic.buttonUrl!)}
                              className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-black flex items-center gap-1.5 cursor-pointer transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>{topic.buttonLabel || 'فتح الرابط المرفق'}</span>
                            </button>
                          ) : (
                            <a
                              href={topic.buttonUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-black flex items-center gap-1.5 cursor-pointer transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>{topic.buttonLabel || 'فتح الرابط المرفق'}</span>
                            </a>
                          )
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            /* Interactive Quiz View */
            <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              {quizFinished ? (
                <div className="py-6 text-center space-y-4">
                  <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center mx-auto shadow-md">
                    <Award className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-lg font-black text-slate-900 dark:text-white">
                      أنهيت الاختبار بنجاح!
                    </h3>
                    <p className="text-xs font-bold text-slate-600 dark:text-slate-400">
                      أجبت بشكل صحيح على {correctCount} من {quizQuestions.length} أسئلة
                    </p>
                  </div>

                  <div className="inline-flex items-baseline gap-1 px-6 py-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800">
                    <span className="text-3xl font-black text-emerald-700 dark:text-emerald-300 font-mono tabular-nums">
                      {Math.round((correctCount / Math.max(1, quizQuestions.length)) * 20)}
                    </span>
                    <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                      / 20
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => startQuizForSubject(activeSubject)}
                      className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center gap-2 cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>إعادة بترتيب جديد</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('topics')}
                      className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-black cursor-pointer"
                    >
                      مراجعة المواضيع
                    </button>
                  </div>
                </div>
              ) : quizQuestions[quizIndex] ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-black text-blue-700 dark:text-sky-400 tabular-nums">
                        السؤال {quizIndex + 1} من {quizQuestions.length}
                      </span>
                      {quizQuestions[quizIndex].examYear && (
                        <span className="px-2 py-0.5 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[10px] font-black inline-flex items-center gap-0.5">
                          <Calendar className="w-2.5 h-2.5" />
                          {quizQuestions[quizIndex].examYear === '2026'
                            ? 'مقترح 2026'
                            : `دورة ${quizQuestions[quizIndex].examYear}`}
                        </span>
                      )}
                      {customQuestionIdSet.has(quizQuestions[quizIndex].id) && (
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-black">
                          مضاف
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => startQuizForSubject(activeSubject)}
                      className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>خلط الأسئلة</span>
                    </button>
                  </div>

                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 transition-all duration-300"
                      style={{
                        width: `${Math.round(((quizIndex + 1) / quizQuestions.length) * 100)}%`,
                      }}
                    />
                  </div>

                  <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white leading-relaxed">
                    {quizQuestions[quizIndex].prompt}
                  </h3>

                  {quizQuestions[quizIndex].imageUrl && (
                    <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
                      <img
                        src={quizQuestions[quizIndex].imageUrl}
                        alt="صورة السؤال"
                        loading="lazy"
                        className="w-full max-h-64 object-contain mx-auto"
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    {quizQuestions[quizIndex].options.map((opt, idx) => {
                      const isPicked = selectedAnswer === idx;
                      const isCorrect = idx === quizQuestions[quizIndex].correctIndex;
                      let stateClass =
                        'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/30';

                      if (selectedAnswer !== null) {
                        if (isCorrect) {
                          stateClass =
                            'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-200';
                        } else if (isPicked) {
                          stateClass =
                            'bg-red-50 dark:bg-red-950/60 border-red-500 text-red-900 dark:text-red-200';
                        } else {
                          stateClass =
                            'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-400 opacity-70';
                        }
                      }

                      return (
                        <button
                          key={`${quizQuestions[quizIndex].id}-${idx}`}
                          type="button"
                          disabled={selectedAnswer !== null}
                          onClick={() => handleAnswer(idx)}
                          className={`w-full p-3.5 rounded-2xl border-2 text-right text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition-all cursor-pointer disabled:cursor-default ${stateClass}`}
                        >
                          <span>{opt}</span>
                          {selectedAnswer !== null && isCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          )}
                          {selectedAnswer !== null && isPicked && !isCorrect && (
                            <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {selectedAnswer !== null && (
                    <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 space-y-2">
                      <span className="text-[11px] font-black text-blue-800 dark:text-sky-300 block">
                        التفسير:
                      </span>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-relaxed">
                        {quizQuestions[quizIndex].explanation}
                      </p>
                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          onClick={handleNextQuestion}
                          className="min-h-[40px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black cursor-pointer"
                        >
                          {quizIndex + 1 >= quizQuestions.length ? 'عرض النتيجة' : 'السؤال التالي'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          )}
        </div>
      )}

      <SectionEntryModal
        isOpen={editor.entryModal.isOpen}
        initialType={editor.entryModal.initialType}
        editingEntry={editor.entryModal.editingEntry}
        onSave={(entry, editingId) => customization?.onSaveCustomEntry(entry, editingId)}
        onClose={() => editor.setEntryModal((p) => ({ ...p, isOpen: false }))}
      />

      <SectionHeaderEditModal
        isOpen={editor.isHeaderModalOpen}
        current={editor.sectionHeader}
        defaultTitle="مواضيع وأسئلة التطبيق"
        defaultSubtitle="مصنّفة بدقة حسب كل سنة وشعبة وتخصص منفرد"
        onSave={(next) => customization?.onSaveSectionHeader?.(next)}
        onReset={() => customization?.onResetSectionHeader?.()}
        onClose={() => editor.setIsHeaderModalOpen(false)}
      />
    </div>
  );
};
