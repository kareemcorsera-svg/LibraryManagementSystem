SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

USE ReemaLibraryDB;
GO

-- Update Karim's name to Arabic
UPDATE auth.Users 
SET FullName = N'كريم الاختبار',
    UpdatedAt = SYSUTCDATETIME()
WHERE Email = N'karim@test.sy';
GO

-- Verify update
SELECT 
    UserId,
    FullName, 
    Username, 
    Email,
    PhoneNumber,
    CONVERT(VARCHAR, CreatedAt, 23) AS CreatedAt
FROM auth.Users
WHERE Email = N'karim@test.sy';
GO

PRINT 'Karim name updated successfully!';
GO
