using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using WPFWOPDRACHT3.Data;
using WPFWOPDRACHT3.Models;

if (Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") != "Testing")
    throw new InvalidOperationException("Testaccounts mogen alleen in Testing worden aangemaakt.");

var password = Environment.GetEnvironmentVariable("CI_TEST_PASSWORD")
    ?? throw new InvalidOperationException("CI_TEST_PASSWORD ontbreekt.");

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<PortofolioContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));
builder.Services.AddIdentity<UserModel, IdentityRole>()
    .AddEntityFrameworkStores<PortofolioContext>();

using var app = builder.Build();
using var scope = app.Services.CreateScope();
var roles = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
var users = scope.ServiceProvider.GetRequiredService<UserManager<UserModel>>();

foreach (var (email, role) in new[]
{
    ("gast@test.nl", "Gast"),
    ("editor@test.nl", "Editor"),
    ("admin@test.nl", "Admin")
})
{
    if (!await roles.RoleExistsAsync(role))
    {
        var createdRole = await roles.CreateAsync(new IdentityRole(role));
        if (!createdRole.Succeeded)
            throw new InvalidOperationException(string.Join("; ", createdRole.Errors.Select(e => e.Description)));
    }

    var user = await users.FindByEmailAsync(email);
    if (user is null)
    {
        user = new UserModel { UserName = email, Email = email };
        var created = await users.CreateAsync(user, password);
        if (!created.Succeeded)
            throw new InvalidOperationException(string.Join("; ", created.Errors.Select(e => e.Description)));
    }

    if (!await users.IsInRoleAsync(user, role))
    {
        var assigned = await users.AddToRoleAsync(user, role);
        if (!assigned.Succeeded)
            throw new InvalidOperationException(string.Join("; ", assigned.Errors.Select(e => e.Description)));
    }
}

Console.WriteLine("Drie testaccounts met rollen klaargezet in Testing.");
