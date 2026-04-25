using System.Text.Json;
using FormBuilder.Application.Abstractions;
using FormBuilder.Domain.Models;

namespace FormBuilder.Infrastructure.Repositories;

public sealed class JsonUserGroupRepository : IUserGroupRepository
{
    private readonly string _dataFilePath;
    private readonly JsonSerializerOptions _serializerOptions = new(JsonSerializerDefaults.Web) { WriteIndented = true };
    private readonly SemaphoreSlim _lock = new(1, 1);

    public JsonUserGroupRepository(string contentRootPath)
    {
        var dataDirectory = Path.Combine(contentRootPath, "Data");
        Directory.CreateDirectory(dataDirectory);
        _dataFilePath = Path.Combine(dataDirectory, "groups.json");
        EnsureSeedData();
    }

    public async Task<IReadOnlyList<UserGroup>> GetAllAsync()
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

    public async Task<UserGroup> CreateAsync(UserGroup group)
    {
        await _lock.WaitAsync();
        try
        {
            var items = (await ReadAllUnsafeAsync()).ToList();
            items.Add(group);
            await WriteAllUnsafeAsync(items);
            return group;
        }
        finally
        {
            _lock.Release();
        }
    }

    public async Task<UserGroup?> UpdateAsync(Guid id, UserGroup group)
    {
        await _lock.WaitAsync();
        try
        {
            var items = (await ReadAllUnsafeAsync()).ToList();
            var index = items.FindIndex(item => item.Id == id);
            if (index < 0) return null;
            items[index] = group;
            await WriteAllUnsafeAsync(items);
            return group;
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
  { "id": "57f393a3-495b-445b-bbfd-24656bc5fc5a", "name": "admins", "description": "Tum sistem yoneticileri", "memberUsernames": ["admin"] },
  { "id": "9294941c-8791-4521-9afc-33d3af252c78", "name": "crm-team", "description": "CRM ekip uyeleri", "memberUsernames": ["selin", "support"] },
  { "id": "8b98d648-bb8b-4451-9f7d-e5554dde80db", "name": "ops-team", "description": "Operasyon ve destek", "memberUsernames": ["support"] },
  { "id": "f898243c-7e8f-47be-8d56-4438f013b7ab", "name": "hr-team", "description": "IK ekip uyeleri", "memberUsernames": ["murat"] }
]
""");
    }

    private async Task<IReadOnlyList<UserGroup>> ReadAllUnsafeAsync()
    {
        await using var stream = File.OpenRead(_dataFilePath);
        var items = await JsonSerializer.DeserializeAsync<List<UserGroup>>(stream, _serializerOptions);
        return items ?? [];
    }

    private async Task WriteAllUnsafeAsync(IReadOnlyList<UserGroup> items)
    {
        await using var stream = File.Create(_dataFilePath);
        await JsonSerializer.SerializeAsync(stream, items, _serializerOptions);
    }
}
