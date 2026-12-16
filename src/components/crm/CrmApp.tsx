import { useState } from 'react';
import { ASSETS, BUSINESS } from '../../content';
import { resetCafeStore, type CafeStoreState } from '../../lib/cafeStore';
import type { CafeStatus } from '../../lib/hours';
import { FeedbackTab } from './FeedbackTab';
import { GuestsTab } from './GuestsTab';
import { OverviewTab, type CrmTabId } from './OverviewTab';
import { SiteEditorTab } from './SiteEditorTab';
import { TempleBorder } from '../TempleBorder';

interface CrmAppProps {
  store: CafeStoreState;
  status: CafeStatus;
  onUpdateStore: (
    updater: CafeStoreState | ((prev: CafeStoreState) => CafeStoreState)
  ) => void;
  onBackToSite: () => void;
}

const CRM_TABS: Array<{ id: CrmTabId; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'guests', label: 'Guests & Loyalty' },
  { id: 'feedback', label: 'Feedback & Notes' },
  { id: 'editor', label: 'Menu & Hours' },
];

export function CrmApp({
  store,
  status,
  onUpdateStore,
  onBackToSite,
}: CrmAppProps) {
  const [activeTab, setActiveTab] = useState<CrmTabId>('overview');
  const [candidateIdx, setCandidateIdx] = useState(0);
  const logoSrc =
    candidateIdx < ASSETS.logoCandidates.length
      ? ASSETS.logoCandidates[candidateIdx]
      : null;

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `patttal-crm-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetDemo = () => {
    const fresh = resetCafeStore();
    onUpdateStore(fresh);
  };

  return (
    <div className="min-h-screen bg-[#F7EFDC] text-[#4A2C17]">
      {/* CRM Header */}
      <header className="sticky top-0 z-30 border-b border-[#4A2C17]/14 bg-[#F7EFDC]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F4F6C7] ring-1 ring-[#1F4D2B]/15">
              {logoSrc ? (
                <img
                  src={logoSrc}
                  alt={BUSINESS.name}
                  onError={() => setCandidateIdx((prev) => prev + 1)}
                  className="h-full w-full object-contain"
                />
              ) : (
                <span className="font-display text-xs text-[#1F4D2B]">
                  Patttal
                </span>
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-lg text-[#1F4D2B] sm:text-xl">
                  {BUSINESS.name} · Owner CRM
                </h1>
                <span className="rounded-full border border-[#E9A81C]/50 bg-[#E9A81C]/18 px-2 py-0.5 text-[10px] font-semibold text-[#4A2C17]">
                  Pitch Demo · Local Storage
                </span>
              </div>
              <p className="text-xs text-[#4A2C17]/75">
                Guests, dish favourites, feedback &amp; live site sync
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="min-h-[38px] rounded-full border border-[#4A2C17]/20 bg-[#EFE3C6]/65 px-3.5 py-1.5 text-xs font-semibold text-[#4A2C17] transition hover:border-[#1F4D2B]"
            >
              Export JSON
            </button>
            <button
              type="button"
              onClick={handleResetDemo}
              className="min-h-[38px] rounded-full border border-[#4A2C17]/20 bg-[#F7EFDC] px-3.5 py-1.5 text-xs font-semibold text-[#4A2C17] transition hover:border-[#A4231F] hover:text-[#A4231F]"
            >
              Reset Demo
            </button>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onBackToSite();
              }}
              className="inline-flex min-h-[38px] items-center rounded-full bg-[#1F4D2B] px-4 py-1.5 text-xs font-semibold text-[#F7EFDC] transition hover:bg-[#15371E]"
            >
              ← View Live Site
            </a>
          </div>
        </div>

        {/* CRM Tab navigation */}
        <nav
          aria-label="CRM sections"
          className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6"
        >
          {CRM_TABS.map((tab) => {
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[38px] shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide transition sm:text-sm ${
                  active
                    ? 'bg-[#1F4D2B] text-[#F7EFDC] shadow-xs'
                    : 'border border-[#4A2C17]/15 bg-[#EFE3C6]/70 text-[#4A2C17] hover:border-[#1F4D2B]/40'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
        <TempleBorder />
      </header>

      {/* Main CRM Content */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'overview' && (
          <OverviewTab
            store={store}
            status={status}
            onNavigateTab={setActiveTab}
          />
        )}
        {activeTab === 'guests' && (
          <GuestsTab store={store} onUpdateStore={onUpdateStore} />
        )}
        {activeTab === 'feedback' && (
          <FeedbackTab store={store} onUpdateStore={onUpdateStore} />
        )}
        {activeTab === 'editor' && (
          <SiteEditorTab store={store} onUpdateStore={onUpdateStore} />
        )}
      </main>
    </div>
  );
}
