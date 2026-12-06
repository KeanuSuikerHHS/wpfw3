export default function Status({ status, error, loading = "Laden…" }) {
  if (status === "loading") return <p role="status">{loading}</p>;
  if (status === "error") return <p role="alert">{error?.message || "Er is iets misgegaan."}</p>;
  return null;
}
