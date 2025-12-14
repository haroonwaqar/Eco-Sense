-- EcoSense Database Schema for Neon
-- Copy and paste this entire file into Neon SQL Editor

-- Create EnvironmentalData table
CREATE TABLE IF NOT EXISTS "EnvironmentalData" (
    "id" SERIAL PRIMARY KEY,
    "city" TEXT NOT NULL,
    "temperature" DOUBLE PRECISION NOT NULL,
    "feelsLike" DOUBLE PRECISION,
    "humidity" DOUBLE PRECISION NOT NULL,
    "pressure" DOUBLE PRECISION,
    "aqi" INTEGER NOT NULL,
    "rainfall" DOUBLE PRECISION,
    "snow" DOUBLE PRECISION,
    "condition" TEXT NOT NULL,
    "description" TEXT,
    "windSpeed" DOUBLE PRECISION,
    "windDirection" DOUBLE PRECISION,
    "visibility" DOUBLE PRECISION,
    "cloudiness" DOUBLE PRECISION,
    "icon" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isStale" BOOLEAN NOT NULL DEFAULT false
);

-- Create indexes for EnvironmentalData
CREATE INDEX IF NOT EXISTS "EnvironmentalData_city_idx" ON "EnvironmentalData"("city");
CREATE INDEX IF NOT EXISTS "EnvironmentalData_timestamp_idx" ON "EnvironmentalData"("timestamp");

-- Create Alert table
CREATE TABLE IF NOT EXISTS "Alert" (
    "id" SERIAL PRIMARY KEY,
    "city" TEXT NOT NULL,
    "alertType" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "value" DOUBLE PRECISION,
    "threshold" DOUBLE PRECISION,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "acknowledged" BOOLEAN NOT NULL DEFAULT false,
    "source" TEXT NOT NULL DEFAULT 'system',
    "alertId" TEXT,
    "startTime" TIMESTAMP(3),
    "endTime" TIMESTAMP(3),
    "sender" TEXT,
    "event" TEXT,
    "description" TEXT,
    "tags" TEXT
);

-- Create indexes for Alert
CREATE INDEX IF NOT EXISTS "Alert_city_idx" ON "Alert"("city");
CREATE INDEX IF NOT EXISTS "Alert_timestamp_idx" ON "Alert"("timestamp");
CREATE INDEX IF NOT EXISTS "Alert_alertType_idx" ON "Alert"("alertType");
CREATE INDEX IF NOT EXISTS "Alert_source_idx" ON "Alert"("source");
CREATE INDEX IF NOT EXISTS "Alert_alertId_idx" ON "Alert"("alertId");

-- Create Feedback table
CREATE TABLE IF NOT EXISTS "Feedback" (
    "id" SERIAL PRIMARY KEY,
    "city" TEXT,
    "rating" INTEGER NOT NULL,
    "comment" TEXT,
    "email" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'new'
);

-- Create indexes for Feedback
CREATE INDEX IF NOT EXISTS "Feedback_timestamp_idx" ON "Feedback"("timestamp");
CREATE INDEX IF NOT EXISTS "Feedback_status_idx" ON "Feedback"("status");

-- Verify tables were created
SELECT 
    table_name,
    (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as column_count
FROM information_schema.tables t
WHERE table_schema = 'public' 
    AND table_name IN ('EnvironmentalData', 'Alert', 'Feedback')
ORDER BY table_name;

