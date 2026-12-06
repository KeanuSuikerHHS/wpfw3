import { Link } from "react-router";

export default function ItemCard({ item, kind }) {
  return <article className="card">
    <h2>{item.titel}</h2>
    {item.categorie && <p>Categorie: {item.categorie}</p>}
    {item.datum && <p>Datum: {new Date(item.datum).toLocaleDateString("nl-NL")}</p>}
    <Link to={`/${kind}/${item.id}`}>Bekijk details</Link>
  </article>;
}
