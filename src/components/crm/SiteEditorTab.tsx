import { useState } from 'react';
import {
  MENU_CATEGORIES,
  type MenuCategory,
  type MenuItem,
} from '../../content';
import type { CafeStoreState } from '../../lib/cafeStore';
import { formatHourMinute12h, getCafeStatus } from '../../lib/hours';

interface SiteEditorTabProps {
  store: CafeStoreState;
  onUpdateStore: (
    updater: CafeStoreState | ((prev: CafeStoreState) => CafeStoreState)
  ) => void;
}

function toTimeInput(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function parseTimeInput(value: string): { hour: number; minute: number } {
  const [h, m] = value.split(':').map(Number);
  return {
    hour: Number.isFinite(h) ? h : 0,
    minute: Number.isFinite(m) ? m : 0,
  };
}

export function SiteEditorTab({ store, onUpdateStore }: SiteEditorTabProps) {
  const [catFilter, setCatFilter] = useState<'All' | MenuCategory>('All');
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState<MenuCategory>('Dosa');
  const [newPrice, setNewPrice] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const liveStatus = getCafeStatus(new Date(), store.settings.serviceWindows);

  const visibleMenu = store.menuItems.filter(
    (item) => catFilter === 'All' || item.category === catFilter
  );

  const updateWindowTime = (
    idx: number,
    edge: 'open' | 'close',
    value: string
  ) => {
    const { hour, minute } = parseTimeInput(value);
    onUpdateStore((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        serviceWindows: prev.settings.serviceWindows.map((win, i) => {
          if (i !== idx) return win;
          const next = {
            ...win,
            ...(edge === 'open'
              ? { openHour: hour, openMinute: minute }
              : { closeHour: hour, closeMinute: minute }),
          };
          next.display = `${formatHourMinute12h(
            next.openHour,
            next.openMinute
          )} – ${formatHourMinute12h(next.closeHour, next.closeMinute)}`;
          return next;
        }),
      },
    }));
  };

  const updateWhatsapp = (value: string) => {
    onUpdateStore((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        whatsappNumber: value,
      },
    }));
  };

  const handleAddMenuItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const item: MenuItem = {
      id: `dish-${Date.now()}`,
      name: newName.trim(),
      category: newCat,
      description: newDesc.trim() || 'Freshly prepared at Patttal Cafe.',
      priceLabel: newPrice.trim() || 'Price on menu',
      guestPraised: false,
      isSample: false,
    };

    onUpdateStore((prev) => ({
      ...prev,
      menuItems: [item, ...prev.menuItems],
    }));

    setNewName('');
    setNewPrice('');
    setNewDesc('');
  };

  const updateMenuItem = (id: string, patch: Partial<MenuItem>) => {
    onUpdateStore((prev) => ({
      ...prev,
      menuItems: prev.menuItems.map((m) =>
        m.id === id ? { ...m, ...patch } : m
      ),
    }));
  };

  const deleteMenuItem = (id: string) => {
    onUpdateStore((prev) => ({
      ...prev,
      menuItems: prev.menuItems.filter((m) => m.id !== id),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Cafe Hours & WhatsApp Reserve Settings */}
      <section className="rounded-2xl border border-[#1F4D2B]/20 bg-[#EFE3C6] p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-xl text-[#1F4D2B]">
              Service Hours &amp; WhatsApp Booking (Live Sync)
            </h2>
            <p className="text-xs text-[#4A2C17]/80">
              Updates the live IST status pill, Visit section hours, and
              conditional WhatsApp Reserve button on the website.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F7EFDC] px-3 py-1.5 text-xs font-semibold text-[#1F4D2B]">
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                liveStatus.isOpen ? 'bg-[#6E9B3A]' : 'bg-[#E9A81C]'
              }`}
            />
            {liveStatus.pillText}
          </span>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {store.settings.serviceWindows.map((win, idx) => (
            <div
              key={win.label}
              className="rounded-xl border border-[#4A2C17]/15 bg-[#F7EFDC] p-3.5"
            >
              <p className="text-xs font-semibold tracking-wider text-[#6E9B3A] uppercase">
                {win.label}
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-[#4A2C17]/80">
                    Opens (IST)
                  </label>
                  <input
                    type="time"
                    value={toTimeInput(win.openHour, win.openMinute)}
                    onChange={(e) =>
                      updateWindowTime(idx, 'open', e.target.value)
                    }
                    className="mt-1 w-full rounded-lg border border-[#4A2C17]/20 bg-[#EFE3C6]/50 px-2.5 py-1.5 text-xs text-[#4A2C17]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#4A2C17]/80">
                    Closes (IST)
                  </label>
                  <input
                    type="time"
                    value={toTimeInput(win.closeHour, win.closeMinute)}
                    onChange={(e) =>
                      updateWindowTime(idx, 'close', e.target.value)
                    }
                    className="mt-1 w-full rounded-lg border border-[#4A2C17]/20 bg-[#EFE3C6]/50 px-2.5 py-1.5 text-xs text-[#4A2C17]"
                  />
                </div>
              </div>
              <p className="mt-2 text-[11px] text-[#4A2C17]/75">
                Display: <strong>{win.display}</strong>
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-[#4A2C17]/15 bg-[#F7EFDC] p-3.5">
          <label
            htmlFor="crm-whatsapp-input"
            className="block text-xs font-semibold text-[#1F4D2B]"
          >
            WhatsApp Reservation Number (leave empty to hide Reserve button)
          </label>
          <div className="mt-1.5 flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              id="crm-whatsapp-input"
              type="text"
              value={store.settings.whatsappNumber}
              onChange={(e) => updateWhatsapp(e.target.value)}
              placeholder="e.g., 9198XXXXXXXX"
              className="flex-1 rounded-xl border border-[#4A2C17]/20 bg-[#EFE3C6]/45 px-3 py-2 text-sm text-[#4A2C17]"
            />
            <span className="text-xs font-medium text-[#4A2C17]/75">
              {store.settings.whatsappNumber.replace(/\D/g, '')
                ? '✓ Reserve on WhatsApp active on Visit section'
                : 'Hidden on Visit section'}
            </span>
          </div>
        </div>
      </section>

      {/* Add New Menu Item */}
      <form
        onSubmit={handleAddMenuItem}
        className="rounded-2xl border border-[#4A2C17]/15 bg-[#F7EFDC] p-4 sm:p-5"
      >
        <h2 className="font-display text-xl text-[#1F4D2B]">
          Add Dish to Live Menu
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-[#4A2C17]">
              Dish Name *
            </label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g., Mysore Masala Dosa"
              className="mt-1 w-full rounded-xl border border-[#4A2C17]/20 bg-[#EFE3C6]/40 px-3 py-2 text-sm text-[#4A2C17]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A2C17]">
              Category
            </label>
            <select
              value={newCat}
              onChange={(e) => setNewCat(e.target.value as MenuCategory)}
              className="mt-1 w-full rounded-xl border border-[#4A2C17]/20 bg-[#EFE3C6]/40 px-3 py-2 text-sm text-[#4A2C17]"
            >
              {MENU_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A2C17]">
              Price Label
            </label>
            <input
              type="text"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              placeholder="e.g., ₹180"
              className="mt-1 w-full rounded-xl border border-[#4A2C17]/20 bg-[#EFE3C6]/40 px-3 py-2 text-sm text-[#4A2C17]"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-[#4A2C17]">
              Short Description
            </label>
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Crisp rice-lentil dosa served on a stitched pattal plate"
              className="mt-1 w-full rounded-xl border border-[#4A2C17]/20 bg-[#EFE3C6]/40 px-3 py-2 text-sm text-[#4A2C17]"
            />
          </div>
          <button
            type="submit"
            className="min-h-[40px] shrink-0 rounded-full bg-[#1F4D2B] px-5 py-2 text-xs font-semibold text-[#F7EFDC] transition hover:bg-[#15371E]"
          >
            + Add to Menu
          </button>
        </div>
      </form>

      {/* Existing Menu Items Editor */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl text-[#1F4D2B]">
            Live Menu Cards ({visibleMenu.length})
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(['All', ...MENU_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  catFilter === cat
                    ? 'bg-[#1F4D2B] text-[#F7EFDC]'
                    : 'border border-[#4A2C17]/20 bg-[#EFE3C6]/75 text-[#4A2C17]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3">
          {visibleMenu.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-[#4A2C17]/15 bg-[#F7EFDC] p-4"
            >
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#4A2C17]/75">
                    Dish Name
                  </label>
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) =>
                      updateMenuItem(item.id, { name: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#4A2C17]/20 bg-[#EFE3C6]/40 px-2.5 py-1.5 text-sm font-medium text-[#1F4D2B]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#4A2C17]/75">
                    Category
                  </label>
                  <select
                    value={item.category}
                    onChange={(e) =>
                      updateMenuItem(item.id, {
                        category: e.target.value as MenuCategory,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#4A2C17]/20 bg-[#EFE3C6]/40 px-2.5 py-1.5 text-sm text-[#4A2C17]"
                  >
                    {MENU_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#4A2C17]/75">
                    Price Label
                  </label>
                  <input
                    type="text"
                    value={item.priceLabel}
                    onChange={(e) =>
                      updateMenuItem(item.id, { priceLabel: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#4A2C17]/20 bg-[#EFE3C6]/40 px-2.5 py-1.5 text-sm text-[#4A2C17]"
                  />
                </div>
              </div>

              <div className="mt-2.5">
                <label className="block text-[11px] font-semibold text-[#4A2C17]/75">
                  Description
                </label>
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) =>
                    updateMenuItem(item.id, { description: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#4A2C17]/20 bg-[#EFE3C6]/40 px-2.5 py-1.5 text-xs text-[#4A2C17]"
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-[#4A2C17]">
                    <input
                      type="checkbox"
                      checked={item.isSample}
                      onChange={(e) =>
                        updateMenuItem(item.id, { isSample: e.target.checked })
                      }
                      className="accent-[#E9A81C]"
                    />
                    Show &ldquo;Sample&rdquo; tag
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-[#1F4D2B]">
                    <input
                      type="checkbox"
                      checked={Boolean(item.guestPraised)}
                      onChange={(e) =>
                        updateMenuItem(item.id, {
                          guestPraised: e.target.checked,
                        })
                      }
                      className="accent-[#1F4D2B]"
                    />
                    Praised by guests badge
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => deleteMenuItem(item.id)}
                  className="text-xs font-semibold text-[#A4231F] hover:underline"
                >
                  Delete dish
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
