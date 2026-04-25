using System.Text.Json;
using FormBuilder.Application.Abstractions;
using FormBuilder.Domain.Models;

namespace FormBuilder.Infrastructure.Repositories;

public sealed class JsonFormSubmissionRepository : IFormSubmissionRepository
{
    private readonly string _dataFilePath;
    private readonly JsonSerializerOptions _serializerOptions = new(JsonSerializerDefaults.Web)
    {
        WriteIndented = true
    };
    private readonly SemaphoreSlim _lock = new(1, 1);

    public JsonFormSubmissionRepository(string contentRootPath)
    {
        var dataDirectory = Path.Combine(contentRootPath, "Data");
        Directory.CreateDirectory(dataDirectory);
        _dataFilePath = Path.Combine(dataDirectory, "submissions.json");
        EnsureSeedData();
    }

    public async Task<IReadOnlyList<FormSubmission>> GetByFormSlugAsync(string slug)
    {
        await _lock.WaitAsync();
        try
        {
            var items = await ReadAllUnsafeAsync();
            return items
                .Where(item => string.Equals(item.FormSlug, slug.Trim(), StringComparison.OrdinalIgnoreCase))
                .OrderByDescending(item => item.SubmittedAtUtc)
                .ToArray();
        }
        finally
        {
            _lock.Release();
        }
    }

    public async Task<FormSubmission> CreateAsync(FormSubmission submission)
    {
        await _lock.WaitAsync();
        try
        {
            var items = (await ReadAllUnsafeAsync()).ToList();
            items.Add(submission);
            await WriteAllUnsafeAsync(items);
            return submission;
        }
        finally
        {
            _lock.Release();
        }
    }

    public async Task<FormSubmission?> UpdateAsync(Guid id, FormSubmission submission)
    {
        await _lock.WaitAsync();
        try
        {
            var items = (await ReadAllUnsafeAsync()).ToList();
            var index = items.FindIndex(item => item.Id == id);
            if (index < 0) return null;
            items[index] = submission;
            await WriteAllUnsafeAsync(items);
            return submission;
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

    private async Task<IReadOnlyList<FormSubmission>> ReadAllUnsafeAsync()
    {
        if (!File.Exists(_dataFilePath))
        {
            return [];
        }

        await using var stream = File.OpenRead(_dataFilePath);
        var items = await JsonSerializer.DeserializeAsync<List<FormSubmission>>(stream, _serializerOptions);
        return items ?? [];
    }

    private async Task WriteAllUnsafeAsync(IReadOnlyList<FormSubmission> items)
    {
        await using var stream = File.Create(_dataFilePath);
        await JsonSerializer.SerializeAsync(stream, items, _serializerOptions);
    }
}
