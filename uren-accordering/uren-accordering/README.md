# Uren accorderen

Een klein, zelf-gehost systeempje om wekelijks uren in te vullen en te laten goedkeuren.

**De flow:**

1. Elke maandag (automatisch via cron) krijgt iedere medewerker een e-mail met een persoonlijke invul-link.
2. De medewerker vult per dag zijn uren in en dient ze in.
3. De goedkeurder krijgt automatisch een mail met een accordeer-link.
4. De goedkeurder keurt goed of af (met opmerking); de medewerker krijgt de uitslag per mail.

**Stack:** Next.js (App Router) · Neon Postgres · Resend (e-mail) · Vercel Cron. Alles heeft een gratis tier die ruim genoeg is voor een klein team.

tester now
---

## Pagina's

| URL | Voor wie | Wat |
| --- | --- | --- |
| `/` | Beheerder | Medewerkers toevoegen/verwijderen, week handmatig starten. Achter een wachtwoord (`ADMIN_KEY`). |
| `/invullen/<token>` | Medewerker | Uren invullen. Link komt per mail. |
| `/accorderen/<token>` | Goedkeurder | Uren goed-/afkeuren. Link komt per mail. |

De links werken zonder inloggen: het geheime token in de URL is de sleutel. Deel ze dus niet openbaar.

---

## Wat je nodig hebt (allemaal gratis)

- Een **GitHub**-account
- Een **Vercel**-account (inloggen met GitHub)
- Een **Resend**-account (voor e-mail)
- **Neon** komt vanzelf mee via de Vercel-integratie

---

## Stap 1 — Lokaal draaien (optioneel maar aanbevolen)

```bash
npm install
cp .env.example .env
# vul .env in (zie hieronder), daarna:
npm run db:push     # maakt de tabellen aan in je database
npm run dev         # http://localhost:3000
```

Voor lokaal draaien heb je in elk geval een `DATABASE_URL` nodig. Die kun je
gratis aanmaken op [neon.com](https://neon.com) (of je pakt later de string uit
je Vercel-project). Zonder `RESEND_API_KEY` worden mails niet verstuurd maar
gelogd in de console — handig om de flow te testen.

---

## Stap 2 — Naar GitHub

```bash
git init
git add .
git commit -m "Uren accorderen"
git branch -M main
git remote add origin https://github.com/<jouw-gebruiker>/uren-accordering.git
git push -u origin main
```

---

## Stap 3 — Deployen op Vercel

1. Ga naar [vercel.com/new](https://vercel.com/new) en importeer je GitHub-repo.
2. Klik **Deploy** (de eerste build kan falen omdat er nog geen database/env is — dat is prima, we regelen dat nu).

### Database koppelen (Neon)

1. Open je project → tab **Storage** → **Create Database** → kies **Neon** (Postgres).
2. Volg de stappen; Vercel zet automatisch `DATABASE_URL` als omgevingsvariabele.
3. Maak nu eenmalig de tabellen aan. Makkelijkste manier: kopieer de
   connection string uit Neon naar je lokale `.env` en draai:
   ```bash
   npm run db:push
   ```
   (Alternatief zonder lokaal draaien: voer het SQL uit `prisma/schema.prisma`
   handmatig uit via de SQL-editor in het Neon-dashboard.)

### E-mail koppelen (Resend)

1. Maak een account op [resend.com](https://resend.com) en genereer een **API Key**.
2. Voor **testen** kun je meteen sturen vanaf `onboarding@resend.dev` — let op: die
   testmails komen alleen aan op het e-mailadres van je eigen Resend-account.
3. Voor **echt gebruik**: voeg in Resend je eigen domein toe en verifieer het (SPF/DKIM
   via een paar DNS-records). Zet daarna `EMAIL_FROM` op bijv. `Uren <uren@jouwbedrijf.nl>`.

### Omgevingsvariabelen instellen

Project → **Settings → Environment Variables**. Voeg toe (naast `DATABASE_URL` die er al staat):

| Naam | Waarde |
| --- | --- |
| `RESEND_API_KEY` | je Resend API key (`re_...`) |
| `EMAIL_FROM` | `Uren <onboarding@resend.dev>` of je eigen domein |
| `APPROVER_EMAIL` | e-mailadres van de goedkeurder |
| `APP_URL` | je productie-URL, bijv. `https://uren-accordering.vercel.app` |
| `ADMIN_KEY` | zelf verzonnen wachtwoord voor `/` |
| `CRON_SECRET` | lange willekeurige string |

Klik daarna op **Redeploy** zodat alles wordt opgepikt.

> Tip voor `CRON_SECRET` / `ADMIN_KEY`: genereer een sterke string met
> `openssl rand -hex 24`.

---

## Stap 4 — In gebruik nemen

1. Ga naar `https://<jouw-app>.vercel.app` en log in met je `ADMIN_KEY`.
2. Voeg je medewerkers toe (naam + e-mail).
3. Klik **"Mail iedereen de invul-link"** om meteen de eerste ronde te starten,
   of wacht op de automatische maandag-mail.

---

## De wekelijkse automatische mail

`vercel.json` bevat een cron die elke **maandag 06:00 UTC** (± 07:00–08:00 NL) de
route `/api/cron/weekly` aanroept en iedereen de invul-link stuurt.

- Aanpassen kan met een [cron-expressie](https://crontab.guru). Bijv. `0 6 * * 5`
  = vrijdag.
- Op het gratis **Hobby**-plan draaien crons in UTC en hooguit één keer per dag;
  een wekelijkse cron valt daar prima binnen.
- Dubbel draaien is veilig: bestaande urenbriefjes en al ingevulde uren blijven staan.

---

## Aanpassen

- **Andere goedkeurder per medewerker?** Nu is er één `APPROVER_EMAIL`. Je kunt
  een `approverEmail`-veld per medewerker toevoegen in `prisma/schema.prisma` en
  dat meegeven in `src/lib/week-run.js`.
- **Projecten/uursoorten i.p.v. losse dagen?** Pas het `Timesheet`-model en
  `FillForm.js` aan.
- **Herinnering aan wie nog niet heeft ingediend?** Voeg een tweede cron toe die
  op donderdag de openstaande briefjes opzoekt en een reminder mailt.

---

## Beveiliging — goed om te weten

- De invul- en accordeer-links bevatten een geheim token en vereisen geen login.
  Ze zijn moeilijk te raden, maar deel ze niet openbaar. Voor gevoeliger gebruik
  kun je echte authenticatie toevoegen (bijv. Auth.js met magic links).
- De beheerpagina is met één gedeeld wachtwoord (`ADMIN_KEY`) beveiligd. Prima
  voor intern gebruik; wil je meerdere beheerders met eigen accounts, voeg dan
  echte auth toe.
- Zet nooit je `.env` in Git (staat al in `.gitignore`).

test
