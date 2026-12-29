"use client";
import { useState, useEffect } from "react";

export default function Home() {
  const [tab, setTab] = useState("add");
  const [text, setText] = useState("");
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState("");
  const [debtors, setDebtors] = useState([]);
  const [busy, setBusy] = useState(false);

  async function loadDebtors() {
    const r = await fetch("/api/debtors");
    const d = await r.json();
    setDebtors(d.debtors || []);
  }
  useEffect(() => { if (tab === "debtors") loadDebtors(); }, [tab]);

  async function send(url, body) {
    setBusy(true); setResult("Working...");
    try {
      const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const d = await r.json();
      setResult(d.answer || (d.records ? "✅ Saved:\n" + d.records.join("\n") : d.error || "Done"));
    } catch (e) { setResult("Error: " + e.message); }
    setBusy(false);
  }

  async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setBusy(true); setResult("Reading page...");
    const form = new FormData(); form.append("file", file);
    try {
      const r = await fetch("/api/upload", { method: "POST", body: form });
      const d = await r.json();
      setResult(d.records ? "✅ Saved:\n" + d.records.join("\n") : d.error);
    } catch (err) { setResult("Error: " + err.message); }
    setBusy(false);
  }

  const btn = (t, label) => (
    <button onClick={() => setTab(t)} style={{ flex: 1, padding: 12, border: 0, borderRadius: 10, background: tab === t ? "#16a34a" : "#e5e7eb", color: tab === t ? "#fff" : "#111", fontWeight: 700 }}>{label}</button>
  );

  return (
    <main style={{ maxWidth: 520, margin: "0 auto", padding: 16, fontFamily: "sans-serif" }}>
      <h1>📒 SmartBook</h1>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {btn("add", "➕ Add")}{btn("ask", "🤖 Ask")}{btn("debtors", "💰 Debtors")}
      </div>

      {tab === "add" && <>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} placeholder="e.g. Musa loan 5000, Aisha paid 2000" style={{ width: "100%", padding: 12, borderRadius: 10, boxSizing: "border-box" }} />
        <button disabled={busy} onClick={() => send("/api/add-text", { text })} style={{ width: "100%", padding: 14, marginTop: 10, background: "#16a34a", color: "#fff", border: 0, borderRadius: 10, fontWeight: 700 }}>Save Record</button>
        <label style={{ display: "block", textAlign: "center", padding: 14, marginTop: 10, background: "#111", color: "#fff", borderRadius: 10, fontWeight: 700 }}>
          📷 Upload Book Page
          <input type="file" accept="image/*,.pdf" onChange={upload} style={{ display: "none" }} />
        </label>
      </>}

      {tab === "ask" && <>
        <textarea value={question} onChange={(e) => setQuestion(e.target.value)} rows={3} placeholder="e.g. Who owes me money?" style={{ width: "100%", padding: 12, borderRadius: 10, boxSizing: "border-box" }} />
        <button disabled={busy} onClick={() => send("/api/ask", { question })} style={{ width: "100%", padding: 14, marginTop: 10, background: "#16a34a", color: "#fff", border: 0, borderRadius: 10, fontWeight: 700 }}>Ask</button>
      </>}

      {tab === "debtors" && debtors.map((d, i) => (
        <div key={i} style={{ padding: 12, border: "1px solid #ddd", borderRadius: 10, marginBottom: 8 }}>
          <b>{d.name}</b> — owes ₦{d.balance.toLocaleString()}
          <div style={{ color: "#666", fontSize: 13 }}>Loan ₦{d.loan.toLocaleString()} · Paid ₦{d.paid.toLocaleString()} · Last {d.last}</div>
        </div>
      ))}

      {result && <pre style={{ whiteSpace: "pre-wrap", background: "#f3f4f6", padding: 14, borderRadius: 10, marginTop: 16 }}>{result}</pre>}
    </main>
  );
}
