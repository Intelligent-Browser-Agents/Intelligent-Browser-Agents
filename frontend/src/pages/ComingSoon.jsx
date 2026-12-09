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
          <h1 id="hero-title">Let our agents do the work <i>for</i> you.</h1><br />
          <p className="coming-soon-verifier">Life is short. Go do something that actually matters to you.</p><br />
          <p className="coming-soon-message">Intelligent Browser Agents is still under construction.</p>
          <p className="coming-soon-message"><b>Thanks for standing by.</b></p>
        </div>

        {/* interactive demo component */}
        <ProductDemo />
      </main>
    </>
  );
}
