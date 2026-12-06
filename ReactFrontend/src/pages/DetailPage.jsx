import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router";
import { getItem, removeItem, kinds } from "../JavaScript/items.js";
import Status from "../components/Status.jsx";

export default function DetailPage({ kind, canEdit }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState({ status: "loading", item: null, error: null });
  const [action, setAction] = useState({ busy: false, error: "", message: "" });
  useEffect(() => {
    const controller = new AbortController();
    setData({ status: "loading", item: null, error: null });
    setAction({ busy: false, error: "", message: "" });
    getItem(kind, id, controller.signal)
  .then(item => {
    if (!controller.signal.aborted) setData({ status: item == null ? "notfound" : "success", item, error: null });
  })
  .catch(error => { if (!controller.signal.aborted) setData({ status: error.status === 404 ? "notfound" : "error", item: null, error }); });
    return () => controller.abort();
  }, [kind, id]);
  async function destroy() {
    if (!window.confirm(`Weet je zeker dat je deze ${kinds[kind].singular} wilt verwijderen?`)) return;
    setAction({ busy: true, error: "", message: "" });
    try {
      await removeItem(kind, id);
      navigate(`/${kind}`, { replace: true, state: { message: "Item verwijderd." } });
    } catch (error) {
      setAction({ busy: false, error: error.message, message: "" });
    }
  }
  const item = data.item;
  return <section>
    <p><Link to={`/${kind}`}>Terug naar {kinds[kind].heading.toLowerCase()}</Link></p>
    <Status status={data.status} error={data.error} />
    {data.status === "notfound" && <p role="alert">Deze {kinds[kind].singular} bestaat niet.</p>}
    {data.status === "success" && item && <article>
      <h1>{item.titel}</h1>
      {item.datum && <p>Datum: {new Date(item.datum).toLocaleDateString("nl-NL")}</p>}
      {item.categorie && <p>Categorie: {item.categorie}</p>}
      <p className="preserve">{item.beschrijving ?? item.bericht}</p>
      {item.gitHubURL && <p><a href={item.gitHubURL} target="_blank" rel="noreferrer">GitHub</a></p>}
      {canEdit && <div className="actions">
        <Link to={`/${kind}/${id}/bewerken`}>Bewerken</Link>
        <button type="button" disabled={action.busy} onClick={destroy}>Verwijderen</button>
      </div>}
      {action.error && <p role="alert">{action.error}</p>}
    </article>}
  </section>;
}
