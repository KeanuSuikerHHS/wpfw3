using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Identity;
using WPFWOPDRACHT3.Models;

namespace WPFWOPDRACHT3.Endpoints;

public static class AuthEndpoints
{
    public sealed record RegisterRequest(string Email, string Password);

    public static void MapAuthEndpoints(this WebApplication app)
    {
        app.MapPost("/auth/signup", async (
            RegisterRequest dto, UserManager<UserModel> users) =>
        {
            if (string.IsNullOrWhiteSpace(dto.Email) ||
                !new EmailAddressAttribute().IsValid(dto.Email))
                return Results.ValidationProblem(new Dictionary<string, string[]>
                {
                    ["InvalidEmail"] = ["Vul een geldig e-mailadres in."]
                });

            var user = new UserModel { UserName = dto.Email, Email = dto.Email };
            var created = await users.CreateAsync(user, dto.Password);
            if (!created.Succeeded)
                return Results.BadRequest(created.Errors);

            var assigned = await users.AddToRoleAsync(user, "Gast");
            if (!assigned.Succeeded)
            {
                await users.DeleteAsync(user);
                return Results.Problem("Registratie mislukt: de rol Gast kon niet worden toegekend.");
            }

            return Results.Ok(new { message = "Account aangemaakt als Gast. Log nu in." });
        });
    }
}
