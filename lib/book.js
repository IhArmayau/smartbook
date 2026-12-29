import { supabase } from "./supabase";
import { embed } from "./gemini";

export function today() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
}

export function chunkText(text) {
  const skip = new Set(["RECORDS:", "NOTES:", "NONE", "RECORDS", "NOTES"]);
  const lines = text.split("\n").map((l) => l.trim())
    .filter((l) => l.length > 3 && !skip.has(l.toUpperCase()));
  const chunks = [];
  for (const line of lines) {
    if (line.length <= 500) chunks.push(line);
    else for (let i = 0; i < line.length; i += 450) chunks.push(line.slice(i, i + 500));
  }
  return chunks;
}

export async function saveChunks(filename, chunks) {
  if (!chunks.length) return 0;
  const vectors = await embed(chunks, "RETRIEVAL_DOCUMENT");
  const rows = chunks.map((text, i) => ({
    filename,
    text,
    embedding: vectors ? JSON.stringify(vectors[i]) : null,
    created: today(),
  }));
  const { error } = await supabase.from("chunks").insert(rows);
  if (error) throw error;
  return rows.length;
}

const MONEY_RE = /^(.+?)\s+(loan|paid|payment|bashi|biya)\s+₦?([\d,]+)/i;

export function parseMoney(text) {
  const m = (text || "").match(MONEY_RE);
  if (!m) return null;
  const kind = ["paid", "payment", "biya"].includes(m[2].toLowerCase()) ? "paid" : "loan";
  return { name: m[1].trim(), kind, amount: parseInt(m[3].replace(/,/g, "")) };
}

export async function debtorsSummary() {
  const { data, error } = await supabase.from("chunks")
    .select("text, created").eq("cancelled", 0).order("id");
  if (error) throw error;
  const people = {};
  for (const row of data) {
    const p = parseMoney(row.text);
    if (!p) continue;
    const key = p.name.toLowerCase();
    if (!people[key]) people[key] = { name: p.name, loan: 0, paid: 0, last: row.created };
    people[key][p.kind] += p.amount;
    people[key].last = row.created;
  }
  return Object.values(people)
    .map((d) => ({ ...d, balance: d.loan - d.paid }))
    .sort((a, b) => b.balance - a.balance);
}
