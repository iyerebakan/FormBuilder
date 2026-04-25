using FormBuilder.Application.Contracts;

namespace FormBuilder.Application.Abstractions;

public interface IAuthService
{
    LoginResponse? Login(LoginRequest request);
    AuthUserContext? Validate(string username, string token);
}
