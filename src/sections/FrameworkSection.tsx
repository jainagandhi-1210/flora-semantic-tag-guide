export function FrameworkSection() {
  return (
    <section id="framework" className="section" aria-labelledby="framework-title">
      <p className="section-kicker">Framework</p>
      <h1 id="framework-title">A simple checklist to keep nearby</h1>
      <p className="lede">
        Five questions you can reuse in critiques and workshops. Start with meaning, then Flora
        color, attention, icons, and finally pill vs square.
      </p>

      <div className="checklist framework-checklist">
        <article className="checklist-step">
          <header className="checklist-header">
            <span className="checklist-num" aria-hidden="true">
              1
            </span>
            <div>
              <h2>What is the tag communicating?</h2>
              <ul className="framework-points">
                <li>
                  <strong>What is this?</strong> → Classification
                </li>
                <li>
                  <strong>Where is it in a process?</strong> → Lifecycle
                </li>
                <li>
                  <strong>Is it working, or does it need attention?</strong> → Health
                </li>
                <li>
                  <strong>How serious is it?</strong> → Severity
                </li>
              </ul>
            </div>
          </header>
        </article>

        <article className="checklist-step">
          <header className="checklist-header">
            <span className="checklist-num" aria-hidden="true">
              2
            </span>
            <div>
              <h2>Does color carry shared meaning?</h2>
              <ul className="framework-points">
                <li>
                  <strong>Yes</strong> → Semantic Flora color
                </li>
                <li>
                  <strong>No</strong> → Neutral or categorical color
                </li>
              </ul>
            </div>
          </header>
        </article>

        <article className="checklist-step">
          <header className="checklist-header">
            <span className="checklist-num" aria-hidden="true">
              3
            </span>
            <div>
              <h2>How much attention is needed?</h2>
              <ul className="framework-points">
                <li>
                  <strong>Lower</strong> → Subtle Flora treatment
                </li>
                <li>
                  <strong>Higher</strong> → Stronger Flora emphasis
                </li>
              </ul>
            </div>
          </header>
        </article>

        <article className="checklist-step">
          <header className="checklist-header">
            <span className="checklist-num" aria-hidden="true">
              4
            </span>
            <div>
              <h2>Would an icon help?</h2>
              <ul className="framework-points">
                <li>
                  Prefer icons when they reinforce severity, warning, failure, or health — not as
                  decoration alone.
                </li>
              </ul>
            </div>
          </header>
        </article>

        <article className="checklist-step">
          <header className="checklist-header">
            <span className="checklist-num" aria-hidden="true">
              5
            </span>
            <div>
              <h2>Pill or square?</h2>
              <ul className="framework-points">
                <li>
                  Shape does <strong>not</strong> change meaning — hue and emphasis do. Both shapes
                  exist as default and emphasis.
                </li>
                <li>
                  <strong>Pill</strong> (Flora default) → primary status / lifecycle of a record
                  (“where is this?”).
                </li>
                <li>
                  <strong>Square</strong> → filters, tokenized values, or secondary attributes in
                  dense tables.
                </li>
                <li>
                  Tables with several tag columns: pick shape by column role, then keep that role
                  consistent. Typical pattern — status = pill; type / visibility / category =
                  square. Or use square for every tag column when density is high.
                </li>
                <li>
                  Do not mix pill and square inside the same column, or for the same field across
                  nearby surfaces, without a clear reason.
                </li>
              </ul>
            </div>
          </header>
        </article>
      </div>
    </section>
  )
}
