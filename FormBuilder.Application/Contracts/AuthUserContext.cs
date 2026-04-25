namespace FormBuilder.Application.Contracts;

public sealed record AuthUserContext
{
    public string Username { get; init; } = string.Empty;
    public string DisplayName { get; init; } = string.Empty;
    public IReadOnlyList<string> Groups { get; init; } = [];
}
