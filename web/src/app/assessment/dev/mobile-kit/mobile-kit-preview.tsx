"use client";
// Kitchen-sink dev preview of all mock-mobile components across 360×640, 390×844, and 430×932 phone boxes.
import Link from "next/link";
import { useState } from "react";
import {
  ActionSheet,
  AppBar,
  AppBody,
  BottomBar,
  BottomSheet,
  ChatBubble,
  ChatComposer,
  ChatThread,
  CheckRow,
  Chip,
  FileRowMobile,
  IconButton,
  ListRow,
  MailRead,
  MobileApp,
  MobileInput,
  MoreIcon,
  PrimaryButton,
  SearchField,
  Section,
  Segmented,
  SelectRow,
  StatusStrip,
  SwitchRow,
  Toast,
} from "@/assessment/mock-mobile";

const SIZES = [
  { label: "360×640", width: 360, height: 640 },
  { label: "390×844", width: 390, height: 844 },
  { label: "430×932", width: 430, height: 932 },
] as const;

export function MobileKitPreview() {
  const [tab, setTab] = useState("settings");
  const [sw, setSw] = useState(true);
  const [sel, setSel] = useState("invited");
  const [chk, setChk] = useState(true);
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [toast, setToast] = useState(false);

  if (process.env.NODE_ENV === "production") return <p>Not available</p>;

  return (
    <div className="mx-auto max-w-[1400px] p-6">
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <h1 className="text-2xl font-semibold">Mobile kit preview</h1>
        <div className="flex gap-2">
          <button type="button" className="min-h-11 rounded border border-line-strong bg-surface px-3 text-sm" onClick={() => setSheetOpen(true)}>
            Otevřít BottomSheet
          </button>
          <button type="button" className="min-h-11 rounded border border-line-strong bg-surface px-3 text-sm" onClick={() => setActionsOpen(true)}>
            Otevřít ActionSheet
          </button>
          <button type="button" className="min-h-11 rounded border border-line-strong bg-surface px-3 text-sm" onClick={() => setToast((t) => !t)}>
            Přepnout Toast
          </button>
        </div>
        <Link className="ml-auto text-accent underline" href="/assessment/dev">
          ← Sandbox testů
        </Link>
      </div>

      <div className="flex flex-wrap items-start gap-6">
        {SIZES.map((s) => (
          <div key={s.label}>
            <p className="mb-2 text-sm font-semibold text-ink-muted">{s.label}</p>
            <div style={{ width: s.width, height: s.height }} className="overflow-hidden rounded-[28px] border-8 border-slate-800 bg-white shadow-lg">
              <MobileApp>
                <StatusStrip wifi="FN-ZAMESTNANCI" onTap={() => setSheetOpen(true)} />
                <AppBar
                  title="Ukázka aplikace"
                  subtitle="Interní oddělení"
                  onBack={() => {}}
                  actions={<IconButton label="Další možnosti" icon={<MoreIcon />} onClick={() => setActionsOpen(true)} />}
                />
                <Segmented
                  value={tab}
                  onChange={setTab}
                  options={[
                    { value: "settings", label: "Nastavení" },
                    { value: "chat", label: "Zprávy" },
                    { value: "mail", label: "Pošta" },
                  ]}
                />
                {tab === "settings" && (
                  <>
                    <AppBody>
                      <div className="space-y-2 p-4">
                        <SearchField value={q} onChange={setQ} placeholder="Hledat dokument…" />
                        <div className="flex flex-wrap gap-2">
                          <Chip label="Stav: Platný" selected hasMenu onClick={() => {}} />
                          <Chip label="jan.novak@fnbrno.cz" onRemove={() => {}} />
                        </div>
                      </div>
                      <Section title="Soubory">
                        <FileRowMobile
                          name="Vysledky_krev_Horak.pdf"
                          kind="pdf"
                          meta="Dnes · 420 kB"
                          trailing={<IconButton label="Možnosti" icon={<MoreIcon />} onClick={() => setActionsOpen(true)} />}
                        />
                      </Section>
                      <Section title="Zabezpečení">
                        <SwitchRow label="Čekárna" description="Schvalovat vstup hostů" checked={sw} onChange={setSw} />
                        <SelectRow
                          label="Přístup přes odkaz"
                          value={sel}
                          onChange={setSel}
                          options={[
                            { value: "anyone", label: "Kdokoli s odkazem", note: "Méně bezpečné" },
                            { value: "invited", label: "Pouze pozvaní", note: "Doporučeno" },
                          ]}
                        />
                        <CheckRow label="Odmítnout přihlášení" checked={chk} onChange={setChk} />
                      </Section>
                      <div className="p-4">
                        <MobileInput label="Předmět" value="Výsledky" onChange={() => {}} />
                      </div>
                    </AppBody>
                    <BottomBar>
                      <PrimaryButton onClick={() => setToast(true)}>Uložit</PrimaryButton>
                    </BottomBar>
                  </>
                )}
                {tab === "chat" && (
                  <>
                    <AppBody>
                      <ChatThread>
                        <ChatBubble from="Marie Dvořáková" time="10:40" text="Ahoj, pošleš mi prosím rozpis služeb?" />
                        <ChatBubble mine from="Já" time="10:41" attachment="Rozpis_sluzeb_prosinec.xlsx" />
                      </ChatThread>
                    </AppBody>
                    <ChatComposer
                      value={msg}
                      onChange={setMsg}
                      attachments={[{ id: "1", name: "Rozpis.xlsx" }]}
                      onAttachClick={() => setSheetOpen(true)}
                      onRemoveAttachment={() => {}}
                      onSend={() => setToast(true)}
                    />
                  </>
                )}
                {tab === "mail" && (
                  <MailRead
                    message={{
                      id: "m1",
                      fromName: "Projekt NIS",
                      fromAddress: "projekt-nis@fnbrno.cz",
                      to: "Vy",
                      subject: "Pozvánka na školení NIS",
                      date: "dnes 7:30",
                      body: <p>Školení pro vaše oddělení proběhne 4. 12. v učebně 2.</p>,
                      attachments: [{ id: "a1", name: "Program.pdf" }],
                    }}
                    footer={
                      <BottomBar>
                        <ListRow title="Otevřít program" onClick={() => {}} />
                      </BottomBar>
                    }
                  />
                )}
                <Toast show={toast} text="Uloženo" />
                <BottomSheet open={sheetOpen} title="Ukázkový list" onClose={() => setSheetOpen(false)}>
                  <div className="space-y-3 p-4">
                    <p className="text-base">Obsah spodního panelu uvnitř aplikace.</p>
                    <PrimaryButton onClick={() => setSheetOpen(false)}>Zavřít</PrimaryButton>
                  </div>
                </BottomSheet>
                <ActionSheet
                  open={actionsOpen}
                  title="Soubor"
                  onClose={() => setActionsOpen(false)}
                  onAction={() => setToast(true)}
                  actions={[
                    { id: "move", label: "Přesunout do…" },
                    { id: "del", label: "Smazat", tone: "danger" },
                  ]}
                />
              </MobileApp>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
