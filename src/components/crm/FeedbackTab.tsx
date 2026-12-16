import { useState } from 'react';
import type {
  CafeStoreState,
  CrmFeedback,
  FeedbackSentiment,
} from '../../lib/cafeStore';

interface FeedbackTabProps {
  store: CafeStoreState;
  onUpdateStore: (
    updater: CafeStoreState | ((prev: CafeStoreState) => CafeStoreState)
  ) => void;
}

export function FeedbackTab({ store, onUpdateStore }: FeedbackTabProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | 'Open' | 'Resolved'>(
    'All'
  );
  const [guestName, setGuestName] = useState('');
  const [dishTag, setDishTag] = useState(store.settings.praisedDish);
  const [sentiment, setSentiment] = useState<FeedbackSentiment>('Delighted');
  const [note, setNote] = useState('');

  const dishOptions = Array.from(
    new Set([
      store.settings.praisedDish,
      ...store.menuItems.map((m) => m.name),
      'Ambience & Hygiene',
    ])
  );

  const filtered = store.feedbacks.filter((f) => {
    if (statusFilter === 'Open') return !f.resolved;
    if (statusFilter === 'Resolved') return f.resolved;
    return true;
  });

  const handleAddFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;

    const entry: CrmFeedback = {
      id: `fb-${Date.now()}`,
      guestName: guestName.trim() || 'Walk-in Guest',
      date: new Date().toISOString().slice(0, 10),
      dishTag,
      sentiment,
      note: note.trim(),
      resolved: sentiment === 'Delighted',
      isSample: false,
    };

    onUpdateStore((prev) => ({
      ...prev,
      feedbacks: [entry, ...prev.feedbacks],
    }));

    setGuestName('');
    setNote('');
  };

  const toggleResolved = (id: string) => {
    onUpdateStore((prev) => ({
      ...prev,
      feedbacks: prev.feedbacks.map((f) =>
        f.id === id ? { ...f, resolved: !f.resolved } : f
      ),
    }));
  };

  const deleteFeedback = (id: string) => {
    onUpdateStore((prev) => ({
      ...prev,
      feedbacks: prev.feedbacks.filter((f) => f.id !== id),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Quick log feedback form */}
      <form
        onSubmit={handleAddFeedback}
        className="rounded-2xl border border-[#1F4D2B]/20 bg-[#EFE3C6] p-4 sm:p-5"
      >
        <h2 className="font-display text-lg text-[#1F4D2B]">
          Log Order &amp; Guest Feedback Note
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-[#4A2C17]">
              Guest or Table
            </label>
            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="e.g., Table 3 · Dinner"
              className="mt-1 w-full rounded-xl border border-[#4A2C17]/20 bg-[#F7EFDC] px-3 py-2 text-sm text-[#4A2C17]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A2C17]">
              Dish / Area
            </label>
            <select
              value={dishTag}
              onChange={(e) => setDishTag(e.target.value)}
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
              Sentiment
            </label>
            <select
              value={sentiment}
              onChange={(e) =>
                setSentiment(e.target.value as FeedbackSentiment)
              }
              className="mt-1 w-full rounded-xl border border-[#4A2C17]/20 bg-[#F7EFDC] px-3 py-2 text-sm text-[#4A2C17]"
            >
              <option value="Delighted">Delighted</option>
              <option value="Good">Good</option>
              <option value="Follow-up">Follow-up needed</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-[#4A2C17]">
              Feedback / Kitchen Note *
            </label>
            <input
              type="text"
              required
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Loved the crisp Garlic Benne Dosa; asked for extra coconut chutney"
              className="mt-1 w-full rounded-xl border border-[#4A2C17]/20 bg-[#F7EFDC] px-3 py-2 text-sm text-[#4A2C17]"
            />
          </div>
          <button
            type="submit"
            className="min-h-[40px] shrink-0 rounded-full bg-[#1F4D2B] px-5 py-2 text-xs font-semibold text-[#F7EFDC] transition hover:bg-[#15371E]"
          >
            Save Note
          </button>
        </div>
      </form>

      {/* Filter strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          {(['All', 'Open', 'Resolved'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === st
                  ? 'bg-[#1F4D2B] text-[#F7EFDC]'
                  : 'border border-[#4A2C17]/20 bg-[#EFE3C6]/75 text-[#4A2C17]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <span className="text-xs text-[#4A2C17]/70">
          Showing {filtered.length} notes
        </span>
      </div>

      {/* Feedback list */}
      <div className="grid gap-3">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-[#4A2C17]/14 bg-[#F7EFDC] p-4 sm:flex-row sm:items-center"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-sm text-[#1F4D2B]">
                  {item.guestName}
                </span>
                <span className="rounded-full bg-[#EFE3C6] px-2.5 py-0.5 text-[11px] font-medium text-[#4A2C17]">
                  {item.dishTag}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    item.sentiment === 'Delighted'
                      ? 'bg-[#6E9B3A]/20 text-[#1F4D2B]'
                      : item.sentiment === 'Follow-up'
                        ? 'bg-[#A4231F]/15 text-[#A4231F]'
                        : 'bg-[#E9A81C]/20 text-[#4A2C17]'
                  }`}
                >
                  {item.sentiment}
                </span>
                {item.isSample && (
                  <span className="rounded-full border border-[#E9A81C]/50 bg-[#E9A81C]/15 px-2 py-0.5 text-[10px] font-semibold text-[#4A2C17]">
                    Sample
                  </span>
                )}
              </div>

              <p className="mt-1.5 text-sm leading-relaxed text-[#4A2C17]/85">
                {item.note}
              </p>
              <p className="mt-1 text-[11px] text-[#4A2C17]/60">{item.date}</p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => toggleResolved(item.id)}
                className={`min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  item.resolved
                    ? 'border border-[#4A2C17]/20 bg-[#EFE3C6] text-[#4A2C17]'
                    : 'bg-[#1F4D2B] text-[#F7EFDC]'
                }`}
              >
                {item.resolved ? 'Resolved ✓' : 'Mark Resolved'}
              </button>
              <button
                type="button"
                onClick={() => deleteFeedback(item.id)}
                aria-label={`Delete feedback from ${item.guestName}`}
                className="min-h-[36px] rounded-full border border-[#A4231F]/25 px-3 py-1.5 text-xs font-semibold text-[#A4231F] hover:bg-[#A4231F]/10"
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
