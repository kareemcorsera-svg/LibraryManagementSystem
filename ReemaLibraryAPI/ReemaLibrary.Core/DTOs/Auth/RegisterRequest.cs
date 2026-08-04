using System.ComponentModel.DataAnnotations;

namespace ReemaLibrary.Core.DTOs.Auth;

public sealed class RegisterRequest
{
    [Required(ErrorMessage = "الاسم الكامل مطلوب")]
    [MaxLength(150)]
    public string FullName    { get; set; } = string.Empty;

    [Required(ErrorMessage = "اسم المستخدم مطلوب")]
    [MinLength(3, ErrorMessage = "اسم المستخدم يجب أن يكون 3 أحرف على الأقل")]
    [MaxLength(80)]
    [RegularExpression(@"^[a-zA-Z0-9_]+$",
        ErrorMessage = "اسم المستخدم يقبل حروف إنجليزية وأرقام وشرطة سفلية فقط")]
    public string Username    { get; set; } = string.Empty;

    [Required(ErrorMessage = "البريد الإلكتروني مطلوب")]
    [EmailAddress(ErrorMessage = "صيغة البريد الإلكتروني غير صحيحة")]
    [MaxLength(254)]
    public string Email       { get; set; } = string.Empty;

    [MaxLength(20)]
    public string? PhoneNumber { get; set; }

    [Required(ErrorMessage = "كلمة المرور مطلوبة")]
    [MinLength(6, ErrorMessage = "كلمة المرور يجب أن تكون 6 أحرف على الأقل")]
    public string Password    { get; set; } = string.Empty;

    /// <summary>RoleId — only Admins can set this; defaults to Cashier (3).</summary>
    public int RoleId         { get; set; } = 3;
}
