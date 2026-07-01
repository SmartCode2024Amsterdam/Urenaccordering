function esc(s = "") {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function shell(inner) {
  return `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;max-width:520px;margin:0 auto;padding:8px;color:#16181d;line-height:1.5">${inner}</div>`;
}

function button(href, label) {
  return `<a href="${href}" style="display:inline-block;background:#177e6f;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:600;font-size:15px">${esc(
    label
  )}</a>`;
}

function fallbackLink(href) {
  return `<p style="margin:18px 0 0;color:#9aa1ab;font-size:13px">Werkt de knop niet? Plak deze link in je browser:<br><span style="color:#177e6f">${href}</span></p>`;
}

// Mail naar medewerker: uren invullen
export function fillEmailHtml(name, week, link) {
  return shell(`
    <h2 style="margin:0 0 6px;font-size:20px">Uren invullen</h2>
    <p style="margin:0 0 20px;color:#4b5563">Hoi ${esc(
      name
    )}, je uren voor <strong>${esc(week)}</strong> staan klaar om ingevuld te worden.</p>
    ${button(link, "Uren invullen")}
    ${fallbackLink(link)}
  `);
}

// Mail naar goedkeurder: accorderen
export function approveEmailHtml(employeeName, week, total, link) {
  return shell(`
    <h2 style="margin:0 0 6px;font-size:20px">Uren klaar om te accorderen</h2>
    <p style="margin:0 0 4px;color:#4b5563"><strong>${esc(
      employeeName
    )}</strong> heeft uren ingediend voor <strong>${esc(week)}</strong>.</p>
    <p style="margin:0 0 20px;color:#4b5563">Totaal: <strong>${total} uur</strong></p>
    ${button(link, "Bekijken en accorderen")}
    ${fallbackLink(link)}
  `);
}

// Mail naar medewerker: uitslag
export function decisionEmailHtml(name, week, decision, note) {
  const approved = decision === "approved";
  const kop = approved ? "Je uren zijn goedgekeurd" : "Je uren zijn afgekeurd";
  const kleur = approved ? "#2f9e44" : "#e03131";
  const noteBlock = note
    ? `<p style="margin:14px 0 0;padding:12px 14px;background:#f5f6f4;border-radius:8px;color:#4b5563"><strong>Opmerking:</strong> ${esc(
        note
      )}</p>`
    : "";
  return shell(`
    <h2 style="margin:0 0 6px;font-size:20px;color:${kleur}">${kop}</h2>
    <p style="margin:0 0 4px;color:#4b5563">Hoi ${esc(name)}, je uren voor <strong>${esc(
      week
    )}</strong> zijn ${approved ? "goedgekeurd" : "afgekeurd"}.</p>
    ${noteBlock}
  `);
}
