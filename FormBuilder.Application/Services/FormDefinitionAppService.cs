using FormBuilder.Application.Abstractions;
using FormBuilder.Application.Contracts;
using FormBuilder.Domain.Models;

namespace FormBuilder.Application.Services;

public sealed class FormDefinitionAppService
{
    private readonly IFormDefinitionRepository _repository;

    public FormDefinitionAppService(IFormDefinitionRepository repository)
    {
        _repository = repository;
    }

    public async Task<IReadOnlyList<FormDefinition>> GetAdminFormsAsync(AuthUserContext user)
    {
        var forms = await _repository.GetAllAsync();
        return forms.Where(form => IsAllowed(form, user)).ToArray();
    }

    public async Task<IReadOnlyList<FormSummary>> GetPublicMenuAsync(AuthUserContext user)
    {
        var forms = await _repository.GetSummariesAsync();
        return forms.Where(form => IsAllowed(form, user)).ToArray();
    }

    public async Task<FormDefinition?> GetByIdAsync(Guid id, AuthUserContext user)
    {
        var form = await _repository.GetByIdAsync(id);
        return form is not null && IsAllowed(form, user) ? form : null;
    }

    public async Task<FormDefinition?> GetBySlugAsync(string slug, AuthUserContext user)
    {
        var form = await _repository.GetBySlugAsync(slug);
        return form is not null && IsAllowed(form, user) ? form : null;
    }

    public Dictionary<string, string[]> Validate(SaveFormDefinitionRequest request) => FormValidator.Validate(request);

    public Task<FormDefinition> CreateAsync(SaveFormDefinitionRequest request)
    {
        var definition = FormMapper.ToDefinition(request);
        return _repository.CreateAsync(definition);
    }

    public Task<FormDefinition?> UpdateAsync(Guid id, SaveFormDefinitionRequest request)
    {
        var definition = FormMapper.ToDefinition(request, id);
        return _repository.UpdateAsync(id, definition);
    }

    public Task<bool> DeleteAsync(Guid id) => _repository.DeleteAsync(id);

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

    private static bool IsAllowed(FormSummary form, AuthUserContext user)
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
