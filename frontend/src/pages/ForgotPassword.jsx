import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout, { AuthField } from "../components/AuthLayout";

export default function ForgotPassword() {
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const query = new URLSearchParams(new FormData(event.currentTarget));
    setMessage("");
    setSuccess(false);
    setPending(true);

    try {
      const response = await fetch(`/api/users/forgot-password/?${query}`, {
        headers: { "Content-Type": "application/json" },
      });
      const data = await response.json();
      setSuccess(data.error === "");
      setMessage(data.error === "" ? "Check your email for your temporary password." : "Check the email address and try again.");
    } catch {
      setMessage("Couldn’t connect to HUMANi. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthLayout title="Reset your password" description="Enter the email address for your HUMANi account."
      footer={<Link to="/login">Back to sign in</Link>}>
      <form onSubmit={handleSubmit}>
        <AuthField label="Email" name="email" type="email" autoComplete="email" />
        {message && <p className={success ? undefined : "ui-error"} role={success ? "status" : "alert"}>{message}</p>}
        <button className="ui-button ui-primary" disabled={pending}>{pending ? "Sending…" : "Email temporary password"}</button>
      </form>
    </AuthLayout>
  );
}
