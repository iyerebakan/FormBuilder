namespace FormBuilder.Domain.Models;

public sealed record UserGroup
{
    public Guid Id { get; init; }
    public string Name { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public IReadOnlyList<string> MemberUsernames { get; init; } = [];
}
