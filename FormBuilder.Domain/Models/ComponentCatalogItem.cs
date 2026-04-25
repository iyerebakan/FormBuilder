namespace FormBuilder.Domain.Models;

public sealed class ComponentCatalogItem
{
    public string Type { get; init; } = string.Empty;
    public string DisplayName { get; init; } = string.Empty;
    public string Category { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public bool SupportsOptions { get; init; }
    public bool SupportsPlaceholder { get; init; }
    public bool SupportsNumericRange { get; init; }
    public bool SupportsTextLength { get; init; }
    public string DefaultLabel { get; init; } = string.Empty;
}
