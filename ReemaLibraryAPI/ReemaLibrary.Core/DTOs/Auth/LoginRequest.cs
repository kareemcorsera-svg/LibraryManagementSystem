using System.ComponentModel.DataAnnotations;

namespace ReemaLibrary.Core.DTOs.Auth;

public sealed class LoginRequest
{
    [Required(ErrorMessage = "اسم المستخدم أو البريد الإلكتروني مطلوب")]
    public string UsernameOrEmail { get; set; } = string.Empty;

    [Required(ErrorMessage = "كلمة المرور مطلوبة")]
    public string Password        { get; set; } = string.Empty;
}
