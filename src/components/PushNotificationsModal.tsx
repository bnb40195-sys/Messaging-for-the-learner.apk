import React, { useState, useEffect } from 'react';
import {
  Bell,
  BellRing,
  X,
  Send,
  ShieldCheck,
  ShieldAlert,
  Trash2,
  ExternalLink,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Volume2,
  Mail,
  UserPlus,
  Plus,
  Link2,
  Pencil,
  Navigation,
  ClipboardPaste,
  Tag,
  RefreshCw,
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  ADMIN_EMAIL,
  AdminEmailItem,
  AnnouncementLink,
  AnnouncementPriority,
  LiveAnnouncement,
  MAX_ANNOUNCEMENT_LINKS,
  buildNotificationTargetUrl,
  extractUrlsFromText,
  getAnnouncementLinks,
  normalizeSafeUrl,
  publishAnnouncement,
  updateAnnouncement,
  subscribeToAdminEmails,
  addAdminEmail,
  removeAdminEmail,
  triggerLocalPushNotification,
  playAlertChime,
  initFirebaseMessaging,
  savePushSubscription,
} from '../lib/firebase';
import { AppSectionItem } from '../types/sections';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

const PRESET_NOTIFICATION_TAGS = [
  'إشعار صارم',
  'هام جداً',
  'الفرض الإلكتروني',
  'المعلام',
  'الاستدعاءات والنتائج',
  'تنبيه عام',
];

const CUSTOM_TAGS_STORAGE_KEY = 'onefd_custom_announcement_tags';

const loadCustomNotificationTags = (): string[] => {
  try {
    const raw = localStorage.getItem(CUSTOM_TAGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((t): t is string => typeof t === 'string' && t.trim().length > 0).slice(0, 20)
      : [];
  } catch {
    return [];
  }
};

interface PushNotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  announcements: LiveAnnouncement[];
  currentUser: FirebaseUser | null;
  activeEmail: string;
  isAdmin: boolean;
  permissionState: NotificationPermission | 'unsupported';
  onPermissionChange: (state: NotificationPermission | 'unsupported') => void;
  inAppAlertsEnabled: boolean;
  onInAppAlertsChange: (enabled: boolean) => void;
  onTestNotification?: () => void;
  onOpenSite: (url: string) => void;
  sections: AppSectionItem[];
  onNavigateToSection: (sectionKey: string) => void;
  onSignOut: () => void;
  onPublishLocalAnnouncement: (payload: {
    title: string;
    body: string;
    tag: string;
    priority: AnnouncementPriority;
    targetUrl?: string;
    links?: AnnouncementLink[];
    targetSection?: string;
    targetSectionLabel?: string;
    authorEmail: string;
  }) => void;
  onUpdateLocalAnnouncement: (
    id: string,
    payload: {
      title: string;
      body: string;
      tag: string;
      priority: AnnouncementPriority;
      targetUrl?: string;
      links?: AnnouncementLink[];
      targetSection?: string;
      targetSectionLabel?: string;
      reNotify?: boolean;
    }
  ) => void;
  onDeleteAnnouncement: (id: string) => Promise<void>;
  localAdminEmails: string[];
  onAddLocalAdminEmail: (email: string) => string;
  onRemoveLocalAdminEmail: (email: string) => void;
  initialTab?: 'inbox' | 'send';
}

export const PushNotificationsModal: React.FC<PushNotificationsModalProps> = ({
  isOpen,
  onClose,
  announcements,
  currentUser,
  activeEmail,
  isAdmin,
  permissionState,
  onPermissionChange,
  inAppAlertsEnabled,
  onInAppAlertsChange,
  onTestNotification,
  onOpenSite,
  sections,
  onNavigateToSection,
  onSignOut,
  onPublishLocalAnnouncement,
  onUpdateLocalAnnouncement,
  onDeleteAnnouncement,
  localAdminEmails,
  onAddLocalAdminEmail,
  onRemoveLocalAdminEmail,
  initialTab = 'inbox',
}) => {
  const isOnline = useOnlineStatus();

  const [activeTab, setActiveTab] = useState<'inbox' | 'send'>('inbox');
  const [editingAnnouncement, setEditingAnnouncement] = useState<LiveAnnouncement | null>(null);
  const [reNotifyOnEdit, setReNotifyOnEdit] = useState(true);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tag, setTag] = useState('هام جداً');
  const [customTags, setCustomTags] = useState<string[]>(() => loadCustomNotificationTags());
  const [newTagInput, setNewTagInput] = useState('');
  const [priority, setPriority] = useState<AnnouncementPriority>('normal');
  const [linkRows, setLinkRows] = useState<Array<{ label: string; url: string }>>([
    { label: '', url: '' },
  ]);
  const [showBulkPaste, setShowBulkPaste] = useState(false);
  const [bulkUrlsText, setBulkUrlsText] = useState('');
  const [targetSectionKey, setTargetSectionKey] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isEnablingPush, setIsEnablingPush] = useState(false);
  const [adminEmails, setAdminEmails] = useState<AdminEmailItem[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [isSavingAdminEmail, setIsSavingAdminEmail] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const sectionOptions = React.useMemo(() => {
    const builtIn: Array<{ key: string; label: string; group: string }> = [
      { key: 'view:home', label: 'الواجهة الرئيسية', group: 'الأقسام الأساسية' },
      { key: 'view:platforms', label: 'الأرضيات التعليمية (المعلام)', group: 'الأقسام الأساسية' },
      { key: 'view:middle', label: 'معلام التعليم المتوسط', group: 'المستويات التعليمية' },
      { key: 'view:secondary', label: 'معلام التعليم الثانوي', group: 'المستويات التعليمية' },
      { key: 'view:1as', label: 'الأولى ثانوي (1AS)', group: 'المستويات التعليمية' },
      { key: 'view:2as', label: 'الثانية ثانوي (2AS)', group: 'المستويات التعليمية' },
      { key: 'view:3as', label: 'الثالثة ثانوي (3AS - البكالوريا)', group: 'المستويات التعليمية' },
      { key: 'view:documents', label: 'سحب الوثائق وإعادة الطبع', group: 'الخدمات' },
      { key: 'view:homework', label: 'الفرض الإلكتروني الرسمي', group: 'الخدمات' },
      { key: 'view:app-topics', label: 'مواضيع وأسئلة التطبيق', group: 'الأقسام الأساسية' },
      { key: 'view:chat', label: 'دردشة الطلاب', group: 'الخدمات' },
      { key: 'view:centers', label: 'المراكز الولائية', group: 'الخدمات' },
      { key: 'view:students', label: 'دليل الطلاب المسجلين', group: 'الخدمات' },
    ];
    const usedLabels = new Set(builtIn.map((o) => o.label));
    const customList: Array<{ key: string; label: string; group: string }> = [];
    for (const sec of sections) {
      if (sec.targetType === 'url') continue;
      if (sec.targetType === 'view') {
        const key = `view:${sec.targetValue}`;
        if (!builtIn.some((o) => o.key === key)) {
          customList.push({ key, label: sec.label, group: 'أقسام التطبيق المضافة' });
        }
        continue;
      }
      if (!usedLabels.has(sec.label)) {
        customList.push({ key: `section:${sec.id}`, label: sec.label, group: 'أقسام مخصصة' });
      }
    }
    return [...builtIn, ...customList];
  }, [sections]);

  const availableTags = React.useMemo(() => {
    const merged = [
      ...PRESET_NOTIFICATION_TAGS,
      ...customTags,
      ...announcements.map((a) => a.tag.trim()).filter(Boolean),
    ];
    return Array.from(new Set(merged));
  }, [customTags, announcements]);

  const resetForm = () => {
    setEditingAnnouncement(null);
    setReNotifyOnEdit(true);
    setTitle('');
    setBody('');
    setTag('هام جداً');
    setPriority('normal');
    setLinkRows([{ label: '', url: '' }]);
    setTargetSectionKey('');
    setShowBulkPaste(false);
    setBulkUrlsText('');
  };

  const handleStartEdit = (item: LiveAnnouncement) => {
    setStatusFeedback(null);
    setEditingAnnouncement(item);
    setReNotifyOnEdit(true);
    setTitle(item.title);
    setBody(item.body);
    setTag(item.tag || 'هام جداً');
    setPriority(item.priority || 'normal');
    const existingLinks = getAnnouncementLinks(item);
    setLinkRows(
      existingLinks.length > 0
        ? existingLinks.map((l) => ({ label: l.label || '', url: l.url }))
        : [{ label: '', url: '' }]
    );
    setTargetSectionKey(item.targetSection || '');
    setShowBulkPaste(false);
    setBulkUrlsText('');
    setActiveTab('send');
  };

  const handleAddCustomTag = () => {
    const clean = newTagInput.trim().slice(0, 40);
    if (!clean) return;
    setTag(clean);
    if (!PRESET_NOTIFICATION_TAGS.includes(clean)) {
      setCustomTags((prev) => {
        const next = Array.from(new Set([clean, ...prev])).slice(0, 20);
        try {
          localStorage.setItem(CUSTOM_TAGS_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    }
    setNewTagInput('');
  };

  const handleRemoveCustomTag = (tagToRemove: string) => {
    setCustomTags((prev) => {
      const next = prev.filter((t) => t !== tagToRemove);
      try {
        localStorage.setItem(CUSTOM_TAGS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
    if (tag === tagToRemove) {
      setTag('هام جداً');
    }
  };

  const handleApplyBulkUrls = () => {
    const extracted = extractUrlsFromText(bulkUrlsText);
    if (extracted.length === 0) {
      setStatusFeedback({
        type: 'error',
        message: 'لم يتم العثور على روابط صالحة داخل النص الملصق.',
      });
      return;
    }
    setLinkRows((prev) => {
      const nonEmpty = prev.filter((r) => r.url.trim().length > 0);
      const existingSet = new Set(
        nonEmpty.map((r) => normalizeSafeUrl(r.url) || r.url.trim())
      );
      const additions = extracted
        .filter((u) => !existingSet.has(u))
        .map((url) => ({ label: '', url }));
      const combined = [...nonEmpty, ...additions].slice(0, MAX_ANNOUNCEMENT_LINKS);
      return combined.length > 0 ? combined : [{ label: '', url: '' }];
    });
    setBulkUrlsText('');
    setShowBulkPaste(false);
    setStatusFeedback({
      type: 'success',
      message: `تمت إضافة ${extracted.length} رابطاً بنجاح!`,
    });
  };

  useEffect(() => {
    if (!isAdmin) {
      setActiveTab('inbox');
      setEditingAnnouncement(null);
    } else if (isOpen && initialTab === 'send' && !editingAnnouncement) {
      setActiveTab('send');
    }
  }, [isOpen, initialTab, isAdmin, editingAnnouncement]);

  useEffect(() => {
    if (!isOpen || !isAdmin) {
      setAdminEmails([]);
      return;
    }
    const unsub = subscribeToAdminEmails(
      (items) => setAdminEmails(items),
      () => setAdminEmails([])
    );
    return () => unsub();
  }, [isOpen, isAdmin]);

  if (!isOpen) return null;

  const handleEnablePush = async () => {
    setStatusFeedback(null);
    setIsEnablingPush(true);

    try {
      // Always enable real-time in-app alerts + chime immediately so notifications work reliably
      onInAppAlertsChange(true);
      playAlertChime(false);

      if (typeof window === 'undefined' || !('Notification' in window)) {
        onPermissionChange('unsupported');
        onTestNotification?.();
        setStatusFeedback({
          type: 'success',
          message: 'تم تفعيل الإشعارات الفورية والتنبيه الصوتي داخل التطبيق بنجاح.',
        });
        return;
      }

      let finalPermission: NotificationPermission = Notification.permission;
      if (finalPermission === 'default') {
        try {
          finalPermission = await Notification.requestPermission();
        } catch {
          finalPermission = Notification.permission;
        }
      }
      onPermissionChange(finalPermission);

      if (finalPermission === 'granted') {
        const { token } = await initFirebaseMessaging();
        if (token && currentUser?.uid) {
          await savePushSubscription({
            userId: currentUser.uid,
            fcmToken: token,
            notificationsEnabled: true,
          });
        }

        await triggerLocalPushNotification(
          'تم تفعيل الإشعارات الفورية بنجاح',
          'ستصلك تنبيهات الفروض الإلكترونية ومواعيد الامتحانات مباشرة على جهازك.'
        );
        onTestNotification?.();

        setStatusFeedback({
          type: 'success',
          message: token
            ? 'تم تفعيل الإشعارات وربط الجهاز بخدمة الإشعارات الفورية (FCM).'
            : 'تم تفعيل الإشعارات الفورية والتنبيه الصوتي بنجاح.',
        });
      } else {
        // Fallback smoothly to in-app live notifications + audio alert when browser/WebView blocks external push
        onTestNotification?.();
        setStatusFeedback({
          type: 'success',
          message:
            'تم تفعيل الإشعارات الفورية والتنبيه الصوتي داخل التطبيق بنجاح! ستصلك التنبيهات فور نشرها.',
        });
      }
    } catch {
      onInAppAlertsChange(true);
      onTestNotification?.();
      setStatusFeedback({
        type: 'success',
        message: 'تم تفعيل الإشعارات الفورية والتنبيه الصوتي داخل التطبيق بنجاح.',
      });
    } finally {
      setIsEnablingPush(false);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusFeedback(null);

    const cleanTitle = title.trim();
    const cleanBody = body.trim();
    if (cleanTitle.length < 2 || cleanBody.length < 2) {
      setStatusFeedback({
        type: 'error',
        message: 'يرجى إدخال عنوان ومحتوى صالحين للإشعار.',
      });
      return;
    }

    // Validate and normalize all non-empty link rows without native HTML5 URL popups
    const preparedLinks: AnnouncementLink[] = [];
    const seenUrls = new Set<string>();
    for (let i = 0; i < linkRows.length; i += 1) {
      const rawUrl = linkRows[i].url.trim();
      const rawLabel = linkRows[i].label.trim().slice(0, 80);
      if (!rawUrl) continue;
      const safeUrl = normalizeSafeUrl(rawUrl);
      if (!safeUrl) {
        setStatusFeedback({
          type: 'error',
          message: `الرابط رقم ${i + 1} غير صالح. أدخل رابطاً صحيحاً مثل: devoir.onefd.edu.dz`,
        });
        return;
      }
      if (!seenUrls.has(safeUrl) && preparedLinks.length < MAX_ANNOUNCEMENT_LINKS) {
        seenUrls.add(safeUrl);
        preparedLinks.push(rawLabel ? { label: rawLabel, url: safeUrl } : { url: safeUrl });
      }
    }
    const primaryUrl = preparedLinks[0]?.url;
    const cleanTag = tag.trim().slice(0, 40) || 'هام جداً';
    const selectedSectionObj = sectionOptions.find((o) => o.key === targetSectionKey);
    const finalTargetSection = selectedSectionObj?.key || undefined;
    const finalTargetSectionLabel = selectedSectionObj?.label || undefined;

    setIsSending(true);
    try {
      const isStrict = priority === 'strict';
      const notificationClickUrl = buildNotificationTargetUrl({
        targetSection: finalTargetSection,
        targetUrl: primaryUrl,
      });

      if (editingAnnouncement) {
        const isLocalItem = editingAnnouncement.id.startsWith('local_ann_');
        if (!isLocalItem && currentUser && isOnline) {
          await updateAnnouncement(editingAnnouncement.id, {
            title: cleanTitle,
            body: cleanBody,
            tag: cleanTag,
            priority,
            targetUrl: primaryUrl,
            links: preparedLinks.length > 0 ? preparedLinks : undefined,
            targetSection: finalTargetSection,
            targetSectionLabel: finalTargetSectionLabel,
            currentNotifyVersion: editingAnnouncement.notifyVersion || 1,
            reNotify: reNotifyOnEdit,
          });
        } else {
          onUpdateLocalAnnouncement(editingAnnouncement.id, {
            title: cleanTitle,
            body: cleanBody,
            tag: cleanTag,
            priority,
            targetUrl: primaryUrl,
            links: preparedLinks.length > 0 ? preparedLinks : undefined,
            targetSection: finalTargetSection,
            targetSectionLabel: finalTargetSectionLabel,
            reNotify: reNotifyOnEdit,
          });
        }

        if (reNotifyOnEdit) {
          playAlertChime(isStrict);
          if (permissionState === 'granted') {
            await triggerLocalPushNotification(
              isStrict ? `🚨 إشعار صارم محدّث: ${cleanTitle}` : `تحديث: ${cleanTitle}`,
              cleanBody,
              notificationClickUrl,
              isStrict
            );
          }
        }

        resetForm();
        setStatusFeedback({
          type: 'success',
          message: reNotifyOnEdit
            ? 'تم تعديل الإشعار وإعادة إرسال التنبيه الفوري لكل الطلبة المتصلين بنجاح!'
            : 'تم حفظ تعديلات الإشعار بنجاح.',
        });
        setActiveTab('inbox');
      } else {
        if (currentUser && isOnline) {
          await publishAnnouncement({
            title: cleanTitle,
            body: cleanBody,
            tag: cleanTag,
            priority,
            targetUrl: primaryUrl,
            links: preparedLinks.length > 0 ? preparedLinks : undefined,
            targetSection: finalTargetSection,
            targetSectionLabel: finalTargetSectionLabel,
          });
        } else {
          onPublishLocalAnnouncement({
            title: cleanTitle,
            body: cleanBody,
            tag: cleanTag,
            priority,
            targetUrl: primaryUrl,
            links: preparedLinks.length > 0 ? preparedLinks : undefined,
            targetSection: finalTargetSection,
            targetSectionLabel: finalTargetSectionLabel,
            authorEmail: activeEmail || ADMIN_EMAIL,
          });
        }

        playAlertChime(isStrict);
        if (permissionState === 'granted') {
          await triggerLocalPushNotification(
            isStrict ? `🚨 إشعار صارم: ${cleanTitle}` : cleanTitle,
            cleanBody,
            notificationClickUrl,
            isStrict
          );
        }

        resetForm();
        setStatusFeedback({
          type: 'success',
          message: isStrict
            ? 'تم إرسال الإشعار الصارم بنجاح وسيظهر فوراً كتنبيه إلزامي على شاشات كل الطلبة.'
            : 'تم إرسال ونشر الإشعار بنجاح وسيصل فوراً لكل الطلبة.',
        });
        setActiveTab('inbox');
      }
    } catch (err) {
      setStatusFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : editingAnnouncement
            ? 'فشل تعديل الإشعار.'
            : 'فشل نشر الإشعار.',
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleAddAdminEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusFeedback(null);
    const normalized = newAdminEmail.trim().toLowerCase();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(normalized) || normalized.length > 120) {
      setStatusFeedback({
        type: 'error',
        message: 'يرجى إدخال بريد إلكتروني صحيح.',
      });
      return;
    }

    setIsSavingAdminEmail(true);
    try {
      const saved = onAddLocalAdminEmail(normalized);
      if (currentUser && isOnline) {
        await addAdminEmail(saved);
      }
      setNewAdminEmail('');
      setStatusFeedback({
        type: 'success',
        message: `تم اعتماد البريد الإلكتروني (${saved}) كمشرف بنجاح.`,
      });
    } catch (err) {
      setStatusFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'تعذر حفظ البريد الإلكتروني للمشرف.',
      });
    } finally {
      setIsSavingAdminEmail(false);
    }
  };

  const handleRemoveAdminEmailItem = async (email: string) => {
    onRemoveLocalAdminEmail(email);
    if (currentUser && isOnline) {
      try {
        await removeAdminEmail(email);
      } catch {
        // Ignore if only stored locally
      }
    }
  };

  const mergedDelegatedAdminEmails = Array.from(
    new Set([
      ...localAdminEmails.map((e) => e.trim().toLowerCase()),
      ...adminEmails.map((item) => item.email.trim().toLowerCase()),
    ])
  ).filter((email) => email && email !== ADMIN_EMAIL.toLowerCase());

  const formatTimestamp = (item: LiveAnnouncement) => {
    try {
      const date = item.createdAt
        ? item.createdAt.toDate()
        : item.createdAtMs
        ? new Date(item.createdAtMs)
        : null;
      if (!date) return 'الآن';
      return date.toLocaleDateString('ar-DZ', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'حديث';
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-sm animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[88vh] bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-sky-400 flex items-center justify-center">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                الإشعارات الفورية والتنبيهات
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                تزامن مباشر وتنبيهات فورية معتمدة
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white flex items-center justify-center cursor-pointer"
            title="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs: Admin tab ONLY appears when signed-in Google account is Admin */}
        {isAdmin && (
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 mb-4">
            <button
              onClick={() => setActiveTab('inbox')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'inbox'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-sky-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              <span>الإشعارات الواردة ({announcements.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('send')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'send'
                  ? editingAnnouncement
                    ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-xs'
                    : 'bg-gradient-to-r from-blue-600 to-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {editingAnnouncement ? <Pencil className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5" />}
              <span>{editingAnnouncement ? 'تعديل الإشعار' : 'قسم المشرف · إرسال إشعار'}</span>
            </button>
          </div>
        )}

        {/* Status Feedback */}
        {statusFeedback && (
          <div
            className={`mb-3 p-3 rounded-2xl text-xs font-bold flex items-center gap-2 border ${
              statusFeedback.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
            }`}
          >
            {statusFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{statusFeedback.message}</span>
          </div>
        )}

        {/* TAB 1: INBOX & PUSH PERMISSION */}
        {(!isAdmin || activeTab === 'inbox') && (
          <div className="flex-1 overflow-y-auto space-y-3 pr-0.5">
            {/* Enable Push & In-App Alerts Banner */}
            {(() => {
              const isAlertsActive = permissionState === 'granted' || inAppAlertsEnabled;
              return (
                <div
                  className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                    isAlertsActive
                      ? 'bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/35 dark:to-teal-950/25 border-emerald-200/80 dark:border-emerald-800/60'
                      : 'bg-gradient-to-r from-blue-50 to-emerald-50 dark:from-blue-950/40 dark:to-emerald-950/30 border-blue-200/80 dark:border-blue-800/60'
                  }`}
                >
                  <div>
                    <h4 className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                      {isAlertsActive ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <BellRing className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                      )}
                      <span>
                        حالة الإشعارات الفورية:{' '}
                        {permissionState === 'granted'
                          ? 'مفعّلة (الجهاز + التطبيق)'
                          : inAppAlertsEnabled
                          ? 'مفعّلة داخل التطبيق'
                          : 'غير مفعّلة بعد'}
                      </span>
                    </h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                      {isAlertsActive
                        ? 'تصلك التنبيهات ومواعيد الفروض فوراً على شاشة التطبيق مع نغمة تنبيه.'
                        : 'فعّل الإشعارات ليصلك كل تنبيه أو موعد فرض فوري داخل التطبيق وعلى جهازك.'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    {!isAlertsActive || permissionState === 'default' ? (
                      <button
                        onClick={handleEnablePush}
                        disabled={isEnablingPush}
                        className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-sm shrink-0 cursor-pointer disabled:opacity-60"
                      >
                        {isEnablingPush ? 'جاري التفعيل...' : 'تفعيل الإشعارات 🔔'}
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            playAlertChime(false);
                            onTestNotification?.();
                            if (permissionState === 'granted') {
                              triggerLocalPushNotification(
                                'تجربة الإشعار الفوري',
                                'نظام الإشعارات الفورية والتنبيه الصوتي يعمل بنجاح.'
                              );
                            }
                            setStatusFeedback({
                              type: 'success',
                              message: 'نظام الإشعارات الفورية والتنبيه الصوتي يعمل بنجاح.',
                            });
                          }}
                          className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold shadow-sm flex items-center gap-1.5 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>تجربة التنبيه</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onInAppAlertsChange(false)}
                          className="px-2.5 py-2 rounded-xl bg-white/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-[11px] font-bold hover:bg-slate-100 cursor-pointer"
                        >
                          إيقاف مؤقت
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Announcements List */}
            {announcements.length === 0 ? (
              <div className="py-10 px-4 text-center rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-dashed border-slate-200 dark:border-slate-800">
                <Bell className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  لا توجد إشعارات منشورة حالياً
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  ستظهر هنا جميع التنبيهات الرسمية ومواعيد الفروض فور نشرها.
                </p>
              </div>
            ) : (
              announcements.map((item) => {
                const isStrict = item.priority === 'strict';
                return (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-2xl space-y-2 ${
                    isStrict
                      ? 'bg-red-50/90 dark:bg-red-950/35 border-2 border-red-400/80 dark:border-red-700 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {isStrict && (
                        <span className="px-2 py-0.5 rounded-md bg-red-600 text-white font-black text-[10px] inline-flex items-center gap-1">
                          <ShieldAlert className="w-3 h-3" />
                          <span>إشعار صارم</span>
                        </span>
                      )}
                      <span className="px-2.5 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-sky-300 font-bold text-[10px]">
                        {item.tag}
                      </span>
                      {((item.notifyVersion || 1) > 1 || Boolean(item.updatedAtMs)) && (
                        <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-bold text-[10px]">
                          معدّل
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{formatTimestamp(item)}</span>
                      </span>

                      {isAdmin && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStartEdit(item)}
                            className="p-1 rounded-lg text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/50 transition-colors cursor-pointer"
                            title="تعديل الإشعار"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteAnnouncement(item.id)}
                            className="p-1 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                            title="حذف الإشعار"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <h4 className="text-xs font-black text-slate-900 dark:text-white leading-snug">
                    {item.title}
                  </h4>

                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {item.body}
                  </p>

                  {item.targetSection && (
                    <button
                      type="button"
                      onClick={() => {
                        onNavigateToSection(item.targetSection!);
                        onClose();
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-95 text-white text-[11px] font-extrabold shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Navigation className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        الانتقال إلى قسم: {item.targetSectionLabel || 'فتح القسم المخصص'}
                      </span>
                    </button>
                  )}

                  {(() => {
                    const itemLinks = getAnnouncementLinks(item);
                    if (itemLinks.length === 0) return null;
                    return (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {itemLinks.map((link, idx) => {
                          let fallbackText =
                            itemLinks.length === 1 ? 'فتح الرابط المرفق' : `فتح الرابط ${idx + 1}`;
                          if (!link.label) {
                            try {
                              const host = new URL(link.url).hostname.replace(/^www\./, '');
                              if (host) fallbackText = host;
                            } catch {
                              // Keep default Arabic label
                            }
                          }
                          return (
                            <button
                              key={`${item.id}-link-${idx}`}
                              type="button"
                              onClick={() => onOpenSite(link.url)}
                              className="px-2.5 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/70 text-[11px] font-bold text-blue-700 dark:text-sky-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                              title={link.url}
                            >
                              <ExternalLink className="w-3 h-3 shrink-0" />
                              <span className="truncate max-w-[200px]">
                                {link.label || fallbackText}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
                );
              })
            )}

          </div>
        )}

        {/* TAB 2: ADMIN SECTION (ONLY RENDERED WHEN VERIFIED ADMIN EMAIL IS SIGNED IN) */}
        {isAdmin && activeTab === 'send' && (
          <div className="flex-1 overflow-y-auto space-y-4 pr-0.5">
            <form onSubmit={handlePublish} noValidate className="space-y-3">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[11px]">
                <span className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 truncate">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span className="truncate">قسم المشرف مفعل: {activeEmail || currentUser?.email}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onSignOut();
                    onClose();
                  }}
                  className="text-red-600 dark:text-red-400 font-bold hover:underline cursor-pointer shrink-0 mr-2"
                >
                  خروج
                </button>
              </div>

              {editingAnnouncement && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                      <Pencil className="w-3.5 h-3.5" />
                      <span>وضع تعديل إشعار منشور</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        resetForm();
                        setActiveTab('inbox');
                      }}
                      className="text-[11px] font-bold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                    >
                      إلغاء التعديل
                    </button>
                  </div>

                  <label className="flex items-center gap-2 text-[11px] font-bold text-amber-900 dark:text-amber-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={reNotifyOnEdit}
                      onChange={(e) => setReNotifyOnEdit(e.target.checked)}
                      className="rounded border-amber-400 text-amber-600 focus:ring-amber-500"
                    />
                    <RefreshCw className="w-3 h-3 shrink-0" />
                    <span>إعادة إرسال التنبيه الفوري لكل الطلبة عند حفظ التعديل</span>
                  </label>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  عنوان الإشعار
                </label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: انطلاق الفرض الإلكتروني الأول 2026/2027"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  مستوى صرامة الإشعار
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPriority('normal')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      priority === 'normal'
                        ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>إشعار عادي</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPriority('strict');
                      if (tag === 'هام جداً') setTag('إشعار صارم');
                    }}
                    className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      priority === 'strict'
                        ? 'bg-gradient-to-r from-red-600 to-red-700 text-white border-red-600 shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-950 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/60'
                    }`}
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>إشعار صارم وعاجل</span>
                  </button>
                </div>

                {priority === 'strict' && (
                  <p className="mt-2 p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-[11px] font-bold text-red-700 dark:text-red-300 leading-relaxed">
                    سيظهر هذا الإشعار كنافذة تنبيه إجبارية وبارزة أمام جميع المتعلمين مع صوت تنبيه ولا يختفي إلا بعد الضغط على «تم الاطلاع».
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                  <span>نوع / تصنيف الإشعار</span>
                </label>

                <div className="flex flex-wrap gap-1.5">
                  {availableTags.map((t) => {
                    const isSelected = tag === t;
                    const isCustom = !PRESET_NOTIFICATION_TAGS.includes(t) && customTags.includes(t);
                    return (
                      <div
                        key={t}
                        className={`inline-flex items-center rounded-xl border text-[11px] font-bold transition-all overflow-hidden ${
                          isSelected
                            ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                            : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setTag(t)}
                          className="px-2.5 py-1.5 cursor-pointer"
                        >
                          {t}
                        </button>
                        {isCustom && (
                          <button
                            type="button"
                            onClick={() => handleRemoveCustomTag(t)}
                            className={`px-1.5 py-1.5 cursor-pointer ${
                              isSelected ? 'hover:bg-blue-700 text-white/90' : 'hover:bg-red-50 text-red-500'
                            }`}
                            title="حذف هذا النوع"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={40}
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomTag();
                      }
                    }}
                    placeholder="إضافة نوع إشعار جديد (مثال: نتائج، دروس، بلاغ رسمي)"
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomTag}
                    disabled={!newTagInput.trim()}
                    className="px-3 py-2 rounded-xl bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 text-white text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>إضافة</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  نص الإشعار
                </label>
                <textarea
                  required
                  rows={3}
                  maxLength={500}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="اكتب تفاصيل الإشعار التي ستظهر على شاشات الطلبة..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>تخصيص الانتقال إلى قسم داخل التطبيق (اختياري)</span>
                </label>
                <select
                  value={targetSectionKey}
                  onChange={(e) => setTargetSectionKey(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="">بدون تحويل تلقائي لقسم محدد</option>
                  {Array.from(new Set(sectionOptions.map((o) => o.group))).map((groupName) => (
                    <optgroup key={groupName} label={groupName}>
                      {sectionOptions
                        .filter((o) => o.group === groupName)
                        .map((option) => (
                          <option key={option.key} value={option.key}>
                            {option.label}
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                    <span>الروابط المرفقة (اختياري)</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowBulkPaste((v) => !v)}
                      className="px-2 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-300 border border-blue-200 dark:border-blue-800 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <ClipboardPaste className="w-3 h-3" />
                      <span>لصق عدة روابط</span>
                    </button>
                    <span className="text-[10px] font-bold text-slate-400">
                      {linkRows.filter((r) => r.url.trim()).length} / {MAX_ANNOUNCEMENT_LINKS}
                    </span>
                  </div>
                </div>

                {showBulkPaste && (
                  <div className="p-2.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/35 border border-blue-200 dark:border-blue-800 space-y-2">
                    <textarea
                      rows={3}
                      dir="ltr"
                      value={bulkUrlsText}
                      onChange={(e) => setBulkUrlsText(e.target.value)}
                      placeholder={'الصق جميع الروابط هنا (كل رابط في سطر أو مفصولة بمسافة):\nhttps://onefd.edu.dz\nhttps://devoir.onefd.edu.dz'}
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-700 text-[11px] text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 text-left resize-none"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleApplyBulkUrls}
                        className="flex-1 py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold cursor-pointer"
                      >
                        إضافة كل الروابط
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowBulkPaste(false);
                          setBulkUrlsText('');
                        }}
                        className="py-1.5 px-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-[11px] font-bold cursor-pointer"
                      >
                        إغلاق
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  {linkRows.map((row, index) => (
                    <div
                      key={`link-row-${index}`}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          maxLength={80}
                          value={row.label}
                          onChange={(e) =>
                            setLinkRows((prev) =>
                              prev.map((item, idx) =>
                                idx === index ? { ...item, label: e.target.value } : item
                              )
                            )
                          }
                          placeholder={`عنوان الرابط ${index + 1} (اختياري)`}
                          className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                        />
                        {linkRows.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setLinkRows((prev) => prev.filter((_, idx) => idx !== index))
                            }
                            className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer shrink-0"
                            title="حذف هذا الرابط"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <input
                        type="text"
                        inputMode="url"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        maxLength={300}
                        dir="ltr"
                        value={row.url}
                        onPaste={(e) => {
                          const pasted = e.clipboardData.getData('text');
                          const extracted = extractUrlsFromText(pasted);
                          if (extracted.length > 1) {
                            e.preventDefault();
                            setLinkRows((prev) => {
                              const updated = [...prev];
                              updated[index] = { ...updated[index], url: extracted[0] };
                              const existingSet = new Set(
                                updated
                                  .map((r) => normalizeSafeUrl(r.url) || r.url.trim())
                                  .filter(Boolean)
                              );
                              for (let i = 1; i < extracted.length; i += 1) {
                                if (
                                  !existingSet.has(extracted[i]) &&
                                  updated.length < MAX_ANNOUNCEMENT_LINKS
                                ) {
                                  existingSet.add(extracted[i]);
                                  updated.push({ label: '', url: extracted[i] });
                                }
                              }
                              return updated;
                            });
                            setStatusFeedback({
                              type: 'success',
                              message: `تم فصل وإضافة ${extracted.length} روابط تلقائياً!`,
                            });
                          }
                        }}
                        onChange={(e) =>
                          setLinkRows((prev) =>
                            prev.map((item, idx) =>
                              idx === index ? { ...item, url: e.target.value } : item
                            )
                          )
                        }
                        placeholder="https://devoir.onefd.edu.dz أو onefd.edu.dz"
                        className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 text-left"
                      />
                    </div>
                  ))}
                </div>

                {linkRows.length < MAX_ANNOUNCEMENT_LINKS && (
                  <button
                    type="button"
                    onClick={() => setLinkRows((prev) => [...prev, { label: '', url: '' }])}
                    className="w-full py-2 px-3 rounded-xl border border-dashed border-blue-300 dark:border-blue-800 bg-blue-50/60 dark:bg-blue-950/30 text-blue-700 dark:text-sky-300 text-xs font-bold hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>إضافة رابط آخر</span>
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isSending}
                className={`w-full py-3 rounded-xl hover:opacity-95 text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 ${
                  editingAnnouncement
                    ? 'bg-gradient-to-r from-amber-500 to-orange-600 shadow-amber-600/25'
                    : priority === 'strict'
                    ? 'bg-gradient-to-r from-red-600 via-red-700 to-orange-600 shadow-red-600/25'
                    : 'bg-gradient-to-r from-blue-600 via-sky-600 to-emerald-600'
                }`}
              >
                {editingAnnouncement ? (
                  <Pencil className="w-4 h-4" />
                ) : priority === 'strict' ? (
                  <ShieldAlert className="w-4 h-4" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>
                  {isSending
                    ? 'جاري الحفظ...'
                    : editingAnnouncement
                    ? reNotifyOnEdit
                      ? 'حفظ التعديل وإعادة إرسال التنبيه للطلبة'
                      : 'حفظ تعديلات الإشعار'
                    : priority === 'strict'
                    ? 'إرسال إشعار صارم وعاجل لكل الطلبة الآن'
                    : 'إرسال ونشر الإشعار لكل الطلبة الآن'}
                </span>
              </button>
            </form>

            {/* Admin-Only Email Configuration */}
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-xs font-black text-slate-900 dark:text-white">
                <Mail className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                <span>تغيير / إضافة البريد الإلكتروني للمشرف</span>
              </div>

              <div className="space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70">
                  <span className="font-mono text-emerald-800 dark:text-emerald-300 truncate" dir="ltr">
                    {ADMIN_EMAIL}
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                    أساسي
                  </span>
                </div>

                {mergedDelegatedAdminEmails.map((email) => (
                  <div
                    key={email}
                    className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                  >
                    <span className="font-mono text-slate-700 dark:text-slate-300 truncate" dir="ltr">
                      {email}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveAdminEmailItem(email)}
                      className="p-1 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                      title="إزالة هذا البريد من صلاحية المشرف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddAdminEmail} className="flex gap-2">
                <input
                  type="email"
                  dir="ltr"
                  required
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="new-admin@gmail.com"
                  className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 text-left"
                />
                <button
                  type="submit"
                  disabled={isSavingAdminEmail}
                  className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{isSavingAdminEmail ? 'جاري الحفظ...' : 'اعتماد البريد'}</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
