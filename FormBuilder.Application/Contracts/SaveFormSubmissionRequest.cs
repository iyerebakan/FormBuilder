namespace FormBuilder.Application.Contracts;

public sealed class SaveFormSubmissionRequest
{
    public Guid? Id { get; init; }
    public Dictionary<string, string> Values { get; init; } = [];
}
