// Simpele beveiliging voor de beheer-endpoints: een gedeelde sleutel in de header.
export function checkAdmin(req) {
  const key = req.headers.get("x-admin-key");
  return Boolean(process.env.ADMIN_KEY) && key === process.env.ADMIN_KEY;
}
