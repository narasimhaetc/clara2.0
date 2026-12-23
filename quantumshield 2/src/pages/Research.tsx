import { useState } from "react";
import { Panel } from "../components/common";
import { models, metrics, results, colors } from "../data";
export default function Research({ quantum = false }) {
  const [metric, set] = useState(0);
  const maximum = metric === 5 ? 820 : metric === 4 ? 1 : 100;
  return (
    <>
      <h1>{quantum ? "Quantum analysis" : "Model analytics"}</h1>
      <p>Illustrative experiments only · No measured performance claims</p>
      {quantum ? (
        <div className="pair">
          <Panel title="Four-qubit circuit">
            <svg
              viewBox="0 0 344 176"
              className="w-full"
              aria-label="Angle encoding with a chain of controlled X gates"
            >
              {[0, 1, 2, 3].map((i) => (
                <g
                  key={i}
                  transform={"translate(0 " + (22 + i * 43) + ")"}
                  fill="currentColor"
                  fontSize="12"
                >
                  <text y="4">q{i}</text>
                  <path d="M25 0H341" stroke="currentColor" />
                  {["H", "Ry", "Rz", "M"].map((g, j) => (
                    <g
                      key={j}
                      transform={"translate(" + [49, 96, 264, 315][j] + ",0)"}
                    >
                      <rect
                        x="-16"
                        y="-16"
                        width="32"
                        height="32"
                        rx="6"
                        fill={j === 3 ? "#a96131" : "#2468d9"}
                      />
                      <text fill="white" textAnchor="middle" y="4">
                        {g}
                      </text>
                    </g>
                  ))}
                  {i < 3 && (
                    <g
                      transform={"translate(" + (145 + i * 39) + " 0)"}
                      fill="#579bff"
                    >
                      <circle r="5" />
                      <path
                        stroke="#579bff"
                        strokeWidth="2"
                        d="M0 0V53M-10 43H10"
                      />
                      <circle
                        cy="43"
                        r="10"
                        fill="none"
                        stroke="#579bff"
                        strokeWidth="2"
                      />
                    </g>
                  )}
                </g>
              ))}
            </svg>
          </Panel>
          <Panel title="Experiment configuration">
            <p>
              Angle encoding maps four normalized email signals to Ry rotations.
              A chain of CNOT gates creates the entangled feature map.
            </p>
            <p>
              The kernel SVM compares squared state overlaps. The variational
              classifier uses trainable rotations and a classical decision
              layer.
            </p>
            <small>Simulator · 4 qubits · 1,024 shots</small>
          </Panel>
        </div>
      ) : (
        <>
          <div className="metrics">
            {[
              "Model version",
              "Training samples",
              "Validation samples",
              "Test samples",
            ].map((x, i) => (
              <div className="panel" key={x}>
                {x}
                <h2>{["XGBoost v2.4", "70,000", "15,000", "15,000"][i]}</h2>
              </div>
            ))}
          </div>
          <div className="pair">
            <Panel title="Confusion matrix">
              <table>
                <thead>
                  <tr>
                    <th>Actual ↓</th>
                    <th>Predicted safe</th>
                    <th>Predicted fraud</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Safe</td>
                    <td className="t0">11,925</td>
                    <td>75</td>
                  </tr>
                  <tr>
                    <td>Fraud</td>
                    <td>135</td>
                    <td className="t0">2,865</td>
                  </tr>
                </tbody>
              </table>
              <p>False-positive rate · 0.625%</p>
            </Panel>
            <Panel title="Test dataset distribution">
              {["Safe · 12,000", "Fraud · 3,000"].map((x, i) => (
                <div className="bar" key={x}>
                  {x}
                  <b>{i ? 20 : 80}%</b>
                  <div>
                    <i
                      style={{
                        width: i ? "20%" : "80%",
                        background: colors[i],
                      }}
                    />
                  </div>
                </div>
              ))}
            </Panel>
          </div>
        </>
      )}
      <Panel
        title="Model comparison"
        right={
          <select
            aria-label="Metric"
            value={metric}
            onChange={(e) => set(+e.target.value)}
          >
            {metrics.map((x, i) => (
              <option key={x} value={i}>
                {x}
              </option>
            ))}
          </select>
        }
      >
        {models.map((x, i) => (
          <div className="bar" key={x}>
            {x}
            <b>
              {results[i][metric]}
              {metric < 4 ? "%" : metric === 5 ? " ms" : ""}
            </b>
            <div>
              <i
                style={{
                  background: colors[i],
                  width: (results[i][metric] / maximum) * 100 + "%",
                }}
              />
            </div>
          </div>
        ))}
      </Panel>
      <Panel
        title={quantum ? "Experiment history · Dec 2026" : "Evaluation results"}
        cls="tablepanel"
      >
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {["Model", ...metrics].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {models.map((m, i) => (
                <tr key={m}>
                  <td>
                    {quantum ? 19 + i + " Dec · " : ""}
                    {m}
                  </td>
                  {results[i].map((n, j) => (
                    <td key={j}>{n}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
