-- Add mobile_number and OTP fields to users table
ALTER TABLE users ADD COLUMN mobile_number VARCHAR(20) UNIQUE;
ALTER TABLE users ADD COLUMN otp VARCHAR(10);
ALTER TABLE users ADD COLUMN otp_expiry TIMESTAMP;

-- Update existing mock data to have dummy mobile numbers so they don't violate UNIQUE constraint if needed in the future, 
-- though UNIQUE constraint allows multiple NULLs in many SQL dialects, it's safer to have data.
UPDATE users SET mobile_number = '1234567890' WHERE id = 1;
UPDATE users SET mobile_number = '0987654321' WHERE id = 2;
