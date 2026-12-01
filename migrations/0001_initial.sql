CREATE TABLE IF NOT EXISTS wedding_rsvps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guest_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  attendance TEXT NOT NULL CHECK (attendance IN ('yes','no','maybe')),
  mood TEXT NOT NULL,
  wish TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_wedding_rsvps_created_at ON wedding_rsvps(created_at);
CREATE TABLE IF NOT EXISTS wedding_site_stats (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  visits INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT OR IGNORE INTO wedding_site_stats (id, visits) VALUES (1, 56);
