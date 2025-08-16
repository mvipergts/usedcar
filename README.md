# AppraisePro – Dealer Vehicle Appraisal Tool

A lightweight static web app to appraise used vehicles, surface common issues, and export a printable PDF.

## Features
- VIN / Year / Make / Model / Trim / Mileage inputs
- Carfax + Photos file placeholders (local only; no upload)
- One-click **Common Issues** suggestions by make/model
- Condition + cost inputs (recon, transport/other, profit)
- Heuristic value calculator: Wholesale, Retail, Expected Gross
- **Save / Load** last appraisal in browser
- **Export PDF** via print-ready layout

## Run Locally
Just open `index.html` in a browser (Chrome recommended).

## Deploy to Render (Static Site)
1. Push these files to a new GitHub repo (e.g., `used-car-appraisal`).
2. In Render:
   - **New +** → **Static Site**
   - Connect your GitHub repo
   - **Build Command**: *(leave blank)*
   - **Publish Directory**: `/` (root)
   - Click **Create Static Site**
3. After build, Render gives you a public URL.

### Alternatives
- **Netlify** / **Vercel**: drag-and-drop the folder or connect GitHub.
- **Wix**: embed via HTML iframe or recreate the form using Wix tools.

## Customize
- Edit `issues-db.js` to expand make/model common issues.
- Tweak the value model in `app.js::calcValues()` to match your market.
- Add a backend (optional) if you want to store appraisals in a database.

## Notes
- File inputs are not uploaded; they stay in the browser session.
- For a real Carfax integration, you would need API/partner access.
