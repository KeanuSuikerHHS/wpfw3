import { request } from "./client.js";

export const currentUser = signal => request("/auth/me", { signal });
export const login = ({ email, password }) => request("/auth/login?useSessionCookies=true", {
  method: "POST", body: JSON.stringify({ email, password }),
});
export const register = ({ email, password }) => request("/auth/signup", {
  method: "POST", body: JSON.stringify({ email, password }),
});
export const logout = () => request("/auth/logout", { method: "POST" });
