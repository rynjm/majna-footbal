CREATE TABLE IF NOT EXISTS posts (
  id UUID PRIMARY KEY,
  title TEXT,
  date TEXT,
  time TEXT,
  description TEXT,
  location TEXT,
  votes INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);
