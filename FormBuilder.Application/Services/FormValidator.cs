using FormBuilder.Application.Contracts;

namespace FormBuilder.Application.Services;

public static class FormValidator
{
    public static Dictionary<string, string[]> Validate(SaveFormDefinitionRequest request)
    {
        var errors = new Dictionary<string, string[]>();

        if (string.IsNullOrWhiteSpace(request.Name))
        {
            errors["name"] = ["Form adi zorunludur."];
        }

        if (string.IsNullOrWhiteSpace(request.ProjectName))
        {
            errors["projectName"] = ["Proje adi zorunludur."];
        }

        if (string.IsNullOrWhiteSpace(request.Slug))
        {
            errors["slug"] = ["Slug zorunludur."];
        }

        if (request.Components.Count == 0)
        {
            errors["components"] = ["En az bir component eklemelisiniz."];
        }

        var duplicatedKeys = request.Components
            .Where(component => !string.IsNullOrWhiteSpace(component.Key))
            .GroupBy(component => component.Key.Trim(), StringComparer.OrdinalIgnoreCase)
            .Where(group => group.Count() > 1)
            .Select(group => group.Key)
            .ToArray();

        if (duplicatedKeys.Length > 0)
        {
            errors["components.keys"] = [$"Ayni field key birden fazla kullanildi: {string.Join(", ", duplicatedKeys)}"];
        }

        for (var index = 0; index < request.Components.Count; index++)
        {
            var component = request.Components[index];
            var prefix = $"components[{index}]";

            if (string.IsNullOrWhiteSpace(component.Type))
            {
                errors[$"{prefix}.type"] = ["Component tipi zorunludur."];
            }

            if (string.IsNullOrWhiteSpace(component.Key))
            {
                errors[$"{prefix}.key"] = ["Field key zorunluludur."];
            }

            if (string.IsNullOrWhiteSpace(component.Label))
            {
                errors[$"{prefix}.label"] = ["Etiket zorunludur."];
            }

            if (component.Width is < 1 or > 12)
            {
                errors[$"{prefix}.width"] = ["Grid genisligi 1 ile 12 arasinda olmalidir."];
            }

            var supportsOptions = component.Type is "select" or "radio";
            if (supportsOptions && component.Options.Count == 0)
            {
                errors[$"{prefix}.options"] = ["Bu component icin en az bir secenek gereklidir."];
            }
        }

        return errors;
    }
}
