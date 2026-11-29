import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import type { ActivityLog, TeamMember } from '../types.ts';

const DB_PATH = path.resolve(process.cwd(), 'teampulse.db');

let dbInstance: DatabaseSync | null = null;

interface RawMemberRow {
  id: number;
  name: string;
  role: string;
  email: string;
  department: string | null;
  avatar_url: string | null;
  is_available: number;
  updated_at: string;
}

interface RawActivityRow {
  id: number;
  member_id: number | null;
  member_name: string;
  action: string;
  previous_status: number | null;
  new_status: number | null;
  details: string;
  created_at: string;
}

function mapMemberRow(row: RawMemberRow): TeamMember {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    email: row.email,
    department: row.department || 'Engineering',
    avatar_url: row.avatar_url || null,
    is_available: Boolean(row.is_available),
    updated_at: row.updated_at,
  };
}

function mapActivityRow(row: RawActivityRow): ActivityLog {
  const validAction =
    row.action === 'member_added' || row.action === 'member_removed'
      ? row.action
      : 'availability_changed';

  return {
    id: row.id,
    member_id: row.member_id,
    member_name: row.member_name,
    action: validAction,
    previous_status:
      row.previous_status === null ? null : Boolean(row.previous_status),
    new_status: row.new_status === null ? null : Boolean(row.new_status),
    details: row.details,
    created_at: row.created_at,
  };
}

export function getDatabase(): DatabaseSync {
  if (dbInstance) {
    return dbInstance;
  }

  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS team_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      department TEXT NOT NULL DEFAULT 'Engineering',
      avatar_url TEXT,
      is_available INTEGER NOT NULL DEFAULT 1 CHECK (is_available IN (0, 1)),
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      member_id INTEGER,
      member_name TEXT NOT NULL,
      action TEXT NOT NULL,
      previous_status INTEGER,
      new_status INTEGER,
      details TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  seedInitialData(db);
  dbInstance = db;
  return db;
}

function seedInitialData(db: DatabaseSync): void {
  const countRow = db
    .prepare('SELECT COUNT(*) as total FROM team_members')
    .get() as { total: number } | undefined;

  if (countRow && countRow.total > 0) {
    return;
  }

  const now = Date.now();
  const minutesAgo = (mins: number) =>
    new Date(now - mins * 60_000).toISOString();

  const initialMembers = [
    {
      name: 'Arun Kumar',
      role: 'Frontend Developer',
      email: 'arun.kumar@teampulse.io',
      department: 'Engineering',
      avatar_url: '/src/assets/images/avatar_arun_kumar_1795935004847.jpg',
      is_available: 1,
      updated_at: minutesAgo(14),
    },
    {
      name: 'Priya Sharma',
      role: 'UI/UX Designer',
      email: 'priya.sharma@teampulse.io',
      department: 'Design',
      avatar_url: '/src/assets/images/avatar_priya_sharma_1795935004901.jpg',
      is_available: 1,
      updated_at: minutesAgo(26),
    },
    {
      name: 'Rahul Dev',
      role: 'Backend Developer',
      email: 'rahul.dev@teampulse.io',
      department: 'Engineering',
      avatar_url: '/src/assets/images/avatar_rahul_dev_1795935005968.jpg',
      is_available: 0,
      updated_at: minutesAgo(42),
    },
    {
      name: 'Sneha R',
      role: 'Project Manager',
      email: 'sneha.r@teampulse.io',
      department: 'Product',
      avatar_url: '/src/assets/images/avatar_sneha_r_1795935006306.jpg',
      is_available: 1,
      updated_at: minutesAgo(58),
    },
    {
      name: 'Karthik M',
      role: 'Software Engineer',
      email: 'karthik.m@teampulse.io',
      department: 'Engineering',
      avatar_url: '/src/assets/images/avatar_karthik_m_1795935006759.jpg',
      is_available: 1,
      updated_at: minutesAgo(75),
    },
    {
      name: 'Divya S',
      role: 'Data Analyst',
      email: 'divya.s@teampulse.io',
      department: 'Analytics',
      avatar_url: '/src/assets/images/avatar_divya_s_1795935007446.jpg',
      is_available: 0,
      updated_at: minutesAgo(110),
    },
    {
      name: 'Vikram Nair',
      role: 'DevOps Engineer',
      email: 'vikram.nair@teampulse.io',
      department: 'Infrastructure',
      avatar_url: null,
      is_available: 1,
      updated_at: minutesAgo(135),
    },
    {
      name: 'Ananya Iyer',
      role: 'QA Lead',
      email: 'ananya.iyer@teampulse.io',
      department: 'Quality',
      avatar_url: null,
      is_available: 1,
      updated_at: minutesAgo(160),
    },
    {
      name: 'Rohan Mehta',
      role: 'Security Engineer',
      email: 'rohan.mehta@teampulse.io',
      department: 'Security',
      avatar_url: null,
      is_available: 1,
      updated_at: minutesAgo(210),
    },
    {
      name: 'Meera Krishnan',
      role: 'Product Designer',
      email: 'meera.krishnan@teampulse.io',
      department: 'Design',
      avatar_url: null,
      is_available: 0,
      updated_at: minutesAgo(245),
    },
  ];

  const insertMember = db.prepare(`
    INSERT INTO team_members (name, role, email, department, avatar_url, is_available, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertActivity = db.prepare(`
    INSERT INTO activity_logs (member_id, member_name, action, previous_status, new_status, details, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec('BEGIN');
  try {
    for (const member of initialMembers) {
      insertMember.run(
        member.name,
        member.role,
        member.email,
        member.department,
        member.avatar_url,
        member.is_available,
        member.updated_at
      );
    }

    const seededLogs = [
      {
        member_id: 1,
        member_name: 'Arun Kumar',
        action: 'availability_changed',
        previous_status: 0,
        new_status: 1,
        details: 'Switched availability from Unavailable to Available',
        created_at: minutesAgo(14),
      },
      {
        member_id: 2,
        member_name: 'Priya Sharma',
        action: 'availability_changed',
        previous_status: 0,
        new_status: 1,
        details: 'Switched availability from Unavailable to Available',
        created_at: minutesAgo(26),
      },
      {
        member_id: 3,
        member_name: 'Rahul Dev',
        action: 'availability_changed',
        previous_status: 1,
        new_status: 0,
        details: 'Switched availability from Available to Unavailable',
        created_at: minutesAgo(42),
      },
      {
        member_id: 6,
        member_name: 'Divya S',
        action: 'availability_changed',
        previous_status: 1,
        new_status: 0,
        details: 'Switched availability from Available to Unavailable',
        created_at: minutesAgo(110),
      },
    ];

    for (const log of seededLogs) {
      insertActivity.run(
        log.member_id,
        log.member_name,
        log.action,
        log.previous_status,
        log.new_status,
        log.details,
        log.created_at
      );
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function listMembers(): TeamMember[] {
  const db = getDatabase();
  const rows = db
    .prepare(
      'SELECT id, name, role, email, department, avatar_url, is_available, updated_at FROM team_members ORDER BY id ASC'
    )
    .all() as unknown as RawMemberRow[];

  return rows.map(mapMemberRow);
}

export function getMemberById(id: number): TeamMember | null {
  const db = getDatabase();
  const row = db
    .prepare(
      'SELECT id, name, role, email, department, avatar_url, is_available, updated_at FROM team_members WHERE id = ?'
    )
    .get(id) as unknown as RawMemberRow | undefined;

  return row ? mapMemberRow(row) : null;
}

export function getMemberByEmail(email: string): TeamMember | null {
  const db = getDatabase();
  const row = db
    .prepare(
      'SELECT id, name, role, email, department, avatar_url, is_available, updated_at FROM team_members WHERE LOWER(email) = LOWER(?)'
    )
    .get(email) as unknown as RawMemberRow | undefined;

  return row ? mapMemberRow(row) : null;
}

export function createMember(input: {
  name: string;
  role: string;
  email: string;
  department: string;
  is_available: boolean;
}): TeamMember {
  const db = getDatabase();
  const now = new Date().toISOString();
  const availInt = input.is_available ? 1 : 0;

  db.exec('BEGIN');
  try {
    const result = db
      .prepare(
        `INSERT INTO team_members (name, role, email, department, avatar_url, is_available, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.name,
        input.role,
        input.email,
        input.department,
        null,
        availInt,
        now
      );

    const insertedId = Number(result.lastInsertRowid);

    db.prepare(
      `INSERT INTO activity_logs (member_id, member_name, action, previous_status, new_status, details, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      insertedId,
      input.name,
      'member_added',
      null,
      availInt,
      `Added ${input.name} (${input.role}) as ${input.is_available ? 'Available' : 'Unavailable'}`,
      now
    );

    db.exec('COMMIT');

    const created = getMemberById(insertedId);
    if (!created) {
      throw new Error('Failed to retrieve newly created member');
    }
    return created;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function updateMemberAvailability(
  id: number,
  isAvailable: boolean
): TeamMember | null {
  const db = getDatabase();
  const existing = getMemberById(id);
  if (!existing) {
    return null;
  }

  const now = new Date().toISOString();
  const prevInt = existing.is_available ? 1 : 0;
  const nextInt = isAvailable ? 1 : 0;

  db.exec('BEGIN');
  try {
    db.prepare(
      'UPDATE team_members SET is_available = ?, updated_at = ? WHERE id = ?'
    ).run(nextInt, now, id);

    if (prevInt !== nextInt) {
      const fromLabel = existing.is_available ? 'Available' : 'Unavailable';
      const toLabel = isAvailable ? 'Available' : 'Unavailable';
      db.prepare(
        `INSERT INTO activity_logs (member_id, member_name, action, previous_status, new_status, details, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).run(
        id,
        existing.name,
        'availability_changed',
        prevInt,
        nextInt,
        `Switched availability from ${fromLabel} to ${toLabel}`,
        now
      );
    }

    db.exec('COMMIT');
    return getMemberById(id);
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function deleteMember(id: number): TeamMember | null {
  const db = getDatabase();
  const existing = getMemberById(id);
  if (!existing) {
    return null;
  }

  const now = new Date().toISOString();
  const prevInt = existing.is_available ? 1 : 0;

  db.exec('BEGIN');
  try {
    db.prepare('DELETE FROM team_members WHERE id = ?').run(id);

    db.prepare(
      `INSERT INTO activity_logs (member_id, member_name, action, previous_status, new_status, details, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      existing.name,
      'member_removed',
      prevInt,
      null,
      `Removed ${existing.name} (${existing.role}) from the team`,
      now
    );

    db.exec('COMMIT');
    return existing;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function listActivityLogs(limit = 50): ActivityLog[] {
  const db = getDatabase();
  const safeLimit = Math.max(1, Math.min(200, Math.floor(limit)));
  const rows = db
    .prepare(
      'SELECT id, member_id, member_name, action, previous_status, new_status, details, created_at FROM activity_logs ORDER BY id DESC LIMIT ?'
    )
    .all(safeLimit) as unknown as RawActivityRow[];

  return rows.map(mapActivityRow);
}
