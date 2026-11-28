// Confidential support after the test: SPIS peers and FN Brno contacts. One block for the
// questionnaire's SPIS screen and the result screen, so the numbers never drift apart.
// No hooks, so it renders in server and client components alike. Sources: SUPPORT in src/lib/config.ts.
import { SUPPORT } from "@/lib/config";

export function SupportContacts() {
  return (
    <div>
      <p className="text-lg">
        Peeři SPIS jsou vyškolení kolegové ze zdravotnictví. Znají stejnou práci jako vy a umí vyslechnout. Rozhovor je
        důvěrný a nikam se nezapisuje.
      </p>
      <ul className="mt-5 space-y-3">
        <PhoneRow
          title="Linka kolegiální podpory SPIS"
          note="Anonymní. Nemusíte říkat, kdo jste."
          phone={SUPPORT.spisPeerLine}
        />
        <PhoneRow
          title="Fakultní nemocnice Brno, spojovatelka"
          note="Požádejte o spojení s peerem SPIS."
          phone={SUPPORT.fnBrnoPhone}
        />
      </ul>
      <a
        href={SUPPORT.fnBrnoUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex min-h-11 items-center text-base font-medium text-accent underline underline-offset-4"
      >
        Péče o zaměstnance FN Brno (otevře se v novém okně)
      </a>
    </div>
  );
}

function PhoneRow({ title, note, phone }: { title: string; note: string; phone: { label: string; tel: string } }) {
  return (
    <li>
      <a
        href={`tel:${phone.tel}`}
        className="flex min-h-14 items-center gap-4 rounded-2xl border border-line bg-surface px-5 py-3 transition-colors hover:border-accent"
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-6 shrink-0 text-accent"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>
          <span className="block text-base text-ink-muted">{title}</span>
          <span className="block text-xl font-semibold tracking-wide">{phone.label}</span>
          <span className="block text-base text-ink-muted">{note}</span>
        </span>
      </a>
    </li>
  );
}
