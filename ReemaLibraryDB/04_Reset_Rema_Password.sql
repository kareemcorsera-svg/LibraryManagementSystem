SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

USE ReemaLibraryDB;
GO

-- Reset Rema password to "Reema@2024"
UPDATE auth.Users
SET PasswordHash = '$2a$12$q5.9U4LUb05kKHqdHPudVuBEIrxbaYS69RL05HECrzDwliT03RztC'
WHERE Username = 'Rema';
GO

SELECT Username, LEFT(PasswordHash,20) + '...' AS Hash, IsActive
FROM auth.Users WHERE Username = 'Rema';
PRINT 'Password reset to Reema@2024';
GO
