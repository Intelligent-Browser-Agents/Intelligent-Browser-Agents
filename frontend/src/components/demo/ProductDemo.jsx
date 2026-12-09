import { useEffect, useRef, useState } from "react";
import DemoComposer from "./DemoComposer";
import JobApplicationPreview from "./JobApplicationPreview";
import { openingHours, products, scenarios } from "./scenarios";

function SitePreview({ scenario, page, action }) {
  const targetClass = (name) => action?.target === name ? "demo-target" : undefined;
  const typingClass = (name) => action?.field === name ? " demo-typing" : "";

  if (scenario.id === "job") {
    return <JobApplicationPreview page={page} action={action} />;
  }

  if (scenario.id === "shopping") {
    const results = page.filtered ? products.filter(({ price }) => price < 75) : products;
    return (
      <>
        <h3>Browse the shop</h3>
        <div className="demo-shop-search">
          <span className={`demo-field${typingClass("query")}`}>{page.query ?? "Search products"}</span>
          <span className={`demo-site-control ${targetClass("filter") || ""}`}>Under $75</span>
        </div>
        {page.opened ? (
          <div className={`demo-product-detail ${targetClass("product") || ""}`}>
            <strong>{results[0].name}</strong><span>{results[0].price.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })}</span>
          </div>
        ) : (
          <ul className="demo-site-list">
            {results.map(({ name, price }) => <li key={name}><span>{name}</span><strong>${price}</strong></li>)}
          </ul>
        )}
      </>
    );
  }

  if (scenario.id === "form") {
    return (
      <>
        <h3>Volunteer signup</h3>
        <div className="demo-form-fields">
          <div>Name <span className={`demo-field${typingClass("name")}`}>{page.name ?? "Full name"}</span></div>
          <div>Email <span className={`demo-field${typingClass("email")}`}>{page.email ?? "Email address"}</span></div>
        </div>
        <span className={`demo-site-control ${targetClass("submit") || ""}`}>
          {page.submitted ? "✓ Form submitted" : "Submit form"}
        </span>
      </>
    );
  }

  return (
    <>
      <h3>Visit Maple Library</h3>
      <span className={`demo-site-control ${targetClass("hours") || ""}`}>Opening hours</span>
      {page.opened ? (
        <dl className="demo-site-list">
          {openingHours.map(([day, hours]) => (
            <div key={day} className={day === "Saturday" ? targetClass("saturday") : undefined}>
              <dt>{day}</dt><dd>{hours}</dd>
            </div>
          ))}
        </dl>
      ) : <p className="demo-site-description">Find opening hours for your next visit.</p>}
    </>
  );
}

export default function ProductDemo() {
  const [selected, setSelected] = useState(scenarios[0]);
  const [step, setStep] = useState(-1);
  const [typed, setTyped] = useState(0);
  const conversation = useRef(null);
  const action = selected.steps[step];
  const finished = step === selected.steps.length;
  const awaitingApproval = Boolean(action?.requiresApproval);
  const running = Boolean(action) && !awaitingApproval;
  const started = step >= 0;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (!action || action.requiresApproval) return;
    const length = action.value?.length || 0;
    const interval = length && !reducedMotion
      ? window.setInterval(() => setTyped((count) => Math.min(count + 1, length)), 43)
      : null;
    const timeout = window.setTimeout(() => {
      setTyped(0);
      setStep((current) => current + 1);
    }, reducedMotion ? 400 : Math.max(780, length * 43 + 350));

    return () => {
      window.clearTimeout(timeout);
      if (interval !== null) window.clearInterval(interval);
    };
  }, [action, reducedMotion]);

  useEffect(() => {
    const log = conversation.current;
    log.scrollTop = log.scrollHeight;
  }, [step]);

  function reset(nextStep = -1) {
    setTyped(0);
    setStep(nextStep);
  }

  const visibleSteps = selected.steps.slice(0, step + 1);
  const page = {};
  visibleSteps.forEach(({ field, value, ...props }, index) => {
    Object.assign(page, props);
    if (field) {
      const animate = index === step && !reducedMotion;
      page[field] = animate ? value.slice(0, typed) : value;
    }
  });

  return (
    <section id="demo" className="product-demo" aria-labelledby="demo-title" tabIndex={-1}>
      <div className="demo-header">
        <h2 id="demo-title">Interactive Simulation</h2>
      </div>
      <div className="demo-workspace">
        <section className="demo-panel">
          <h3 className="demo-panel-title">Chat</h3>
          <div className="demo-conversation" ref={conversation} role="log" aria-label="Demo conversation" tabIndex={0}>
            {started ? (
              <>
                <p className="message user-message"><span className="sr-only">You. </span>{selected.prompt}</p>
                {visibleSteps.map(({ message }) => (
                  <p className="message" key={message}><span className="sr-only">Agent. </span>{message}</p>
                ))}
                {finished && <p className="message demo-result"><span className="sr-only">Agent. </span>{selected.result}</p>}
              </>
            ) : (
              <div className="demo-intro">
                <span>Browser agent</span>
                <p className="message">Choose an example task and I’ll show you how I work.</p>
              </div>
            )}
          </div>
        </section>
        <section className="demo-panel">
          <h3 className="demo-panel-title">Browser</h3>
          <div className="demo-window">
            <div className="demo-chrome">
              <span className="demo-window-dots" aria-hidden="true"><i /><i /><i /></span>
              <span className="demo-address">{page.address ? selected.url + page.address : "about:blank"}</span>
            </div>
            <div className="demo-website">
              {started ? (
                <>
                  <p className="demo-site-brand">{selected.site}</p>
                  <SitePreview scenario={selected} page={page} action={action} />
                </>
              ) : (
                <div className="demo-ready">
                  <span className="demo-ready-icon" aria-hidden="true">↗</span>
                  <p>Ready to open {selected.site}</p>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
      <DemoComposer selected={selected} running={running} started={started} finished={finished} awaitingApproval={awaitingApproval}
        onSelect={(scenario) => { if (scenario !== selected) { setSelected(scenario); reset(); } }}
        onRun={() => reset(awaitingApproval ? step + 1 : 0)} onReset={reset} />
    </section>
  );
}
