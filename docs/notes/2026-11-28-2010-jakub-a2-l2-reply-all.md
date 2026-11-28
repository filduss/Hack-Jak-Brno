# A2-L2: "choose channel" replaced by "reply, reply all or forward"
**Who:** Jakub · **When:** 2026-11-28 20:10 · **Type:** decision

**Context:** A2-L2-choose-channel asked people to drag three situations onto phone / chat / e-mail. Drag and drop was too heavy for three simple answers, and the situations (urgent patient, lab value) only fit clinical staff.
**Options:** single multiple-choice "which channel" question (cheap, but still a pure knowledge quiz); best-written message pick; messaging the on-call role in a NIS mock; reply in thread with @mention; **reply vs reply all vs forward in a mail client** (chosen); attachment too big → share a link.
**Outcome:** `A2-L2-reply-all`: one received e-mail, three toolbar buttons, one click. Role-neutral (reception, admin and ward staff all get department-wide mail), and it tests the technical side (who ends up in Komu, that Odpovědět drops the attachment) instead of etiquette alone. Revised the same evening: one generic variant. The canteen mail is open at the start and the training mail sits unread below it, so the person must open the right mail first and then choose Odpovědět over Odpovědět všem.
**Consequences:** new test id, so stored answers of `A2-L2-choose-channel` (demo data only) no longer get a detail text; results and admin skip unknown ids. Spec: `plans/tests/area-2-communication/A2-L2-reply-all.md`.
**Pitch angle:** "Reply all to 48 people" is a mistake every hospital knows; the test shows it without shaming, with the resulting Komu line on screen.
