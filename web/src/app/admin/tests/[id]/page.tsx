import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATALOGUE } from "@/assessment/tests/catalogue";
import { isAdmin } from "@/lib/admin";
import { AdminLogin, Logout } from "../../parts";
import { TestPlayer } from "./player";

// One test of the admin test lab, full screen, with the hidden points above it. Nothing is stored.

export const metadata: Metadata = { title: "Zkušební test · Správa · Myška" };

const KNOWN_IDS = new Set(["L0-gate", ...CATALOGUE.map((c) => c.id)]);

async function Player({ params, searchParams }: PageProps<"/admin/tests/[id]">) {
  if (!(await isAdmin())) return <AdminLogin />;
  const { id } = await params;
  if (!KNOWN_IDS.has(id)) notFound();
  const sp = await searchParams;
  const role = typeof sp.role === "string" ? sp.role : undefined;
  const layout = typeof sp.layout === "string" ? sp.layout : undefined;
  return <TestPlayer key={id} testId={id} initialRole={role} initialLayout={layout} logout={<Logout />} />;
}

export default function TestPlayerPage(props: PageProps<"/admin/tests/[id]">) {
  return (
    <Suspense>
      <Player {...props} />
    </Suspense>
  );
}
