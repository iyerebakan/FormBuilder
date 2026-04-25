namespace FormBuilder.Application.Contracts;

public sealed class SaveFormDefinitionRequest
{
    public Guid? ProjectId { get; init; }
    public string ProjectName { get; init; } = string.Empty;
    public string Name { get; init; } = string.Empty;
    public string Slug { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public string SubmitLabel { get; init; } = "Gonder";
    public IReadOnlyList<string> AuthorizedUsers { get; init; } = [];
    public IReadOnlyList<string> AuthorizedGroups { get; init; } = [];
    public IReadOnlyList<SaveFormComponentRequest> Components { get; init; } = [];
}

public sealed class SaveFormComponentRequest
{
    public Guid? Id { get; init; }
    public string Type { get; init; } = string.Empty;
    public string Key { get; init; } = string.Empty;
    public string Label { get; init; } = string.Empty;
    public string Placeholder { get; init; } = string.Empty;
    public string HelpText { get; init; } = string.Empty;
    public bool Required { get; init; }
    public int Width { get; init; } = 12;
    public string DefaultValue { get; init; } = string.Empty;
    public int? MinLength { get; init; }
    public int? MaxLength { get; init; }
    public decimal? MinValue { get; init; }
    public decimal? MaxValue { get; init; }
    public IReadOnlyList<SaveComponentOptionRequest> Options { get; init; } = [];
}

public sealed class SaveComponentOptionRequest
{
    public Guid? Id { get; init; }
    public string Label { get; init; } = string.Empty;
    public string Value { get; init; } = string.Empty;
}
