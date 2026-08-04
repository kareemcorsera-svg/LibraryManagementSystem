SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

USE ReemaLibraryDB;
GO

-- Update admin password to real BCrypt hash of "Admin@123"
UPDATE auth.Users
SET PasswordHash = '$2a$12$SjuKu4fIJdlz2FWJURweceCux7UMkahmxH660tXkJe6CEr/PRf7NW'
WHERE Username = 'admin';
GO

-- Verify
SELECT Username, LEFT(PasswordHash, 30) + '...' AS HashPreview, IsActive
FROM auth.Users
WHERE Username = 'admin';
GO

PRINT 'Admin password updated successfully.';
GO
