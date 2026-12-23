import { contributions } from "../weights";
import { Link, useParams } from "react-router-dom";
import { messages, labels } from "../data";
import { Panel, Badge, useApp } from "../components/common";
export default function Report({ explain = false }) {
  const m = messages[Number(useParams().id || 0)],
    { prefs } = useApp();
  if (!m)
    return <Link to="/history">Report unavailable · Return to history</Link>;
  const bad = m.type === 1 || m.type === 2,
    unsure = m.type === 3,
    fraud = m.type === 2;
  const reasons = bad
    ? [
        "The sender uses a lookalike domain outside the claimed bank’s sample domain.",
        "The verification link points to an unrelated host.",
        "The message pressures the recipient to " +
          (fraud
            ? "share a PIN to lift a block."
            : "verify an unfamiliar debit immediately."),
      ]
    : unsure
      ? [
          "The sender matches the bank but signature data is missing.",
          "No external link was found.",
          "A new beneficiary needs independent review.",
        ]
      : [
          "The sample sender and authenticated domain agree.",
          "No external action link was found.",
          "This is an informational notification with no request for credentials.",
        ];
  const weights = contributions(m);
  let start = 16;
  const bars = weights.map((v, i) => {
    const a = start;
    start += v;
    return {
      v,
      a,
      label: [
        "Sender domain",
        "Link destination",
        "Financial request",
        "Authentication",
        "Message format",
      ][i],
    };
  });
  return (
    <>
      <div className="heading">
        <h1>{explain ? "Explainable AI" : "Threat analysis"}</h1>
        <Link
          className="btn primary"
          to={(explain ? "/threat/" : "/explain/") + m.id}
        >
          {explain ? "Open security report" : "Explain prediction"}
        </Link>
      </div>
      <Panel title={m.subject} right={<Badge type={m.type} />}>
        <p>
          {m.bank} · {prefs["Hide sender addresses"] ? "••••" : m.sender} ·{" "}
          {m.provider} · {m.date} {m.time} IST
        </p>
        <Link className="link" to="/history">
          Select another email →
        </Link>
      </Panel>
      {explain ? (
        <>
          <Panel
            title={"Why this email is marked " + labels[m.type].toLowerCase()}
          >
            <p>{reasons.join(" ")}</p>
            <blockquote>
              {bad ? (
                <>
                  <mark>{fraud ? "Account blocked" : "Urgent"}</mark> —{" "}
                  <mark>
                    {fraud ? "submit your PIN" : "verify this transaction now"}
                  </mark>{" "}
                  to restore access.
                </>
              ) : (
                m.subject
              )}
            </blockquote>
          </Panel>
          <div className="pair">
            {["SHAP feature importance", "SHAP waterfall"].map((x, j) => (
              <Panel title={x} key={x}>
                <small>
                  {j
                    ? "Base 16 → risk " + m.risk + " · Risk points"
                    : "Absolute impact · Red raises risk, green lowers it"}
                </small>
                {(j
                  ? bars
                  : [...bars].sort((a, b) => Math.abs(b.v) - Math.abs(a.v))
                ).map(({ v, a, label }) => (
                  <div className="bar" key={label}>
                    {label}
                    <b>
                      {v > 0 ? "+" : ""}
                      {v}
                    </b>
                    <div>
                      <i
                        style={{
                          background: v > 0 ? "#f56776" : "#22bd91",
                          width: Math.abs(v) * (j ? 1 : 3) + "%",
                          marginLeft: (j ? Math.min(a, a + v) : 0) + "%",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </Panel>
            ))}
          </div>
          <Panel title="Evidence in context">
            {reasons.map((r, i) => (
              <p key={r}>
                <strong>{["Sender", "URL", "Financial context"][i]} — </strong>
                {r}
              </p>
            ))}
          </Panel>
        </>
      ) : (
        <div className="pair">
          <Panel title="Verified evidence · sample">
            {Object.entries({
              "Sender identity": bad ? "Mismatch" : "Match",
              "Domain similarity": bad ? "Lookalike" : "Expected",
              SPF: fraud ? "Fail" : "Pass",
              DKIM: unsure ? "Missing" : bad ? "Fail" : "Pass",
              DMARC: unsure ? "Unknown" : bad ? "Fail" : "Pass",
              "Reply-To mismatch": fraud ? "Yes" : "No",
              "URL inspection": bad ? "Unverified link" : "No links",
              "Suspicious language": bad ? "Urgency" : "None",
              "Financial fraud indicators": fraud
                ? "PIN request"
                : bad
                  ? "Debit verification"
                  : unsure
                    ? "Review"
                    : "None",
            }).map(([k, v]) => (
              <div className="line" key={k}>
                {k}
                <strong>{v}</strong>
              </div>
            ))}
          </Panel>
          <Panel title="Model predictions">
            <h1 className={"t" + m.type}>{m.risk} / 100</h1>
            <p>Hybrid risk score</p>
            {[
              "Classical ML",
              "Quantum ML",
              "Hybrid assessment",
              "Confidence",
            ].map((x, i) => (
              <div key={x} className="line">
                {x}
                <b>
                  {
                    [
                      m.risk + 2 + " / 100",
                      m.risk - 2 + " / 100",
                      labels[m.type],
                      unsure ? "54%" : "94%",
                    ][i]
                  }
                </b>
              </div>
            ))}
            <p>{reasons[0]}</p>
          </Panel>
        </div>
      )}
    </>
  );
}
