import { jobApplication } from "./scenarios";
import "./JobApplicationPreview.css";

export default function JobApplicationPreview({ page, action }) {
  if (page.phase === "receipt") {
    return (
      <div className="demo-job-receipt" role="status">
        <span className="demo-job-check" aria-hidden="true">✓</span>
        <h3>Sample application received</h3>
        <p>{jobApplication.role} · {jobApplication.company}</p>
        <p className="demo-job-reference">Confirmation <strong>{jobApplication.confirmation}</strong></p>
      </div>
    );
  }

  if (page.phase === "form" || page.phase === "review") {
    const reviewing = page.phase === "review";

    return (
      <div className="demo-job-application">
        <h3>{reviewing ? "Review your application" : "Job application"}</h3>
        <p className="demo-job-meta">{jobApplication.role} · Remote</p>
        <dl className="demo-job-fields">
          <div>
            <dt>Name</dt>
            <dd className={action?.field === "name" ? "demo-field demo-typing" : "demo-field"}>{page.name ?? "Full name"}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd className={action?.field === "email" ? "demo-field demo-typing" : "demo-field"}>{page.email ?? "Email address"}</dd>
          </div>
          <div>
            <dt>Résumé</dt>
            <dd className={action?.target === "resume" ? "demo-field demo-target" : "demo-field"}>{page.resume ?? "No file attached"}</dd>
          </div>
          {page.note && <div><dt>Project example</dt><dd>{page.note}</dd></div>}
        </dl>
        {reviewing && <p className="demo-job-review">Approve below to submit this sample application.</p>}
      </div>
    );
  }

  return (
    <>
      <h3>Open roles</h3>
      <div className={action?.target === "listing" ? "demo-job-listing demo-target" : "demo-job-listing"}>
        <h4>{jobApplication.role}</h4>
        <p className="demo-job-meta">Remote · Full-time · Entry level</p>
        <p>Help design accessible tools for small creative teams.</p>
      </div>
    </>
  );
}
