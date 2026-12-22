-- SCI Garmin API foundation schema.
-- Store only normalized personal data and sync diagnostics; never store API keys here.
CREATE TABLE IF NOT EXISTS sync_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source TEXT NOT NULL,
  started_at TEXT NOT NULL,
  finished_at TEXT,
  status TEXT NOT NULL CHECK (status IN ('running', 'success', 'partial', 'error')),
  records_imported INTEGER NOT NULL DEFAULT 0,
  error_code TEXT
);

CREATE TABLE IF NOT EXISTS activities (
  source TEXT NOT NULL,
  source_activity_id TEXT NOT NULL,
  sport TEXT,
  sub_sport TEXT,
  started_at TEXT NOT NULL,
  duration_seconds REAL,
  distance_meters REAL,
  average_heart_rate_bpm REAL,
  max_heart_rate_bpm REAL,
  average_cadence REAL,
  elevation_gain_meters REAL,
  source_payload_json TEXT,
  imported_at TEXT NOT NULL,
  PRIMARY KEY (source, source_activity_id)
);

CREATE INDEX IF NOT EXISTS idx_activities_started_at ON activities(started_at);

CREATE TABLE IF NOT EXISTS wellness_snapshots (
  source TEXT NOT NULL,
  observed_date TEXT NOT NULL,
  resting_heart_rate_bpm REAL,
  sleep_duration_minutes REAL,
  sleep_score REAL,
  hrv_nightly_ms REAL,
  stress_average REAL,
  body_battery_charged REAL,
  body_battery_drained REAL,
  source_payload_json TEXT,
  imported_at TEXT NOT NULL,
  PRIMARY KEY (source, observed_date)
);
