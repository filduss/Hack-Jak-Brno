// Authenticated PDF export & print endpoint for a survey round.
// Privacy: checks admin cookie first; returns only aggregated, MIN_GROUP_SIZE-suppressed data.
import type { NextRequest } from "next/server";
import { isAdmin } from "@/lib/admin";
import { parseDevice } from "@/lib/devices";
import { generateRoundPdfById, roundPdfFilenames } from "@/lib/pdf/round-pdf";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) {
    return new Response("Přihlaste se heslem pro správce.", {
      status: 401,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "private, no-store" },
    });
  }

  const { id } = await context.params;
  const device = parseDevice(request.nextUrl.searchParams.get("device") ?? undefined);
  const generated = await generateRoundPdfById(id, device);
  if (!generated) {
    return new Response("Průzkum nebyl nalezen.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "private, no-store" },
    });
  }

  const download = request.nextUrl.searchParams.get("download") === "1";
  const reportDevice = generated.round.status === "ended" ? device : undefined;
  const { ascii, utf8 } = roundPdfFilenames(generated.round.name, reportDevice);
  const disposition = `${download ? "attachment" : "inline"}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(utf8)}`;

  return new Response(new Uint8Array(generated.pdf), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": disposition,
      "Content-Length": String(generated.pdf.byteLength),
      "Cache-Control": "private, no-store",
    },
  });
}
