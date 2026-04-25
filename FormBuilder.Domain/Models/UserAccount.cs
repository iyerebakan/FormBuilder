namespace FormBuilder.Domain.Models;

public sealed record UserAccount
{
    public Guid Id { get; init; }
    public string Username { get; init; } = string.Empty;
    public string Password { get; init; } = string.Empty;
    public string DisplayName { get; init; } = string.Empty;
}
