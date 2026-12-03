import { Link } from "react-router-dom";
import Brand from "../components/Brand";
import { ThemeToggle } from "../components/Theme";
import ProductDemo from "../components/demo/ProductDemo";
import "./Landing.css";

const capabilities = [
  { title: "Web automation", description: "Navigate pages, click controls, and fill in fields." },
  { title: "Multi-step tasks", description: "Give HUMANi a goal and follow its progress as it works." },
  { title: "Everyday browser work", description: "Compare options, enter information, or pull out the details you need." },
];

export default function Landing() {
  return (
    <div className="landing">
      <header className="site-header">
        <div className="site-header-inner">
          <Brand />
          <nav className="site-actions" aria-label="Main navigation">
            <a className="desktop-site-link" href="#demo">Demo</a>
            <Link className="desktop-site-link" to="/about">About</Link>
            <Link to="/login">Sign In</Link>
            <Link className="ui-button ui-primary" to="/register">Get Started</Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="landing-main">
        <div className="landing-hero">
          <section className="hero-copy" aria-labelledby="hero-title">
            <h1 id="hero-title">AI agents that work on the web.</h1>
            <p>Give HUMANi a task. Watch it navigate websites, click and type, and carry out the steps to get it done.</p>
            <a className="ui-button ui-primary" href="#demo">Try the demo <span aria-hidden="true">↗</span></a>
          </section>
          <ProductDemo />
        </div>
        <section className="capabilities" aria-label="What HUMANi can do">
          {capabilities.map(({ title, description }) => (
            <div key={title}>
              <h2>{title}</h2>
              <p>{description}</p>
            </div>
          ))}
        </section>
      </main>
      <footer className="landing-footer">
        <span>HUMANi</span>
        <Link to="/about">About the project</Link>
      </footer>
    </div>
  );
}
