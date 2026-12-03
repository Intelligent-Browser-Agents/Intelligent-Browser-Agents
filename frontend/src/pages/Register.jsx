import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout, { AuthField } from "../components/AuthLayout";

export default function Register() {
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setMessage("");
    setPending(true);

    try {
      const response = await fetch("/api/users/insert/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await response.json();
      if (data.userId) navigate("/login", { replace: true });
      else setMessage(data.error || "Registration failed. Try again.");
    } catch {
      setMessage("Couldn’t connect to HUMANi. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthLayout title="Create your account" description="Give HUMANi a task and follow along in the browser."
      footer={<>Already have an account? <Link to="/login">Sign in</Link></>}>
      <form onSubmit={handleSubmit}>
        <div className="auth-field-row">
          <AuthField label="First name" name="firstname" autoComplete="given-name" />
          <AuthField label="Last name" name="lastname" autoComplete="family-name" />
        </div>
        <AuthField label="Username" name="username" autoComplete="username" />
        <AuthField label="Email" name="email" type="email" autoComplete="email" />
        <AuthField label="Password" name="password" type="password" autoComplete="new-password" />
        {message && <p className="ui-error" role="alert">{message}</p>}
        <button className="ui-button ui-primary" disabled={pending}>{pending ? "Creating account…" : "Create account"}</button>
      </form>
    </AuthLayout>
  );
}
