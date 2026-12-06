using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace Irminsul.Api.Extensions;

[AttributeUsage(AttributeTargets.Method)]
public sealed class CatalogAdminAttribute : Attribute, IAuthorizationFilter
{
    public void OnAuthorization(AuthorizationFilterContext context)
    {
        var configuration = context.HttpContext.RequestServices.GetRequiredService<IConfiguration>();
        var expected = configuration["CatalogAdmin:Token"];
        if (string.IsNullOrWhiteSpace(expected) || expected.Length < 32)
        {
            context.Result = new ObjectResult(new { message = "A administração está desativada no servidor." })
            {
                StatusCode = StatusCodes.Status503ServiceUnavailable
            };
            return;
        }

        var authorization = context.HttpContext.Request.Headers.Authorization.ToString();
        const string bearer = "Bearer ";
        if (!authorization.StartsWith(bearer, StringComparison.OrdinalIgnoreCase) ||
            !CryptographicOperations.FixedTimeEquals(
                Encoding.UTF8.GetBytes(authorization[bearer.Length..]), Encoding.UTF8.GetBytes(expected)))
        {
            context.HttpContext.Response.Headers.WWWAuthenticate = "Bearer";
            context.Result = new UnauthorizedObjectResult(new { message = "Informe uma chave de administração válida." });
        }
    }
}
