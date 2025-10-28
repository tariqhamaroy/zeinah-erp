-- Add password field to users table
ALTER TABLE users ADD COLUMN password VARCHAR(255);

-- Add companyId to users table if not exists
ALTER TABLE users ADD COLUMN IF NOT EXISTS companyId INT;

-- Add foreign key constraint
ALTER TABLE users ADD CONSTRAINT fk_user_company 
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE SET NULL;
