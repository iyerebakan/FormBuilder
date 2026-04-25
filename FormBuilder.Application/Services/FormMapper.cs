using FormBuilder.Application.Contracts;
using FormBuilder.Domain.Models;

namespace FormBuilder.Application.Services;

public static class FormMapper
{
    public static FormDefinition ToDefinition(SaveFormDefinitionRequest request, Guid? id = null)
    {
        var now = DateTimeOffset.UtcNow;

        return new FormDefinition
        {
            Id = id ?? Guid.NewGuid(),
            ProjectId = request.ProjectId ?? Guid.NewGuid(),
            ProjectName = string.IsNullOrWhiteSpace(request.ProjectName) ? "Genel Proje" : request.ProjectName.Trim(),
            Name = request.Name.Trim(),
            Slug = request.Slug.Trim().ToLowerInvariant(),
            Description = request.Description.Trim(),
            SubmitLabel = string.IsNullOrWhiteSpace(request.SubmitLabel) ? "Gonder" : request.SubmitLabel.Trim(),
            AuthorizedUsers = request.AuthorizedUsers
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value.Trim().ToLowerInvariant())
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToArray(),
            AuthorizedGroups = request.AuthorizedGroups
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value.Trim().ToLowerInvariant())
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToArray(),
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
            Components = request.Components.Select(component => new FormComponentDefinition
            {
                Id = component.Id ?? Guid.NewGuid(),
                Type = component.Type.Trim().ToLowerInvariant(),
                Key = component.Key.Trim(),
                Label = component.Label.Trim(),
                Placeholder = component.Placeholder.Trim(),
                HelpText = component.HelpText.Trim(),
                Required = component.Required,
                Width = component.Width,
                DefaultValue = component.DefaultValue.Trim(),
                MinLength = component.MinLength,
                MaxLength = component.MaxLength,
                MinValue = component.MinValue,
                MaxValue = component.MaxValue,
                Options = component.Options.Select(option => new ComponentOption
                {
                    Id = option.Id ?? Guid.NewGuid(),
                    Label = option.Label.Trim(),
                    Value = option.Value.Trim()
                }).ToArray()
            }).ToArray()
        };
    }
}
