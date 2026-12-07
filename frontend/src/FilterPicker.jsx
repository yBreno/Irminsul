import React, { useEffect, useRef } from "react";
import { ChevronDown, Check, LayoutGrid, Leaf, Map, Star, X } from "lucide-react";
import { nations, visions } from "./catalog";
import { nationIcons, visionIcons } from "./catalog-icons";

const options = (names, icons) => names.map((name, index) => ({
  value: String(index), name, Icon: icons[index],
}));

const filterGroups = {
  vision: {
    label: "Elemento", title: "Elementos", all: "Todos os elementos", Icon: Leaf,
    choices: options(visions, visionIcons),
  },
  nation: {
    label: "Região", title: "Regiões", all: "Todas as regiões", Icon: Map,
    choices: options(nations, nationIcons),
  },
  rarity: {
    label: "Raridade", title: "Raridade", all: "Todas as raridades", Icon: Star,
    choices: [4, 5].map(value => ({ value: String(value), name: value + " estrelas", stars: value, Icon: Star })),
  },
};

export function FilterTrigger({ field, value, open, onToggle }) {
  const group = filterGroups[field];
  const choice = group.choices.find(item => item.value === value);
  const Icon = choice?.Icon ?? group.Icon;
  const id = "filter-" + field;
  return <div className="filter-field">
    <span id={id + "-label"}>{group.label}</span>
    <button type="button" id={id} className="filter-trigger" aria-labelledby={id + "-label " + id + "-value"}
      aria-expanded={open} aria-controls={open ? "catalog-filter-picker" : undefined} onClick={onToggle}
      data-vision={field === "vision" ? choice?.value : undefined}
      data-nation={field === "nation" ? choice?.value : undefined}
      data-rarity={field === "rarity" ? choice?.value : undefined}>
      <Icon className="filter-trigger-icon" size={17} aria-hidden="true" />
      <span id={id + "-value"}>{choice?.name ?? group.all}</span>
      <ChevronDown className="filter-chevron" size={16} aria-hidden="true" />
    </button>
  </div>;
}

export function FilterPicker({ field, value, onSelect, onClose, filterArea }) {
  const panel = useRef(null);
  const group = filterGroups[field];
  const choices = [{ value: "", name: group.all, Icon: LayoutGrid }, ...group.choices];

  useEffect(() => {
    panel.current.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
    panel.current.scrollIntoView({ block: "nearest" });
    function dismissOutside(event) {
      if (!filterArea.current?.contains(event.target)) onClose(false);
    }
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [field, filterArea, onClose]);

  return <section id="catalog-filter-picker" className="filter-picker" ref={panel} aria-labelledby="filter-picker-title"
    onKeyDown={event => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    }}>
    <div className="filter-picker-heading">
      <h3 id="filter-picker-title"><group.Icon size={19} aria-hidden="true" />{group.title}</h3>
      <button type="button" className="filter-picker-close" aria-label="Fechar opções de filtro" onClick={() => onClose()}><X size={19} /></button>
    </div>
    <div className="filter-choice-grid" data-kind={field} role="group" aria-labelledby="filter-picker-title">
      {choices.map(({ value: option, name, Icon, stars }) => <button
        type="button" key={option} className="filter-choice" aria-pressed={value === option}
        data-vision={field === "vision" && option ? option : undefined}
        data-nation={field === "nation" && option ? option : undefined}
        data-rarity={field === "rarity" && option ? option : undefined}
        onClick={() => onSelect(option)}>
        {value === option && <Check className="filter-choice-check" size={15} aria-hidden="true" />}
        {stars
          ? <span className="filter-stars" aria-hidden="true">{Array.from({ length: stars }, (_, i) => <Star key={i} size={16} fill="currentColor" />)}</span>
          : <span className="filter-emblem" aria-hidden="true"><Icon size={27} strokeWidth={1.65} /></span>}
        <span className="filter-choice-label">{name}</span>
      </button>)}
    </div>
  </section>;
}
