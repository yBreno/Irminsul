import React, { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { AlertCircle, ArrowUpRight, BookOpen, Compass, Github, Grid2X2, Leaf, List, Map, RotateCcw, Search, Users, X } from "lucide-react";
import { filterCharacters, getCharacter, getCharacters } from "./catalog";
import { BackLink, CharacterCard, CharacterDetail } from "./Character";
import CatalogAdmin from "./CatalogAdmin";
import { FilterPicker, FilterTrigger } from "./FilterPicker";
import { catalogHref, defaults, readLocation } from "./navigation";
import "./theme.css";

function useCatalogData(id, valid) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!valid) return;
    const controller = new AbortController();
    const load = id ? getCharacter(id, controller.signal) : getCharacters(controller.signal);
    load.then(data => {
      if (!controller.signal.aborted) setResult({ id, attempt, data });
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ id, attempt, error });
    });
    return () => controller.abort();
  }, [id, valid, attempt]);
  const current = result?.id === id && result.attempt === attempt ? result : {};
  return { ...current, retry: () => setAttempt(n => n + 1) };
}

function AboutDialog({ dialog }) {
  return <dialog className="about-dialog" ref={dialog} aria-labelledby="about-title"
    onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
    <div>
      <button type="button" className="close" aria-label="Fechar" onClick={() => dialog.current.close()}><X size={20} /></button>
      <img src="/art/irminsul-tree.png" alt="" width="58" height="52" />
      <h2 id="about-title">Sobre o Irminsul</h2>
      <p>Uma enciclopédia de personagens de Genshin Impact criada por Breno. Os registros vêm da API do IRMINSUL e podem ser explorados por elemento, região e raridade.</p>
      <a className="back-link" href="https://github.com/yBreno/Irminsul">Conhecer o projeto <ArrowUpRight size={15} /></a>
    </div>
  </dialog>;
}

function Header({ listHref, jumpToFilter, openFilter, onAbout }) {
  return <header className="site-header"><div className="header-inner">
    <a className="brand" href={listHref} aria-label="Irminsul, início"><img src="/art/irminsul-tree.png" alt="" /><span>IRMINSUL</span></a>
    <nav className="main-nav" aria-label="Navegação principal">
      <a href={listHref} className="active"><Users size={16} />Personagens</a>
      <button aria-expanded={openFilter === "vision"} onClick={() => jumpToFilter("vision")}><Leaf size={16} />Elementos</button>
      <button aria-expanded={openFilter === "nation"} onClick={() => jumpToFilter("nation")}><Map size={16} />Regiões</button>
      <button onClick={onAbout}><BookOpen size={16} />Sobre</button>
    </nav>
    <a className="header-end" href="https://github.com/yBreno/Irminsul" aria-label="Código do IRMINSUL no GitHub"><Github size={19} /></a>
  </div></header>;
}

function Status({ error, onRetry }) {
  if (!error) return <div className="empty-state" role="status"><Compass size={30} /><p>Consultando o arquivo…</p></div>;
  return <div className="error-state" role="alert"><AlertCircle size={30} />
    <h2>{error.status === 404 ? "Registro não encontrado" : "Falha ao consultar o arquivo"}</h2>
    <p>{error.message}</p>
    {error.status !== 404 && <button className="action" onClick={onRetry}>Tentar novamente</button>}
  </div>;
}

function Catalog({ filters, update, data, error, retry, openFilter, setOpenFilter }) {
  const filterArea = useRef(null);
  const closeFilter = useCallback((restoreFocus = true) => {
    setOpenFilter("");
    if (restoreFocus) document.getElementById("filter-" + openFilter)?.focus();
  }, [openFilter, setOpenFilter]);
  const set = (key, value) => update({ ...filters, [key]: value });
  const clear = () => update({ ...defaults, order: filters.order, view: filters.view });
  const hasFilters = Boolean(filters.q || filters.vision || filters.nation || filters.rarity);
  const filtered = data ? filterCharacters(data, filters) : [];
  if (filters.order === "za") filtered.reverse();
  if (filters.order === "rarity") filtered.sort((a, b) => b.rarity - a.rarity);
  return <>
    <section className="hero" aria-labelledby="page-heading"><div className="hero-copy">
      <h1 id="page-heading" tabIndex="-1">Explore o mundo de <em>Teyvat.</em></h1>
      <p>Enciclopédia de personagens de Genshin Impact.</p>
    </div></section>
    <section className="catalog-section" aria-labelledby="catalog-title">
      <div className="section-head"><h2 id="catalog-title">Personagens</h2>
        <div className="view-tools">
          <label><span className="sr-only" id="order-label">Ordenar personagens</span>
            <select aria-labelledby="order-label" value={filters.order} onChange={e => set("order", e.target.value)}>
              <option value="az">Nome (A–Z)</option><option value="za">Nome (Z–A)</option><option value="rarity">Maior raridade</option>
            </select>
          </label>
          <div className="view-switch" role="group" aria-label="Visualização">
            <button aria-label="Grade" aria-pressed={filters.view === "grid"} onClick={() => set("view", "grid")}><Grid2X2 size={17} /></button>
            <button aria-label="Lista" aria-pressed={filters.view === "list"} onClick={() => set("view", "list")}><List size={18} /></button>
          </div>
        </div>
      </div>
      <div className="filter-panel" ref={filterArea} onKeyDown={event => {
        if (openFilter && event.key === "Escape" && !event.defaultPrevented && !event.target.matches("input")) closeFilter();
      }}>
        <label className="search-field"><Search size={18} aria-hidden="true" /><span className="sr-only">Buscar por nome</span>
          <input type="search" value={filters.q} placeholder="Buscar personagem por nome…" onChange={e => set("q", e.target.value)} />
        </label>
        <div className="filter-row">
          {["vision", "nation", "rarity"].map(field => <FilterTrigger key={field} field={field}
            value={filters[field]} open={openFilter === field}
            onToggle={() => setOpenFilter(current => current === field ? "" : field)} />)}
          <button className="reset" onClick={clear} disabled={!hasFilters}><RotateCcw size={14} />Limpar filtros</button>
        </div>
        {openFilter && <FilterPicker key={openFilter} field={openFilter} value={filters[openFilter]} filterArea={filterArea}
          onClose={closeFilter} onSelect={value => { set(openFilter, value); closeFilter(); }} />}
      </div>
      {!data ? <Status error={error} onRetry={retry} /> : <>
        <p className="result-line" role="status">{filtered.length} {filtered.length === 1 ? "personagem encontrado" : "personagens encontrados"}</p>
        {filtered.length ? <div className={"cards" + (filters.view === "list" ? " list" : "")}>
          {filtered.map((c, i) => <CharacterCard key={c.id} character={c} href={catalogHref(filters, c.id)} eager={i < 6} />)}
        </div> : <div className="empty-state"><Compass size={30} /><h3>{data.length ? "Nenhum personagem encontrado" : "O arquivo está vazio"}</h3>
          <p>{data.length ? "Experimente outro nome ou ajuste os filtros." : "Os personagens aparecem aqui depois da primeira importação pela API do IRMINSUL."}</p>
          {data.length > 0 && <button className="action" onClick={clear}>Limpar busca e filtros</button>}
        </div>}
      </>}
    </section>
  </>;
}

function App() {
  const [route, setRoute] = useState(readLocation);
  const { filters, id, valid } = route;
  const remote = useCatalogData(id, valid);
  const dialog = useRef(null);
  const admin = useRef(null);
  const [adminRecord, setAdminRecord] = useState(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const pendingFilter = useRef("");
  const [openFilter, setOpenFilter] = useState("");
  const listHref = catalogHref(filters);
  useEffect(() => {
    const onHash = () => setRoute(readLocation());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => {
    document.title = (valid ? (id ? remote.data?.name || "Ficha do personagem" : "Personagens") : "Página não encontrada") + " · IRMINSUL";
  }, [id, valid, remote.data]);
  useEffect(() => {
    if (pendingFilter.current && !id && valid) {
      setOpenFilter(pendingFilter.current);
      pendingFilter.current = "";
    } else {
      setOpenFilter("");
      window.scrollTo(0, 0);
      document.getElementById("main-content")?.focus({ preventScroll: true });
    }
  }, [id, valid]);
  function update(next) {
    window.history.replaceState(null, "", catalogHref(next));
    setRoute({ filters: next, id: "", valid: true });
  }
  function jumpToFilter(field) {
    if (!valid || id) {
      pendingFilter.current = field;
      window.location.hash = listHref;
    } else {
      setOpenFilter(field);
      if (openFilter === field) document.querySelector('#catalog-filter-picker [aria-pressed="true"]')?.focus();
    }
  }
  useEffect(() => {
    if (adminOpen) {
      admin.current.addEventListener("close", () => setAdminOpen(false), { once: true });
      admin.current.showModal();
    }
  }, [adminOpen]);
  function openAdmin(character = null) {
    setAdminRecord(character);
    setAdminOpen(true);
  }
  return <>
    <a className="sr-only focus:not-sr-only" href="#main-content" onClick={e => { e.preventDefault(); document.getElementById("main-content").focus(); }}>Pular para o conteúdo</a>
    <Header listHref={listHref} jumpToFilter={jumpToFilter} openFilter={openFilter} onAbout={() => dialog.current.showModal()} />
    <main id="main-content" className="page-shell" tabIndex="-1">
      {!valid ? <><BackLink href={listHref} /><Status error={{ status: 404, message: "Este endereço não corresponde a uma ficha do IRMINSUL." }} /></>
        : id ? <><BackLink href={listHref} />{remote.data ? <>
          <CharacterDetail character={remote.data} />
          <button className="back-link admin-trigger" onClick={() => openAdmin(remote.data)}>Administrar personagem</button>
        </> : <Status error={remote.error} onRetry={remote.retry} />}</>
        : <Catalog filters={filters} update={update} openFilter={openFilter} setOpenFilter={setOpenFilter} {...remote} />}
    </main>
    <footer className="site-footer"><span>IRMINSUL</span><button onClick={() => openAdmin()}>Administração</button></footer>
    <AboutDialog dialog={dialog} />
    {adminOpen && <CatalogAdmin dialog={admin} character={adminRecord} refresh={remote.retry} afterDelete={() => {
      remote.retry();
      window.location.hash = listHref;
    }} />}
  </>;
}

createRoot(document.getElementById("root")).render(<App />);
