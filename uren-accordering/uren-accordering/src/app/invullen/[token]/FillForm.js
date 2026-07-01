"use client";

import { useMemo, useState } from "react";

export default function FillForm({
  token,
  label,
  initial,
  note: initialNote,
  days,
  alreadySubmitted,
  status,
  decisionNote,
}) {
  const [hours, setHours] = useState(initial);
  const [note, setNote] = useState(initialNote || "");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(null);

  const total = useMemo(
    () =>
      Object.values(hours).reduce((s, v) => {
        const n = Number(v);
        return s + (Number.isFinite(n) ? n : 0);
      }, 0),
    [hours]
  );

  function setDay(key, value) {
    setHours((h) => ({ ...h, [key]: value }));
  }

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const payload = { note };
      for (const d of days) payload[d.key] = Number(hours[d.key]) || 0;
      const res = await fetch(`/api/timesheet/${token}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Er ging iets mis.");
      } else {
        setDone(true);
      }
    } catch {
      setError("Er ging iets mis. Probeer het opnieuw.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="card center">
        <div className="badge submitted" style={{ marginBottom: 12 }}>
          Ingediend
        </div>
        <h2 style={{ marginBottom: 8 }}>Bedankt, je uren zijn ingediend.</h2>
        <p className="muted" style={{ margin: 0 }}>
          Je leidinggevende heeft een mail gekregen om ze te accorderen. Je hoort
          het zodra er een besluit is.
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      {status === "rejected" && (
        <div className="notice warn">
          Je vorige inzending is afgekeurd
          {decisionNote ? `: "${decisionNote}"` : ""}. Pas je uren aan en dien
          opnieuw in.
        </div>
      )}
      {alreadySubmitted && status === "submitted" && (
        <div className="notice info">
          Je hebt deze week al ingediend. Opnieuw indienen overschrijft de vorige
          waarden.
        </div>
      )}

      <h2>{label}</h2>

      <div className="weekgrid">
        {days.map((d) => (
          <div className={`day ${d.weekend ? "weekend" : ""}`} key={d.key}>
            <div className="dow">{d.label}</div>
            <div className="date">{d.date}</div>
            <input
              type="number"
              min="0"
              max="24"
              step="0.25"
              inputMode="decimal"
              value={hours[d.key] ?? 0}
              onChange={(e) => setDay(d.key, e.target.value)}
              aria-label={`Uren ${d.label}`}
            />
          </div>
        ))}
      </div>

      <div className="totalbar">
        <span className="label">Totaal deze week</span>
        <span className="value">{total} uur</span>
      </div>

      <div className="field" style={{ marginTop: 20 }}>
        <label>Opmerking (optioneel)</label>
        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Bijv. dinsdag vrij genomen"
        />
      </div>

      {error && <p className="notice err">{error}</p>}

      <button className="btn block" onClick={submit} disabled={busy}>
        {busy ? "Bezig…" : "Uren indienen"}
      </button>
    </div>
  );
}
