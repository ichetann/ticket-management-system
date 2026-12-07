export default function AuthLayout({ children }) {
  return (
    <main className="auth-page">
      <section className="auth-overview">
        <div className="auth-mobile-banner">
          <span className="workspace-pill">
            <span className="workspace-dot" />
            SupportDesk Workspace
          </span>
          <h1>Track and resolve support requests without the clutter</h1>
          <p>
            Raise tickets, follow status updates, and keep every request organized.
          </p>
        </div>

        <div className="auth-desktop-overview">
          <span className="workspace-pill">
            <span className="workspace-dot" />
            SupportDesk Workspace
          </span>
          <h1>Track and resolve customer requests without the clutter</h1>
          <p className="auth-lead">
            Keep every support request organized in one calm workspace. Prioritize
            urgent issues and track clear status updates from open to resolved.
          </p>

          <ol className="workflow-steps" aria-label="Support workflow">
            <li>
              <span className="step-num step-num-active">01</span>
              <div>
                <h3>Submit ticket with priority</h3>
                <p>Describe your issue and tag it as Low, Medium, or High priority.</p>
              </div>
            </li>
            <li>
              <span className="step-num">02</span>
              <div>
                <h3>Track live status updates</h3>
                <p>Follow progress cleanly across Open, In Progress, and Resolved.</p>
              </div>
            </li>
            <li>
              <span className="step-num">03</span>
              <div>
                <h3>Manage open requests</h3>
                <p>Edit or remove open tickets anytime while admins triage the queue.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className="auth-form-col">
        <div className="auth-card">{children}</div>
      </section>
    </main>
  );
}
