import { prisma } from "./prisma";
import { sendEmail } from "./email";
import { mondayOf, weekLabel } from "./week";
import { baseUrl } from "./urls";
import { fillEmailHtml } from "./mail-templates";

// Maakt (indien nog niet aanwezig) voor iedere medewerker een urenbriefje
// voor de huidige week en mailt de invul-link. Idempotent: dubbel draaien
// maakt geen dubbele briefjes en verandert al ingevulde uren niet.
export async function startWeekForAll() {
  const approverEmail = process.env.APPROVER_EMAIL;
  if (!approverEmail) {
    throw new Error("APPROVER_EMAIL is niet ingesteld.");
  }

  const monday = mondayOf(new Date());
  const label = weekLabel(monday);
  const employees = await prisma.employee.findMany();

  const sent = [];
  const failed = [];

  for (const emp of employees) {
    const ts = await prisma.timesheet.upsert({
      where: {
        employeeId_weekStart: { employeeId: emp.id, weekStart: monday },
      },
      update: {}, // bestaat al? laat staan
      create: {
        employeeId: emp.id,
        weekStart: monday,
        approverEmail,
      },
    });

    const link = `${baseUrl()}/invullen/${ts.fillToken}`;
    try {
      await sendEmail({
        to: emp.email,
        subject: `Uren invullen — ${label}`,
        html: fillEmailHtml(emp.name, label, link),
      });
      sent.push(emp.email);
    } catch (err) {
      console.error(`Mail naar ${emp.email} mislukt:`, err);
      failed.push(emp.email);
    }
  }

  return { week: label, total: employees.length, sent, failed };
}
