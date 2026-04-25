using System.Text.Json;
using FormBuilder.Application.Abstractions;
using FormBuilder.Domain.Models;

namespace FormBuilder.Infrastructure.Repositories;

public sealed class JsonFormDefinitionRepository : IFormDefinitionRepository
{
    private readonly string _dataFilePath;
    private readonly JsonSerializerOptions _serializerOptions = new(JsonSerializerDefaults.Web)
    {
        WriteIndented = true
    };
    private readonly SemaphoreSlim _lock = new(1, 1);

    public JsonFormDefinitionRepository(string contentRootPath)
    {
        var dataDirectory = Path.Combine(contentRootPath, "Data");
        Directory.CreateDirectory(dataDirectory);
        _dataFilePath = Path.Combine(dataDirectory, "forms.json");
        EnsureSeedData();
    }

    public async Task<IReadOnlyList<FormDefinition>> GetAllAsync()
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

    public async Task<IReadOnlyList<FormSummary>> GetSummariesAsync()
    {
        var forms = await GetAllAsync();
        return forms
            .OrderBy(form => form.Name)
            .Select(form => new FormSummary
            {
                Id = form.Id,
                ProjectId = form.ProjectId,
                ProjectName = form.ProjectName,
                Name = form.Name,
                Slug = form.Slug,
                Description = form.Description,
                AuthorizedUsers = form.AuthorizedUsers,
                AuthorizedGroups = form.AuthorizedGroups
            })
            .ToArray();
    }

    public async Task<FormDefinition?> GetByIdAsync(Guid id)
    {
        var forms = await GetAllAsync();
        return forms.FirstOrDefault(form => form.Id == id);
    }

    public async Task<FormDefinition?> GetBySlugAsync(string slug)
    {
        var forms = await GetAllAsync();
        return forms.FirstOrDefault(form => string.Equals(form.Slug, slug.Trim(), StringComparison.OrdinalIgnoreCase));
    }

    public async Task<FormDefinition> CreateAsync(FormDefinition definition)
    {
        await _lock.WaitAsync();
        try
        {
            var forms = (await ReadAllUnsafeAsync()).ToList();
            forms.Add(definition);
            await WriteAllUnsafeAsync(forms);
            return definition;
        }
        finally
        {
            _lock.Release();
        }
    }

    public async Task<FormDefinition?> UpdateAsync(Guid id, FormDefinition definition)
    {
        await _lock.WaitAsync();
        try
        {
            var forms = (await ReadAllUnsafeAsync()).ToList();
            var index = forms.FindIndex(form => form.Id == id);
            if (index < 0)
            {
                return null;
            }

            var current = forms[index];
            var updated = definition with
            {
                CreatedAtUtc = current.CreatedAtUtc,
                UpdatedAtUtc = DateTimeOffset.UtcNow
            };

            forms[index] = updated;
            await WriteAllUnsafeAsync(forms);
            return updated;
        }
        finally
        {
            _lock.Release();
        }
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        await _lock.WaitAsync();
        try
        {
            var forms = (await ReadAllUnsafeAsync()).ToList();
            var removed = forms.RemoveAll(form => form.Id == id) > 0;
            if (removed)
            {
                await WriteAllUnsafeAsync(forms);
            }

            return removed;
        }
        finally
        {
            _lock.Release();
        }
    }

    private void EnsureSeedData()
    {
        if (File.Exists(_dataFilePath))
        {
            return;
        }

        File.WriteAllText(_dataFilePath, "[]");
    }

    private async Task<IReadOnlyList<FormDefinition>> ReadAllUnsafeAsync()
    {
        if (!File.Exists(_dataFilePath))
        {
            return [];
        }

        await using var stream = File.OpenRead(_dataFilePath);
        var forms = await JsonSerializer.DeserializeAsync<List<FormDefinition>>(stream, _serializerOptions);
        return forms ?? [];
    }

    private async Task WriteAllUnsafeAsync(IReadOnlyList<FormDefinition> forms)
    {
        await using var stream = File.Create(_dataFilePath);
        await JsonSerializer.SerializeAsync(stream, forms, _serializerOptions);
    }
}
