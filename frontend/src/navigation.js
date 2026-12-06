const catalogPath = "#/personagens";
export const defaults = { q: "", vision: "", nation: "", rarity: "", order: "az", view: "grid" };

export function readLocation() {
  const [path, query] = window.location.hash.split("?");
  const params = new URLSearchParams(query);
  const filters = {
    q: params.get("q") || "",
    vision: /^[0-7]$/.test(params.get("vision")) ? params.get("vision") : "",
    nation: /^[0-8]$/.test(params.get("nation")) ? params.get("nation") : "",
    rarity: /^[45]$/.test(params.get("rarity")) ? params.get("rarity") : "",
    order: ["za", "rarity"].includes(params.get("order")) ? params.get("order") : "az",
    view: params.get("view") === "list" ? "list" : "grid",
  };
  if (!path || path === "#" || path === catalogPath) return { filters, id: "", valid: true };
  const match = /^#\/personagens\/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/i.exec(path);
  return { filters, id: match?.[1] || "", valid: Boolean(match) };
}

export function catalogHref(filters, id = "") {
  const params = new URLSearchParams();
  for (const key of Object.keys(defaults)) {
    if (filters[key] !== defaults[key]) params.set(key, filters[key]);
  }
  const path = id ? catalogPath + "/" + encodeURIComponent(id) : catalogPath;
  return params.size ? path + "?" + params.toString() : path;
}
