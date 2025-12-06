-- Eco Sense Database Schema
-- Paste this into Supabase SQL Editor (Dashboard → SQL Editor → New Query)

-- Create the EnvironmentalData table
CREATE TABLE IF NOT EXISTS "EnvironmentalData" (
    "id" SERIAL PRIMARY KEY,
    "city" TEXT NOT NULL,
    "temperature" DOUBLE PRECISION NOT NULL,
    "humidity" DOUBLE PRECISION NOT NULL,
    "aqi" INTEGER NOT NULL,
    "condition" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS "EnvironmentalData_city_idx" ON "EnvironmentalData"("city");
CREATE INDEX IF NOT EXISTS "EnvironmentalData_timestamp_idx" ON "EnvironmentalData"("timestamp");

-- Verify the table was created
SELECT 
    table_name, 
    column_name, 
    data_type 
FROM information_schema.columns 
WHERE table_name = 'EnvironmentalData'
ORDER BY ordinal_position;

