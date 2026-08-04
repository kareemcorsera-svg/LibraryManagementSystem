using System.ComponentModel.DataAnnotations;

namespace ReemaLibrary.Core.DTOs.Inventory;

public sealed class InventoryLogDto
{
    public long     LogId         { get; set; }
    public int      ProductId     { get; set; }
    public string   ProductName   { get; set; } = string.Empty;
    public string   Type          { get; set; } = string.Empty;
    public int      Quantity      { get; set; }
    public int      PreviousStock { get; set; }
    public int      NewStock      { get; set; }
    public string?  Reason        { get; set; }
    public string   PerformedBy   { get; set; } = string.Empty;
    public DateTime CreatedAt     { get; set; }
}

public sealed class InventoryLogsResponse
{
    public List<InventoryLogDto> Items      { get; set; } = [];
    public int                   Total      { get; set; }
    public int                   Page       { get; set; }
    public int                   PageSize   { get; set; }
    public int                   TotalPages => (int)Math.Ceiling((double)Total / PageSize);
}

public sealed class InventoryLogsQuery
{
    public int?      ProductId { get; set; }
    public string?   Type      { get; set; }
    public DateTime? DateFrom  { get; set; }
    public DateTime? DateTo    { get; set; }
    public int       Page      { get; set; } = 1;
    public int       PageSize  { get; set; } = 30;
}

public sealed class AdjustStockRequest
{
    [Required]
    public int    ProductId     { get; set; }
    [Required]
    public string Type          { get; set; } = "add"; // add | remove | adjust
    [Range(0, int.MaxValue)]
    public int    Quantity      { get; set; }
    public string? Reason       { get; set; }
    public string  PerformedBy  { get; set; } = string.Empty;
    public int?    PerformedById{ get; set; }
}
