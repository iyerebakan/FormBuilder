namespace FormBuilder.Domain.Models;

public sealed record FormSubmission
{
    public Guid Id { get; init; }
    public Guid FormId { get; init; }
    public string FormSlug { get; init; } = string.Empty;
    public DateTimeOffset SubmittedAtUtc { get; init; }
    public DateTimeOffset? UpdatedAtUtc { get; init; }
    public IReadOnlyDictionary<string, string> Values { get; init; } = new Dictionary<string, string>();
}
