namespace FormBuilder.Domain.Models;

public sealed record FormSummary
{
    public Guid Id { get; init; }
    public Guid ProjectId { get; init; }
    public string ProjectName { get; init; } = string.Empty;
    public string Name { get; init; } = string.Empty;
    public string Slug { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public IReadOnlyList<string> AuthorizedUsers { get; init; } = [];
    public IReadOnlyList<string> AuthorizedGroups { get; init; } = [];
}
