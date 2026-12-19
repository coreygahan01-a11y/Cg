CREATE TABLE IF NOT EXISTS cg_phase2_leads (
  id TEXT PRIMARY KEY, email TEXT NOT NULL, company TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS cg_phase2_orders (
  id TEXT PRIMARY KEY, product TEXT NOT NULL, amount INTEGER NOT NULL,
  session_id TEXT UNIQUE, status TEXT NOT NULL DEFAULT 'pending', created_at TEXT NOT NULL
);
