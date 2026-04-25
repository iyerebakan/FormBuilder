using FormBuilder.Domain.Models;

namespace FormBuilder.Application.Abstractions;

public interface IUserAccountRepository
{
    Task<IReadOnlyList<UserAccount>> GetAllAsync();
    Task<UserAccount?> GetByUsernameAsync(string username);
    Task<UserAccount> CreateAsync(UserAccount user);
}
