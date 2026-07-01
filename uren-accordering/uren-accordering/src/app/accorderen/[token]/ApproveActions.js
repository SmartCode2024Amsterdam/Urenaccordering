"use client";

import { useState } from "react";

export default function ApproveActions({ token }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // 'approved' | 'rejected'
  const [error, setError] = useState(null);

  async function decide(decision) {
    if (decision === "rejected" && !note.trim()) {
      setError("Geef bij afkeuren kort aan waarom.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/timesheet/${token}/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, note }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Er ging iets mis.");
      } else {
        setResult(decision);
      }
    } catch {
      setError("Er ging iets mis. Probeer het opnieuw.");
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    return (
      <div className="card center">
        <div
          className={`badge ${result}`}
          style={{ marginBottom: 12 }}
        >
          {result === "approved" ? "Goedgekeurd" : "Afgekeurd"}
        </div>
        <p className="muted" style={{ margin: 0 }}>
          De medewerker heeft een mail gekregen met de uitslag.
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <h2>Besluit</h2>
      <div className="field">
        <label>Opmerking (verplicht bij afkeuren)</label>
        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Bijv. woensdag klopt niet, graag corrigeren"
        />
      </div>

      {error && <p className="notice err">{error}</p>}

      <div className="row">
        <button
          className="btn ok"
          onClick={() => decide("approved")}
          disabled={busy}
        >
          Goedkeuren
        </button>
        <button
          className="btn danger"
          onClick={() => decide("rejected")}
          disabled={busy}
        >
          Afkeuren
        </button>
      </div>
    </div>
  );
}
