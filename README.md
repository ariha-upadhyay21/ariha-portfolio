# Ariha Upadhyay — Portfolio (single-service version)

One Express app serves both the site and the contact form API — no
separate frontend/backend deploys, no CORS setup needed.

```
ariha-portfolio/
├── server.js          <- serves public/ AND handles POST /api/contact
├── package.json
├── .env.example
└── public/
    ├── index.html
    ├── css/style.css
    ├── js/script.js
    └── assets/Ariha_Upadhyay_Resume.pdf
```

## Run it locally

```bash
npm install
cp .env.example .env      # then fill in your Gmail SMTP details (optional)
npm start
```

Open **http://localhost:5000** — that's the whole site, form included.
(Opening `public/index.html` directly by double-click will NOT work
anymore, since the form now expects to talk to this same server.)

## Push to GitHub (fresh, avoiding the earlier repo tangle)

Since your old repo has a messy history, easiest is to start a **new**
repo for this version:

```bash
cd ariha-portfolio
git init
git add .
git commit -m "Single-service portfolio"
```

Create a new empty repo on GitHub (don't initialize it with anything),
then:

```bash
git remote add origin https://github.com/<your-username>/<new-repo-name>.git
git branch -M main
git push -u origin main
```

## Deploy on Render — one service, that's it

1. render.com → **New → Web Service** → connect this repo.
2. Leave **Root Directory blank** (this is the repo root now).
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Environment tab → add `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`,
   `CONTACT_RECEIVER` (same values as your local `.env`).
6. Click **Create Web Service**.

Render gives you one URL, e.g. `https://ariha-portfolio.onrender.com` —
that's your whole live site, form included. No second service, no CORS,
no URL to update anywhere.

Note: Render's free tier sleeps after ~15 minutes idle, so the very first
visit (or form submission) after a quiet period can take 20–30 seconds
while it wakes up.
