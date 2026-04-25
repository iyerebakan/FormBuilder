using FormBuilder.Application.Abstractions;
using FormBuilder.Application.Contracts;
using FormBuilder.Application.Services;
using FormBuilder.Infrastructure.Repositories;
using FormBuilder.Infrastructure.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddOpenApi();
builder.Services.AddCors(options =>
{
    options.AddPolicy("frontend", policy =>
    {
        policy
            .WithOrigins(
                "http://localhost:5173",
                "https://localhost:5173",
                "http://localhost:5174",
                "https://localhost:5174")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});
builder.Services.AddSingleton<IFormDefinitionRepository>(_ => new JsonFormDefinitionRepository(builder.Environment.ContentRootPath));
builder.Services.AddSingleton<IFormSubmissionRepository>(_ => new JsonFormSubmissionRepository(builder.Environment.ContentRootPath));
builder.Services.AddSingleton<IUserAccountRepository>(_ => new JsonUserAccountRepository(builder.Environment.ContentRootPath));
builder.Services.AddSingleton<IUserGroupRepository>(_ => new JsonUserGroupRepository(builder.Environment.ContentRootPath));
builder.Services.AddSingleton<IAuthService, DemoAuthService>();
builder.Services.AddSingleton<FormDefinitionAppService>();
builder.Services.AddSingleton<FormSubmissionAppService>();
builder.Services.AddSingleton<IdentityAppService>();

var app = builder.Build();

app.UseCors("frontend");

app.UseSwagger();
app.UseSwaggerUI(options =>
{
    options.SwaggerEndpoint("/swagger/v1/swagger.json", "Form Builder API v1");
    options.RoutePrefix = "swagger";
});

app.MapGet("/api/health", () => Results.Ok(new { status = "ok" }));
app.MapGet("/api/environment", () =>
{
    var machineName = Environment.MachineName;
    var userName = Environment.UserName;
    return Results.Ok(new { machineName = $"{machineName}\\{userName}" });
});
app.MapGet("/api/component-catalog", () => Results.Ok(ComponentCatalogService.All));
app.MapPost("/api/auth/login", (LoginRequest request, IAuthService authService) =>
{
    var result = authService.Login(request);
    return result is null ? Results.Unauthorized() : Results.Ok(result);
});

app.MapGet("/api/admin/users", async (HttpContext httpContext, IdentityAppService service, IAuthService authService) =>
{
    var user = ResolveUser(httpContext, authService);
    if (user is null) return Results.Unauthorized();
    return Results.Ok(await service.GetUsersAsync());
});

app.MapPost("/api/admin/users", async (SaveUserRequest request, HttpContext httpContext, IdentityAppService service, IAuthService authService) =>
{
    var user = ResolveUser(httpContext, authService);
    if (user is null) return Results.Unauthorized();
    return Results.Ok(await service.CreateUserAsync(request));
});

app.MapGet("/api/admin/groups", async (HttpContext httpContext, IdentityAppService service, IAuthService authService) =>
{
    var user = ResolveUser(httpContext, authService);
    if (user is null) return Results.Unauthorized();
    return Results.Ok(await service.GetGroupsAsync());
});

app.MapPost("/api/admin/groups", async (SaveUserGroupRequest request, HttpContext httpContext, IdentityAppService service, IAuthService authService) =>
{
    var user = ResolveUser(httpContext, authService);
    if (user is null) return Results.Unauthorized();
    return Results.Ok(await service.CreateGroupAsync(request));
});

app.MapPut("/api/admin/groups/{id:guid}", async (Guid id, SaveUserGroupRequest request, HttpContext httpContext, IdentityAppService service, IAuthService authService) =>
{
    var user = ResolveUser(httpContext, authService);
    if (user is null) return Results.Unauthorized();
    var saved = await service.UpdateGroupAsync(id, request);
    return saved is null ? Results.NotFound() : Results.Ok(saved);
});

app.MapGet("/api/admin/forms", async (HttpContext httpContext, FormDefinitionAppService service, IAuthService authService) =>
{
    var user = ResolveUser(httpContext, authService);
    if (user is null) return Results.Unauthorized();
    var forms = await service.GetAdminFormsAsync(user);
    return Results.Ok(forms.OrderBy(form => form.Name));
});

app.MapGet("/api/admin/forms/{id:guid}", async (Guid id, HttpContext httpContext, FormDefinitionAppService service, IAuthService authService) =>
{
    var user = ResolveUser(httpContext, authService);
    if (user is null) return Results.Unauthorized();
    var form = await service.GetByIdAsync(id, user);
    return form is null ? Results.NotFound() : Results.Ok(form);
});

app.MapPost("/api/admin/forms", async (SaveFormDefinitionRequest request, HttpContext httpContext, FormDefinitionAppService service, IAuthService authService) =>
{
    var user = ResolveUser(httpContext, authService);
    if (user is null) return Results.Unauthorized();
    var validationErrors = service.Validate(request);
    if (validationErrors.Count > 0)
    {
        return Results.ValidationProblem(validationErrors);
    }

    var saved = await service.CreateAsync(request);
    return Results.Created($"/api/admin/forms/{saved.Id}", saved);
});

app.MapPut("/api/admin/forms/{id:guid}", async (Guid id, SaveFormDefinitionRequest request, HttpContext httpContext, FormDefinitionAppService service, IAuthService authService) =>
{
    var user = ResolveUser(httpContext, authService);
    if (user is null) return Results.Unauthorized();
    var validationErrors = service.Validate(request);
    if (validationErrors.Count > 0)
    {
        return Results.ValidationProblem(validationErrors);
    }

    var updated = await service.UpdateAsync(id, request);
    return updated is null ? Results.NotFound() : Results.Ok(updated);
});

app.MapDelete("/api/admin/forms/{id:guid}", async (Guid id, HttpContext httpContext, FormDefinitionAppService service, IAuthService authService) =>
{
    var user = ResolveUser(httpContext, authService);
    if (user is null) return Results.Unauthorized();
    var deleted = await service.DeleteAsync(id);
    return deleted ? Results.NoContent() : Results.NotFound();
});

app.MapGet("/api/forms", async (HttpContext httpContext, FormDefinitionAppService service, IAuthService authService) =>
{
    var user = ResolveUser(httpContext, authService);
    if (user is null) return Results.Unauthorized();
    var forms = await service.GetPublicMenuAsync(user);
    return Results.Ok(forms);
});

app.MapGet("/api/forms/{slug}", async (string slug, HttpContext httpContext, FormDefinitionAppService service, IAuthService authService) =>
{
    var user = ResolveUser(httpContext, authService);
    if (user is null) return Results.Unauthorized();
    var form = await service.GetBySlugAsync(slug, user);
    return form is null ? Results.NotFound() : Results.Ok(form);
});

app.MapGet("/api/forms/{slug}/submissions", async (string slug, HttpContext httpContext, FormSubmissionAppService service, IAuthService authService) =>
{
    var user = ResolveUser(httpContext, authService);
    if (user is null) return Results.Unauthorized();
    var items = await service.GetByFormSlugAsync(slug, user);
    return items is null ? Results.NotFound() : Results.Ok(items);
});

app.MapPost("/api/forms/{slug}/submissions", async (string slug, SaveFormSubmissionRequest request, HttpContext httpContext, FormSubmissionAppService service, IAuthService authService) =>
{
    var user = ResolveUser(httpContext, authService);
    if (user is null) return Results.Unauthorized();
    var saved = await service.CreateAsync(slug, request, user);
    if (saved is null)
    {
        return Results.NotFound();
    }

    return Results.Created($"/api/forms/{slug}/submissions/{saved.Id}", saved);
});

app.MapOpenApi();

app.Run();

static AuthUserContext? ResolveUser(HttpContext httpContext, IAuthService authService)
{
    var username = httpContext.Request.Headers["X-Auth-User"].FirstOrDefault();
    var token = httpContext.Request.Headers["X-Auth-Token"].FirstOrDefault();
    return authService.Validate(username ?? string.Empty, token ?? string.Empty);
}
