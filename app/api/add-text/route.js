import { chunkText, saveChunks } from "../../../lib/book";
import { generate } from "../../../lib/gemini";

export async function POST(req) {
  try {
    const { text } = await req.json();
    if (!text?.trim()) return Response.json({ error: "No text" }, { status: 400 });

    const clean = await generate(`Rewrite this shop note into clear record lines.
Use format: Name loan ₦amount on YYYY-MM-DD / Name paid ₦amount on YYYY-MM-DD / or a clear note line.
Keep names and amounts exactly. One record per line. No extra words.
Today is ${new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" })}.
Note: ${text}`);

    const chunks = chunkText(clean);
    const saved = await saveChunks("text-note", chunks);
    return Response.json({ ok: true, saved, records: chunks });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
