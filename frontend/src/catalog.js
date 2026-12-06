import { apiUrl } from "./api-url.js";

// Os índices correspondem aos valores serializados pelo Irminsul.Domain.
export const visions = ["Anemo", "Geo", "Electro", "Dendro", "Hydro", "Pyro", "Cryo", "Sem elemento"];
export const nations = ["Mondstadt", "Liyue", "Inazuma", "Sumeru", "Fontaine", "Natlan", "Snezhnaya", "Nod-Krai", "Não informada"];
export const weapons = ["Espada", "Espadão", "Lança", "Catalisador", "Arco"];

const weaponNames = ["Sword", "Claymore", "Polearm", "Catalyst", "Bow"];
const rarities = new Map([[4, 4], [5, 5], ["4", 4], ["5", 5], ["fourstars", 4], ["fivestars", 5]]);
const nameOrder = new Intl.Collator("pt-BR", { sensitivity: "base" });
const invalidResponse = () => new Error("A API retornou dados incompatíveis com o catálogo.");

export function safeImageUrl(value) {
  if (typeof value !== "string") return "";
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function enumIndex(value, names) {
  if (typeof value === "string") {
    const name = value.toLowerCase();
    const aliases = { none: "sem elemento", nodkrai: "nod-krai", unknown: "não informada" };
    value = /^\d+$/.test(value) ? Number(value) : names.findIndex(item => item.toLowerCase() === (aliases[name] ?? name));
  }
  if (!Number.isInteger(value) || value < 0 || value >= names.length) throw invalidResponse();
  return value;
}

function readCharacter(record) {
  if (!record || typeof record !== "object" ||
      typeof record.id !== "string" || !record.id.trim() ||
      typeof record.name !== "string" || !record.name.trim() ||
      typeof record.title !== "string" || typeof record.description !== "string" ||
      typeof record.imageUrl !== "string" ||
      (record.lore != null && typeof record.lore !== "string")) {
    throw invalidResponse();
  }
  const rarity = rarities.get(typeof record.rarity === "string" ? record.rarity.toLowerCase() : record.rarity);
  if (rarity === undefined) throw invalidResponse();
  return {
    ...record,
    rarity,
    vision: enumIndex(record.vision, visions),
    nation: enumIndex(record.nation, nations),
    weaponType: enumIndex(record.weaponType, weaponNames),
    imageUrl: safeImageUrl(record.imageUrl),
    lore: record.lore ?? null,
  };
}

async function request(path, signal) {
  let response;
  try {
    response = await fetch(apiUrl(path), { signal, headers: { Accept: "application/json" } });
  } catch (error) {
    if (signal?.aborted || error?.name === "AbortError") throw error;
    throw new Error("Não foi possível conectar à API do IRMINSUL.", { cause: error });
  }
  if (!response.ok) {
    const message = response.status === 404
      ? "O recurso solicitado não foi encontrado."
      : `Não foi possível consultar o catálogo (HTTP ${response.status}).`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  try {
    return await response.json();
  } catch (error) {
    if (signal?.aborted || error?.name === "AbortError") throw error;
    throw invalidResponse();
  }
}

export async function getCharacters(signal) {
  const records = await request("/characters", signal);
  if (!Array.isArray(records)) throw invalidResponse();
  return records.map(readCharacter);
}

export async function getCharacter(id, signal) {
  return readCharacter(await request(`/characters/${encodeURIComponent(id)}`, signal));
}

function searchKey(text) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").trim().toLocaleLowerCase("pt-BR");
}

export function filterCharacters(characters, { q = "", vision = "", nation = "", rarity = "" } = {}) {
  const term = searchKey(q);
  return characters.filter(character =>
    searchKey(character.name).includes(term) &&
    (vision === "" || String(character.vision) === vision) &&
    (nation === "" || String(character.nation) === nation) &&
    (rarity === "" || String(character.rarity) === rarity)
  ).sort((first, second) => nameOrder.compare(first.name, second.name));
}
