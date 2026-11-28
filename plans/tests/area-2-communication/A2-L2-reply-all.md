# A2-L2-reply-all — Reply only to the sender

| Field | Value |
|---|---|
| ID / folder | `A2-L2-reply-all` → `web/src/assessment/tests/a2-l2-reply-all/` |
| Area · level | 2 Communication · L2 Intermediate |
| Competences | primary `2.1` (interacting through digital technologies); secondary `2.5` (netiquette: who should get a message) |
| K/S/A · AI label | skill · none |
| Completion | auto (on the first of the three buttons) · retry `reset` |
| Variants | 1, a generic office inbox that fits every role |
| Kit components | `Screen`, `Window`, `MailList`, `MailView` (actions), `HelpOutline`; mobile `MailListMobile`, `MailRead`, `BottomBar`, `Toast` |

## Why this test
Every role (reception, nurses, admin, doctors) gets department-wide e-mails. Replying to all 48 people is a very common real mistake. It replaces A2-L2-choose-channel, whose drag and drop was too heavy for three simple answers.

## Screen
Mail window, list on the left: **Jídelna** (open at the start, read), **Vzdělávací centrum – Školení** (unread: bold + blue dot), Servisní oddělení. The open mail shows its „Komu“ line; toolbar **Odpovědět · Odpovědět všem · Přeposlat** works on whichever mail is open. The person opens the training mail and clicks Odpovědět. After the click a compose card shows „Komu: …“ for 900 ms, then `complete()`.
Mobile: starts reading the Jídelna mail; „Zpět“ shows the list; open the training mail; buttons in the bottom bar.

## Instruction and help (Czech)
- instruction: „Přišel vám nový e-mail o školení. Potvrďte v odpovědi účast tak, aby ji dostal jen odesílatel.“
- hint: „Nepřečtený e-mail poznáte podle modré tečky.“
- help: open the training mail, then Odpovědět; outlines the mail in the list, then the button.

## Score
1 = Odpovědět while the training mail is open; anything else 0 (retry). `details: { choice, onTarget }`.
