using System.Net;
using Irminsul.Application.Exceptions;
using Irminsul.Application.Interfaces;
using Irminsul.Application.Services;
using Irminsul.Domain.Entities;
using Irminsul.Infrastructure.External;
using Moq;

namespace Irminsul.Tests;

public class CharacterImportTests
{
    private const string UpstreamRecord = """
        {
            "name": "Hu Tao", "title": "Fragrance in Thaw", "rarity": 5,
            "elementText": "Pyro", "weaponText": "Polearm", "region": "Liyue",
            "description": "Descrição", "images": { "hoyowiki_icon": "https://example.com/icon.png" }
        }
        """;

    [Fact]
    public async Task Import_reads_nested_image_once_and_checks_canonical_name()
    {
        using var handler = new CatalogResponse(HttpStatusCode.OK, UpstreamRecord);
        using var http = new HttpClient(handler) { BaseAddress = new Uri("https://catalog.test/") };
        var repository = new Mock<ICharacterRepository>();
        repository.Setup(r => r.AddAsync(It.IsAny<Character>())).ReturnsAsync((Character c) => c);
        var service = new CharacterService(repository.Object, new GenshinApiClient(http));

        var result = await service.ImportCharacterFromExternalApiAsync(" Hu Tao&x=1 ");

        Assert.Equal("https://example.com/icon.png", result.ImageUrl);
        Assert.Equal("/api/v5/characters?query=Hu%20Tao%26x%3D1", Assert.Single(handler.Requests).PathAndQuery);
        repository.Verify(r => r.GetByNameAsync("Hu Tao"), Times.Once);
    }

    [Theory]
    [InlineData(HttpStatusCode.OK, "")]
    [InlineData(HttpStatusCode.OK, "null")]
    [InlineData(HttpStatusCode.NotFound, "")]
    public async Task Missing_external_character_returns_not_found(HttpStatusCode status, string body)
    {
        using var handler = new CatalogResponse(status, body);
        using var http = new HttpClient(handler) { BaseAddress = new Uri("https://catalog.test/") };
        var service = new CharacterService(Mock.Of<ICharacterRepository>(), new GenshinApiClient(http));

        await Assert.ThrowsAsync<CharacterNotFoundException>(() => service.ImportCharacterFromExternalApiAsync("ausente"));
    }

    [Theory]
    [InlineData(HttpStatusCode.ServiceUnavailable, "")]
    [InlineData(HttpStatusCode.OK, "<html>")]
    public async Task Failed_catalog_response_remains_a_dependency_error(HttpStatusCode status, string body)
    {
        using var handler = new CatalogResponse(status, body);
        using var http = new HttpClient(handler) { BaseAddress = new Uri("https://catalog.test/") };
        var client = new GenshinApiClient(http);

        await Assert.ThrowsAsync<ExternalCatalogException>(() => client.GetCharacterAsync("Hu Tao"));
    }

    [Fact]
    public async Task Unknown_region_does_not_persist_a_mislabeled_character()
    {
        using var handler = new CatalogResponse(HttpStatusCode.OK, UpstreamRecord.Replace("Liyue", "Other"));
        using var http = new HttpClient(handler) { BaseAddress = new Uri("https://catalog.test/") };
        var repository = new Mock<ICharacterRepository>();
        var service = new CharacterService(repository.Object, new GenshinApiClient(http));

        await Assert.ThrowsAsync<UnsupportedCharacterException>(() => service.ImportCharacterFromExternalApiAsync("Hu Tao"));
        repository.Verify(r => r.AddAsync(It.IsAny<Character>()), Times.Never);
    }

    private sealed class CatalogResponse(HttpStatusCode status, string content) : HttpMessageHandler
    {
        public List<Uri> Requests { get; } = [];

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken token)
        {
            Requests.Add(request.RequestUri!);
            return Task.FromResult(new HttpResponseMessage(status) { Content = new StringContent(content) });
        }
    }
}
