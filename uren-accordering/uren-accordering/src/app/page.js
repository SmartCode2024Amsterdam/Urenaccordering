"use client";

import { useEffect, useState } from "react";

export default function AdminPage() {
  const [adminKey, setAdminKey] = useState("");
  const [authed, setAuthed] = useState(false);
  const [keyInput, setKeyInput] = useState("");

  const [employees, setEmployees] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState(null); // {type, text}
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("adminKey");
    if (saved) {
      setAdminKey(saved);
      setAuthed(true);
    }
  }, []);

  useEffect(() => {
    if (authed && adminKey) loadEmployees();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed, adminKey]);

  function headers() {
    return { "Content-Type": "application/json", "x-admin-key": adminKey };
  }

  async function loadEmployees() {
    try {
      const res = await fetch("/api/employees", { headers: headers() });
      if (res.status === 401) {
        logout();
        setNotice({ type: "err", text: "Verkeerd wachtwoord." });
        return;
      }
      setEmployees(await res.json());
    } catch {
      setNotice({ type: "err", text: "Laden mislukt." });
    }
  }

  function login() {
    const k = keyInput.trim();
    if (!k) return;
    window.localStorage.setItem("adminKey", k);
    setAdminKey(k);
    setAuthed(true);
    setKeyInput("");
  }

  function logout() {
    window.localStorage.removeItem("adminKey");
    setAdminKey("");
    setAuthed(false);
    setEmployees([]);
  }

  async function addEmployee() {
    setNotice(null);
    if (!name.trim() || !email.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ name, email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "err", text: data.error || "Toevoegen mislukt." });
      } else {
        setName("");
        setEmail("");
        setNotice({ type: "info", text: `${data.name} toegevoegd.` });
        loadEmployees();
      }
    } finally {
      setBusy(false);
    }
  }

  async function removeEmployee(id, empName) {
    if (!window.confirm(`${empName} verwijderen?`)) return;
    await fetch(`/api/employees/${id}`, {
      method: "DELETE",
      headers: headers(),
    });
    loadEmployees();
  }

  async function startWeek() {
    if (
      !window.confirm(
        "Iedereen een invul-mail sturen voor deze week? (Al ingevulde uren blijven staan.)"
      )
    )
      return;
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/week/start", {
        method: "POST",
        headers: headers(),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "err", text: data.error || "Versturen mislukt." });
      } else {
        const failedTxt = data.failed?.length
          ? ` (${data.failed.length} mislukt)`
          : "";
        setNotice({
          type: data.failed?.length ? "warn" : "info",
          text: `${data.sent.length} van ${data.total} mails verstuurd voor ${data.week}${failedTxt}.`,
        });
      }
    } finally {
      setBusy(false);
    }
  }

  if (!authed) {
    return (
      <div className="wrap">
        <p className="eyebrow">Uren accorderen</p>
        <h1>Beheer</h1>
        <p className="sub">Log in om medewerkers te beheren.</p>
        <div className="card" style={{ maxWidth: 420 }}>
          <div className="field">
            <label>Beheerwachtwoord</label>
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && login()}
              placeholder="ADMIN_KEY"
            />
          </div>
          <button className="btn block" onClick={login}>
            Inloggen
          </button>
          {notice && (
            <p className={`notice ${notice.type}`} style={{ marginTop: 16 }}>
              {notice.text}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="wrap">
      <p className="eyebrow">Uren accorderen</p>
      <h1>Beheer</h1>
      <p className="sub">
        Medewerkers beheren en de wekelijkse invul-mails versturen.
      </p>

      {notice && <p className={`notice ${notice.type}`}>{notice.text}</p>}

      <div className="card">
        <h2>Nieuwe week starten</h2>
        <p className="muted" style={{ marginTop: 0 }}>
          Stuurt iedereen een link om zijn uren voor de huidige week in te
          vullen. Gebeurt normaal automatisch elke maandag; deze knop is voor
          handmatig starten of een herinnering.
        </p>
        <button className="btn" onClick={startWeek} disabled={busy}>
          Mail iedereen de invul-link
        </button>
      </div>

      <div className="card">
        <h2>Medewerker toevoegen</h2>
        <div className="field">
          <label>Naam</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jan Jansen"
          />
        </div>
        <div className="field">
          <label>E-mail</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="jan@bedrijf.nl"
          />
        </div>
        <button className="btn" onClick={addEmployee} disabled={busy}>
          Toevoegen
        </button>
      </div>

      <div className="card">
        <h2>Medewerkers ({employees.length})</h2>
        {employees.length === 0 ? (
          <p className="muted">Nog niemand toegevoegd.</p>
        ) : (
          <ul className="list">
            {employees.map((emp) => (
              <li key={emp.id}>
                <span>
                  <span className="name">{emp.name}</span>
                  <br />
                  <span className="email">{emp.email}</span>
                </span>
                <button
                  className="linkbtn"
                  onClick={() => removeEmployee(emp.id, emp.name)}
                >
                  Verwijderen
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="center muted" style={{ fontSize: 13 }}>
        <button className="linkbtn" style={{ color: "var(--muted)" }} onClick={logout}>
          Uitloggen
        </button>
      </p>
    </div>
  );
}
