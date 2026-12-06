using Irminsul.Api.Extensions;
using Irminsul.Api.Middleware;
using Irminsul.Api.Seed;
using Irminsul.Application.Interfaces;
using Irminsul.Application.Services;
using Irminsul.Infrastructure.External;
using Irminsul.Infrastructure.Persistence.Context;
using Irminsul.Infrastructure.Persistence.Repositories;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

// Services

builder.Services.AddControllers();

// Database

builder.Services.AddDbContext<IrminsulContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")
    ));

// Application

builder.Services.AddScoped<ICharacterRepository, CharacterRepository>();
builder.Services.AddScoped<CharacterService>();

builder.Services.AddApplicationValidation();

// External Services

builder.Services.AddHttpClient<IGenshinApiClient, GenshinApiClient>(client =>
{
    client.BaseAddress = new Uri(
        "https://genshin-db-api.vercel.app/"
    );
});

// OpenAPI

builder.Services.AddOpenApi();


// Build

var app = builder.Build();

if (args.Contains("--seed-catalog", StringComparer.Ordinal))
{
    using var scope = app.Services.CreateScope();
    await CatalogSeed.RunAsync(scope.ServiceProvider);
    return;
}

// Middleware

app.UseMiddleware<ExceptionHandlingMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseAuthorization();

app.MapControllers();
app.MapGet("/", (IWebHostEnvironment environment) =>
{
    var index = environment.WebRootFileProvider.GetFileInfo("index.html");
    return index.Exists
        ? Results.File(index.CreateReadStream(), "text/html; charset=utf-8")
        : Results.NotFound();
}).ExcludeFromDescription();

app.Run();
