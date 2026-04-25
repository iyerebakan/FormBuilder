namespace FormBuilder.Domain.Models;

public sealed class ComponentOption
{
    public Guid Id { get; init; }
    public string Label { get; init; } = string.Empty;
    public string Value { get; init; } = string.Empty;
}
