import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { PrismaClient } from '@prisma/client';

dotenv.config();
const prisma = new PrismaClient();
const app = express();

app.use(cors());
app.use(express.json({limit:'2mb'}));

// Static frontend
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, 'public')));

// Health check
app.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, db: 'up' });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e) });
  }
});

// Create appraisal
app.post('/api/appraisals', async (req, res) => {
  try {
    const payload = req.body || {};
    const created = await prisma.appraisal.create({
      data: {
        vin: payload.vin || null,
        year: payload.year ? Number(payload.year) : null,
        make: payload.make || null,
        model: payload.model || null,
        trim: payload.trim || null,
        mileage: payload.mileage ? Number(payload.mileage) : null,
        trans: payload.trans || null,
        drivetrain: payload.drivetrain || null,
        notes: payload.notes || null,
        issuesChecked: payload.issuesChecked || [],
        otherIssues: payload.otherIssues || null,
        condition: payload.condition || 'Good',
        recon: payload.recon ? Number(payload.recon) : 0,
        otherCosts: payload.otherCosts ? Number(payload.otherCosts) : 0,
        profit: payload.profit ? Number(payload.profit) : 0,
        estimates: payload.estimates || {},
      }
    });
    res.status(201).json(created);
  } catch (e) {
    console.error(e);
    res.status(500).json({error: 'Failed to create appraisal', detail: String(e)});
  }
});

// Get appraisal by id
app.get('/api/appraisals/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const item = await prisma.appraisal.findUnique({ where: { id }});
    if (!item) return res.status(404).json({error:'Not found'});
    res.json(item);
  } catch (e) {
    res.status(500).json({error:'Failed', detail:String(e)});
  }
});

// Search appraisals (by vin/make/model, last 50 by default)
app.get('/api/appraisals', async (req, res) => {
  try {
    const q = (req.query.q || '').toString().trim();
    const take = Math.min(Number(req.query.take || 50), 200);
    const where = q ? {
      OR: [
        { vin: { contains: q, mode: 'insensitive' } },
        { make: { contains: q, mode: 'insensitive' } },
        { model: { contains: q, mode: 'insensitive' } },
      ]
    } : {};
    const items = await prisma.appraisal.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take
    });
    res.json(items);
  } catch (e) {
    res.status(500).json({error:'Failed', detail:String(e)});
  }
});

// Fallback to app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log(`Used Car Service running on :${port}`);
});
