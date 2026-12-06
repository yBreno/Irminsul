using System.Net;
using System.Text.Json;
using Irminsul.Application.DTos.External;
using Irminsul.Application.Exceptions;
using Irminsul.Application.Interfaces;

namespace Irminsul.Infrastructure.External;

public class GenshinApiClient(HttpClient httpClient) : IGenshinApiClient
{
    public async Task<GenshinCharacterDto?> GetCharacterAsync(string name)
    {
        try
        {
            var query = Uri.EscapeDataString(name.Trim());
            using var response = await httpClient.GetAsync($"api/v5/characters?query={query}");
            if (response.StatusCode == HttpStatusCode.NotFound)
            {
                return null;
            }

            response.EnsureSuccessStatusCode();
            var json = await response.Content.ReadAsStringAsync();
            // genshin-db returns HTTP 200 with an empty body when no name matches.
            return string.IsNullOrWhiteSpace(json)
                ? null
                : JsonSerializer.Deserialize<GenshinCharacterDto>(json, JsonSerializerOptions.Web);
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException)
        {
            throw new ExternalCatalogException(ex);
        }
    }
}
