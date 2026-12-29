import { supabase } from "../../../lib/supabase";
import { generate, embed, cosine } from "../../../lib/gemini";
import { debtorsSummary } from "../../../lib/book";

export async function POST(req) {
  try {
    const { question } = await req.json();
    if (!question?.trim()) return Response.json({ error: "No question" }, { status: 400 });

    const { data, error } = await supabase.from("chunks")
      .select("text, embedding, created").eq("cancelled", 0);
    if (error) throw error;

    let records = data.slice(-30);
    const qv = await embed([question], "RETRIEVAL_QUERY");
    if (qv && data.some((r) => r.embedding)) {
      records = data.filter((r) => r.embedding)
        .map((r) => ({ ...r, score: cosine(qv[0], typeof r.embedding === "string" ? JSON.parse(r.embedding) : r.embedding) }))
        .sort((a, b) => b.score - a.score).slice(0, 30);
    }

    const debtors = await debtorsSummary();
    const answer = await generate(`You are SmartBook, a shop record assistant. Answer only from records below. Be short and clear. Use ₦ for money. If not found, say so.
Today: ${new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" })}

DEBTORS SUMMARY: ${JSON.stringify(debtors)}
RECORDS:
${records.map((r) => `- ${r.text}`).join("\n")}

Question: ${question}`);

    return Response.json({ ok: true, answer });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
