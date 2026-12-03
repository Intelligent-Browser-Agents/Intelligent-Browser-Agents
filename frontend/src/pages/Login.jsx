import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout, { AuthField } from "../components/AuthLayout";

export default function Login() {
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const token = localStorage.getItem("token");
    setMessage("");
    setPending(true);

    try {
      const response = await fetch("/api/users/login/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(values),
      });
      const data = await response.json();
      if (data.error === "" && data.token) {
        localStorage.setItem("token", data.token);
        navigate("/dashboard", { replace: true });
      } else {
        localStorage.removeItem("token");
        setMessage("Username or password is incorrect.");
      }
    } catch {
      setMessage("Couldn’t connect to HUMANi. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthLayout title="Sign in" description="Open your HUMANi workspace."
      footer={<>New to HUMANi? <Link to="/register">Create an account</Link></>}>
      <form onSubmit={handleSubmit}>
        <AuthField label="Username" name="username" autoComplete="username" />
        <AuthField label="Password" name="password" type="password" autoComplete="current-password" />
        <Link className="auth-recovery" to="/forgot-password">Forgot password?</Link>
        {message && <p className="ui-error" role="alert">{message}</p>}
        <button className="ui-button ui-primary" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
      </form>
    </AuthLayout>
  );
}
