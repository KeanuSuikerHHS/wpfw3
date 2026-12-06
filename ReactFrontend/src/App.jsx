import { useCallback, useEffect, useState } from "react";
import { Link, Route, Routes, useLocation } from "react-router";
import { currentUser, logout } from "./JavaScript/auth.js";
import ListPage from "./pages/ListPage.jsx";
import DetailPage from "./pages/DetailPage.jsx";
import EditPage from "./pages/EditPage.jsx";
import AuthPage from "./pages/AuthPage.jsx";

export default function App() {
  const [session, setSession] = useState({ status: "loading", user: null });
  const [authError, setAuthError] = useState("");
  const location = useLocation();
  const refresh = useCallback(async signal => {
    try {
      const user = await currentUser(signal);
      if (!signal?.aborted) setSession({ status: "signedIn", user });
    } catch (error) {
      if (signal?.aborted) return;
      setSession({ status: error.status === 401 ? "anonymous" : "unavailable", user: null });
      if (error.status !== 401) setAuthError(
        error.status === 404
          ? "Je API heeft geen GET /auth/me. De frontend kan je sessie en rol niet controleren; beheer blijft verborgen."
          : "De sessie kon niet worden gecontroleerd; beheer blijft verborgen.",
      );
      else setAuthError("");
    }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    refresh(controller.signal);
    return () => controller.abort();
  }, [refresh]);
  const roles = session.user?.roles ?? [];
  const canEdit = session.status === "signedIn"
    && (roles.includes("Editor") || roles.includes("Admin"));
  async function signOut() {
    setAuthError("");
    try {
      await logout();
      setSession({ status: "anonymous", user: null });
    } catch (error) {
      setAuthError(error.status === 404
        ? "Je API heeft geen POST /auth/logout. Je bent niet afgemeld."
        : error.message);
    }
  }
  return <>
    <header className="site-header">
      <nav aria-label="Hoofdnavigatie" className="container nav">
        <Link className="brand" to="/">Portfolio</Link>
        <Link to="/projecten">Projecten</Link>
        <Link to="/blogposts">Blogposts</Link>
        {session.status === "signedIn"
          ? <><span>{session.user?.username ?? session.user?.userName ?? "Aangemeld"}
              {roles.length ? ` (${roles.join(", ")})` : ""}</span>
            <button type="button" onClick={signOut}>Uitloggen</button></>
          : <><Link to="/inloggen">Inloggen</Link><Link to="/registreren">Registreren</Link></>}
      </nav>
    </header>
    <main id="main" className="container">
      {session.status === "loading" && <p role="status">Sessie controleren…</p>}
      {authError && <p role="alert">{authError}</p>}
      {location.state?.message && <p role="status">{location.state.message}</p>}
      <Routes>
        <Route path="/" element={<section><h1>Mijn portfolio</h1>
          <p>Bekijk mijn projecten en blogposts.</p></section>} />
        {["projecten", "blogposts"].flatMap(kind => [
          <Route key={`${kind}-list`} path={`/${kind}`}
            element={<ListPage kind={kind} canEdit={canEdit} />} />,
          <Route key={`${kind}-new`} path={`/${kind}/nieuw`}
            element={<EditPage kind={kind} canEdit={canEdit} isNew authStatus={
              session.status === "signedIn" && roles.includes("Gast") ? "guest" : session.status} />} />,
          <Route key={`${kind}-edit`} path={`/${kind}/:id/bewerken`}
            element={<EditPage kind={kind} canEdit={canEdit} authStatus={
              session.status === "signedIn" && roles.includes("Gast") ? "guest" : session.status} />} />,
          <Route key={`${kind}-detail`} path={`/${kind}/:id`}
            element={<DetailPage kind={kind} canEdit={canEdit} />} />,
        ])}
        <Route path="/inloggen" element={<AuthPage mode="login" refresh={refresh} />} />
        <Route path="/registreren" element={<AuthPage mode="register" refresh={refresh} />} />
        <Route path="*" element={<section><h1>Pagina niet gevonden</h1>
          <Link to="/">Terug naar de startpagina</Link></section>} />
      </Routes>
    </main>
    <footer className="container">Portfolio</footer>
  </>;
}