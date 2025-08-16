# Used Car Project – Web Service (Express + Prisma + PostgreSQL)

Full-stack version of the appraisal tool with a REST API and a static frontend served by Express.

## Endpoints
- `GET /health` — service + DB check
- `POST /api/appraisals` — create a new appraisal
- `GET /api/appraisals/:id` — fetch one by ID
- `GET /api/appraisals?q=search&take=50` — search VIN/make/model (latest first)

## Local Dev
```bash
# 1) Install deps
npm install

# 2) Set DATABASE_URL in .env (copy .env.example)
cp .env.example .env
# Example:
# DATABASE_URL="postgresql://user:pass@localhost:5432/usedcar?schema=public"

# 3) Prisma generate + push schema
npx prisma generate
npx prisma db push

# 4) Start server
npm run dev
# Open http://localhost:8080
```

## Deploy on Render (Web Service + PostgreSQL)
1. **Create GitHub repo** and push this folder.
2. In **Render**:
   - **New +** → **Web Service**
   - **Environment:** Node
   - **Build Command:** `npm install && npx prisma generate`
   - **Start Command:** `npm start`
3. Create a **PostgreSQL** instance on Render.
4. In the Web Service → **Environment**:
   - Add `DATABASE_URL` from the Render Postgres **Internal Connection** string.
5. (Optional) Run a one-off migration from the Shell tab:
   ```
   npx prisma db push
   ```
6. Visit the service URL → you’ll see the frontend. API lives under `/api/...`.

## Frontend
The static app is in `/public`. It calls `POST /api/appraisals` to save each appraisal.
