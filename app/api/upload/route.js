import { GoogleGenAI } from "@google/genai";
import { chunkText, saveChunks } from "../../../lib/book";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!file) return Response.json({ error: "No file" }, { status: 400 });

    const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
    const res = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { inlineData: { mimeType: file.type || "image/jpeg", data: base64 } },
        { text: `Read this shop book page. Write every record, one per line.
Format: Name loan ₦amount / Name paid ₦amount / clear note line.
Keep names, amounts, dates exactly as written. No extra words.` },
      ],
      config: { temperature: 0 },
    });

    const chunks = chunkText(res.text);
    const saved = await saveChunks(file.name, chunks);
    return Response.json({ ok: true, saved, records: chunks });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
