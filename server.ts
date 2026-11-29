import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createMember,
  deleteMember,
  getDatabase,
  getMemberByEmail,
  listActivityLogs,
  listMembers,
  updateMemberAvailability,
} from './src/db/database.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = 3000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Initialize SQLite database and seed sample data on startup
getDatabase();

const app = express();
app.use(express.json({ limit: '100kb' }));

// GET /api/members - Retrieve all team members
app.get('/api/members', (req, res) => {
  try {
    let members = listMembers();

    const statusQuery =
      typeof req.query.status === 'string'
        ? req.query.status.trim().toLowerCase()
        : '';
    const searchQuery =
      typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

    if (statusQuery === 'available') {
      members = members.filter((m) => m.is_available);
    } else if (statusQuery === 'unavailable') {
      members = members.filter((m) => !m.is_available);
    }

    if (searchQuery) {
      members = members.filter(
        (m) =>
          m.name.toLowerCase().includes(searchQuery) ||
          m.role.toLowerCase().includes(searchQuery) ||
          m.email.toLowerCase().includes(searchQuery) ||
          m.department.toLowerCase().includes(searchQuery)
      );
    }

    res.status(200).json({ members });
  } catch (error) {
    console.error('GET /api/members error:', error);
    res.status(500).json({ error: 'Failed to retrieve team members.' });
  }
});

// POST /api/members - Add a new team member
app.post('/api/members', (req, res) => {
  try {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const role = typeof body.role === 'string' ? body.role.trim() : '';
    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const department =
      typeof body.department === 'string' && body.department.trim()
        ? body.department.trim()
        : 'Engineering';
    const isAvailable =
      typeof body.is_available === 'boolean' ? body.is_available : true;

    if (name.length < 2 || name.length > 80) {
      res
        .status(400)
        .json({ error: 'Full name must be between 2 and 80 characters.' });
      return;
    }

    if (role.length < 2 || role.length > 80) {
      res
        .status(400)
        .json({ error: 'Job role must be between 2 and 80 characters.' });
      return;
    }

    if (!EMAIL_REGEX.test(email) || email.length > 120) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }

    if (department.length > 50) {
      res
        .status(400)
        .json({ error: 'Department name must be 50 characters or fewer.' });
      return;
    }

    const existing = getMemberByEmail(email);
    if (existing) {
      res.status(409).json({
        error: 'A team member with this email address already exists.',
      });
      return;
    }

    const member = createMember({
      name,
      role,
      email,
      department,
      is_available: isAvailable,
    });

    res.status(201).json({ member });
  } catch (error) {
    console.error('POST /api/members error:', error);
    res.status(500).json({ error: 'Failed to create team member.' });
  }
});

// PATCH /api/members/:id - Update member availability
app.patch('/api/members/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid team member ID.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body.is_available !== 'boolean') {
      res.status(400).json({
        error: 'A boolean "is_available" field is required.',
      });
      return;
    }

    const updated = updateMemberAvailability(id, body.is_available);
    if (!updated) {
      res.status(404).json({ error: 'Team member not found.' });
      return;
    }

    res.status(200).json({ member: updated });
  } catch (error) {
    console.error('PATCH /api/members/:id error:', error);
    res.status(500).json({ error: 'Failed to update availability status.' });
  }
});

// DELETE /api/members/:id - Remove a team member
app.delete('/api/members/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid team member ID.' });
      return;
    }

    const deleted = deleteMember(id);
    if (!deleted) {
      res.status(404).json({ error: 'Team member not found.' });
      return;
    }

    res.status(200).json({ deleted });
  } catch (error) {
    console.error('DELETE /api/members/:id error:', error);
    res.status(500).json({ error: 'Failed to delete team member.' });
  }
});

// GET /api/activity - Retrieve recent availability activity logs
app.get('/api/activity', (req, res) => {
  try {
    const rawLimit = Number(req.query.limit);
    const limit =
      Number.isInteger(rawLimit) && rawLimit > 0 ? rawLimit : 50;
    const logs = listActivityLogs(limit);
    res.status(200).json({ logs });
  } catch (error) {
    console.error('GET /api/activity error:', error);
    res.status(500).json({ error: 'Failed to retrieve activity history.' });
  }
});

// Mount Vite middleware in development or serve built dist/ in production
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TeamPulse server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
