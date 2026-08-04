namespace ReemaLibrary.Core.DTOs.Common;

/// <summary>
/// Unified API response envelope used across all endpoints.
/// </summary>
public sealed class ApiResponse<T>
{
    public bool    Success { get; set; }
    public string  Message { get; set; } = string.Empty;
    public T?      Data    { get; set; }
    public List<string> Errors { get; set; } = [];

    public static ApiResponse<T> Ok(T data, string message = "تمت العملية بنجاح") =>
        new() { Success = true, Message = message, Data = data };

    public static ApiResponse<T> Fail(string message, List<string>? errors = null) =>
        new() { Success = false, Message = message, Errors = errors ?? [] };
}

public sealed class ApiResponse
{
    public bool    Success { get; set; }
    public string  Message { get; set; } = string.Empty;
    public List<string> Errors { get; set; } = [];

    public static ApiResponse Ok(string message = "تمت العملية بنجاح") =>
        new() { Success = true, Message = message };

    public static ApiResponse Fail(string message, List<string>? errors = null) =>
        new() { Success = false, Message = message, Errors = errors ?? [] };
}
