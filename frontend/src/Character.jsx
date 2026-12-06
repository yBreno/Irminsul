import React, { useState } from "react";
import { ArrowLeft, BookOpen, Circle, Droplets, Feather, Flame, Gem, Leaf, MapPin, Snowflake, Sparkles, Wind, Zap } from "lucide-react";
import { nations, visions, weapons } from "./catalog";

const glyphs = [Wind, Gem, Zap, Leaf, Droplets, Flame, Snowflake, Circle];

function ElementTag({ vision }) {
  const Icon = glyphs[vision];
  return <span className="element-tag"><Icon size={15} aria-hidden="true" />{visions[vision]}</span>;
}

function Portrait({ character, eager = false }) {
  const [failedUrl, setFailedUrl] = useState("");
  if (!character.imageUrl || failedUrl === character.imageUrl) {
    const Icon = glyphs[character.vision];
    return <span className="portrait-placeholder" aria-label="Retrato indisponível"><Icon size={58} strokeWidth={1} aria-hidden="true" /></span>;
  }
  return <img src={character.imageUrl} alt="" loading={eager ? "eager" : "lazy"} decoding="async" referrerPolicy="no-referrer" onError={() => setFailedUrl(character.imageUrl)} />;
}

export function CharacterCard({ character, href, eager }) {
  return <a className="character-card" data-vision={character.vision} href={href} aria-label={"Abrir ficha de " + character.name}>
    <div className="portrait">
      <Portrait character={character} eager={eager} />
      <span className="stars" aria-label={character.rarity + " estrelas"}>{"★".repeat(character.rarity)}</span>
    </div>
    <div className="card-copy">
      <ElementTag vision={character.vision} />
      <h3>{character.name}</h3>
      <span className="card-region"><MapPin size={13} aria-hidden="true" />{nations[character.nation]}</span>
    </div>
  </a>;
}

export function BackLink({ href }) {
  return <a className="back-link" href={href}><ArrowLeft size={17} aria-hidden="true" />Voltar para personagens</a>;
}

export function CharacterDetail({ character }) {
  return <article data-vision={character.vision} className="detail-card">
    <div className="detail-art"><Portrait character={character} eager /></div>
    <div className="detail-body">
      <ElementTag vision={character.vision} />
      <h1 tabIndex="-1" id="page-heading">{character.name}</h1>
      {character.title && <p className="subtitle">{character.title}</p>}
      <dl className="facts">
        <div><dt><Sparkles size={15} />Raridade</dt><dd>{character.rarity} estrelas</dd></div>
        <div><dt><Feather size={15} />Arma</dt><dd>{weapons[character.weaponType]}</dd></div>
        <div><dt><MapPin size={15} />Região</dt><dd>{nations[character.nation]}</dd></div>
      </dl>
      {character.description && <section><h2>Sobre</h2><p className="prose">{character.description}</p></section>}
      {character.lore?.trim() && <section><h2><BookOpen size={18} aria-hidden="true" /> Lore</h2><p className="prose">{character.lore}</p></section>}
    </div>
  </article>;
}
