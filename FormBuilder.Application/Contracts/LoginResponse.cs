namespace FormBuilder.Application.Contracts;

public sealed record LoginResponse
{
    public bool Success { get; init; }
    public string Token { get; init; } = string.Empty;
    public string Username { get; init; } = string.Empty;
    public string DisplayName { get; init; } = string.Empty;
    public IReadOnlyList<string> Groups { get; init; } = [];
}
