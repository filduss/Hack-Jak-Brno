// Consent to take part, and the facts the privacy notice (/privacy) states about the controller.
// One source for the start screen, the server check and the notice.
// Decision and legal reasoning: docs/notes/2026-11-28-1120-honza-participation-consent.md
//
// Bump CONSENT_VERSION whenever the meaning of the notice changes (new data, new purpose,
// new recipient). Participant.consentVersion records which version a person agreed to
// (GDPR Art. 7(1): the controller must be able to show that consent was given).

// Format YYYY-MM-DD, with ".N" for a further change on the same day (/privacy shows only the date).
// 2026-11-28.2: optional contact on the IT mentor sign-up.
// 2026-11-28.3: several workplaces may be ticked; results count in each of them.
// 2026-11-28.4: duration no longer decides anything (one try per task, no time limit); kept for task tuning only.
// 2026-11-28.5: layout/device (desktop or mobile from viewport) stored on the attempt; admin views them separately.
// 2026-11-28.6: IT mentor sign-up also by signing in with the Microsoft work account (name + work e-mail from it).
// 2026-11-28.7: the notice now names the stored question set (Feedback.band), which admin shows as a summary.
export const CONSENT_VERSION = "2026-11-28.7";

/** Form value of the unticked checkbox on the start screen. Anything else means "no consent". */
export const CONSENT_FIELD = "consent";
export const CONSENT_VALUE = "yes";

export function hasConsent(formData: FormData): boolean {
  return formData.get(CONSENT_FIELD) === CONSENT_VALUE;
}

/** Shown as placeholder text wherever FN Brno still has to supply a fact before real use. */
export const TO_BE_FILLED = "doplní FN Brno před spuštěním";

/**
 * The controller (správce) of the data. FN Brno runs the survey for its own staff.
 * TODO(FN Brno): DPO contact, retention period, processor (server operator), and the DPO's
 * confirmation that consent (Art. 6(1)(a)) is the legal basis they want.
 */
export const CONTROLLER = {
  name: "Fakultní nemocnice Brno",
  address: "Jihlavská 20, 625 00 Brno",
  ico: "65269705",
  dpoContact: null as string | null,
  retention: null as string | null,
  /** Who runs the servers for real use (a processor under Art. 28). */
  processor: null as string | null,
};

/** Supervisory authority for complaints (GDPR Art. 77). */
export const SUPERVISORY_AUTHORITY = {
  name: "Úřad pro ochranu osobních údajů",
  address: "Pplk. Sochora 27, 170 00 Praha 7",
  url: "https://uoou.gov.cz",
};
