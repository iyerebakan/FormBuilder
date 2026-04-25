using FormBuilder.Domain.Models;

namespace FormBuilder.Application.Abstractions;

public interface IUserGroupRepository
{
    Task<IReadOnlyList<UserGroup>> GetAllAsync();
    Task<UserGroup> CreateAsync(UserGroup group);
    Task<UserGroup?> UpdateAsync(Guid id, UserGroup group);
}
