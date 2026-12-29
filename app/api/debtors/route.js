import { debtorsSummary } from "../../../lib/book";

export async function GET() {
  try {
    return Response.json({ ok: true, debtors: await debtorsSummary() });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
