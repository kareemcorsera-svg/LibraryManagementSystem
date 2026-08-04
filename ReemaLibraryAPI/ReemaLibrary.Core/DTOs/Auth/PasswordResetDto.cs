using System.ComponentModel.DataAnnotations;

namespace ReemaLibrary.Core.DTOs.Auth;

public sealed class ForgotPasswordRequest
{
    [Required(ErrorMessage = "البريد الإلكتروني مطلوب")]
    [EmailAddress(ErrorMessage = "البريد الإلكتروني غير صحيح")]
    public string Email { get; set; } = string.Empty;
}

public sealed class ResetPasswordRequest
{
    [Required(ErrorMessage = "الرمز مطلوب")]
    public string Token { get; set; } = string.Empty;

    [Required(ErrorMessage = "كلمة المرور الجديدة مطلوبة")]
    [MinLength(6, ErrorMessage = "كلمة المرور يجب أن تكون 6 أحرف على الأقل")]
    public string NewPassword { get; set; } = string.Empty;
}

public sealed class ValidateResetTokenRequest
{
    [Required]
    public string Token { get; set; } = string.Empty;
}
