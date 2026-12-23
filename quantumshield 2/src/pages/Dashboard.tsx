import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Link } from "react-router-dom";
import {
  Mail,
  ShieldCheck,
  TriangleAlert,
  ShieldAlert,
  ArrowRight,
  CalendarDays,
  Download,
  TrendingUp,
  TrendingDown,
  ChevronDown,
} from "lucide-react";
import { Panel, Table, useApp } from "../components/common";
import { messages, colors } from "../data";
const fmt = (n: number) => n.toLocaleString("en-US");
const totals = [
  0, 0, 0, 0, 0, 0, 0, 210, 287, 184, 332, 276, 249, 310, 172, 241, 323, 196,
  272, 331, 204, 243, 190, 289, 239, 348, 285, 314, 262, 248, 312, 211, 382,
  292, 435, 365, 453,
];
const warnings = [
  18, 32, 23, 40, 24, 34, 18, 29, 15, 26, 19, 24, 33, 14, 21, 27, 31, 19, 28,
  24, 14, 23, 31, 19, 44, 22, 35, 18, 47, 32, 51, 34, 23, 53, 27, 48, 37,
];
function Spark({ i, color }: { i: number; color: string }) {
  let d = [
    "M0 35L10 30 18 32 27 21 35 25 46 16 55 19 64 9 73 13 81 5 91 10 100 2",
    "M0 34L10 28 18 31 28 18 37 22 46 14 57 19 68 8 77 13 87 6 94 9 100 4",
    "M0 11L11 18 20 12 30 25 39 20 50 27 59 16 69 23 80 19 91 28 100 25",
    "M0 9L10 16 19 12 29 19 39 15 51 26 62 21 73 30 82 23 93 32 100 29",
  ][i];
  return (
    <svg className="spark" viewBox="0 0 100 45">
      <defs>
        <linearGradient id={"s" + i} x2="0" y2="1">
          <stop stopColor={color} stopOpacity=".3" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={d + "V45H0Z"} fill={"url(#s" + i + ")"} />
      <path d={d} fill="none" stroke={color} strokeWidth="2" />
    </svg>
  );
}
export default function Dashboard() {
  const { period, setPeriod, notify } = useApp();
  const data = totals
    .slice(-period)
    .map((n, i) => ({
      date: new Date(Date.UTC(2026, 11, 24 - period + i)).toLocaleDateString(
        "en-US",
        { month: "short", day: "numeric", timeZone: "UTC" },
      ),
      Analyzed: n,
      Suspicious: warnings[37 - period + i],
    }));
  const total = data.reduce((a, b) => a + b.Analyzed, 0),
    sus = data.reduce((a, b) => a + b.Suspicious, 0),
    fraud = period * 9,
    uncertain = period * 4,
    good = total - sus - fraud - uncertain;
  const values = [good, sus, fraud, uncertain],
    p = values.map((n) => (n / total) * 100);
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          "QuantumShield sample report\nDate,Analyzed,Suspicious\n" +
            data.map((d) => Object.values(d).join(",")).join("\n") +
            "\nLegitimate,Suspicious,Phishing,Uncertain\n" +
            values.join(","),
        ],
        { type: "text/csv" },
      ),
    );
    a.download = "QuantumShield-sample.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    notify("Sample report exported");
  }
  return (
    <>
      <div className="heading">
        <div>
          <h1>Security overview</h1>
          <p>Monitor your bank email activity and potential threats.</p>
        </div>
        <div className="actions">
          <label className="btn">
            <CalendarDays size={16} />
            Last {period} days
            <ChevronDown size={14} />
            <select
              aria-label="Reporting period"
              value={period}
              onChange={(e) => setPeriod(+e.target.value)}
            >
              {[7, 14, 30].map((n) => (
                <option key={n} value={n}>
                  Last {n} days
                </option>
              ))}
            </select>
          </label>
          <button className="primary" onClick={download}>
            <Download size={16} />
            Export report
          </button>
        </div>
      </div>
      <div className="metrics">
        {[
          "Emails analyzed",
          "Legitimate emails",
          "Suspicious emails",
          "Confirmed phishing",
        ].map((label, i) => {
          const Icon = [Mail, ShieldCheck, TriangleAlert, ShieldAlert][i],
            Trend = i < 2 ? TrendingUp : TrendingDown,
            color = ["#549aff", "#31d6a0", "#ffb34d", "#ff697a"][i];
          return (
            <div className="panel metric" key={label}>
              <div className="flex items-center gap-2">
                <span
                  className="ico"
                  style={{ color, background: color + "1c" }}
                >
                  <Icon size={19} />
                </span>
                {label}
              </div>
              <b>{fmt([total, good, sus, fraud][i])}</b>
              <Spark i={i} color={color} />
              <small>
                <em>
                  <Trend size={14} />
                  {
                    [
                      [12.4, 13.1, 8.2, 5.6],
                      [9, 11, 5, 7],
                      [15, 19, 4, 8],
                    ][[7, 14, 30].indexOf(period)][i]
                  }
                  %
                </em>{" "}
                vs prior {period} days
              </small>
            </div>
          );
        })}
      </div>
      <div className="charts">
        <Panel
          title="Email activity"
          right={
            <div className="legend">
              <span>Analyzed</span>
              <span>Suspicious</span>
            </div>
          }
        >
          <div className="plot">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data}
                margin={{ top: 7, right: 20, left: -23, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="blue" x2="0" y2="1">
                    <stop stopColor="#387fff" stopOpacity=".42" />
                    <stop offset="1" stopColor="#387fff" stopOpacity=".015" />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  stroke="var(--border)"
                  strokeDasharray="4 5"
                />
                <XAxis dataKey="date" tickMargin={10} minTickGap={10} />
                <YAxis tickCount={6} domain={[0, 500]} />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 10,
                  }}
                />
                {["Analyzed", "Suspicious"].map((k, i) => (
                  <Area
                    key={k}
                    dataKey={k}
                    type="monotone"
                    isAnimationActive={false}
                    stroke={colors[i]}
                    strokeWidth={2.6}
                    fill={i ? "#f59e0b11" : "url(#blue)"}
                    dot={
                      period === 7
                        ? { r: 3, strokeWidth: 1.5, fill: colors[i] }
                        : false
                    }
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Threat distribution">
          <div className="distribution">
            <div
              className="ring"
              style={{
                background:
                  "conic-gradient(" +
                  colors
                    .map(
                      (c, i) =>
                        c +
                        " " +
                        (p.slice(0, i).reduce((a, b) => a + b, 0) + 0.26) +
                        "% " +
                        (p.slice(0, i + 1).reduce((a, b) => a + b) - 0.26) +
                        "%",
                    )
                    .join(",") +
                  ")",
              }}
            >
              <div>
                <b>{fmt(total)}</b>
                <small>Total emails</small>
              </div>
            </div>
            <div className="flex-1">
              {["Legitimate", "Suspicious", "Phishing", "Uncertain"].map(
                (s, i) => (
                  <div key={s} className="key">
                    <i style={{ background: colors[i] }} />
                    {s}
                    <b>{p[i].toFixed(1)}%</b>
                  </div>
                ),
              )}
            </div>
          </div>
          <div className="rate">
            <ShieldCheck size={17} />
            Detection rate <b>95.5%</b>
          </div>
        </Panel>
      </div>
      <Panel
        title="Recent email analysis"
        cls="tablepanel"
        right={
          <Link className="link" to="/history">
            View all <ArrowRight size={15} />
          </Link>
        }
      >
        <Table list={messages.slice(0, 6)} />
      </Panel>
      <Panel title="Recent security alerts">
        {messages
          .filter((m) => m.type === 1 || m.type === 2)
          .slice(0, 2)
          .map((m) => (
            <Link key={m.id} to={"/threat/" + m.id} className="line">
              <BadgeText m={m} />
              {m.time}
            </Link>
          ))}
      </Panel>
    </>
  );
}
function BadgeText({ m }: { m: (typeof messages)[number] }) {
  return (
    <span className={"t" + m.type}>
      {m.bank} · {m.subject}
    </span>
  );
}
