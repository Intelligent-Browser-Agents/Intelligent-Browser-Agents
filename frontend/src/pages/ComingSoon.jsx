import Brand from "../components/Brand";
import ProductDemo from "../components/demo/ProductDemo";
import "./ComingSoon.css";

export default function ComingSoon() {
  return (
    <>
      <title>Intelligent Browser Agents · Coming Soon</title>
      <header className="site-header">
        <div className="site-header-inner">
          <Brand />
        </div>
      </header>
      <main className="coming-soon">
        <div className="coming-soon-intro">
          <p className="coming-soon-verifier">Verifier Agent</p>
          <h1>Launch check in progress.</h1>
          <p className="coming-soon-message">Intelligent Browser Agents is still under construction. Thanks for standing by.</p>
        </div>
        <ProductDemo />
      </main>
    </>
  );
}
