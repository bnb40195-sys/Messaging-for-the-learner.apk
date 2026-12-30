import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  Edit3,
  MessageCircle,
  Plus,
  Send,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  ChatGroupItem,
  ChatGroupScope,
  ChatMessageItem,
  ChatRoomId,
  createChatGroup,
  deleteChatGroup,
  deleteChatMessage,
  sendChatMessage,
  subscribeToChatGroups,
  subscribeToChatMessages,
} from '../lib/firebase';
import { AvatarPicker, StudentAvatar } from './StudentAvatar';
import {
  SectionAdminToolbar,
  SectionCustomEntriesList,
  SectionCustomizationContext,
  SectionEntryModal,
  SectionHeaderEditModal,
  useSectionEditor,
} from './SectionCustomEditor';

interface StudentChatPageProps {
  myStudentKey: string | null;
  mySavedName: string;
  mySavedLevel: string;
  mySavedAvatar?: string;
  currentUserUid?: string | null;
  isAdmin: boolean;
  onBack: () => void;
  onOpenStudents?: () => void;
  onSaveMyStudentProfile: (name: string, levelBadge: string, avatarData?: string) => Promise<void>;
  onOpenSite?: (url: string) => void;
  onShowInfo?: (title: string, body: string) => void;
  customization?: SectionCustomizationContext;
}

const LEVEL_OPTIONS = [
  '3 ثانوي (BAC)',
  '2 ثانوي',
  '1 ثانوي',
  '4 متوسط (BEM)',
  '3 متوسط',
  '2 متوسط',
  '1 متوسط',
  'متعلم ONEFD',
];

const GROUP_SCOPE_OPTIONS: Array<{ value: ChatGroupScope; label: string; short: string }> = [
  { value: 'all', label: 'الجميع مع بعض (كل السنوات)', short: 'مع بعض' },
  { value: 'middle', label: 'التعليم المتوسط (1–4 متوسط)', short: 'المتوسط' },
  { value: 'secondary', label: 'التعليم الثانوي (1–3 ثانوي)', short: 'الثانوي' },
  { value: '1am', label: 'السنة الأولى متوسط (1AM)', short: '1 متوسط' },
  { value: '2am', label: 'السنة الثانية متوسط (2AM)', short: '2 متوسط' },
  { value: '3am', label: 'السنة الثالثة متوسط (3AM)', short: '3 متوسط' },
  { value: '4am', label: 'الرابعة متوسط — BEM (4AM)', short: 'BEM' },
  { value: '1as', label: 'السنة الأولى ثانوي (1AS)', short: '1 ثانوي' },
  { value: '2as', label: 'السنة الثانية ثانوي (2AS)', short: '2 ثانوي' },
  { value: '3as', label: 'الثالثة ثانوي — BAC (3AS)', short: 'BAC' },
];

const GROUP_SCOPE_LABELS: Record<ChatGroupScope, string> = GROUP_SCOPE_OPTIONS.reduce(
  (acc, item) => {
    acc[item.value] = item.short;
    return acc;
  },
  {} as Record<ChatGroupScope, string>
);

const GROUP_ACCENTS = [
  { id: 'blue', label: 'أزرق', value: 'from-blue-600 to-sky-600' },
  { id: 'emerald', label: 'أخضر', value: 'from-emerald-600 to-teal-600' },
  { id: 'amber', label: 'كهرماني', value: 'from-amber-500 to-orange-600' },
  { id: 'rose', label: 'وردي', value: 'from-rose-600 to-orange-600' },
  { id: 'cyan', label: 'سماوي', value: 'from-cyan-600 to-blue-700' },
  { id: 'slate', label: 'داكن', value: 'from-slate-700 to-slate-900' },
];

function formatMessageTime(ms?: number): string {
  if (!ms) return 'الآن';
  try {
    const d = new Date(ms);
    const now = new Date();
    const sameDay =
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate();
    if (sameDay) {
      return d.toLocaleTimeString('ar-DZ', { hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleDateString('ar-DZ', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const StudentChatPage: React.FC<StudentChatPageProps> = ({
  myStudentKey,
  mySavedName,
  mySavedLevel,
  mySavedAvatar,
  currentUserUid,
  isAdmin,
  onBack,
  onOpenStudents,
  onSaveMyStudentProfile,
  onOpenSite,
  onShowInfo,
  customization,
}) => {
  const editor = useSectionEditor(customization);
  const [activeRoom, setActiveRoom] = useState<ChatRoomId>('');
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [draftText, setDraftText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Inline profile setup / avatar editor modal
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileName, setProfileName] = useState(mySavedName || '');
  const [profileLevel, setProfileLevel] = useState(mySavedLevel || '3 ثانوي (BAC)');
  const [profileAvatar, setProfileAvatar] = useState<string | undefined>(mySavedAvatar);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Custom study groups
  const [customGroups, setCustomGroups] = useState<ChatGroupItem[]>([]);
  const [scopeFilter, setScopeFilter] = useState<'all_rooms' | ChatGroupScope>('all_rooms');
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupDesc, setGroupDesc] = useState('');
  const [groupScope, setGroupScope] = useState<ChatGroupScope>('all');
  const [groupAccent, setGroupAccent] = useState(GROUP_ACCENTS[0].value);
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [groupError, setGroupError] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setProfileName(mySavedName || '');
    setProfileLevel(mySavedLevel || '3 ثانوي (BAC)');
    setProfileAvatar(mySavedAvatar);
  }, [mySavedName, mySavedLevel, mySavedAvatar]);

  useEffect(() => {
    const unsub = subscribeToChatGroups(
      (items) => {
        setCustomGroups(items);
        setActiveRoom((prev) => {
          if (prev && items.some((g) => g.id === prev)) return prev;
          return items[0]?.id || '';
        });
      },
      () => {}
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!activeRoom) {
      setMessages([]);
      setIsLoading(false);
      setLoadError(null);
      return;
    }
    setIsLoading(true);
    setLoadError(null);
    const unsub = subscribeToChatMessages(
      activeRoom,
      (items) => {
        setMessages(items);
        setIsLoading(false);
        setLoadError(null);
      },
      (err) => {
        setIsLoading(false);
        const msg = err instanceof Error ? err.message : '';
        if (msg.includes('permission') || msg.includes('PERMISSION_DENIED')) {
          setLoadError('تعذر تحميل الرسائل بسبب صلاحيات قاعدة البيانات.');
        } else {
          setLoadError('تعذر الاتصال بخدمة الدردشة حالياً. تحقق من اتصال الإنترنت.');
        }
      }
    );
    return () => unsub();
  }, [activeRoom]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, activeRoom]);

  const filteredCustomGroups = useMemo(() => {
    if (scopeFilter === 'all_rooms') return customGroups;
    return customGroups.filter((g) => g.scope === scopeFilter);
  }, [customGroups, scopeFilter]);

  const activeGroup = useMemo(
    () => customGroups.find((g) => g.id === activeRoom) || null,
    [activeRoom, customGroups]
  );

  const currentRoomMeta = useMemo(() => {
    if (activeGroup) {
      return {
        id: activeGroup.id,
        label: activeGroup.name,
        shortLabel: GROUP_SCOPE_LABELS[activeGroup.scope] || 'مجموعة',
        desc:
          activeGroup.description ||
          `مجموعة ${GROUP_SCOPE_LABELS[activeGroup.scope]} • أنشأها ${activeGroup.creatorName}`,
        icon: Users,
        accent: activeGroup.accent || 'from-emerald-600 to-teal-600',
      };
    }
    return {
      id: '',
      label: 'مجموعات الدراسة',
      shortLabel: 'المجموعات',
      desc: 'أنشئ مجموعة دراسية أو اختر مجموعة للبدء في المحادثة',
      icon: Users,
      accent: 'from-slate-700 to-slate-900',
    };
  }, [activeGroup]);

  const needsProfile = !myStudentKey || !mySavedName || mySavedName.trim().length < 2;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    const clean = profileName.trim();
    if (clean.length < 2) {
      setProfileError('يرجى إدخال اسم صالح (حرفان على الأقل).');
      return;
    }
    setIsSavingProfile(true);
    try {
      await onSaveMyStudentProfile(clean, profileLevel, profileAvatar);
      setIsProfileModalOpen(false);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'تعذر حفظ الملف.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);

    if (needsProfile) {
      setIsProfileModalOpen(true);
      return;
    }

    if (!activeRoom || !activeGroup) {
      setActionError('يرجى إنشاء مجموعة أو اختيار مجموعة أولاً قبل إرسال رسالة.');
      return;
    }

    const clean = draftText.trim();
    if (!clean) return;

    setIsSending(true);
    try {
      await sendChatMessage({
        roomId: activeRoom,
        senderKey: myStudentKey!,
        senderName: mySavedName.trim(),
        senderLevel: mySavedLevel || 'متعلم ONEFD',
        senderAvatar: mySavedAvatar,
        text: clean,
      });
      setDraftText('');
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'تعذر إرسال الرسالة، حاول مرة أخرى.'
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleDelete = async (msgId: string) => {
    setActionError(null);
    try {
      await deleteChatMessage(msgId);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'تعذر حذف الرسالة.');
    }
  };

  const handleOpenCreateGroup = () => {
    setGroupError(null);
    if (needsProfile) {
      setIsProfileModalOpen(true);
      return;
    }
    setIsGroupModalOpen(true);
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setGroupError(null);
    if (needsProfile) {
      setIsGroupModalOpen(false);
      setIsProfileModalOpen(true);
      return;
    }
    const cleanName = groupName.trim();
    if (cleanName.length < 2) {
      setGroupError('يرجى كتابة اسم للمجموعة (حرفان على الأقل).');
      return;
    }
    setIsCreatingGroup(true);
    try {
      const newGroupId = await createChatGroup({
        name: cleanName,
        description: groupDesc.trim() || undefined,
        scope: groupScope,
        accent: groupAccent,
        creatorKey: myStudentKey!,
        creatorName: mySavedName.trim(),
      });
      setGroupName('');
      setGroupDesc('');
      setGroupScope('all');
      setScopeFilter('all_rooms');
      setIsGroupModalOpen(false);
      setActiveRoom(newGroupId);
    } catch (err) {
      setGroupError(err instanceof Error ? err.message : 'تعذر إنشاء المجموعة حالياً.');
    } finally {
      setIsCreatingGroup(false);
    }
  };

  const handleDeleteGroup = async (grpId: string) => {
    setActionError(null);
    try {
      await deleteChatGroup(grpId);
      if (activeRoom === grpId) {
        const next = customGroups.find((g) => g.id !== grpId);
        setActiveRoom(next?.id || '');
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'تعذر حذف المجموعة.');
    }
  };

  return (
    <div className="min-h-full pb-12 max-w-3xl mx-auto space-y-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center justify-center w-11 h-11 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          title="رجوع"
        >
          <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
        </button>

        <div className="text-center min-w-0">
          <h1 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center justify-center gap-2">
            <MessageCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="truncate">{editor.sectionHeader.title || 'دردشة الطلاب'}</span>
          </h1>
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block truncate">
            {editor.sectionHeader.subtitle || 'تواصل مباشر بين المتعلمين حسب المستوى'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsProfileModalOpen(true)}
          className="flex items-center justify-center w-11 h-11 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:ring-2 hover:ring-blue-500/40 transition-all cursor-pointer shrink-0"
          title="تعديل الاسم والصورة الرمزية"
        >
          <StudentAvatar
            avatarData={mySavedAvatar}
            name={mySavedName || 'طالب'}
            size="sm"
          />
        </button>
      </div>

      {/* Admin Customization Toolbar */}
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
          <div className="w-full mb-2 p-3 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800 text-xs text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
            {editor.sectionHeader.note}
          </div>
        )}
      </div>

      {/* Dynamic Study Groups Panel */}
      <div className="p-3.5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 min-w-0">
            <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <h2 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">
              مجموعات الدراسة ({customGroups.length})
            </h2>
          </div>

          <button
            type="button"
            onClick={handleOpenCreateGroup}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black flex items-center gap-1 cursor-pointer transition-colors shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إنشاء مجموعة</span>
          </button>
        </div>

        {/* Scope Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setScopeFilter('all_rooms')}
            className={`px-2.5 py-1 rounded-xl text-[10px] font-black whitespace-nowrap cursor-pointer transition-colors ${
              scopeFilter === 'all_rooms'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            الكل
          </button>
          {GROUP_SCOPE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setScopeFilter(opt.value)}
              className={`px-2.5 py-1 rounded-xl text-[10px] font-black whitespace-nowrap cursor-pointer transition-colors ${
                scopeFilter === opt.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              {opt.short}
            </button>
          ))}
        </div>

        {filteredCustomGroups.length === 0 ? (
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 text-center py-2">
            {customGroups.length === 0
              ? 'لا توجد مجموعات مخصصة بعد. اضغط «إنشاء مجموعة» لعمل مجموعة لسنتك أو لجميع السنوات مع بعض.'
              : 'لا توجد مجموعات ضمن هذا الفلتر حالياً.'}
          </p>
        ) : (
          <div className="flex items-stretch gap-2 overflow-x-auto pb-1">
            {filteredCustomGroups.map((grp) => {
              const isActive = activeRoom === grp.id;
              const canDeleteGrp =
                isAdmin || Boolean(currentUserUid && grp.authorUid && grp.authorUid === currentUserUid);
              return (
                <div
                  key={grp.id}
                  onClick={() => {
                    setActiveRoom(grp.id);
                    setActionError(null);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      setActiveRoom(grp.id);
                      setActionError(null);
                    }
                  }}
                  className={`min-w-[170px] max-w-[210px] p-2.5 rounded-2xl border flex items-center justify-between gap-2 cursor-pointer transition-all shrink-0 ${
                    isActive
                      ? `bg-gradient-to-br ${grp.accent} text-white border-transparent shadow-sm`
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-blue-300'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <span
                      className={`text-[9px] font-black px-1.5 py-0.5 rounded-md inline-block ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-sky-300'
                      }`}
                    >
                      {GROUP_SCOPE_LABELS[grp.scope] || 'مع بعض'}
                    </span>
                    <span className="text-xs font-black block truncate">{grp.name}</span>
                    <span
                      className={`text-[10px] font-semibold block truncate ${
                        isActive ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {grp.creatorName}
                    </span>
                  </div>
                  {canDeleteGrp && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteGroup(grp.id);
                      }}
                      className={`p-1.5 rounded-lg cursor-pointer shrink-0 ${
                        isActive
                          ? 'text-white/80 hover:bg-white/20'
                          : 'text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50'
                      }`}
                      title="حذف المجموعة"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* My Identity Strip */}
      <div className="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <StudentAvatar avatarData={mySavedAvatar} name={mySavedName || 'طالب'} size="sm" />
          <div className="min-w-0">
            <span className="text-xs font-black text-slate-900 dark:text-white block truncate">
              {needsProfile ? 'لم تحدد اسمك وصورتك بعد' : mySavedName}
            </span>
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 block truncate">
              {needsProfile
                ? 'اضغط تعديل لإضافة اسمك وصورتك قبل الإرسال'
                : `${mySavedLevel} • ${currentRoomMeta.desc}`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onOpenStudents && (
            <button
              type="button"
              onClick={onOpenStudents}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-bold cursor-pointer hidden sm:flex items-center gap-1"
            >
              <Users className="w-3.5 h-3.5" />
              <span>دليل الطلاب</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsProfileModalOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 text-blue-700 dark:text-sky-300 border border-blue-200 dark:border-blue-800 text-[11px] font-extrabold flex items-center gap-1 cursor-pointer"
          >
            <Edit3 className="w-3 h-3" />
            <span>{needsProfile ? 'إعداد ملفي' : 'تغيير الصورة / الاسم'}</span>
          </button>
        </div>
      </div>

      {/* Chat Messages Panel */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
        <div className={`px-4 py-2.5 bg-gradient-to-l ${currentRoomMeta.accent} text-white flex items-center justify-between`}>
          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-black truncate">{currentRoomMeta.label}</h2>
            <p className="text-[10px] text-white/85 truncate">{currentRoomMeta.desc}</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-white/20 text-[10px] font-black shrink-0 tabular-nums">
            {messages.length} رسالة
          </span>
        </div>

        <div className="p-3 sm:p-4 space-y-3 h-[380px] sm:h-[420px] overflow-y-auto bg-slate-50/70 dark:bg-slate-950/60">
          {!activeRoom || !activeGroup ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-3 p-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="text-xs sm:text-sm font-black text-slate-800 dark:text-slate-200">
                  {customGroups.length === 0
                    ? 'لا توجد مجموعات دراسية بعد'
                    : 'اختر مجموعة دراسية لبدء المحادثة'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  أنشئ مجموعة مخصصة لسنتك الدراسية أو لجميع السنوات مع بعض.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenCreateGroup}
                className="px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>إنشاء أول مجموعة دراسية</span>
              </button>
            </div>
          ) : isLoading ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                جاري تحميل المحادثات...
              </div>
            </div>
          ) : loadError ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-2 p-4">
              <AlertTriangle className="w-7 h-7 text-amber-500" />
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{loadError}</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-2 p-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <MessageCircle className="w-6 h-6" />
              </div>
              <p className="text-xs sm:text-sm font-black text-slate-800 dark:text-slate-200">
                لا توجد رسائل في هذه المجموعة بعد
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                ابدأ النقاش الآن وأرسل أول رسالة لزملائك في {currentRoomMeta.label}.
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = Boolean(myStudentKey && msg.senderKey === myStudentKey);
              const canDelete =
                isAdmin || Boolean(currentUserUid && msg.authorUid && msg.authorUid === currentUserUid);

              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 ${isMine ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <StudentAvatar
                    avatarData={msg.senderAvatar || (isMine ? mySavedAvatar : undefined)}
                    name={msg.senderName}
                    size="sm"
                    className="mb-0.5"
                  />

                  <div className={`max-w-[78%] space-y-1 flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                    <div className={`flex items-center gap-1.5 flex-wrap ${isMine ? 'flex-row-reverse' : ''}`}>
                      <span className="text-[11px] font-black text-slate-800 dark:text-slate-200">
                        {isMine ? 'أنت' : msg.senderName}
                      </span>
                      <span className="px-1.5 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[9px] font-bold">
                        {msg.senderLevel}
                      </span>
                      <span className="text-[9px] font-semibold text-slate-400">
                        {formatMessageTime(msg.createdAtMs)}
                      </span>
                    </div>

                    <div className={`flex items-center gap-1.5 ${isMine ? 'flex-row-reverse' : ''}`}>
                      <div
                        className={`px-3.5 py-2.5 rounded-2xl text-xs sm:text-[13px] font-semibold leading-relaxed whitespace-pre-wrap break-words shadow-xs ${
                          isMine
                            ? 'bg-blue-600 text-white rounded-tl-md'
                            : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-tr-md'
                        }`}
                      >
                        {msg.text}
                      </div>

                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDelete(msg.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer shrink-0"
                          title="حذف الرسالة"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSend}
          className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
        >
          {actionError && (
            <div className="px-3 py-1.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-[11px] font-bold text-red-700 dark:text-red-300">
              {actionError}
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              type="text"
              maxLength={500}
              disabled={!activeRoom || !activeGroup}
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder={
                !activeRoom || !activeGroup
                  ? 'أنشئ أو اختر مجموعة دراسية أولاً...'
                  : needsProfile
                    ? 'اضغط هنا لإعداد اسمك وصورتك أولاً...'
                    : `اكتب رسالتك في ${currentRoomMeta.label}...`
              }
              onFocus={() => {
                if (activeRoom && activeGroup && needsProfile) setIsProfileModalOpen(true);
              }}
              className="flex-1 min-w-0 px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!activeRoom || !activeGroup || isSending || (!needsProfile && !draftText.trim())}
              className="h-11 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-black flex items-center gap-1.5 shadow-sm cursor-pointer transition-transform active:scale-95 shrink-0"
            >
              <Send className="w-4 h-4 rtl:rotate-180" />
              <span className="hidden sm:inline">{isSending ? 'إرسال...' : 'إرسال'}</span>
            </button>
          </div>
          <p className="text-[10px] text-slate-400 font-semibold text-center">
            يُرجى الالتزام بالاحترام المتبادل والتركيز على المواضيع الدراسية فقط.
          </p>
        </form>
      </div>

      {/* Custom Entries */}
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

      {/* Profile / Avatar Modal */}
      {isProfileModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          onClick={() => setIsProfileModalOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveProfile}
            className="w-full max-w-md max-h-[90vh] overflow-y-auto p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                بطاقتك في الدردشة ودليل الطلاب
              </h3>
              <button
                type="button"
                onClick={() => setIsProfileModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <AvatarPicker
              value={profileAvatar}
              name={profileName || 'طالب'}
              onChange={setProfileAvatar}
            />

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  الاسم الظاهر للطلاب:
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="مثال: سارة بن علي"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  المستوى الدراسي:
                </label>
                <select
                  value={profileLevel}
                  onChange={(e) => setProfileLevel(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                >
                  {LEVEL_OPTIONS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {profileError && (
              <p className="text-[11px] font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl px-3 py-2">
                {profileError}
              </p>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                disabled={isSavingProfile}
                className="flex-1 h-11 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-black cursor-pointer transition-colors"
              >
                {isSavingProfile ? 'جاري الحفظ...' : 'حفظ الاسم والصورة'}
              </button>
              <button
                type="button"
                onClick={() => setIsProfileModalOpen(false)}
                className="h-11 px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Study Group Modal */}
      {isGroupModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          onClick={() => setIsGroupModalOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreateGroup}
            className="w-full max-w-md max-h-[90vh] overflow-y-auto p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-600" />
                <span>إنشاء مجموعة دراسية جديدة</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsGroupModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  اسم المجموعة:
                </label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="مثال: مراجعة رياضيات 3 متوسط أو تحضير BEM معاً"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  نطاق المجموعة (سنة محددة أو مع بعض):
                </label>
                <select
                  value={groupScope}
                  onChange={(e) => setGroupScope(e.target.value as ChatGroupScope)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                >
                  {GROUP_SCOPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  وصف مختصر (اختياري):
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={groupDesc}
                  onChange={(e) => setGroupDesc(e.target.value)}
                  placeholder="مثال: حل تمارين ومشاركة ملخصات الفصل"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  لون المجموعة:
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {GROUP_ACCENTS.map((ac) => (
                    <button
                      key={ac.id}
                      type="button"
                      onClick={() => setGroupAccent(ac.value)}
                      className={`h-8 rounded-xl bg-gradient-to-br ${ac.value} cursor-pointer transition-transform ${
                        groupAccent === ac.value
                          ? 'ring-2 ring-offset-2 ring-blue-500 scale-105'
                          : 'opacity-75 hover:opacity-100'
                      }`}
                      title={ac.label}
                    />
                  ))}
                </div>
              </div>
            </div>

            {groupError && (
              <p className="text-[11px] font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl px-3 py-2">
                {groupError}
              </p>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                disabled={isCreatingGroup}
                className="flex-1 h-11 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-black cursor-pointer transition-colors"
              >
                {isCreatingGroup ? 'جاري الإنشاء...' : 'إنشاء والدخول للمجموعة'}
              </button>
              <button
                type="button"
                onClick={() => setIsGroupModalOpen(false)}
                className="h-11 px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </form>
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
        defaultTitle="دردشة الطلاب"
        defaultSubtitle="تواصل مباشر بين المتعلمين حسب المستوى"
        onSave={(next) => customization?.onSaveSectionHeader?.(next)}
        onReset={() => customization?.onResetSectionHeader?.()}
        onClose={() => editor.setIsHeaderModalOpen(false)}
      />
    </div>
  );
};
