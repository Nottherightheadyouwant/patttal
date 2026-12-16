import { BUSINESS, type ServiceWindow } from '../content';
import type { CafeStatus } from '../lib/hours';

interface VisitSectionProps {
  status: CafeStatus;
  serviceWindows: ServiceWindow[];
  whatsappNumber: string;
}

/**
 * Visit Patttal Cafe:
 *  - Embedded Google Map at verified coordinates (23.0447912, 72.5511531)
 *  - Verified full address, both daily IST service windows
 *  - Get directions CTA, Instagram @patttal.india link
 *  - Conditional WhatsApp Reserve button rendered only when whatsappNumber is set
 */
export function VisitSection({
  status,
  serviceWindows,
  whatsappNumber,
}: VisitSectionProps) {
  const embedMapUrl = `https://maps.google.com/maps?q=${BUSINESS.coordinates.lat},${BUSINESS.coordinates.lng}&z=16&output=embed`;
  const cleanWhatsapp = whatsappNumber.replace(/\D/g, '');
  const whatsappUrl = cleanWhatsapp
    ? `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
        `Hello ${BUSINESS.name}, I would like to reserve a table.`
      )}`
    : null;

  return (
    <section
      id="visit"
      aria-labelledby="visit-heading"
      className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="mx-auto max-w-xl text-center">
        <p className="text-xs font-semibold tracking-[0.22em] text-[#6E9B3A] uppercase">
          Visit Us
        </p>
        <h2
          id="visit-heading"
          className="mt-1.5 font-display text-3xl text-[#1F4D2B] sm:text-4xl"
        >
          Find us in Navrangpura
        </h2>
      </div>

      <div className="mt-8 grid gap-6 overflow-hidden rounded-3xl border border-[#1F4D2B]/18 bg-[#EFE3C6]/75 p-4 shadow-xs sm:p-6 md:grid-cols-2 md:items-stretch">
        {/* Details & service windows */}
        <div className="flex flex-col justify-between gap-6 p-2">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#1F4D2B]/20 bg-[#F7EFDC] px-3.5 py-1.5 text-xs font-medium text-[#4A2C17]">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  status.isOpen ? 'bg-[#6E9B3A]' : 'bg-[#E9A81C]'
                }`}
              />
              <span>{status.pillText}</span>
            </div>

            <h3 className="mt-5 font-display text-xl text-[#1F4D2B]">
              Address
            </h3>
            <address className="mt-1.5 text-sm leading-relaxed text-[#4A2C17]/85 not-italic">
              {BUSINESS.address}
            </address>

            <h3 className="mt-6 font-display text-xl text-[#1F4D2B]">
              Hours · All seven days (IST)
            </h3>
            <dl className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {serviceWindows.map((win) => (
                <div
                  key={win.label}
                  className="rounded-xl border border-[#4A2C17]/12 bg-[#F7EFDC]/85 px-3.5 py-2.5"
                >
                  <dt className="text-[11px] font-semibold tracking-wider text-[#6E9B3A] uppercase">
                    {win.label}
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-[#4A2C17]">
                    {win.display}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-3">
            <a
              href={BUSINESS.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] flex-1 items-center justify-center rounded-full bg-[#1F4D2B] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-[#F7EFDC] transition hover:bg-[#15371E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4D2B]"
            >
              Get directions
            </a>

            <a
              href={BUSINESS.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] flex-1 items-center justify-center rounded-full border border-[#4A2C17]/30 bg-[#F7EFDC] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-[#4A2C17] transition hover:border-[#1F4D2B] hover:bg-[#EFE3C6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4D2B]"
            >
              {BUSINESS.instagramHandle}
            </a>

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full border border-[#6E9B3A] bg-[#6E9B3A]/15 px-5 py-2.5 text-sm font-semibold text-[#1F4D2B] transition hover:bg-[#6E9B3A]/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4D2B]"
              >
                Reserve on WhatsApp
              </a>
            )}
          </div>
        </div>

        {/* Embedded Google Map */}
        <div className="relative min-h-[270px] overflow-hidden rounded-2xl border border-[#4A2C17]/15 bg-[#F7EFDC]">
          <iframe
            title={`Map showing ${BUSINESS.name} at Navrangpura, Ahmedabad`}
            src={embedMapUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full min-h-[270px] w-full border-0"
          />
        </div>
      </div>
    </section>
  );
}
