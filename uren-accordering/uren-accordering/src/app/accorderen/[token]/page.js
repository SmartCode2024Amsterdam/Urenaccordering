import { prisma } from "@/lib/prisma";
import {
  weekLabel,
  dayDates,
  formatDate,
  DAY_KEYS,
  DAY_LABELS,
} from "@/lib/week";
import ApproveActions from "./ApproveActions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STATUS_LABEL = {
  open: "Nog niet ingediend",
  submitted: "Wacht op accordering",
  approved: "Goedgekeurd",
  rejected: "Afgekeurd",
};

export default async function ApprovePage({ params }) {
  const { token } = await params;

  const ts = await prisma.timesheet.findUnique({
    where: { approveToken: token },
    include: { employee: true },
  });

  if (!ts) {
    return (
      <div className="wrap">
        <h1>Link niet gevonden</h1>
        <p className="sub">Deze accorderings-link klopt niet of is verlopen.</p>
      </div>
    );
  }

  const label = weekLabel(ts.weekStart);
  const dates = dayDates(ts.weekStart);
  const total = DAY_KEYS.reduce((s, k) => s + ts[k], 0);

  return (
    <div className="wrap">
      <p className="eyebrow">Accorderen</p>
      <h1>{ts.employee.name}</h1>
      <p className="sub">
        {label} · {ts.employee.email}
      </p>

      <div className="card">
        <div style={{ marginBottom: 16 }}>
          <span className={`badge ${ts.status}`}>
            {STATUS_LABEL[ts.status]}
          </span>
        </div>

        <div className="summary">
          {DAY_KEYS.map((k, i) => (
            <div className="cell" key={k}>
              <div className="dow">{DAY_LABELS[i]}</div>
              <div className="h">{ts[k]}</div>
              <div className="dow">{formatDate(dates[i])}</div>
            </div>
          ))}
        </div>

        <div className="totalbar">
          <span className="label">Totaal</span>
          <span className="value">{total} uur</span>
        </div>

        {ts.note && (
          <p className="notice info" style={{ marginTop: 16 }}>
            <strong>Opmerking medewerker:</strong> {ts.note}
          </p>
        )}
      </div>

      {ts.status === "submitted" ? (
        <ApproveActions token={token} />
      ) : (
        <div className="card">
          {ts.status === "open" && (
            <p className="muted" style={{ margin: 0 }}>
              De medewerker heeft de uren nog niet ingediend.
            </p>
          )}
          {ts.status === "approved" && (
            <p className="notice approved" style={{ margin: 0 }}>
              Deze uren zijn goedgekeurd.
            </p>
          )}
          {ts.status === "rejected" && (
            <p className="notice err" style={{ margin: 0 }}>
              Deze uren zijn afgekeurd
              {ts.decisionNote ? `: "${ts.decisionNote}"` : ""}. De medewerker
              kan ze aanpassen en opnieuw indienen.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
