import test from "node:test";
import assert from "node:assert/strict";
import { visions, nations, weapons, getCharacters, getCharacter, filterCharacters, safeImageUrl } from "./catalog.js";

const character = {
  id: "10000000-0000-0000-0000-000000000001",
  name: "Ágata", title: "Título", rarity: 4, vision: 0, nation: 0, weaponType: 0,
  imageUrl: "https://example.org/retrato.png", description: "Descrição", lore: null,
};

test("rótulos acompanham os valores numéricos do domínio", () => {
  assert.deepEqual(visions, ["Anemo", "Geo", "Electro", "Dendro", "Hydro", "Pyro", "Cryo", "Sem elemento"]);
  assert.deepEqual(nations, ["Mondstadt", "Liyue", "Inazuma", "Sumeru", "Fontaine", "Natlan", "Snezhnaya", "Nod-Krai", "Não informada"]);
  assert.deepEqual(weapons, ["Espada", "Espadão", "Lança", "Catalisador", "Arco"]);
});

test("lista usa GET /characters e repassa o sinal de cancelamento", async t => {
  const { signal } = new AbortController();
  t.mock.method(globalThis, "fetch", async (path, options) => {
    assert.equal(path, "/characters");
    assert.equal(options.signal, signal);
    assert.equal(options.headers.Accept, "application/json");
    return Response.json([character]);
  });
  assert.deepEqual(await getCharacters(signal), [character]);
});

test("detalhe consulta o ID e normaliza enums textuais", async t => {
  t.mock.method(globalThis, "fetch", async path => {
    assert.equal(path, "/characters/" + character.id);
    return Response.json({ ...character, rarity: "FiveStars", vision: "Electro", nation: "4", weaponType: "Polearm" });
  });
  assert.deepEqual(await getCharacter(character.id), { ...character, rarity: 5, vision: 2, nation: 4, weaponType: 2 });
});

test("lista vazia é um resultado válido", async t => {
  t.mock.method(globalThis, "fetch", async () => Response.json([]));
  assert.deepEqual(await getCharacters(), []);
});

test("busca ignora acentos e aplica os filtros em conjunto, incluindo o valor zero", () => {
  const other = { ...character, name: "Zeta", rarity: 5, vision: 5, nation: 1 };
  const source = [other, character];
  assert.deepEqual(filterCharacters(source, {}), [character, other]);
  assert.deepEqual(filterCharacters(source, { q: "  AGA ", vision: "0", nation: "0", rarity: "4" }), [character]);
  assert.deepEqual(filterCharacters(source, { vision: "0", nation: "1" }), []);
  assert.equal(source[0], other);
});

test("somente imagens com URL HTTP ou HTTPS absoluta são exibidas", () => {
  assert.equal(safeImageUrl(character.imageUrl), character.imageUrl);
  assert.equal(safeImageUrl("http://localhost/i.png"), "http://localhost/i.png");
  for (const url of [null, "", "/pic.png", "data:image/png,invalid", "javascript:alert(1)"]) {
    assert.equal(safeImageUrl(url), "");
  }
});

test("erros da API preservam o status HTTP", async t => {
  const mockFetch = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 503 }));
  await assert.rejects(getCharacters(), { status: 503 });
  mockFetch.mock.mockImplementation(async () => new Response(null, { status: 404 }));
  await assert.rejects(getCharacter(character.id), { status: 404 });
});

test("rede indisponível tem mensagem própria e cancelamento preserva sua identidade", async t => {
  const mockFetch = t.mock.method(globalThis, "fetch", async () => { throw new TypeError("fetch failed"); });
  await assert.rejects(getCharacters(), /conectar à API/);
  const controller = new AbortController();
  controller.abort();
  mockFetch.mock.mockImplementation(async () => { throw controller.signal.reason; });
  await assert.rejects(getCharacters(controller.signal), error => error === controller.signal.reason);
});

test("respostas incompatíveis não aparecem como catálogo vazio", async t => {
  const mockFetch = t.mock.method(globalThis, "fetch", async () => new Response("<html></html>"));
  await assert.rejects(getCharacters(), /incompatíveis/);
  for (const data of [{}, [null], [{ ...character, vision: 9 }], [{ ...character, rarity: [4] }]]) {
    mockFetch.mock.mockImplementation(async () => Response.json(data));
    await assert.rejects(getCharacters(), /incompatíveis/);
  }
});
