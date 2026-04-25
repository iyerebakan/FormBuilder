using FormBuilder.Domain.Models;

namespace FormBuilder.Application.Abstractions;

public interface IFormDefinitionRepository
{
    Task<IReadOnlyList<FormDefinition>> GetAllAsync();
    Task<IReadOnlyList<FormSummary>> GetSummariesAsync();
    Task<FormDefinition?> GetByIdAsync(Guid id);
    Task<FormDefinition?> GetBySlugAsync(string slug);
    Task<FormDefinition> CreateAsync(FormDefinition definition);
    Task<FormDefinition?> UpdateAsync(Guid id, FormDefinition definition);
    Task<bool> DeleteAsync(Guid id);
}
