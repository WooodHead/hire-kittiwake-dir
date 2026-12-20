-- Saved team headcount and hiring-stack comparison presets per signed-in buyer.

CREATE TABLE IF NOT EXISTS hiring_presets (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  headcount INTEGER NOT NULL DEFAULT 50,
  active_jobs INTEGER NOT NULL DEFAULT 8,
  hiring_seats INTEGER NOT NULL DEFAULT 5,
  billing_cycle TEXT NOT NULL DEFAULT 'annual' CHECK (billing_cycle IN ('annual', 'monthly')),
  selected_slugs_json TEXT NOT NULL DEFAULT '[]',
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_hiring_presets_owner_updated
  ON hiring_presets (owner_user_id, updated_at DESC);
