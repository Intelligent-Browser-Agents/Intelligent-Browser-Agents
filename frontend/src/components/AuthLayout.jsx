import { Link } from "react-router-dom";
import Brand from "./Brand";
import { ThemeToggle } from "./Theme";

export default function AuthLayout({ title, description, children, footer }) {
  return (
    <div className="auth-page">
      <header className="site-header">
        <div className="site-header-inner">
          <Brand />
          <div className="site-actions"><Link to="/">Home</Link><ThemeToggle /></div>
        </div>
      </header>
      <main className="auth-card">
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {children}
        {footer && <div className="auth-footer">{footer}</div>}
      </main>
    </div>
  );
}

export function AuthField({ label, name, type = "text", autoComplete }) {
  return (
    <label className="auth-field">
      {label}
      <input className="ui-field" name={name} type={type} autoComplete={autoComplete} required />
    </label>
  );
}

