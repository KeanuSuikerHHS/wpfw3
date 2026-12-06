import { useState } from "react";
import { kinds } from "../JavaScript/items.js";

export default function ItemForm({ kind, initial = {}, onSubmit, busy }) {
  const fields = kinds[kind].fields;
  const [values, setValues] = useState(() => Object.fromEntries(
    fields.map(([name]) => [name, name === "datum"
      ? String(initial.datum ?? "").slice(0, 10) : initial[name] ?? ""]),
  ));
  const [validation, setValidation] = useState("");
  function submit(event) {
    event.preventDefault();
    if (!values.titel.trim() || !values.datum || (kind === "projecten"
      ? !values.beschrijving.trim() || !values.categorie.trim() : !values.bericht.trim())) {
      setValidation("Vul alle verplichte velden in.");
      return;
    }
    setValidation("");
    onSubmit({ ...values, datum: `${values.datum}T00:00:00` });
  }
  return <form onSubmit={submit}>
    {fields.map(([name, label]) => <div className="field" key={name}>
      <label htmlFor={`field-${name}`}>{label}{name !== "gitHubURL" && " *"}</label>
      {name === "bericht" || name === "beschrijving"
        ? <textarea id={`field-${name}`} rows="6" value={values[name]}
            required onChange={e => setValues({ ...values, [name]: e.target.value })} />
        : <input id={`field-${name}`} value={values[name]}
            type={name === "datum" ? "date" : name === "gitHubURL" ? "url" : "text"}
            required={name !== "gitHubURL"}
            onChange={e => setValues({ ...values, [name]: e.target.value })} />}
    </div>)}
    {validation && <p role="alert">{validation}</p>}
    <button disabled={busy} type="submit">{busy ? "Opslaan…" : "Opslaan"}</button>
  </form>;
}
