using Microsoft.AspNetCore.Identity;
using WPFWOPDRACHT3.Models;

namespace WPFWOPDRACHT3.Services;

public sealed class LocalEmailSender : IEmailSender<UserModel>
{
    public Task SendConfirmationLinkAsync(UserModel user, string email, string confirmationLink)
        => Task.CompletedTask;

    public Task SendPasswordResetLinkAsync(UserModel user, string email, string resetLink)
        => Task.CompletedTask;

    public Task SendPasswordResetCodeAsync(UserModel user, string email, string resetCode)
        => Task.CompletedTask;
}
