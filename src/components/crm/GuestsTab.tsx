import { useState } from 'react';
import {
  computeTier,
  type CafeStoreState,
  type CrmGuest,
  type GuestTier,
} from '../../lib/cafeStore';

interface GuestsTabProps {
  store: CafeStoreState;
  onUpdateStore: (
    updater: CafeStoreState | ((prev: CafeStoreState) => CafeStoreState)
  ) => void;
}

const TIER_FILTERS: Array<'All' | GuestTier> = [
  'All',
  'Leaf Patron',
  'Regular',
  'First Visit',
];

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function GuestsTab({ store, onUpdateStore }: GuestsTabProps) {
  const [query, setQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'All' | GuestTier>('All');
  const [showAddForm, setShowAddForm] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [visitGuestId, setVisitGuestId] = useState<string | null>(null);

  // Add guest form state
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newFavDish, setNewFavDish] = useState(store.settings.praisedDish);
  const [newNotes, setNewNotes] = useState('');

  // Quick log visit state
  const [visitWindow, setVisitWindow] = useState<string>(
    store.settings.serviceWindows[1]?.label ?? 'Evening & Dinner'
  );
  const [visitDish, setVisitDish] = useState<string>(store.settings.praisedDish);
  const [visitNote, setVisitNote] = useState('');

  const filteredGuests = store.guests.filter((g) => {
    const matchesTier = tierFilter === 'All' || g.tier === tierFilter;
    const q = query.trim().toLowerCase();
    if (!q) return matchesTier;
    const haystack = [
      g.name,
      g.phone,
      g.notes,
      ...g.favouriteDishes,
    ]
      .join(' ')
      .toLowerCase();
    return matchesTier && haystack.includes(q);
  });

  const handleAddGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const today = todayIso();
    const guest: CrmGuest = {
      id: `guest-${Date.now()}`,
      name: newName.trim(),
      phone: newPhone.trim() || 'Not provided',
      tier: 'First Visit',
      visitsCount: 1,
      lastVisitDate: today,
      favouriteDishes: newFavDish.trim() ? [newFavDish.trim()] : [],
      notes: newNotes.trim(),
      visitLog: [
        {
          id: `v-${Date.now()}`,
          date: today,
          windowLabel: visitWindow,
          dishes: newFavDish.trim() ? [newFavDish.trim()] : [],
          note: newNotes.trim() || 'Initial visit logged in CRM',
        },
      ],
      isSample: false,
    };

    onUpdateStore((prev) => ({
      ...prev,
      guests: [guest, ...prev.guests],
    }));

    setNewName('');
    setNewPhone('');
    setNewNotes('');
    setShowAddForm(false);
    setExpandedId(guest.id);
  };

  const handleLogVisit = (e: React.FormEvent, guestId: string) => {
    e.preventDefault();
    const today = todayIso();
    onUpdateStore((prev) => ({
      ...prev,
      guests: prev.guests.map((g) => {
        if (g.id !== guestId) return g;
        const nextCount = g.visitsCount + 1;
        const favs =
          visitDish.trim() && !g.favouriteDishes.includes(visitDish.trim())
            ? [visitDish.trim(), ...g.favouriteDishes]
            : g.favouriteDishes;
        return {
          ...g,
          visitsCount: nextCount,
          tier: computeTier(nextCount),
          lastVisitDate: today,
          favouriteDishes: favs,
          visitLog: [
            {
              id: `v-${Date.now()}`,
              date: today,
              windowLabel: visitWindow,
              dishes: visitDish.trim() ? [visitDish.trim()] : [],
              note: visitNote.trim() || 'Walk-in visit logged',
            },
            ...g.visitLog,
          ],
        };
      }),
    }));
    setVisitNote('');
    setVisitGuestId(null);
    setExpandedId(guestId);
  };

  const handleUpdateNotes = (guestId: string, notes: string) => {
    onUpdateStore((prev) => ({
      ...prev,
      guests: prev.guests.map((g) => (g.id === guestId ? { ...g, notes } : g)),
    }));
  };

  const handleDeleteGuest = (guestId: string) => {
    onUpdateStore((prev) => ({
      ...prev,
      guests: prev.guests.filter((g) => g.id !== guestId),
    }));
    if (expandedId === guestId) setExpandedId(null);
  };

  const dishOptions = Array.from(
    new Set([
      store.settings.praisedDish,
      ...store.menuItems.map((m) => m.name),
    ])
  );

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <label htmlFor="crm-guest-search" className="sr-only">
            Search guests by name, phone, or favourite dish
          </label>
          <input
            id="crm-guest-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guests, phone, or dish (e.g. Benne Dosa)…"
            className="w-full rounded-full border border-[#4A2C17]/20 bg-[#F7EFDC] px-4 py-2.5 text-sm text-[#4A2C17] placeholder:text-[#4A2C17]/50 focus:border-[#1F4D2B] focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="min-h-[42px] shrink-0 rounded-full bg-[#1F4D2B] px-5 py-2 text-xs font-semibold tracking-wide text-[#F7EFDC] transition hover:bg-[#15371E]"
        >
          {showAddForm ? 'Close form' : '+ Add Guest'}
        </button>
      </div>

      {/* Tier filter pills */}
      <div className="flex flex-wrap gap-2">
        {TIER_FILTERS.map((tier) => {
          const active = tier === tierFilter;
          return (
            <button
              key={tier}
              type="button"
              onClick={() => setTierFilter(tier)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-[#1F4D2B] text-[#F7EFDC]'
                  : 'border border-[#4A2C17]/20 bg-[#EFE3C6]/80 text-[#4A2C17] hover:border-[#1F4D2B]/40'
              }`}
            >
              {tier}
            </button>
          );
        })}
      </div>

      {/* Add Guest inline form */}
      {showAddForm && (
        <form
          onSubmit={handleAddGuest}
          className="rounded-2xl border border-[#1F4D2B]/25 bg-[#EFE3C6] p-4 sm:p-5"
        >
          <h3 className="font-display text-lg text-[#1F4D2B]">
            Add New Guest
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#4A2C17]">
                Guest Name *
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Priya Joshi"
                className="mt-1 w-full rounded-xl border border-[#4A2C17]/20 bg-[#F7EFDC] px-3 py-2 text-sm text-[#4A2C17]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A2C17]">
                Phone / WhatsApp
              </label>
              <input
                type="text"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="+91 98..."
                className="mt-1 w-full rounded-xl border border-[#4A2C17]/20 bg-[#F7EFDC] px-3 py-2 text-sm text-[#4A2C17]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A2C17]">
                Favourite Dish
              </label>
              <select
                value={newFavDish}
                onChange={(e) => setNewFavDish(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#4A2C17]/20 bg-[#F7EFDC] px-3 py-2 text-sm text-[#4A2C17]"
              >
                {dishOptions.map((dish) => (
                  <option key={dish} value={dish}>
                    {dish}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A2C17]">
                Preference / Notes
              </label>
              <input
                type="text"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="e.g., Extra crisp, less spice sambar"
                className="mt-1 w-full rounded-xl border border-[#4A2C17]/20 bg-[#F7EFDC] px-3 py-2 text-sm text-[#4A2C17]"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-full border border-[#4A2C17]/25 px-4 py-2 text-xs font-semibold text-[#4A2C17]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#1F4D2B] px-5 py-2 text-xs font-semibold text-[#F7EFDC]"
            >
              Save Guest
            </button>
          </div>
        </form>
      )}

      {/* Guest cards */}
      {filteredGuests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#4A2C17]/25 bg-[#F7EFDC]/70 p-8 text-center text-sm text-[#4A2C17]/75">
          No guests match your search.
        </div>
      ) : (
        <div className="grid gap-3">
          {filteredGuests.map((guest) => {
            const isExpanded = expandedId === guest.id;
            const isLoggingVisit = visitGuestId === guest.id;

            return (
              <article
                key={guest.id}
                className="rounded-2xl border border-[#4A2C17]/15 bg-[#F7EFDC] p-4 shadow-xs transition"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg text-[#1F4D2B]">
                        {guest.name}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          guest.tier === 'Leaf Patron'
                            ? 'bg-[#E9A81C]/25 text-[#4A2C17]'
                            : guest.tier === 'Regular'
                              ? 'bg-[#1F4D2B] text-[#F7EFDC]'
                              : 'border border-[#4A2C17]/20 bg-[#EFE3C6] text-[#4A2C17]'
                        }`}
                      >
                        {guest.tier}
                      </span>
                      {guest.isSample && (
                        <span className="rounded-full border border-[#E9A81C]/50 bg-[#E9A81C]/15 px-2 py-0.5 text-[10px] font-semibold text-[#4A2C17]">
                          Sample
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs text-[#4A2C17]/75">
                      {guest.phone} ·{' '}
                      <strong className="text-[#1F4D2B]">
                        {guest.visitsCount}{' '}
                        {guest.visitsCount === 1 ? 'visit' : 'visits'}
                      </strong>{' '}
                      · Last: {guest.lastVisitDate}
                    </p>

                    {guest.favouriteDishes.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {guest.favouriteDishes.map((dish) => (
                          <span
                            key={dish}
                            className="rounded-full bg-[#EFE3C6] px-2.5 py-0.5 text-[11px] font-medium text-[#4A2C17]"
                          >
                            {dish}
                          </span>
                        ))}
                      </div>
                    )}

                    {guest.notes && (
                      <p className="mt-2 text-xs leading-relaxed text-[#4A2C17]/85">
                        {guest.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setVisitGuestId(isLoggingVisit ? null : guest.id)
                      }
                      className="min-h-[38px] rounded-full bg-[#1F4D2B] px-3.5 py-1.5 text-xs font-semibold text-[#F7EFDC] transition hover:bg-[#15371E]"
                    >
                      {isLoggingVisit ? 'Cancel' : '+ Log Visit'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : guest.id)
                      }
                      className="min-h-[38px] rounded-full border border-[#4A2C17]/25 bg-[#EFE3C6]/65 px-3.5 py-1.5 text-xs font-semibold text-[#4A2C17]"
                    >
                      {isExpanded ? 'Hide History' : 'History & Notes'}
                    </button>
                  </div>
                </div>

                {/* Quick log visit drawer */}
                {isLoggingVisit && (
                  <form
                    onSubmit={(e) => handleLogVisit(e, guest.id)}
                    className="mt-4 grid gap-3 rounded-xl border border-[#1F4D2B]/20 bg-[#EFE3C6]/80 p-3.5 sm:grid-cols-3"
                  >
                    <div>
                      <label className="block text-[11px] font-semibold text-[#4A2C17]">
                        Service Window
                      </label>
                      <select
                        value={visitWindow}
                        onChange={(e) => setVisitWindow(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#4A2C17]/20 bg-[#F7EFDC] px-2.5 py-1.5 text-xs text-[#4A2C17]"
                      >
                        {store.settings.serviceWindows.map((w) => (
                          <option key={w.label} value={w.label}>
                            {w.label} ({w.display})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#4A2C17]">
                        Dish Ordered
                      </label>
                      <select
                        value={visitDish}
                        onChange={(e) => setVisitDish(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#4A2C17]/20 bg-[#F7EFDC] px-2.5 py-1.5 text-xs text-[#4A2C17]"
                      >
                        {dishOptions.map((dish) => (
                          <option key={dish} value={dish}>
                            {dish}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col justify-between gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#4A2C17]">
                          Visit Note
                        </label>
                        <input
                          type="text"
                          value={visitNote}
                          onChange={(e) => setVisitNote(e.target.value)}
                          placeholder="e.g., Table of 3, extra ghee"
                          className="mt-1 w-full rounded-lg border border-[#4A2C17]/20 bg-[#F7EFDC] px-2.5 py-1.5 text-xs text-[#4A2C17]"
                        />
                      </div>
                      <button
                        type="submit"
                        className="self-end rounded-full bg-[#1F4D2B] px-4 py-1.5 text-xs font-semibold text-[#F7EFDC]"
                      >
                        Save Visit
                      </button>
                    </div>
                  </form>
                )}

                {/* Visit History & Note Editor */}
                {isExpanded && (
                  <div className="mt-4 space-y-3 border-t border-[#4A2C17]/12 pt-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#1F4D2B]">
                        Staff Notes &amp; Preferences
                      </label>
                      <textarea
                        rows={2}
                        value={guest.notes}
                        onChange={(e) =>
                          handleUpdateNotes(guest.id, e.target.value)
                        }
                        className="mt-1 w-full rounded-xl border border-[#4A2C17]/20 bg-[#EFE3C6]/50 px-3 py-2 text-xs text-[#4A2C17]"
                      />
                    </div>

                    <div>
                      <h4 className="text-xs font-semibold text-[#1F4D2B]">
                        Visit History ({guest.visitLog.length} recorded)
                      </h4>
                      <ul className="mt-2 space-y-2">
                        {guest.visitLog.map((v) => (
                          <li
                            key={v.id}
                            className="rounded-xl border border-[#4A2C17]/10 bg-[#EFE3C6]/45 px-3 py-2 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-1">
                              <span className="font-semibold text-[#1F4D2B]">
                                {v.date} · {v.windowLabel}
                              </span>
                              <span className="text-[#4A2C17]/75">
                                {v.dishes.join(', ')}
                              </span>
                            </div>
                            {v.note && (
                              <p className="mt-0.5 text-[#4A2C17]/80">
                                {v.note}
                              </p>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleDeleteGuest(guest.id)}
                        className="text-xs font-semibold text-[#A4231F] underline-offset-4 hover:underline"
                      >
                        Remove guest from CRM
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
