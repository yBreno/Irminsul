using System.Data;
using System.Text.Json;
using Irminsul.Application.DTos.External;
using Irminsul.Application.Services;
using Irminsul.Infrastructure.Persistence.Context;
using Microsoft.EntityFrameworkCore;

namespace Irminsul.Api.Seed;

public static class CatalogSeed
{
    public static async Task RunAsync(IServiceProvider services)
    {
        using var source = typeof(CatalogSeed).Assembly.GetManifestResourceStream("Irminsul.CatalogSeed.json")
            ?? throw new InvalidOperationException("A base de personagens não está disponível.");
        var snapshot = await JsonSerializer.DeserializeAsync<GenshinCharacterDto[]>(source, JsonSerializerOptions.Web)
            ?? throw new InvalidOperationException("A base de personagens está vazia.");
        var characters = snapshot.Select(CharacterService.ConvertExternalCharacter).ToArray();
        var db = services.GetRequiredService<IrminsulContext>();
        await using var transaction = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        var names = await db.Characters.Select(character => character.Name).ToListAsync();
        var known = names.ToHashSet(StringComparer.OrdinalIgnoreCase);
        var additions = characters.Where(character => known.Add(character.Name)).ToArray();
        db.Characters.AddRange(additions);
        await db.SaveChangesAsync();
        await transaction.CommitAsync();
        Console.WriteLine($"{additions.Length} incluídos e {characters.Length - additions.Length} já existentes.");
    }
}
