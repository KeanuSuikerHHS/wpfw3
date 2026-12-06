import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { login, register } from "../JavaScript/auth.js";

export default function AuthPage({ mode, refresh }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      if (mode === "register") {
        await register(form);
        setMessage("Account aangemaakt. Je kunt nu inloggen.");
      } else {
        await login(form);
        await refresh();
        navigate("/", { replace: true });
      }
    } catch (error) {
      const details = error.body?.errors
        ? Object.entries(error.body.errors)
            .map(([field, errors]) => `${field}: ${errors.join(", ")}`).join(" ")
        : Array.isArray(error.body)
          ? error.body.map(item => item.description).join(" ") : "";
      setMessage(details || error.message);
    } finally {
      setBusy(false);
    }
  }

  return <section>
    <h1>{mode === "login" ? "Inloggen" : "Registreren"}</h1>
    <form onSubmit={submit}>
      <div className="field">
        <label htmlFor="email">E-mailadres</label>
        <input id="email" type="email" required autoComplete="email"
          value={form.email}
          onChange={event => setForm({ ...form, email: event.target.value })} />
      </div>
      <div className="field">
        <label htmlFor="password">Wachtwoord</label>
        <input id="password" type="password" required
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          value={form.password}
          onChange={event => setForm({ ...form, password: event.target.value })} />
      </div>
      <button disabled={busy} type="submit">
        {busy ? "Bezig…" : mode === "login" ? "Inloggen" : "Registreren"}
      </button>
    </form>
    {message && <p role={mode === "register" && message.startsWith("Account") ? "status" : "alert"}>{message}</p>}
    <p>{mode === "login" ? <Link to="/registreren">Nog geen account?</Link>
      : <Link to="/inloggen">Al een account?</Link>}</p>
  </section>;
}