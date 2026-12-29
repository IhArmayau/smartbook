import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generate(contents, models = ["gemini-3.5-flash", "gemini-3.5-flash-lite"]) {
  let lastError;
  for (const model of models) {
    try {
      const res = await ai.models.generateContent({
        model,
        contents,
        config: { temperature: 0 },
      });
      return res.text;
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError;
}

export async function embed(texts, taskType) {
  if (!texts.length) return null;
  try {
    const res = await ai.models.embedContent({
      model: "gemini-embedding-001",
      contents: texts,
      config: { taskType, outputDimensionality: 768 },
    });
    return res.embeddings.map((e) => e.values);
  } catch {
    return null;
  }
}

export function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return na && nb ? dot / (Math.sqrt(na) * Math.sqrt(nb)) : 0;
}
