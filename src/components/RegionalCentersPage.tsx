import React, { useMemo, useState } from 'react';
import { ChevronLeft, MapPin, Search, X } from 'lucide-react';
import { REGIONAL_CENTERS, RegionalCenter } from '../data/regionalCenters';
import {
  SectionAdminToolbar,
  SectionCustomEntriesList,
  SectionCustomizationContext,
  SectionEntryModal,
  SectionHeaderEditModal,
  useSectionEditor,
} from './SectionCustomEditor';

interface RegionalCentersPageProps {
  onBack: () => void;
  onOpenSite?: (url: string) => void;
  onShowInfo?: (title: string, body: string) => void;
  customization?: SectionCustomizationContext;
}

function toTelHref(raw: string): string {
  return `tel:${raw.replace(/[^0-9+]/g, '')}`;
}

export const RegionalCentersPage: React.FC<RegionalCentersPageProps> = ({
  onBack,
  onOpenSite,
  onShowInfo,
  customization,
}) => {
  const editor = useSectionEditor(customization);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCenters: RegionalCenter[] = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return REGIONAL_CENTERS;
    return REGIONAL_CENTERS.filter(
      (item) =>
        item.center.toLowerCase().includes(q) ||
        item.address.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.fax.toLowerCase().includes(q) ||
        item.attachedWilayas.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <div className="min-h-full pb-16 max-w-4xl mx-auto space-y-5">
      {/* Header Bar */}
      <div className="rounded-3xl px-4 py-3.5 sm:px-6 flex items-center justify-between gap-3 bg-gradient-to-r from-blue-600 to-sky-600 dark:from-slate-900 dark:to-slate-800 border border-blue-500/40 dark:border-slate-700 shadow-md text-white">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center justify-center w-11 h-11 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer shrink-0"
          title="رجوع"
          aria-label="رجوع"
        >
          <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
        </button>

        <div className="text-center min-w-0 flex-1">
          <h1 className="text-sm sm:text-xl font-black tracking-tight text-white truncate">
            {editor.sectionHeader.title || 'عناوين وأرقام هواتف المراكز الولائية'}
          </h1>
          {editor.sectionHeader.subtitle && (
            <p className="text-[11px] text-sky-100 truncate mt-0.5">
              {editor.sectionHeader.subtitle}
            </p>
          )}
        </div>

        <div className="w-11 shrink-0" />
      </div>

      {/* Admin Customization Toolbar */}
      <div className="flex flex-col items-center">
        <SectionAdminToolbar
          isAdmin={editor.isAdmin}
          isEditMode={editor.isEditMode}
          hasOverrides={editor.hasOverrides}
          onToggleEditMode={() => editor.setIsEditMode((v) => !v)}
          onOpenAddEntry={(type) =>
            editor.setEntryModal({ isOpen: true, initialType: type, editingEntry: null })
          }
          onEditSectionHeader={() => editor.setIsHeaderModalOpen(true)}
          onResetSectionOverrides={() => customization?.onResetSectionOverrides()}
        />

        {editor.sectionHeader.note && (
          <div className="w-full max-w-2xl mb-2 p-3.5 rounded-2xl bg-blue-50/80 dark:bg-blue-950/35 border border-blue-200 dark:border-blue-800 text-xs text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
            {editor.sectionHeader.note}
          </div>
        )}
      </div>

      {/* Search Bar */}
      <div className="rounded-3xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث باسم المركز، الولاية التابعة (مثل غرداية، البليدة، جيجل)، أو الهاتف..."
            className="w-full min-h-[46px] pr-10 pl-9 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center absolute left-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
              aria-label="مسح البحث"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400 px-1">
          <span>
            الديوان الوطني للتعليم والتكوين عن بعد · {filteredCenters.length} من {REGIONAL_CENTERS.length} مركز ولائي
          </span>
          <span className="sm:hidden text-blue-600 dark:text-sky-400">
            اسحب أفقياً لعرض كامل الجدول
          </span>
        </div>
      </div>

      {/* Empty State */}
      {filteredCenters.length === 0 ? (
        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3 shadow-xs">
          <MapPin className="w-8 h-8 text-blue-600 mx-auto" />
          <p className="text-sm font-black text-slate-800 dark:text-slate-100">
            لم يتم العثور على مركز ولائي مطابق لبحثك
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="min-h-[42px] px-5 py-2 rounded-2xl bg-blue-600 text-white text-xs font-black cursor-pointer"
          >
            عرض جميع المراكز
          </button>
        </div>
      ) : (
        /* Structured 5-Column Directory Table (Matches Reference Screenshot) */
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="px-4 py-3 bg-gradient-to-r from-blue-700 to-sky-700 dark:from-slate-800 dark:to-slate-900 text-white text-center border-b border-blue-500/30 dark:border-slate-700">
            <h2 className="text-sm sm:text-base font-black">
              عناوين و أرقام هواتف المراكز الولائية
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-center">
              <thead>
                <tr className="bg-blue-50 dark:bg-slate-800/90 text-blue-950 dark:text-sky-200 text-xs sm:text-sm font-black border-b border-slate-200 dark:border-slate-700">
                  <th className="py-3 px-3 border-l border-slate-200 dark:border-slate-700">
                    المراكز
                  </th>
                  <th className="py-3 px-3 border-l border-slate-200 dark:border-slate-700">
                    العنوان
                  </th>
                  <th className="py-3 px-3 border-l border-slate-200 dark:border-slate-700">
                    الهاتف
                  </th>
                  <th className="py-3 px-3 border-l border-slate-200 dark:border-slate-700">
                    الفاكس
                  </th>
                  <th className="py-3 px-3">الولايات التابعة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs font-bold">
                {filteredCenters.map((row, idx) => (
                  <tr
                    key={row.id}
                    className={`transition-colors hover:bg-blue-50/60 dark:hover:bg-blue-950/30 ${
                      idx % 2 === 0
                        ? 'bg-white dark:bg-slate-900'
                        : 'bg-slate-50/70 dark:bg-slate-950/50'
                    }`}
                  >
                    <td className="py-2.5 px-3 border-l border-slate-200 dark:border-slate-800 font-black text-blue-800 dark:text-sky-300 whitespace-nowrap">
                      {row.center}
                    </td>
                    <td className="py-2.5 px-3 border-l border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200">
                      {row.address}
                    </td>
                    <td
                      dir="ltr"
                      className="py-2.5 px-3 border-l border-slate-200 dark:border-slate-800 tabular-nums whitespace-nowrap"
                    >
                      <a
                        href={toTelHref(row.phone)}
                        className="text-blue-600 dark:text-sky-400 hover:underline font-black"
                      >
                        {row.phone}
                      </a>
                    </td>
                    <td
                      dir="ltr"
                      className="py-2.5 px-3 border-l border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap"
                    >
                      {row.fax}
                    </td>
                    <td className="py-2.5 px-3 text-slate-800 dark:text-slate-200">
                      {row.attachedWilayas === '/' ? (
                        <span className="text-slate-400 dark:text-slate-500">/</span>
                      ) : (
                        <span className="inline-block px-2.5 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-300 border border-blue-200 dark:border-blue-800 font-black">
                          {row.attachedWilayas}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Custom Websites, Texts & Images Added to Section */}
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
        defaultTitle="عناوين وأرقام هواتف المراكز الولائية"
        defaultSubtitle=""
        onSave={(next) => customization?.onSaveSectionHeader?.(next)}
        onReset={() => customization?.onResetSectionHeader?.()}
        onClose={() => editor.setIsHeaderModalOpen(false)}
      />
    </div>
  );
};
