// Quick utility to generate a real BCrypt hash for any password
using BCrypt.Net;

// Get password from command line argument or use default
var password = args.Length > 0 ? args[0] : "Admin@123";
var hash     = BCrypt.Net.BCrypt.HashPassword(password, workFactor: 12);
var verify   = BCrypt.Net.BCrypt.Verify(password, hash);

Console.WriteLine($"Password : {password}");
Console.WriteLine($"Hash     : {hash}");
Console.WriteLine($"Verify   : {verify}");
Console.WriteLine();
Console.WriteLine("-- SQL to update admin password:");
Console.WriteLine($"UPDATE auth.Users SET PasswordHash = '{hash}' WHERE Username = 'admin';");
