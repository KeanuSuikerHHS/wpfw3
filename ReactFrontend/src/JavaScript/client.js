export async function request(path, { signal, ...options } = {}) {
  const response = await fetch(path, {
    credentials: "include",
    ...options,
    signal,
    headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers },
  });
  if (response.status === 204) return null;
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const message = response.status === 401 ? "Je bent niet aangemeld."
      : response.status === 403 ? "Je hebt geen bevoegdheid voor deze actie."
      : response.status === 404 ? "Niet gevonden."
      : body?.title || body?.message || "De API-aanvraag is mislukt.";
    const error = new Error(message);
    error.status = response.status;
    error.body = body;
    throw error;
  }
  return body;
}
