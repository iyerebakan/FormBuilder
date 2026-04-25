using FormBuilder.Domain.Models;

namespace FormBuilder.Application.Abstractions;

public interface IFormSubmissionRepository
{
    Task<IReadOnlyList<FormSubmission>> GetByFormSlugAsync(string slug);
    Task<FormSubmission> CreateAsync(FormSubmission submission);
    Task<FormSubmission?> UpdateAsync(Guid id, FormSubmission submission);
}
