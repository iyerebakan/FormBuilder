using FormBuilder.Domain.Models;

namespace FormBuilder.Application.Services;

public static class ComponentCatalogService
{
    public static IReadOnlyList<ComponentCatalogItem> All { get; } =
    [
        new()
        {
            Type = "text",
            DisplayName = "Text Input",
            Category = "Input",
            Description = "Tek satirli metin girisi",
            SupportsPlaceholder = true,
            SupportsTextLength = true,
            DefaultLabel = "Metin Alani"
        },
        new()
        {
            Type = "textarea",
            DisplayName = "Textarea",
            Category = "Input",
            Description = "Cok satirli metin girisi",
            SupportsPlaceholder = true,
            SupportsTextLength = true,
            DefaultLabel = "Aciklama"
        },
        new()
        {
            Type = "number",
            DisplayName = "Number",
            Category = "Input",
            Description = "Sayisal veri girisi",
            SupportsPlaceholder = true,
            SupportsNumericRange = true,
            DefaultLabel = "Sayi"
        },
        new()
        {
            Type = "date",
            DisplayName = "Date",
            Category = "Input",
            Description = "Tarih secimi",
            DefaultLabel = "Tarih"
        },
        new()
        {
            Type = "select",
            DisplayName = "Select",
            Category = "Choice",
            Description = "Acilan liste secimi",
            SupportsOptions = true,
            DefaultLabel = "Secim"
        },
        new()
        {
            Type = "radio",
            DisplayName = "Radio Group",
            Category = "Choice",
            Description = "Tek secimli radio grubu",
            SupportsOptions = true,
            DefaultLabel = "Tekli Secim"
        },
        new()
        {
            Type = "checkbox",
            DisplayName = "Checkbox",
            Category = "Choice",
            Description = "Onay kutusu",
            DefaultLabel = "Kosullari kabul ediyorum"
        }
    ];
}
