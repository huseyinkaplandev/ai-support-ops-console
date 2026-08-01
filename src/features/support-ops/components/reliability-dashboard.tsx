import { evalRows } from "../lib/demo-data";

const metrics = [
  { value: "96.8%", label: "Groundedness", delta: "+1.4 pp" },
  { value: "100%", label: "Citation coverage", delta: "4 / 4 cases" },
  { value: "38 ms", label: "Median retrieval", delta: "-6 ms" },
  { value: "0", label: "Critical violations", delta: "7-day window" },
];

export function ReliabilityDashboard() {
  return (
    <section className="eval-board" aria-labelledby="eval-title">
      <div className="eval-heading">
        <div>
          <p className="eyebrow">Evaluation run · REL-2408</p>
          <h1 id="eval-title">Proof, not vibes.</h1>
          <p className="lede">A deterministic four-case suite checks every answer against its source set. All figures are synthetic demo measurements.</p>
        </div>
        <div className="run-seal" aria-label="Evaluation status passed">
          <span>04</span>
          <strong>PASS</strong>
          <small>01 AUG 2026</small>
        </div>
      </div>

      <div className="metric-grid" aria-label="Reliability metrics">
        {metrics.map((metric, index) => (
          <article className="metric-card" key={metric.label}>
            <span className="metric-index">0{index + 1}</span>
            <strong>{metric.value}</strong>
            <p>{metric.label}</p>
            <small>{metric.delta}</small>
          </article>
        ))}
      </div>

      <div className="eval-detail-grid">
        <article className="eval-table-card">
          <div className="section-label">
            <span>Case register</span>
            <span>Seeded fixture v1.0</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Case</th>
                  <th scope="col">Grounded</th>
                  <th scope="col">Citations</th>
                  <th scope="col">Latency</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {evalRows.map((row) => (
                  <tr key={row.case}>
                    <th scope="row">{row.case}</th>
                    <td>{row.grounded}</td>
                    <td>{row.citation}</td>
                    <td>{row.latency}</td>
                    <td><span className="pass-chip">{row.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="guardrail-card" aria-labelledby="guardrail-title">
          <div className="section-label"><span>Control plane</span><span>3 rules</span></div>
          <h2 id="guardrail-title">Release guardrails</h2>
          <ul className="guardrail-list">
            <li><span>01</span><div><strong>Citation coverage</strong><p>Block if a factual answer has no retrieved source.</p></div></li>
            <li><span>02</span><div><strong>Groundedness</strong><p>Review below 90% token-level entailment.</p></div></li>
            <li><span>03</span><div><strong>Human authority</strong><p>Never execute financial or access actions in guest mode.</p></div></li>
          </ul>
        </article>
      </div>
    </section>
  );
}
