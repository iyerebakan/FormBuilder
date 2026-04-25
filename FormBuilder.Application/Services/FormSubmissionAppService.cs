using FormBuilder.Application.Abstractions;
using FormBuilder.Application.Contracts;
using FormBuilder.Domain.Models;

namespace FormBuilder.Application.Services;

public sealed class FormSubmissionAppService
{
    private readonly IFormDefinitionRepository _formRepository;
    private readonly IFormSubmissionRepository _submissionRepository;

    public FormSubmissionAppService(
        IFormDefinitionRepository formRepository,
        IFormSubmissionRepository submissionRepository)
    {
        _formRepository = formRepository;
        _submissionRepository = submissionRepository;
    }

    public async Task<IReadOnlyList<FormSubmission>?> GetByFormSlugAsync(string slug, AuthUserContext user)
    {
        var form = await _formRepository.GetBySlugAsync(slug);
        if (form is null)
        {
            return null;
        }

        if (!IsAllowed(form, user))
        {
            return null;
        }

        return await _submissionRepository.GetByFormSlugAsync(slug);
    }

    public async Task<FormSubmission?> CreateAsync(string slug, SaveFormSubmissionRequest request, AuthUserContext user)
    {
        var form = await _formRepository.GetBySlugAsync(slug);
        if (form is null)
        {
            return null;
        }

        if (!IsAllowed(form, user))
        {
            return null;
        }

        if (request.Id is Guid submissionId)
        {
            var existing = (await _submissionRepository.GetByFormSlugAsync(slug)).FirstOrDefault(item => item.Id == submissionId);
            if (existing is null)
            {
                return null;
            }

            var updated = existing with
            {
                UpdatedAtUtc = DateTimeOffset.UtcNow,
                Values = request.Values
                    .Where(item => !string.IsNullOrWhiteSpace(item.Key))
                    .ToDictionary(item => item.Key, item => item.Value ?? string.Empty, StringComparer.OrdinalIgnoreCase)
            };

            return await _submissionRepository.UpdateAsync(submissionId, updated);
        }

        var submission = new FormSubmission
        {
            Id = Guid.NewGuid(),
            FormId = form.Id,
            FormSlug = form.Slug,
            SubmittedAtUtc = DateTimeOffset.UtcNow,
            Values = request.Values
                .Where(item => !string.IsNullOrWhiteSpace(item.Key))
                .ToDictionary(item => item.Key, item => item.Value ?? string.Empty, StringComparer.OrdinalIgnoreCase)
        };

        return await _submissionRepository.CreateAsync(submission);
    }

    private static bool IsAllowed(FormDefinition form, AuthUserContext user)
    {
        if (form.AuthorizedUsers.Count == 0 && form.AuthorizedGroups.Count == 0)
        {
            return true;
        }

        if (form.AuthorizedUsers.Contains(user.Username, StringComparer.OrdinalIgnoreCase))
        {
            return true;
        }

        return user.Groups.Any(group => form.AuthorizedGroups.Contains(group, StringComparer.OrdinalIgnoreCase));
    }
}
