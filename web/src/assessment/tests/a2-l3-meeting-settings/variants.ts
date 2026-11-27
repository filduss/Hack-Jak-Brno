import type { VariantData } from "./score";

export const VARIANTS: VariantData[] = [
  {
    title: "Případová konference – pacient z pokoje 8",
    participants: [
      { id: "p1", label: "MUDr. Petr Malý", external: false, mustRemove: false },
      { id: "p2", label: "Bc. Jana Svobodová", external: false, mustRemove: false },
      { id: "p3", label: "petr.maly.soukromy@email.example", external: true, mustRemove: true },
    ],
    initial: { link: "anyone", recording: true, ai: "on", lobby: false },
  },
  {
    title: "Multidisciplinární tým – dětský pacient",
    participants: [
      { id: "p1", label: "MUDr. Petr Malý", external: false, mustRemove: false },
      { id: "p2", label: "Mgr. Eva Králová", external: false, mustRemove: false },
      { id: "p3", label: "obchod@lekarna-plus.example", external: true, mustRemove: true },
    ],
    initial: { link: "anyone", recording: false, ai: "on", lobby: false },
  },
  {
    title: "Rozbor komplikací – morbidity a mortality",
    participants: [
      { id: "p1", label: "Bc. Jana Svobodová", external: false, mustRemove: false },
      { id: "p2", label: "bývalý kolega – karel.b@email.example", external: true, mustRemove: true },
      { id: "p3", label: "MUDr. Petr Malý", external: false, mustRemove: false },
    ],
    initial: { link: "anyone", recording: true, ai: "consent", lobby: true },
  },
];
