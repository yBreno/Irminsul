import React, { useState } from "react";
import { X } from "lucide-react";
import { nations, visions, weapons } from "./catalog";
import { apiUrl } from "./api-url";

const empty = { name: "", title: "", rarity: 4, vision: 0, weaponType: 0, nation: 8, imageUrl: "", description: "", lore: "" };

async function writeCharacter(method, path, token, body) {
  const headers = { Authorization: "Bearer " + token };
  if (body) headers["Content-Type"] = "application/json";
  const response = await fetch(apiUrl(path), { method, headers, body: body && JSON.stringify(body) });
  const data = await response.json().catch(() => null);
  if (response.ok) return data;
  const failures = Array.isArray(data) ? data.map(failure => failure.errorMessage) : Object.values(data?.errors ?? {}).flat();
  throw new Error(failures.filter(Boolean).join(" ") || data?.message || `A operação falhou (HTTP ${response.status}).`);
}

function Choice({ label, name, options, record }) {
  return <label>{label}<select name={name} defaultValue={record[name]}>
    {options.map(([value, text]) => <option value={value} key={value}>{text}</option>)}
  </select></label>;
}

export default function CatalogAdmin({ dialog, character, refresh, afterDelete }) {
  const [mode, setMode] = useState(character ? "edit" : "import");
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const record = character ?? empty;
  const selectMode = next => {
    setMessage(null);
    setConfirmDelete(false);
    setMode(next);
  };

  async function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setMessage(null);
    try {
      const path = character ? "/characters/" + encodeURIComponent(character.id) : "/characters";
      if (mode === "delete") {
        await writeCharacter("DELETE", path, data.token);
        dialog.current.close();
        afterDelete();
        return;
      }
      if (mode === "import") {
        const name = data.importName.trim();
        if (!name) throw new Error("Informe o nome do personagem.");
        await writeCharacter("POST", "/characters/import/" + encodeURIComponent(name), data.token);
      } else {
        const { token, ...body } = data;
        body.name = body.name.trim();
        for (const field of ["rarity", "vision", "weaponType", "nation"]) body[field] = Number(body[field]);
        await writeCharacter(character ? "PUT" : "POST", path, token, body);
      }
      setMessage({ success: true, text: character ? "Alterações salvas." : "Personagem incluído no catálogo." });
      refresh();
    } catch (error) {
      setMessage({ success: false, text: error.message });
    } finally {
      setBusy(false);
    }
  }

  return <dialog className="about-dialog admin-dialog" ref={dialog} aria-labelledby="admin-title"
    onCancel={event => { if (busy) event.preventDefault(); }}>
    <div>
      <button type="button" className="close" aria-label="Fechar administração" disabled={busy} onClick={() => dialog.current.close()}><X size={20} /></button>
      <h2 id="admin-title">{character ? "Administrar " + character.name : "Administrar catálogo"}</h2>
      <div className="admin-tabs">
        {(character ? [["edit", "Editar"], ["delete", "Excluir"]] : [["import", "Importar"], ["create", "Cadastrar"]]).map(([value, text]) =>
          <button key={value} type="button" aria-pressed={mode === value} disabled={busy} onClick={() => selectMode(value)}>{text}</button>)}
      </div>
      <form onSubmit={submit} className="admin-form">
        <label>Chave de administração<input name="token" type="password" required autoComplete="off" /></label>
        {mode === "import" ? <label>Nome na base da THEBowJA<input name="importName" required maxLength={100} /></label>
          : mode === "delete" ? <label className="admin-confirm"><input type="checkbox" checked={confirmDelete}
              onChange={event => setConfirmDelete(event.target.checked)} />Confirmo a exclusão de {record.name}.</label>
          : <div className="admin-fields">
            <label>Nome<input name="name" defaultValue={record.name} required maxLength={100} /></label>
            <label>Título<input name="title" defaultValue={record.title} maxLength={100} /></label>
            <Choice label="Raridade" name="rarity" options={[[4, "4 estrelas"], [5, "5 estrelas"]]} record={record} />
            <Choice label="Elemento" name="vision" options={Object.entries(visions)} record={record} />
            <Choice label="Arma" name="weaponType" options={Object.entries(weapons)} record={record} />
            <Choice label="Região" name="nation" options={Object.entries(nations)} record={record} />
            <label className="admin-wide">URL do retrato<input name="imageUrl" type="url" defaultValue={record.imageUrl} maxLength={500} /></label>
            <label className="admin-wide">Descrição<textarea name="description" defaultValue={record.description} required maxLength={500} /></label>
            <label className="admin-wide">Lore<textarea name="lore" defaultValue={record.lore ?? ""} /></label>
          </div>}
        {message && <p role={message.success ? "status" : "alert"}>{message.text}</p>}
        <button type="submit" className="action" disabled={busy || (mode === "delete" && !confirmDelete)}>
          {busy ? "Processando…" : { edit: "Salvar alterações", delete: "Excluir personagem", import: "Importar personagem", create: "Cadastrar personagem" }[mode]}
        </button>
      </form>
    </div>
  </dialog>;
}
