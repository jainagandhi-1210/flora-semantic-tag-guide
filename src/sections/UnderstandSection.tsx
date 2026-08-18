import { FloraTagView, TagRow } from '../components/FloraTagView'

export function UnderstandSection() {
  return (
    <section id="understand" className="section" aria-labelledby="understand-title">
      <p className="section-kicker">Understand</p>
      <h1 id="understand-title">Choosing the right tag</h1>
      <p className="lede">
        Tags communicate status, risk, lifecycle, health, and classification across Zendesk. This
        guide helps you start from meaning, then arrive at a Flora treatment that feels consistent
        and clear.
      </p>

      <div className="checklist">
        <article className="checklist-step" id="step-meaning" aria-labelledby="step-1-title">
          <header className="checklist-header">
            <span className="checklist-num" aria-hidden="true">
              1
            </span>
            <div>
              <h2 id="step-1-title">What does this tag mean?</h2>
              <p>
                Begin by placing the value into one of four families. This choice guides color and
                emphasis afterward.
              </p>
            </div>
          </header>

          <div className="family-grid">
            <a className="family-card" href="#explore-change-management">
              <p className="family-q">What is this?</p>
              <h3>Classification</h3>
              <TagRow>
                <FloraTagView label="Standard" hue="green" isPill={false} />
                <FloraTagView label="Collaboration" hue="grey" isPill={false} />
                <FloraTagView label="Design" hue="grey" isPill={false} />
              </TagRow>
              <p>Describes a type or category. It does not imply success or failure.</p>
              <span className="family-card-hint">See examples</span>
            </a>

            <a className="family-card" href="#explore-change-management">
              <p className="family-q">Where is it in a process?</p>
              <h3>Lifecycle</h3>
              <TagRow>
                <FloraTagView label="Draft" hue="grey" />
                <FloraTagView label="Pending approval" hue="blue" />
                <FloraTagView label="Scheduled" hue="purple" />
              </TagRow>
              <p>
                Shows workflow position. Color may help scanning, without becoming a universal
                meaning.
              </p>
              <span className="family-card-hint">See examples</span>
            </a>

            <a className="family-card" href="#explore-knowledge">
              <p className="family-q">Is it working?</p>
              <h3>Health / outcome</h3>
              <TagRow>
                <FloraTagView label="Active" hue="successHue" />
                <FloraTagView label="Action needed" hue="warningHue" isEmphasis icon="warning" />
                <FloraTagView label="Sync failed" hue="dangerHue" isEmphasis icon="error" />
              </TagRow>
              <p>
                Communicates success, warning, or failure. Prefer consistent semantic color here.
              </p>
              <span className="family-card-hint">See examples</span>
            </a>

            <a className="family-card" href="#explore-change-management">
              <p className="family-q">How serious is it?</p>
              <h3>Severity / risk</h3>
              <TagRow>
                <FloraTagView label="Low" hue="grey" icon="warning" />
                <FloraTagView label="Medium" hue="warningHue" icon="warning" />
                <FloraTagView label="High" hue="dangerHue" isEmphasis icon="severity-high" />
              </TagRow>
              <p>Uses an ordered visual scale. Higher risk should feel more noticeable than low.</p>
              <span className="family-card-hint">See examples</span>
            </a>
          </div>
        </article>

        <article className="checklist-step" id="step-color" aria-labelledby="step-2-title">
          <header className="checklist-header">
            <span className="checklist-num" aria-hidden="true">
              2
            </span>
            <div>
              <h2 id="step-2-title">Should color carry meaning?</h2>
              <p>
                Once the family is clear, decide whether color itself should signal meaning — or
                simply help people tell values apart.
              </p>
            </div>
          </header>

          <div className="role-compare two">
            <div>
              <p className="eyebrow">Semantic color</p>
              <TagRow>
                <FloraTagView label="Completed" hue="successHue" icon="check" />
                <FloraTagView
                  label="Expired credentials"
                  hue="warningHue"
                  isEmphasis
                  icon="warning"
                />
              </TagRow>
              <p>Use when the meaning stays consistent across products, such as health outcomes.</p>
            </div>
            <div>
              <p className="eyebrow">Categorical color</p>
              <TagRow>
                <FloraTagView label="Scheduled" hue="purple" />
                <FloraTagView label="Review" hue="teal" />
              </TagRow>
              <p>
                Use to differentiate values. A color here does not create a shared meaning on its
                own.
              </p>
            </div>
          </div>
        </article>

        <article className="checklist-step" id="step-emphasis" aria-labelledby="step-3-title">
          <header className="checklist-header">
            <span className="checklist-num" aria-hidden="true">
              3
            </span>
            <div>
              <h2 id="step-3-title">How much attention does it need?</h2>
              <p>
                Emphasis is separate from color meaning. Reserve stronger treatments for moments
                that truly need notice or action.
              </p>
            </div>
          </header>

          <div className="role-compare two">
            <div>
              <p className="eyebrow">Lower emphasis</p>
              <TagRow>
                <FloraTagView label="Pending approval" hue="blue" />
                <FloraTagView label="Active" hue="successHue" />
              </TagRow>
              <p>Helpful context that does not require immediate action.</p>
            </div>
            <div>
              <p className="eyebrow">Higher emphasis</p>
              <TagRow>
                <FloraTagView label="Sync failed" hue="dangerHue" isEmphasis icon="error" />
                <FloraTagView label="High" hue="dangerHue" isEmphasis icon="severity-high" />
              </TagRow>
              <p>Something people should notice or respond to.</p>
            </div>
          </div>
        </article>
      </div>

      <section className="mistakes" aria-labelledby="mistakes-title">
        <header className="mistakes-intro">
          <h2 id="mistakes-title">Easy to mix up</h2>
          <p>
            Real product moments where wording pulls people toward the wrong Flora treatment. Read
            the scenario first, then compare the tags.
          </p>
        </header>

        <div className="mistakes-list">
          <article className="mistake-card">
            <header className="mistake-context">
              <p className="eyebrow">Purchase Orders · Status</p>
              <h3>Pending approval</h3>
              <p className="mistake-scenario">
                A purchase order for new laptops is waiting on a manager. Nothing has failed — work
                is just blocked until someone approves.
              </p>
            </header>
            <div className="mistake-compare">
              <div className="mistake-side is-wrong">
                <p className="eyebrow">Less helpful</p>
                <TagRow>
                  <FloraTagView label="Pending approval" hue="warningHue" isEmphasis icon="warning" />
                </TagRow>
                <p>Warning orange reads like something went wrong.</p>
              </div>
              <div className="mistake-side is-right">
                <p className="eyebrow">Better fit</p>
                <TagRow>
                  <FloraTagView label="Pending approval" hue="blue" />
                </TagRow>
                <p>Quiet lifecycle blue — waiting is a normal stage.</p>
              </div>
            </div>
          </article>

          <article className="mistake-card">
            <header className="mistake-context">
              <p className="eyebrow">SaaS Management · Catalog visibility</p>
              <h3>Visible</h3>
              <p className="mistake-scenario">
                An admin marks Figma as visible in the company app catalog so employees can request
                access. The other valid setting is Not visible.
              </p>
            </header>
            <div className="mistake-compare">
              <div className="mistake-side is-wrong">
                <p className="eyebrow">Less helpful</p>
                <TagRow>
                  <FloraTagView label="Visible" hue="successHue" icon="check" isPill={false} />
                </TagRow>
                <p>Success green + checkmark treats a setting like a win.</p>
              </div>
              <div className="mistake-side is-right">
                <p className="eyebrow">Better fit</p>
                <TagRow>
                  <FloraTagView label="Visible" hue="green" isPill={false} />
                </TagRow>
                <p>Subtle green square — catalog state, not a health outcome.</p>
              </div>
            </div>
          </article>

          <article className="mistake-card">
            <header className="mistake-context">
              <p className="eyebrow">ITAM · Asset state</p>
              <h3>Available</h3>
              <p className="mistake-scenario">
                A MacBook Pro is in stock and ready to assign to a new hire. It is not “healthy” or
                “done” — it is simply ready for the next lifecycle step.
              </p>
            </header>
            <div className="mistake-compare">
              <div className="mistake-side is-wrong">
                <p className="eyebrow">Less helpful</p>
                <TagRow>
                  <FloraTagView label="Available" hue="successHue" isEmphasis icon="check" />
                </TagRow>
                <p>Strong success treatment feels like a health outcome.</p>
              </div>
              <div className="mistake-side is-right">
                <p className="eyebrow">Better fit</p>
                <TagRow>
                  <FloraTagView label="Available" hue="green" />
                </TagRow>
                <p>Soft categorical green — ready to assign, still a lifecycle state.</p>
              </div>
            </div>
          </article>

          <article className="mistake-card">
            <header className="mistake-context">
              <p className="eyebrow">Knowledge · Source health</p>
              <h3>Sync failed</h3>
              <p className="mistake-scenario">
                A Confluence knowledge source stopped syncing overnight. Agents may see stale
                articles until someone investigates.
              </p>
            </header>
            <div className="mistake-compare">
              <div className="mistake-side is-wrong">
                <p className="eyebrow">Less helpful</p>
                <TagRow>
                  <FloraTagView label="Sync failed" hue="grey" />
                </TagRow>
                <p>Grey underplays a failure that needs attention.</p>
              </div>
              <div className="mistake-side is-right">
                <p className="eyebrow">Better fit</p>
                <TagRow>
                  <FloraTagView label="Sync failed" hue="dangerHue" isEmphasis icon="error" />
                </TagRow>
                <p>Semantic danger + emphasis for a real health failure.</p>
              </div>
            </div>
          </article>
        </div>
      </section>
    </section>
  )
}
