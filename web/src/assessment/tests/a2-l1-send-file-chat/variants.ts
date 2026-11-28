import type { VariantData } from "./score";

export const VARIANTS: VariantData[] = [
  {
    requester: "Marie Dvořáková",
    conversations: ["Marie Dvořáková", "Tým INT-A", "MUDr. Petr Malý"],
    earlier: "Dobré ráno!",
    request: "Ahoj, pošleš mi prosím rozpis služeb na prosinec? Díky!",
    files: [
      { id: "f1", name: "Rozpis_sluzeb_listopad.xlsx", kind: "xlsx", date: "28. 10.", role: "near" },
      { id: "f2", name: "Rozpis_sluzeb_prosinec.xlsx", kind: "xlsx", date: "20. 11.", role: "correct" },
      { id: "f3", name: "Rozpis_sluzeb_prosinec_KONCEPT.xlsx", kind: "xlsx", date: "12. 11.", role: "near" },
      { id: "f4", name: "Dovolene_2026.xlsx", kind: "xlsx", date: "3. 1.", role: "unrelated" },
    ],
    help: "Klikněte na sponku 📎, vyberte ‚Rozpis_sluzeb_prosinec.xlsx‘ a klikněte Odeslat.",
    helpMobile: "Klepněte na sponku, vyberte ‚Rozpis_sluzeb_prosinec.xlsx‘ a pak na šipku Odeslat.",
  },
  {
    requester: "MUDr. Petr Malý",
    conversations: ["MUDr. Petr Malý", "Marie Dvořáková", "Tým INT-A"],
    earlier: "Díky za včerejšek.",
    request: "Můžeš mi poslat zápis z pondělní porady?",
    files: [
      { id: "f1", name: "Zapis_porada_pondeli.docx", kind: "docx", date: "24. 11.", role: "correct" },
      { id: "f2", name: "Zapis_porada_minuly_tyden.docx", kind: "docx", date: "17. 11.", role: "near" },
      { id: "f3", name: "Program_porady.docx", kind: "docx", date: "21. 11.", role: "near" },
      { id: "f4", name: "Foto_nastenka.jpg", kind: "img", date: "24. 11.", role: "unrelated" },
    ],
    help: "Klikněte na sponku 📎, vyberte ‚Zapis_porada_pondeli.docx‘ a klikněte Odeslat.",
    helpMobile: "Klepněte na sponku, vyberte ‚Zapis_porada_pondeli.docx‘ a pak na šipku Odeslat.",
  },
  {
    requester: "Tým INT-A",
    conversations: ["Tým INT-A", "Marie Dvořáková", "MUDr. Petr Malý"],
    earlier: "Marie: Kdo už má hotové školení NIS?",
    request: "Marie: Pošlete sem prosím svůj certifikát ze školení NIS.",
    files: [
      { id: "f1", name: "Pozvanka_skoleni_NIS.pdf", kind: "pdf", date: "2. 11.", role: "near" },
      { id: "f2", name: "Certifikat_BOZP_2024.pdf", kind: "pdf", date: "15. 3.", role: "near" },
      { id: "f3", name: "Certifikat_skoleni_NIS.pdf", kind: "pdf", date: "25. 11.", role: "correct" },
      { id: "f4", name: "Prezentace_NIS.pptx", kind: "docx", date: "25. 11.", role: "unrelated" },
    ],
    help: "Klikněte na sponku 📎, vyberte ‚Certifikat_skoleni_NIS.pdf‘ a klikněte Odeslat.",
    helpMobile: "Klepněte na sponku, vyberte ‚Certifikat_skoleni_NIS.pdf‘ a pak na šipku Odeslat.",
  },
];
