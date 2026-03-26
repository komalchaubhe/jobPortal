-- Job Portal Database Schema
-- Run this SQL to create the jobs table

CREATE TABLE IF NOT EXISTS jobs (
  id SERIAL PRIMARY KEY,
  company VARCHAR(255) NOT NULL,
  job_title VARCHAR(255) NOT NULL,
  location VARCHAR(255),
  experience VARCHAR(100),
  skills TEXT[], -- PostgreSQL array type
  responsibility TEXT,
  source_url TEXT,
  job_type VARCHAR(50), -- e.g. Full-time, Part-time, Internship, Contract
  work_mode VARCHAR(50), -- e.g. Remote, Onsite, Hybrid
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_jobs_company ON jobs(company);
CREATE INDEX IF NOT EXISTS idx_jobs_location ON jobs(location);
CREATE INDEX IF NOT EXISTS idx_jobs_created_at ON jobs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_skills ON jobs USING GIN(skills); -- GIN index for array searches

