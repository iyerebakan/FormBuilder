namespace FormBuilder.Application.Contracts;

public sealed class SaveUserGroupRequest
{
    public string Name { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public IReadOnlyList<string> MemberUsernames { get; init; } = [];
}
