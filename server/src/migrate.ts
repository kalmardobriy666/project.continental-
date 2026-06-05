import { pool } from './db'
import dotenv from 'dotenv'

dotenv.config()

async function migrate() {
  console.log('🔄 Применение миграций...')

  await pool.query(`
    CREATE TABLE IF NOT EXISTS events (
      id                    TEXT PRIMARY KEY,
      slug                  TEXT UNIQUE NOT NULL,
      name                  TEXT NOT NULL,
      type                  TEXT NOT NULL,
      description           TEXT NOT NULL,
      full_description      TEXT,
      date                  DATE NOT NULL,
      date_end              DATE,
      registration_deadline DATE,
      location              TEXT,
      status                TEXT NOT NULL DEFAULT 'open',
      participants_public   BOOLEAN NOT NULL DEFAULT true,
      created_at            TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `)

  await pool.query(`
    CREATE TABLE IF NOT EXISTS tracks (
      id          TEXT PRIMARY KEY,
      event_id    TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      name        TEXT NOT NULL,
      description TEXT,
      lim         INTEGER NOT NULL DEFAULT 10,
      filled      INTEGER NOT NULL DEFAULT 0,
      status      TEXT NOT NULL DEFAULT 'open'
    );
  `)

  await pool.query(`
    CREATE TABLE IF NOT EXISTS teams (
      id            TEXT PRIMARY KEY,
      name          TEXT NOT NULL,
      captain_name  TEXT NOT NULL,
      email         TEXT NOT NULL,
      phone         TEXT NOT NULL,
      event_id      TEXT NOT NULL REFERENCES events(id),
      track_id      TEXT NOT NULL REFERENCES tracks(id),
      status        TEXT NOT NULL DEFAULT 'pending',
      invite_code   TEXT,
      login         TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      registered_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `)

  await pool.query(`
    CREATE TABLE IF NOT EXISTS invite_codes (
      id         TEXT PRIMARY KEY,
      code       TEXT UNIQUE NOT NULL,
      event_id   TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      team_id    TEXT REFERENCES teams(id),
      status     TEXT NOT NULL DEFAULT 'active',
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      used_at    TIMESTAMP
    );
  `)

  await pool.query(`
    CREATE TABLE IF NOT EXISTS otp_codes (
      id         TEXT PRIMARY KEY,
      login      TEXT NOT NULL,
      code       TEXT NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      used       BOOLEAN NOT NULL DEFAULT false
    );
  `)

  await pool.query(`
    CREATE TABLE IF NOT EXISTS admins (
      id            TEXT PRIMARY KEY,
      login         TEXT UNIQUE NOT NULL,
      name          TEXT NOT NULL,
      email         TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at    TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `)

  await pool.query(`
    CREATE TABLE IF NOT EXISTS team_members (
      id         TEXT PRIMARY KEY,
      team_id    TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      full_name  TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `)

  // Миграция: убрать UNIQUE с teams.login (один капитан = много команд в разных мероприятиях)
  await pool.query(`ALTER TABLE teams DROP CONSTRAINT IF EXISTS teams_login_key;`)
  // Уникальность: один капитан — один раз на одно мероприятие
  await pool.query(`CREATE UNIQUE INDEX IF NOT EXISTS idx_teams_login_event ON teams(login, event_id);`)

  // Миграция: количество использований для инвайт-кодов
  await pool.query(`ALTER TABLE invite_codes ADD COLUMN IF NOT EXISTS max_uses   INTEGER NOT NULL DEFAULT 0;`)
  await pool.query(`ALTER TABLE invite_codes ADD COLUMN IF NOT EXISTS used_count INTEGER NOT NULL DEFAULT 0;`)

  // Индексы
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_tracks_event_id ON tracks(event_id);`)
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_teams_event_id ON teams(event_id);`)
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_teams_track_id ON teams(track_id);`)
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_teams_login ON teams(login);`)
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_invite_codes_event_id ON invite_codes(event_id);`)
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_otp_login ON otp_codes(login);`)
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_team_members_team_id ON team_members(team_id);`)

  console.log('✅ Миграции применены')
  await pool.end()
}

migrate().catch((err) => {
  console.error('❌ Ошибка миграции:', err)
  process.exit(1)
})
