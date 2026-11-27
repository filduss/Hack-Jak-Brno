import type { VariantData } from "./score";

export const TODAY = "27. 11. 2026";

export const VARIANTS: VariantData[] = [
  {
    folder: "NIS – podklady ke školení",
    brief: "Ahoj, nasdílej prosím složku ‚NIS – podklady ke školení‘: lékaři ať ji můžou upravovat, sestry jen číst a komentovat, dodavatel jen číst, a to do konce prosince. Nikdo jiný ne.",
    groups: [
      { id: "doc", label: "Lékaři INT-A", external: false },
      { id: "nur", label: "Sestry INT-A", external: false },
      { id: "ven", label: "Dodavatel NIS (ext.)", external: true },
    ],
    initial: { perms: { doc: "view", nur: "edit", ven: "edit" }, expiry: { ven: "none" }, publicLink: true },
    key: { perms: { doc: "edit", nur: "comment", ven: "view" }, expiry: { ven: "month" } },
  },
  {
    folder: "Migrace dat – kontrolní seznamy",
    brief: "Prosím nasdílej ‚Migrace dat – kontrolní seznamy‘: sestry upravují, lékaři jen čtou, dodavatel může komentovat do konce ledna. Veřejný odkaz ne.",
    groups: [
      { id: "nur", label: "Sestry INT-A", external: false },
      { id: "doc", label: "Lékaři INT-A", external: false },
      { id: "ven", label: "Dodavatel NIS (ext.)", external: true },
    ],
    initial: { perms: { nur: "view", doc: "edit", ven: "edit" }, expiry: { ven: "none" }, publicLink: true },
    key: { perms: { nur: "edit", doc: "view", ven: "comment" }, expiry: { ven: "nextMonth" } },
  },
  {
    folder: "Testovací scénáře NIS",
    brief: "Složku ‚Testovací scénáře NIS‘ prosím: vedoucí oddělení a IT upravují, dodavatel jen čte na 30 dní, ostatní zaměstnanci nic.",
    groups: [
      { id: "head", label: "Vedoucí oddělení", external: false },
      { id: "it", label: "IT oddělení", external: false },
      { id: "all", label: "Všichni zaměstnanci", external: false },
      { id: "ven", label: "Dodavatel NIS (ext.)", external: true },
    ],
    initial: { perms: { head: "view", it: "edit", all: "view", ven: "edit" }, expiry: { ven: "none" }, publicLink: true },
    key: { perms: { head: "edit", it: "edit", all: "none", ven: "view" }, expiry: { ven: "30d" } },
  },
];
