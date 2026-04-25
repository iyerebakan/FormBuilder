using System.Text.Json;
using FormBuilder.Application.Abstractions;
using FormBuilder.Domain.Models;

namespace FormBuilder.Infrastructure.Repositories;

public sealed class JsonUserAccountRepository : IUserAccountRepository
{
    private readonly string _dataFilePath;
    private readonly JsonSerializerOptions _serializerOptions = new(JsonSerializerDefaults.Web) { WriteIndented = true };
    private readonly SemaphoreSlim _lock = new(1, 1);

    public JsonUserAccountRepository(string contentRootPath)
    {
        var dataDirectory = Path.Combine(contentRootPath, "Data");
        Directory.CreateDirectory(dataDirectory);
        _dataFilePath = Path.Combine(dataDirectory, "users.json");
        EnsureSeedData();
    }

    public async Task<IReadOnlyList<UserAccount>> GetAllAsync()
    {
        await _lock.WaitAsync();
        try
        {
            return await ReadAllUnsafeAsync();
        }
        finally
        {
            _lock.Release();
        }
    }

    public async Task<UserAccount?> GetByUsernameAsync(string username)
    {
        var users = await GetAllAsync();
        return users.FirstOrDefault(item => string.Equals(item.Username, username.Trim(), StringComparison.OrdinalIgnoreCase));
    }

    public async Task<UserAccount> CreateAsync(UserAccount user)
    {
        await _lock.WaitAsync();
        try
        {
            var items = (await ReadAllUnsafeAsync()).ToList();
            items.Add(user);
            await WriteAllUnsafeAsync(items);
            return user;
        }
        finally
        {
            _lock.Release();
        }
    }

    private void EnsureSeedData()
    {
        if (File.Exists(_dataFilePath)) return;
        File.WriteAllText(_dataFilePath, """
[
  { "id": "6a4ee2f0-38f2-4558-80b7-571afeaf9968", "username": "admin", "password": "123456", "displayName": "System Admin" },
  { "id": "d16dc9b8-6079-4b98-a7d7-973561f3f523", "username": "selin", "password": "123456", "displayName": "Selin Kaya" },
  { "id": "73fa0497-39b5-4687-af31-d9f3104e2e74", "username": "murat", "password": "123456", "displayName": "Murat Yildiz" },
  { "id": "1a33318f-6862-427e-89db-ca9342c15e3d", "username": "support", "password": "123456", "displayName": "Support Agent" }
]
""");
    }

    private async Task<IReadOnlyList<UserAccount>> ReadAllUnsafeAsync()
    {
        await using var stream = File.OpenRead(_dataFilePath);
        var items = await JsonSerializer.DeserializeAsync<List<UserAccount>>(stream, _serializerOptions);
        return items ?? [];
    }

    private async Task WriteAllUnsafeAsync(IReadOnlyList<UserAccount> items)
    {
        await using var stream = File.Create(_dataFilePath);
        await JsonSerializer.SerializeAsync(stream, items, _serializerOptions);
    }
}
