namespace FormBuilder.Domain.Models;

public sealed class FormComponentDefinition
{
    public Guid Id { get; init; }
    public string Type { get; init; } = string.Empty;
    public string Key { get; init; } = string.Empty;
    public string Label { get; init; } = string.Empty;
    public string Placeholder { get; init; } = string.Empty;
    public string HelpText { get; init; } = string.Empty;
    public bool Required { get; init; }
    public int Width { get; init; } = 12;
    public string DefaultValue { get; init; } = string.Empty;
    public int? MinLength { get; init; }
    public int? MaxLength { get; init; }
    public decimal? MinValue { get; init; }
    public decimal? MaxValue { get; init; }
    public IReadOnlyList<ComponentOption> Options { get; init; } = [];
}
