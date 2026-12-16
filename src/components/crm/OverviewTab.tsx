import { BUSINESS } from '../../content';
import type { CafeStoreState } from '../../lib/cafeStore';
import type { CafeStatus } from '../../lib/hours';

export type CrmTabId = 'overview' | 'guests' | 'feedback' | 'editor';

interface OverviewTabProps {
  store: CafeStoreState;
  status: CafeStatus;
  onNavigateTab: (tab: CrmTabId) => void;
}

export function OverviewTab({
  store,
  status,
  onNavigateTab,
}: OverviewTabProps) {
  const totalGuests = store.guests.length;
  const regularsCount = store.guests.filter(
    (g) => g.tier === 'Regular' || g.tier === 'Leaf Patron'
  ).length;
  const totalVisits = store.guests.reduce((sum, g) => sum + g.visitsCount, 0);
  const openFeedbacks = store.feedbacks.filter((f) => !f.resolved).length;
  const liveMenuCount = store.menuItems.length;
  const sampleMenuCount = store.menuItems.filter((m) => m.isSample).length;

  // Tally favourite / praised dishes across guests + feedbacks
  const dishCounts = new Map<string, number>();
  for (const guest of store.guests) {
    for (const dish of guest.favouriteDishes) {
      dishCounts.set(dish, (dishCounts.get(dish) ?? 0) + 1);
    }
  }
  for (const fb of store.feedbacks) {
    if (fb.dishTag) {
      dishCounts.set(fb.dishTag, (dishCounts.get(fb.dishTag) ?? 0) + 1);
    }
  }
  const topDishes = Array.from(dishCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const recentGuests = [...store.guests]
    .sort((a, b) => b.lastVisitDate.localeCompare(a.lastVisitDate))
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Live status & pitch context banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#1F4D2B]/20 bg-[#EFE3C6] p-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#1F4D2B] px-3 py-1 text-xs font-semibold text-[#F7EFDC]">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  status.isOpen ? 'bg-[#6E9B3A]' : 'bg-[#E9A81C]'
                }`}
              />
              {status.pillText}
            </span>
            <span className="text-xs font-medium text-[#4A2C17]/75">
              {status.istTimeFormatted} IST · {BUSINESS.shortLocation}
            </span>
          </div>
          <p className="mt-2.5 text-sm text-[#4A2C17]/85">
            Changes you make in <strong>Menu &amp; Hours</strong> sync live to
            the public Patttal Cafe website. Demo guest &amp; feedback records
            are marked <strong>Sample</strong> and saved in your browser.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigateTab('guests')}
            className="min-h-[42px] rounded-full bg-[#1F4D2B] px-4 py-2 text-xs font-semibold text-[#F7EFDC] transition hover:bg-[#15371E]"
          >
            + Add Guest / Visit
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('editor')}
            className="min-h-[42px] rounded-full border border-[#4A2C17]/25 bg-[#F7EFDC] px-4 py-2 text-xs font-semibold text-[#4A2C17] transition hover:border-[#1F4D2B]"
          >
            Edit Menu &amp; Hours
          </button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-[#4A2C17]/14 bg-[#F7EFDC] p-4">
          <p className="text-xs font-medium text-[#4A2C17]/70">Guests in CRM</p>
          <p className="mt-1 font-display text-3xl text-[#1F4D2B]">{totalGuests}</p>
          <p className="mt-1 text-[11px] text-[#6E9B3A]">
            {regularsCount} Regulars &amp; Patrons
          </p>
        </div>

        <div className="rounded-2xl border border-[#4A2C17]/14 bg-[#F7EFDC] p-4">
          <p className="text-xs font-medium text-[#4A2C17]/70">Logged Visits</p>
          <p className="mt-1 font-display text-3xl text-[#1F4D2B]">{totalVisits}</p>
          <p className="mt-1 text-[11px] text-[#4A2C17]/70">
            Morning &amp; evening slots
          </p>
        </div>

        <div className="rounded-2xl border border-[#4A2C17]/14 bg-[#F7EFDC] p-4">
          <p className="text-xs font-medium text-[#4A2C17]/70">Open Follow-ups</p>
          <p className="mt-1 font-display text-3xl text-[#A4231F]">{openFeedbacks}</p>
          <p className="mt-1 text-[11px] text-[#4A2C17]/70">
            {store.feedbacks.length} total notes
          </p>
        </div>

        <div className="rounded-2xl border border-[#4A2C17]/14 bg-[#F7EFDC] p-4">
          <p className="text-xs font-medium text-[#4A2C17]/70">Live Menu Items</p>
          <p className="mt-1 font-display text-3xl text-[#1F4D2B]">{liveMenuCount}</p>
          <p className="mt-1 text-[11px] text-[#4A2C17]/70">
            {sampleMenuCount} still marked Sample
          </p>
        </div>
      </div>

      {/* Two-column activity & dish popularity */}
      <div className="grid gap-5 md:grid-cols-2">
        {/* Recent guests */}
        <div className="rounded-2xl border border-[#4A2C17]/14 bg-[#F7EFDC] p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-[#1F4D2B]">
              Recent Guests
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('guests')}
              className="text-xs font-semibold text-[#1F4D2B] underline underline-offset-4"
            >
              View all
            </button>
          </div>

          <ul className="mt-4 divide-y divide-[#4A2C17]/10">
            {recentGuests.map((guest) => (
              <li
                key={guest.id}
                className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="truncate text-sm font-semibold text-[#4A2C17]">
                      {guest.name}
                    </p>
                    <span className="rounded-full bg-[#1F4D2B]/10 px-2 py-0.5 text-[10px] font-semibold text-[#1F4D2B]">
                      {guest.tier}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#4A2C17]/75">
                    Likes: {guest.favouriteDishes.join(', ') || 'No dishes tagged'}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xs font-semibold text-[#1F4D2B]">
                    {guest.visitsCount} {guest.visitsCount === 1 ? 'visit' : 'visits'}
                  </p>
                  <p className="text-[11px] text-[#4A2C17]/65">
                    {guest.lastVisitDate}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Top praised dishes & Google rating snapshot */}
        <div className="rounded-2xl border border-[#4A2C17]/14 bg-[#F7EFDC] p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-[#1F4D2B]">
              Most-Tagged Dishes
            </h2>
            <span className="rounded-full bg-[#EFE3C6] px-2.5 py-1 text-xs font-semibold text-[#1F4D2B]">
              ★ {BUSINESS.googleRating.score} ({BUSINESS.googleRating.count} ratings)
            </span>
          </div>

          <ul className="mt-4 space-y-3">
            {topDishes.map(([dish, count]) => {
              const maxCount = topDishes[0]?.[1] || 1;
              const widthPct = Math.max(18, Math.round((count / maxCount) * 100));
              return (
                <li key={dish}>
                  <div className="flex items-center justify-between text-xs font-medium text-[#4A2C17]">
                    <span className="truncate pr-2">{dish}</span>
                    <span className="shrink-0 text-[#1F4D2B]">{count} mentions</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#EFE3C6]">
                    <div
                      className="h-full rounded-full bg-[#1F4D2B]"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
