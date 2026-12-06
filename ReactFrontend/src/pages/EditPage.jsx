import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { getItem, saveItem, kinds } from "../JavaScript/items.js";
import ItemForm from "../components/ItemForm.jsx";
import Status from "../components/Status.jsx";

export default function EditPage({ kind, canEdit, isNew = false, authStatus }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState({ status: isNew ? "success" : "loading", item: null, error: null });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => {
    if (isNew || !canEdit) return;
    const controller = new AbortController();
    setData({ status: "loading", item: null, error: null });
    getItem(kind, id, controller.signal)
      .then(item => { if (!controller.signal.aborted) setData({ status: "success", item, error: null }); })
      .catch(error => { if (!controller.signal.aborted) setData({
        status: error.status === 404 ? "notfound" : "error", item: null, error,
      }); });
    return () => controller.abort();
  }, [kind, id, isNew, canEdit]);
  if (!canEdit) return <p role="alert">{authStatus === "guest"
    ? "Je hebt geen bevoegdheid: een Gast mag alleen lezen."
    : "Meld je als Editor of Admin aan om dit te beheren. Als de rol niet kan worden opgehaald, blijft beheer uitgeschakeld."}</p>;
  async function submit(values) {
    setBusy(true); setError(null);
    try {
      const result = await saveItem(kind, values, isNew ? null : id);
      navigate(`/${kind}/${result?.id ?? id}`, {
        replace: true, state: { message: "Wijzigingen opgeslagen." },
      });
    } catch (failure) { setError(failure); setBusy(false); }
  }
  return <section>
    <p><Link to={`/${kind}`}>Terug naar {kinds[kind].heading.toLowerCase()}</Link></p>
    <h1>{isNew ? "Nieuwe" : "Bewerk"} {kinds[kind].singular}</h1>
    <Status status={data.status} error={data.error} />
    {data.status === "notfound" && <p role="alert">Item niet gevonden.</p>}
    {data.status === "success" && <ItemForm key={`${kind}-${id || "new"}`}
      kind={kind} initial={data.item || {}} onSubmit={submit} busy={busy} />}
    {error && <div role="alert">
      <p>{error.message}</p>
      {error.body?.errors && Object.entries(error.body.errors).map(([key, messages]) =>
        <p key={key}>{key}: {Array.isArray(messages) ? messages.join(", ") : String(messages)}</p>)}
      {Array.isArray(error.body) && error.body.map((entry, index) =>
        <p key={index}>{entry.description || entry.code}</p>)}
    </div>}
  </section>;
}
