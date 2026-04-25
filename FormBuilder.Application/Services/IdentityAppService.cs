using FormBuilder.Application.Abstractions;
using FormBuilder.Application.Contracts;
using FormBuilder.Domain.Models;

namespace FormBuilder.Application.Services;

public sealed class IdentityAppService
{
    private readonly IUserAccountRepository _userRepository;
    private readonly IUserGroupRepository _groupRepository;

    public IdentityAppService(IUserAccountRepository userRepository, IUserGroupRepository groupRepository)
    {
        _userRepository = userRepository;
        _groupRepository = groupRepository;
    }

    public Task<IReadOnlyList<UserAccount>> GetUsersAsync() => _userRepository.GetAllAsync();

    public Task<IReadOnlyList<UserGroup>> GetGroupsAsync() => _groupRepository.GetAllAsync();

    public Task<UserAccount> CreateUserAsync(SaveUserRequest request)
    {
        var user = new UserAccount
        {
            Id = Guid.NewGuid(),
            Username = request.Username.Trim().ToLowerInvariant(),
            Password = request.Password.Trim(),
            DisplayName = request.DisplayName.Trim()
        };
        return _userRepository.CreateAsync(user);
    }

    public Task<UserGroup> CreateGroupAsync(SaveUserGroupRequest request)
    {
        var group = new UserGroup
        {
            Id = Guid.NewGuid(),
            Name = request.Name.Trim().ToLowerInvariant(),
            Description = request.Description.Trim(),
            MemberUsernames = request.MemberUsernames
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value.Trim().ToLowerInvariant())
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToArray()
        };
        return _groupRepository.CreateAsync(group);
    }

    public Task<UserGroup?> UpdateGroupAsync(Guid id, SaveUserGroupRequest request)
    {
        var group = new UserGroup
        {
            Id = id,
            Name = request.Name.Trim().ToLowerInvariant(),
            Description = request.Description.Trim(),
            MemberUsernames = request.MemberUsernames
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value.Trim().ToLowerInvariant())
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToArray()
        };
        return _groupRepository.UpdateAsync(id, group);
    }
}
