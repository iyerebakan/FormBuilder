using FormBuilder.Application.Abstractions;
using FormBuilder.Application.Contracts;

namespace FormBuilder.Infrastructure.Services;

public sealed class DemoAuthService : IAuthService
{
    private readonly IUserAccountRepository _userRepository;
    private readonly IUserGroupRepository _groupRepository;
    private readonly Dictionary<string, AuthUserContext> _sessions = new(StringComparer.OrdinalIgnoreCase);

    public DemoAuthService(IUserAccountRepository userRepository, IUserGroupRepository groupRepository)
    {
        _userRepository = userRepository;
        _groupRepository = groupRepository;
    }

    public LoginResponse? Login(LoginRequest request)
    {
        var users = _userRepository.GetAllAsync().GetAwaiter().GetResult();
        var groups = _groupRepository.GetAllAsync().GetAwaiter().GetResult();
        var user = users.FirstOrDefault(item =>
            string.Equals(item.Username, request.Username?.Trim(), StringComparison.OrdinalIgnoreCase) &&
            string.Equals(item.Password, request.Password, StringComparison.Ordinal));
        if (user is null)
        {
            return null;
        }

        var userGroups = groups
            .Where(group => group.MemberUsernames.Contains(user.Username, StringComparer.OrdinalIgnoreCase))
            .Select(group => group.Name)
            .ToArray();

        var token = $"demo-token-{Guid.NewGuid():N}";
        _sessions[token] = new AuthUserContext
        {
            Username = user.Username,
            DisplayName = user.DisplayName,
            Groups = userGroups
        };

        return new LoginResponse
        {
            Success = true,
            Username = user.Username,
            DisplayName = user.DisplayName,
            Groups = userGroups,
            Token = token
        };
    }

    public AuthUserContext? Validate(string username, string token)
    {
        if (string.IsNullOrWhiteSpace(username) || string.IsNullOrWhiteSpace(token))
        {
            return null;
        }

        if (!_sessions.TryGetValue(token, out var session))
        {
            return null;
        }

        return string.Equals(session.Username, username.Trim(), StringComparison.OrdinalIgnoreCase) ? session : null;
    }
}
