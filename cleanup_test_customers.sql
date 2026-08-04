SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO
-- Remove test customers added during debugging
DELETE FROM dbo.Customers WHERE FullName IN (N'Test Gold', N'تجربة ذهبي');
GO
SELECT CustomerId, FullName, MembershipType FROM dbo.Customers WHERE IsDeleted = 0 ORDER BY CustomerId;
GO
