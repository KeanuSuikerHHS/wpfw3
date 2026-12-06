import { request } from "./client.js";

const endpoints = { projecten: "/project", blogposts: "/blog" };
export const kinds = {
  projecten: { heading: "Projecten", singular: "project", fields: [
    ["titel", "Titel"], ["beschrijving", "Beschrijving"], ["categorie", "Categorie"],
    ["gitHubURL", "GitHub-URL"], ["datum", "Datum"],
  ] },
  blogposts: { heading: "Blogposts", singular: "blogpost", fields: [
    ["titel", "Titel"], ["bericht", "Bericht"], ["datum", "Datum"],
  ] },
};
const url = (kind, id) => `${endpoints[kind]}/${id ?? ""}`;

export async function listItems(kind, signal) {
  return (await request(url(kind), { signal })) ?? [];
}
export function getItem(kind, id, signal) {
  return request(url(kind, encodeURIComponent(id)), { signal });
}
export function saveItem(kind, values, id) {
  const datum = values.datum?.trim();
  const nederlandseDatum = /^(\d{2})[-/](\d{2})[-/](\d{4})$/.exec(datum ?? "");
  const isoDatum = nederlandseDatum
  ? `${nederlandseDatum[3]}-${nederlandseDatum[2]}-${nederlandseDatum[1]}` : datum;
  return request(url(kind, id), {
    method: id ? "PUT" : "POST",
    body: JSON.stringify({ ...values, datum: isoDatum?.slice(0, 10) }),
  });
}
export function removeItem(kind, id) {
  return request(url(kind, id), { method: "DELETE" });
}
