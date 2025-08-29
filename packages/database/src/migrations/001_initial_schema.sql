-- Students table
CREATE TABLE IF NOT EXISTS students (
  student_id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  phone TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Sessions table  
CREATE TABLE IF NOT EXISTS sessions (
  session_id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  max_students INTEGER DEFAULT 30,
  current_enrollments INTEGER DEFAULT 0,
  status TEXT DEFAULT 'open' CHECK(status IN ('open', 'closed', 'full')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Enrollments table
CREATE TABLE IF NOT EXISTS enrollments (
  enrollment_id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  zuora_subscription_id TEXT,
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'confirmed', 'cancelled')),
  price_paid DECIMAL(10,2),
  tax_amount DECIMAL(10,2),
  total_amount DECIMAL(10,2),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(student_id),
  FOREIGN KEY (session_id) REFERENCES sessions(session_id)
);

-- Insert initial session data
INSERT OR IGNORE INTO sessions (session_id, course_id, start_date, end_date, max_students, current_enrollments) VALUES
  ('Q1-2025', 'PROF-QUAL-001', '2025-01-15', '2025-04-15', 30, 12),
  ('Q2-2025', 'PROF-QUAL-001', '2025-04-15', '2025-07-15', 30, 5),
  ('Q3-2025', 'PROF-QUAL-001', '2025-07-15', '2025-10-15', 30, 0),
  ('Q4-2025', 'PROF-QUAL-001', '2025-10-15', '2026-01-15', 30, 0);