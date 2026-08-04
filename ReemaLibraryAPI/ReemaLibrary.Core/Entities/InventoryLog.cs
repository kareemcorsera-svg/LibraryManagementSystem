namespace ReemaLibrary.Core.Entities;

public sealed class InventoryLog
{
    public long     LogId         { get; init; }
    public int      ProductId     { get; set; }
    public string   ProductName   { get; set; } = string.Empty;
    public string   Type          { get; set; } = string.Empty;
    public int      Quantity      { get; set; }
    public int      PreviousStock { get; set; }
    public int      NewStock      { get; set; }
    public string?  Reason        { get; set; }
    public string   PerformedBy   { get; set; } = string.Empty;
    public DateTime CreatedAt     { get; init; }
}
