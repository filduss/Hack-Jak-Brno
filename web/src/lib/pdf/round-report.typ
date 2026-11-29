// Myška — Survey Round PDF Report (Typst template)
// Data is passed as structured JSON in `sys.inputs.data` so user/seed strings are never parsed as Typst markup.

#let d = json(bytes(sys.inputs.data))

// Design tokens from web/src/app/globals.css
#let c-canvas = rgb("#f6f5f1")
#let c-surface = rgb("#ffffff")
#let c-ink = rgb("#1d1d1f")
#let c-muted = rgb("#5e5e66")
#let c-line = rgb("#e3e1da")
#let c-line-strong = rgb("#8a8880")
#let c-accent = rgb("#0e6e67")
#let c-accent-strong = rgb("#0a5953")
#let c-accent-soft = rgb("#e4f1ee")
#let c-ok = rgb("#1e6b43")
#let c-ok-soft = rgb("#e6f3ea")
#let c-att = rgb("#8a4b0f")
#let c-att-soft = rgb("#fbf0e2")
#let c-need-1 = rgb("#eef6f4")
#let c-need-2 = rgb("#dceeea")
#let c-need-3 = rgb("#c5e3dd")

#let tint-for(pct) = {
  if pct == none { c-surface }
  else if pct >= 75 { c-need-3 }
  else if pct >= 50 { c-need-2 }
  else if pct >= 25 { c-need-1 }
  else { c-surface }
}

#let meter(pct, height: 6pt, track: c-accent-soft, fill-col: c-accent) = {
  let clamped = if pct == none { 0 } else if pct < 0 { 0 } else if pct > 100 { 100 } else { pct }
  block(width: 100%, height: height, radius: height / 2, fill: track, inset: 0pt, spacing: 0pt)[
    #if clamped > 0 {
      place(left + top, rect(width: clamped * 1%, height: height, radius: height / 2, fill: fill-col, stroke: none))
    }
  ]
}

#let pill(label, bg: c-accent-soft, fg: c-accent, border: none) = {
  box(
    fill: bg,
    stroke: if border != none { 0.75pt + border } else { none },
    radius: 99pt,
    inset: (x: 8pt, y: 3.5pt),
    baseline: 20%,
  )[#text(size: 8pt, weight: "bold", fill: fg)[#label]]
}

#let status-pill(status, label) = {
  if status == "running" {
    pill(label, bg: c-ok-soft, fg: c-ok, border: c-ok)
  } else if status == "planned" {
    pill(label, bg: c-canvas, fg: c-muted, border: c-line-strong)
  } else {
    pill(label, bg: c-accent-soft, fg: c-accent, border: c-accent)
  }
}

#let section-heading(title, intro: none) = {
  v(13pt, weak: true)
  block(sticky: true, spacing: 6pt)[
    #text(size: 13.5pt, weight: "bold", fill: c-ink)[#title]
    #if intro != none [
      #v(2.5pt)
      #text(size: 8.8pt, fill: c-muted)[#intro]
    ]
  ]
}

#let card(body, fill: c-surface, stroke-col: c-line, inset: 11pt, height: auto, breakable: false) = {
  block(
    width: 100%,
    height: height,
    fill: fill,
    stroke: 0.75pt + stroke-col,
    radius: 10pt,
    inset: inset,
    breakable: breakable,
    body,
  )
}

#set document(
  title: d.docTitle,
  author: "Myška · Fakultní nemocnice Brno",
)

#set text(
  font: "Noto Sans",
  lang: "cs",
  region: "CZ",
  size: 9.5pt,
  fill: c-ink,
)

#set par(leading: 0.56em, justify: false)

#set page(
  paper: "a4",
  margin: (top: 21mm, bottom: 18mm, left: 16mm, right: 16mm),
  header: context {
    if here().page() > 1 {
      block(width: 100%, inset: (bottom: 6pt), stroke: (bottom: 0.5pt + c-line))[
        #grid(
          columns: (auto, 1fr, auto),
          column-gutter: 6pt,
          align: (left + horizon, left + horizon, right + horizon),
          image("/myska.svg", width: 13pt, height: 13pt),
          text(size: 8pt, weight: "bold", fill: c-muted)[Myška · Admin · Fakultní nemocnice Brno],
          text(size: 8pt, fill: c-muted)[#d.round.name · #d.round.period#if d.mode == "ended" [ · Část: #d.deviceLabel]],
        )
      ]
    }
  },
  footer: context {
    let total = counter(page).final().first()
    block(width: 100%, inset: (top: 6pt), stroke: (top: 0.5pt + c-line))[
      #grid(
        columns: (1fr, auto),
        column-gutter: 8pt,
        align: (left + horizon, right + horizon),
        text(size: 7.5pt, fill: c-muted)[
          Myška · Fakultní nemocnice Brno · Pouze souhrnné výsledky (skupiny ≥ #str(d.minGroupSize))
        ],
        text(size: 7.5pt, fill: c-muted)[
          Vygenerováno #d.generatedAt · Strana #str(here().page()) z #str(total)
        ],
      )
    ]
  },
)

// ── HERO MASTHEAD ────────────────────────────────────────────────────────────
#block(
  width: 100%,
  fill: c-canvas,
  stroke: (left: 4pt + c-accent, top: 0.75pt + c-line, right: 0.75pt + c-line, bottom: 0.75pt + c-line),
  radius: (right: 10pt, left: 3pt),
  inset: (x: 14pt, y: 12pt),
)[
  #grid(
    columns: (auto, 1fr, auto),
    column-gutter: 12pt,
    align: (left + horizon, left + horizon, right + top),
    box(
      fill: c-surface,
      stroke: 0.75pt + c-line,
      radius: 10pt,
      inset: 7pt,
    )[#image("/myska.svg", width: 28pt, height: 28pt)],
    [
      #text(size: 7.8pt, weight: "bold", fill: c-accent, tracking: 0.4pt)[
        MYŠKA · DIGITÁLNÍ PŘIPRAVENOST NA NOVÝ NIS · FN BRNO
      ]
      #v(2pt)
      #text(size: 18.5pt, weight: "bold", fill: c-ink)[#d.round.name]
      #v(2.5pt)
      #text(size: 9pt, fill: c-muted)[
        Období: #d.round.period
        #if d.round.endedEarly != none [ · ukončen ručně #d.round.endedEarly ]
        #if d.mode == "ended" [ · Část: #d.deviceLabel ]
      ]
    ],
    status-pill(d.round.status, d.round.statusLabel),
  )
]

// ── MODE A: PLANNED / RUNNING ROUND (NOTICEBOARD HANDOUT + STATUS) ──────────
#if d.mode == "active" [
  #v(14pt)
  #card(fill: c-accent-soft, stroke-col: c-accent, inset: 18pt)[
    #align(center)[
      #text(size: 10pt, weight: "bold", fill: c-accent, tracking: 0.5pt)[KÓD PRO ZAMĚSTNANCE]
      #v(8pt)
      #box(
        fill: c-surface,
        stroke: 1.2pt + c-accent,
        radius: 10pt,
        inset: (x: 26pt, y: 13pt),
      )[
        #text(font: "DejaVu Sans Mono", size: 28pt, weight: "bold", fill: c-ink, tracking: 4pt)[#d.round.code]
      ]
      #v(9pt)
      #text(size: 10pt, fill: c-ink)[#d.activeNote]
    ]
  ]

  #section-heading("Jak se zapojit", intro: "Krátké interaktivní posouzení praktických situací z běžného nemocničního dne.")

  #grid(
    columns: (1fr, 1fr, 1fr),
    column-gutter: 9pt,
    card(height: 108pt)[
      #pill("Krok 1")
      #v(6pt)
      #text(size: 10.5pt, weight: "bold")[Zadejte společný kód]
      #v(4pt)
      #text(size: 9pt, fill: c-muted)[
        Otevřete aplikaci Myška na počítači nebo tabletu a opište kód *#d.round.code*. Je stejný pro celé kolo průzkumu.
      ]
    ],
    card(height: 108pt)[
      #pill("Krok 2")
      #v(6pt)
      #text(size: 10.5pt, weight: "bold")[Vyzkoušejte si úkoly]
      #v(4pt)
      #text(size: 9pt, fill: c-muted)[
        Vyberete své pracoviště a skupinu pozic. Čeká vás zhruba 5–10 minut běžných situací. Nejde o zkoušku ani hodnocení.
      ]
    ],
    card(height: 108pt)[
      #pill("Krok 3")
      #v(6pt)
      #text(size: 10.5pt, weight: "bold")[Tipy šité na míru]
      #v(4pt)
      #text(size: 9pt, fill: c-muted)[
        Ihned uvidíte svůj přehled v pěti oblastech a doporučení na krátké praktické kurzy podle vaší role.
      ]
    ],
  )

  #section-heading("Ochrana soukromí a pravidla účasti")
  #card[
    #grid(
      columns: (1fr, 1fr),
      column-gutter: 14pt,
      row-gutter: 8pt,
      [
        #text(weight: "bold")[Nikdo nevidí výsledky pod vaším jménem]
        #v(2pt)
        #text(size: 8.8pt, fill: c-muted)[
          Nezadáváte jméno, osobní číslo ani e-mail. Své odpovědi můžete na konci posouzení jedním kliknutím smazat.
        ]
      ],
      [
        #text(weight: "bold")[Dobrovolná účast bez jakýchkoli postihů]
        #v(2pt)
        #text(size: 8.8pt, fill: c-muted)[
          Výsledky slouží výhradně k přípravě školení a podpory před spuštěním nového NIS, nikdy k hodnocení pracovníků.
        ]
      ],
      [
        #text(weight: "bold")[Vedení vidí jen souhrny po skončení]
        #v(2pt)
        #text(size: 8.8pt, fill: c-muted)[
          Průběžné výsledky se nezobrazují, aby nešlo novou odpověď přiřadit ke konkrétnímu člověku.
        ]
      ],
      [
        #text(weight: "bold")[Skupiny menší než #str(d.minGroupSize) lidí se skrývají]
        #v(2pt)
        #text(size: 8.8pt, fill: c-muted)[
          Pracoviště s méně než #str(d.minGroupSize) dokončenými posouzeními se ve zprávě pro vedení vůbec nezobrazí.
        ]
      ],
    )
  ]

  #section-heading("Průběžný přehled pro admina")
  #card(fill: c-canvas)[
    #if d.round.status == "running" [
      #grid(
        columns: (auto, 1fr),
        column-gutter: 16pt,
        align: (left + horizon, left + horizon),
        box(fill: c-surface, stroke: 0.75pt + c-line, radius: 8pt, inset: (x: 14pt, y: 8pt))[
          #text(size: 8pt, fill: c-muted)[Dokončená posouzení zatím]
          #v(2pt)
          #text(size: 20pt, weight: "bold", fill: c-accent)[#str(d.completedCount)]
        ],
        text(size: 9pt, fill: c-muted)[
          Podrobné souhrnné výsledky, doporučení podle DigComp 3.0 a přehled pracovišť se zpřístupní automaticky po skončení průzkumu (#d.round.endDateFormatted), aby z průběžných čísel nešlo poznat jednotlivce.
        ],
      )
    ] else [
      #text(size: 9.5pt)[
        Průzkum je připravený. Zaměstnanci se budou moci přihlásit kódem *#d.round.code* od *#d.round.startDateFormatted* do *#d.round.endDateFormatted* včetně.
      ]
    ]
  ]
]

// ── MODE B: ENDED ROUND (MANAGEMENT REPORT) ─────────────────────────────────
#if d.mode == "ended" [
  #if d.suppressed [
    #v(14pt)
    #card(fill: c-att-soft, stroke-col: c-att, inset: 15pt)[
      #text(size: 11pt, weight: "bold", fill: c-att)[
        #d.deviceLabel: průzkum #d.deviceOn dokončilo méně než #str(d.minGroupSize) lidí
      ]
      #v(4pt)
      #text(size: 9.5pt, fill: c-ink)[
        Kvůli ochraně soukromí zaměstnanců souhrnné výsledky tohoto průzkumu nezobrazujeme ani neexportujeme. Přesný počet účastníků pod touto hranicí se rovněž neuvádí.
      ]
    ]
  ] else [
    // 1. KPI Summary Row
    #v(10pt)
    #grid(
      columns: (1fr, 1fr, 1fr, 1fr),
      column-gutter: 8pt,
      ..d.kpis.map(k => card(inset: (x: 10pt, y: 9pt))[
        #text(size: 7.8pt, fill: c-muted)[#k.label]
        #v(3pt)
        #text(size: 16pt, weight: "bold", fill: c-ink)[#k.value]
        #if k.note != none [
          #v(2.5pt)
          #text(size: 7.3pt, fill: c-muted)[#k.note]
        ]
      ]),
    )

    // 2. Executive Overview of the 5 DigComp Areas + Hospital Stage Ladder (fills Page 1 cleanly!)
    #section-heading("Přehled pěti oblastí DigComp 3.0", intro: d.areasIntro)

    #card(inset: 0pt)[
      #table(
        columns: if d.beforeName != none { (1.5fr, 1.6fr, auto, auto) } else { (1.6fr, 1.8fr, auto) },
        stroke: (x, y) => if y == 0 { (bottom: 0.75pt + c-line) } else { (top: 0.5pt + c-line) },
        inset: (x: 10pt, y: 6.5pt),
        align: (col, _) => if col >= 2 { right + horizon } else { left + horizon },
        table.header(
          [#text(size: 7.8pt, weight: "bold", fill: c-muted)[Oblast dovedností]],
          [#text(size: 7.8pt, weight: "bold", fill: c-muted)[Podíl lidí, kterým pomůže podpora]],
          [#text(size: 7.8pt, weight: "bold", fill: c-muted)[Nyní]],
          ..(if d.beforeName != none { ([#text(size: 7.8pt, weight: "bold", fill: c-muted)[Minule (#d.beforeName)]],) } else { () }),
        ),
        ..d.areas.map(a => (
          [#text(size: 9pt, weight: "bold")[#a.nameCs]],
          meter(a.pct, height: 6pt),
          [#text(size: 9.2pt, weight: "bold")[#a.pctLabel]],
          ..(if d.beforeName != none { ([#text(size: 8.5pt, fill: c-muted)[#a.prevLabel]],) } else { () }),
        )).flatten(),
      )
    ]

    #if d.stageLadder != none [
      #v(7pt)
      #card(inset: 9pt)[
        #grid(
          columns: (1fr, auto),
          column-gutter: 8pt,
          align: (left + horizon, right + horizon),
          [
            #text(size: 9pt, weight: "bold")[Odhad stupně připravenosti nemocnice (model inspirovaný EMRAM): ]
            #text(size: 9pt, weight: "bold", fill: c-accent)[Stupeň #str(d.stageLadder.current) — #d.stageLadder.currentName]
          ],
          pill("kvalifikovaný odhad", bg: c-att-soft, fg: c-att),
        )
        #v(5pt)
        #grid(
          columns: (1fr, 1fr, 1fr, 1fr, 1fr, 1fr, 1fr, 1fr),
          column-gutter: 4pt,
          ..d.stageLadder.steps.map(s => box(
            width: 100%,
            height: 38pt,
            fill: if s.reached { c-accent } else { c-canvas },
            stroke: if s.isCurrent { 1.5pt + c-ink } else { 0.5pt + c-line },
            radius: 6pt,
            inset: (x: 4.5pt, y: 4pt),
          )[
            #text(size: 9.5pt, weight: "bold", fill: if s.reached { c-surface } else { c-muted })[#str(s.id)]
            #if s.isCurrent [
              #h(2pt)
              #text(size: 6pt, weight: "bold", fill: c-surface)[NYNÍ]
            ]
            #v(1.5pt)
            #text(size: 6.5pt, fill: if s.reached { c-surface } else { c-muted })[#s.nameCs]
          ]),
        )
      ]
    ]

    // 3. Na co se zaměřit (DigComp 3.0 priorities)
    #section-heading("Na co se zaměřit", intro: d.targetLevelNote)

    #block(
      width: 100%,
      fill: c-accent-soft,
      stroke: 0.75pt + c-accent,
      radius: 8pt,
      inset: (x: 11pt, y: 8pt),
    )[
      #text(size: 9.5pt, weight: "bold", fill: c-ink)[#d.focusBannerBold]
      #if d.focusBannerRest != none [ #text(size: 9.2pt, fill: c-ink)[ #d.focusBannerRest] ]
    ]

    #if d.prerequisites != none [
      #v(6pt)
      #card(fill: c-att-soft, stroke-col: c-att, inset: 10pt)[
        #grid(
          columns: (1fr, auto),
          column-gutter: 8pt,
          align: (left + horizon, right + horizon),
          text(size: 10pt, weight: "bold", fill: c-ink)[Nejdřív základy: osobní úvod k počítači],
          pill(d.prerequisites.countLabel, bg: c-surface, fg: c-att, border: c-att),
        )
        #v(3.5pt)
        #text(size: 8.5pt, fill: c-ink)[
          Neprošli úvodním vyzkoušením s myší, takže se k úlohám nedostali a podíly v oblastech o nich nic neříkají. #d.prerequisites.textCs (#d.prerequisites.ref)
        ]
        #v(3.5pt)
        #for act in d.prerequisites.actions [
          #block(spacing: 2.5pt)[• #text(size: 8.5pt)[#act]]
        ]
      ]
    ]

    #if d.focusPoints.len() > 0 [
      #v(6pt)
      #for p in d.focusPoints [
        #card(inset: 10.5pt)[
          #grid(
            columns: (1fr, auto),
            column-gutter: 8pt,
            align: (left + horizon, right + horizon),
            [
              #text(size: 10.5pt, weight: "bold", fill: c-muted)[#str(p.order). ]
              #text(size: 11pt, weight: "bold", fill: c-ink)[#p.nameCs]
            ],
            if p.priority == "high" {
              pill(p.priorityLabel, bg: c-att-soft, fg: c-att, border: c-att)
            } else {
              pill(p.priorityLabel, bg: c-accent-soft, fg: c-accent, border: c-accent)
            },
          )
          #v(4pt)
          #grid(
            columns: (auto, 1fr),
            column-gutter: 10pt,
            align: (left + horizon, left + horizon),
            [
              #text(size: 14pt, weight: "bold", fill: c-ink)[#str(p.pct) %]
              #text(size: 8.3pt, fill: c-muted)[ lidí potřebuje podporu]
            ],
            meter(
              p.pct,
              height: 6pt,
              track: if p.priority == "high" { c-att-soft } else { c-accent-soft },
              fill-col: if p.priority == "high" { c-att } else { c-accent },
            ),
          )
          #v(3.5pt)
          #text(size: 8.6pt, fill: c-muted)[#p.whyCs]

          #if p.signals.len() > 0 [
            #v(4.5pt)
            #block(fill: c-canvas, radius: 6pt, inset: (x: 8pt, y: 5.5pt), width: 100%)[
              #for s in p.signals [
                #block(spacing: 2.8pt)[
                  #text(size: 8.3pt, weight: "bold")[#s.label: ]
                  #text(size: 8.3pt)[#s.value]
                ]
              ]
            ]
          ]

          #v(5.5pt)
          #grid(
            columns: (1fr, 1fr),
            column-gutter: 12pt,
            [
              #text(size: 8.5pt, weight: "bold", fill: c-ink)[Co má zvládat (DigComp 3.0)]
              #v(2.5pt)
              #for t in p.targets [
                #block(spacing: 3pt)[
                  #box(fill: c-canvas, radius: 3pt, inset: (x: 4pt, y: 1.5pt), baseline: 15%)[
                    #text(font: "DejaVu Sans Mono", size: 6.8pt, fill: c-muted)[#t.ref]
                  ]
                  #h(3pt)
                  #text(size: 8.1pt)[#t.textCs]
                ]
              ]
            ],
            [
              #text(size: 8.5pt, weight: "bold", fill: c-ink)[Doporučené kroky]
              #v(2.5pt)
              #for (idx, a) in p.actions.enumerate() [
                #block(spacing: 3pt)[
                  #text(size: 8.1pt, weight: "bold", fill: c-accent)[#str(idx + 1). ]
                  #text(size: 8.1pt)[#a]
                ]
              ]
            ],
          )
        ]
        #v(5pt)
      ]
    ]

    #if d.strengths != none [
      #card(fill: c-ok-soft, stroke-col: c-ok, inset: 10pt)[
        #text(size: 9.2pt, weight: "bold", fill: c-ok)[Na čem stavět: ]
        #text(size: 8.8pt, fill: c-ink)[#d.strengths.summary]
        #v(2.5pt)
        #text(size: 8.1pt, fill: c-muted)[#d.strengths.note]
      ]
    ]

    // 4. Pracoviště (Heatmap Table)
    #section-heading(
      "Přehled po pracovištích",
      intro: "Podíl lidí, kterým pomůže kurz nebo podpora (čím méně, tím lépe; tmavší podbarvení = větší potřeba podpory). Pracoviště s méně než " + str(d.minGroupSize) + " odpověďmi jsou skryta.",
    )

    #if d.workplaces.len() == 0 [
      #card[#text(fill: c-muted)[V tomto průzkumu nejsou u pracovišť žádné odpovědi.]]
    ] else [
      #block(
        width: 100%,
        stroke: 0.75pt + c-line,
        radius: 10pt,
        clip: true,
        breakable: d.workplaces.len() > 12,
      )[
        #table(
          columns: (1.7fr, auto, auto, 1fr, 1fr, 1fr, 1fr, 1fr),
          stroke: (x, y) => (
            top: if y == 0 { none } else { 0.5pt + c-line },
            left: if x >= 3 { 0.4pt + c-line } else { none },
          ),
          inset: (x: 6pt, y: 5.8pt),
          align: (col, _) => if col == 0 { left + horizon } else if col == 2 { center + horizon } else { right + horizon },
          fill: (col, row) => {
            if row == 0 { return c-canvas }
            let w = d.workplaces.at(row - 1)
            if w.suppressed or col < 3 { return c-surface }
            tint-for(w.areas.at(col - 3).pct)
          },
          table.header(
            [#text(size: 7.5pt, weight: "bold", fill: c-muted)[Pracoviště]],
            [#text(size: 7.5pt, weight: "bold", fill: c-muted)[Lidí]],
            [#text(size: 7.5pt, weight: "bold", fill: c-muted)[Stupeň\*]],
            [#text(size: 7.5pt, weight: "bold", fill: c-muted)[Informace]],
            [#text(size: 7.5pt, weight: "bold", fill: c-muted)[Komunikace]],
            [#text(size: 7.5pt, weight: "bold", fill: c-muted)[Dokumenty]],
            [#text(size: 7.5pt, weight: "bold", fill: c-muted)[Bezpečnost]],
            [#text(size: 7.5pt, weight: "bold", fill: c-muted)[Problémy]],
          ),
          ..d.workplaces.map(w => {
            if w.suppressed {
              (
                [#text(size: 8.5pt, weight: "bold")[#w.name]],
                table.cell(colspan: 7, align: right + horizon)[
                  #text(size: 8pt, style: "italic", fill: c-muted)[Méně než #str(d.minGroupSize) odpovědí, skryto]
                ],
              )
            } else {
              (
                [#text(size: 8.5pt, weight: "bold")[#w.name]],
                [#text(size: 8.5pt)[#str(w.respondents)]],
                [#text(size: 8pt, weight: "bold", fill: c-accent)[#w.stageLabel]],
                ..w.areas.map(cell => [#text(size: 8.5pt, weight: if cell.pct != none and cell.pct >= 50 { "bold" } else { "regular" })[#cell.label]]),
              )
            }
          }).flatten(),
        )
      ]
    ]

    #if d.emptyWorkplaces != none [
      #v(4pt)
      #text(size: 8pt, fill: c-muted)[Bez odpovědí: #d.emptyWorkplaces.]
    ]
    #v(2pt)
    #text(size: 7.5pt, fill: c-muted)[
      \* Odhad stupně připravenosti (0–7) podle nejslabší oblasti pracoviště. Slouží orientačně pro plánování podpory.
    ]

    // 5. Zpětná vazba a IT mentoři
    #section-heading(
      "Zpětná vazba k posouzení a IT mentoři",
      intro: "Odpovědi z nepovinného dotazníku po testu nejsou propojené s výsledky ani s pracovištěm. Dotazník je společný pro počítač i telefon.",
    )

    #if d.feedback.suppressed [
      #card[
        #text(size: 9pt, fill: c-muted)[
          Dotazník po testu vyplnilo méně než #str(d.minGroupSize) lidí — kvůli ochraně soukromí odpovědi nezobrazujeme.
        ]
      ]
    ] else [
      #grid(
        columns: (1fr, 1fr),
        column-gutter: 10pt,
        card(height: 138pt)[
          #text(size: 9.2pt, weight: "bold")[Hodnocení srozumitelnosti a přínosu]
          #v(2pt)
          #text(size: 7.8pt, fill: c-muted)[#d.feedback.ratingSummary]
          #v(6pt)
          #if d.feedback.stars != none [
            #for row in d.feedback.stars [
              #grid(
                columns: (34pt, 1fr, 28pt),
                column-gutter: 6pt,
                align: (left + horizon, left + horizon, right + horizon),
                text(size: 8.1pt)[#row.label],
                meter(row.pct, height: 5.5pt, track: c-line),
                text(size: 8.1pt, fill: c-muted)[#str(row.pct) %],
              )
              #v(3pt)
            ]
          ] else [
            #text(size: 8.5pt, fill: c-muted)[Méně než #str(d.minGroupSize) hodnocení hvězdičkami.]
          ]
        ],
        card(height: 138pt)[
          #text(size: 9.2pt, weight: "bold")[Postoj k novému systému (skupina k podpoře)]
          #v(2pt)
          #text(size: 7.8pt, fill: c-muted)[Nepovinná otázka pouze pro skupinu se základní úrovní.]
          #v(6pt)
          #if d.feedback.feelings != none [
            #for row in d.feedback.feelings [
              #grid(
                columns: (86pt, 1fr, 28pt),
                column-gutter: 6pt,
                align: (left + horizon, left + horizon, right + horizon),
                text(size: 8.1pt)[#row.label],
                meter(row.pct, height: 5.5pt, track: c-line),
                text(size: 8.1pt, fill: c-muted)[#str(row.pct) %],
              )
              #v(3pt)
            ]
          ] else [
            #text(size: 8.5pt, fill: c-muted)[Odpovědělo méně než #str(d.minGroupSize) lidí, proto podíly skrýváme.]
          ]
        ],
      )

      #if d.feedback.comments.len() > 0 [
        #v(7pt)
        #card(breakable: true)[
          #text(size: 9.2pt, weight: "bold")[Vzkazy účastníků (#str(d.feedback.comments.len()))]
          #v(5pt)
          #grid(
            columns: (1fr, 1fr),
            column-gutter: 6pt,
            row-gutter: 5pt,
            ..d.feedback.comments.map(c => block(
              width: 100%,
              fill: c-canvas,
              radius: 6pt,
              inset: (x: 8pt, y: 5.5pt),
              breakable: false,
            )[#text(size: 8.2pt)[„#c“]]),
          )
        ]
      ]
    ]

    #v(7pt)
    #card[
      #text(size: 9.2pt, weight: "bold")[Zájemci o roli IT mentora]
      #v(2pt)
      #text(size: 7.8pt, fill: c-muted)[
        Kolegové, kteří se sami se samostatným souhlasem přihlásili, že chtějí na svém pracovišti pomoct ostatním s přechodem na nový systém (údaj není propojen s jejich výsledky).
      ]
      #v(5pt)
      #if d.mentors.len() > 0 [
        #table(
          columns: (1.2fr, 1.5fr, 1.3fr),
          stroke: (x, y) => if y == 0 { (bottom: 0.75pt + c-line) } else { (top: 0.5pt + c-line) },
          inset: (x: 6pt, y: 4.5pt),
          align: left + horizon,
          table.header(
            [#text(size: 7.6pt, weight: "bold", fill: c-muted)[Jméno]],
            [#text(size: 7.6pt, weight: "bold", fill: c-muted)[Pracoviště]],
            [#text(size: 7.6pt, weight: "bold", fill: c-muted)[Kontakt]],
          ),
          ..d.mentors.map(m => (
            [#text(size: 8.3pt, weight: "bold")[#m.name]#if m.verified [ \ #text(size: 7pt, fill: c-muted)[Ověřeno účtem Microsoft]]],
            [#text(size: 8.3pt)[#m.workplace]],
            [#text(size: 8.3pt, fill: if m.contact != none { c-accent } else { c-muted })[
              #if m.contact != none { m.contact } else { "neuveden" }
            ]],
          )).flatten(),
        )
      ] else [
        #text(size: 8.5pt, fill: c-muted)[V tomto průzkumu se nikdo nepřihlásil.]
      ]
    ]

    // 6. Methodology & Compliance Footer Note
    #v(7pt)
    #block(fill: c-canvas, radius: 8pt, inset: (x: 10pt, y: 7pt), width: 100%, breakable: false)[
      #text(size: 7.3pt, fill: c-muted)[
        *Metodika a soulad s předpisy:* Posouzení vychází z evropského rámce digitálních dovedností DigComp 3.0 (Cosgrove & Cachia, Evropská komise — JRC, 2025, licence CC BY 4.0; kap. 1.6 a Tabulka 3). Hlavní prioritou jsou oblasti, kde podporu potřebuje aspoň #str(d.focusHighPct) % lidí, doporučené od #str(d.focusMediumPct) %. Připravenost lidí (stupně 0–7) je orientační model podle vzoru žebříčku HIMSS EMRAM; měří dovednosti zaměstnanců, ne digitalizaci nemocnice, a nejde o oficiální hodnocení HIMSS. Zpráva obsahuje výhradně agregovaná data skupin od #str(d.minGroupSize) osob výše (GDPR čl. 5 a 88), bez automatizovaného rozhodování (GDPR čl. 22, AI Act).
      ]
    ]
  ]
]
