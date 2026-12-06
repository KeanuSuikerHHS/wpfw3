import { useEffect, useState } from "react";
import { Link } from "react-router";
import { listItems, kinds } from "../JavaScript/items.js";
import ItemCard from "../components/ItemCard.jsx";
import Status from "../components/Status.jsx";

export default function ListPage({ kind, canEdit }) {
  const [data, setData] = useState({ status: "loading", items: [], error: null });
  useEffect(() => {
    const controller = new AbortController();
    setData({ status: "loading", items: [], error: null });
    listItems(kind, controller.signal)
      .then(items => { if (!controller.signal.aborted) setData({
        status: items.length ? "success" : "empty", items, error: null,
      }); })
      .catch(error => { if (!controller.signal.aborted) setData({
        status: "error", items: [], error,
      }); });
    return () => controller.abort();
  }, [kind]);
  return <section>
    <h1>{kinds[kind].heading}</h1>
    {canEdit && <p><Link to={`/${kind}/nieuw`}>Voeg {kinds[kind].singular} toe</Link></p>}
    <Status status={data.status} error={data.error} />
    {data.status === "empty" && <p role="status">Er zijn nog geen {kinds[kind].heading.toLowerCase()}.</p>}
    {data.status === "success" && <div className="grid">
      {data.items.map(item => <ItemCard key={item.id} item={item} kind={kind} />)}
    </div>}
  </section>;
}
