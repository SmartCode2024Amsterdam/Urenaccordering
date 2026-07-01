import { prisma } from "@/lib/prisma";
import {
  weekLabel,
  dayDates,
  formatDate,
  DAY_KEYS,
  DAY_LABELS,
} from "@/lib/week";
import FillForm from "./FillForm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function FillPage({ params }) {
  const { token } = await params;

  const ts = await prisma.timesheet.findUnique({
    where: { fillToken: token },
    include: { employee: true },
  });

  if (!ts) {
    return (
      <div className="wrap">
        <h1>Link niet gevonden</h1>
        <p className="sub">
          Deze invul-link klopt niet of is verlopen. Vraag je leidinggevende om
          een nieuwe.
        </p>
      </div>
    );
  }

  const label = weekLabel(ts.weekStart);
  const dates = dayDates(ts.weekStart);
  const initial = {};
  for (const k of DAY_KEYS) initial[k] = ts[k];

  return (
    <div className="wrap">
      <p className="eyebrow">Uren invullen</p>
      <h1>Hoi {ts.employee.name}</h1>
      <p className="sub">Vul je uren in voor {label}.</p>

      {ts.status === "approved" ? (
        <div className="card">
          <p className="notice info">
            Deze week is al goedgekeurd. Wijzigen kan niet meer.
          </p>
          <ReadOnlySummary ts={ts} dates={dates} />
        </div>
      ) : (
        <FillForm
          token={token}
          label={label}
          initial={initial}
          note={ts.note}
          days={dates.map((d, i) => ({
            key: DAY_KEYS[i],
            label: DAY_LABELS[i],
            date: formatDate(d),
            weekend: i >= 5,
          }))}
          alreadySubmitted={ts.status === "submitted" || ts.status === "rejected"}
          status={ts.status}
          decisionNote={ts.decisionNote}
        />
      )}
    </div>
  );
}

function ReadOnlySummary({ ts, dates }) {
  const total = DAY_KEYS.reduce((s, k) => s + ts[k], 0);
  return (
    <>
      <div className="summary">
        {DAY_KEYS.map((k, i) => (
          <div className="cell" key={k}>
            <div className="dow">{DAY_LABELS[i]}</div>
            <div className="h">{ts[k]}</div>
            <div className="dow">{formatDate(dates[i])}</div>
          </div>
        ))}
      </div>
      <p className="muted" style={{ marginTop: 12 }}>
        Totaal: <strong>{total} uur</strong>
      </p>
    </>
  );
}
