import { createContext, useContext, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ChevronRight,
  Check,
  TriangleAlert,
  ShieldX,
  HelpCircle,
} from "lucide-react";
import { messages, banks, labels } from "../data";
export function useDemo() {
  const [active, setActive] = useState(true),
    [accounts, setAccounts] = useState([0, 1, 2]),
    [name, setName] = useState("Ravi Teja"),
    [light, setLight] = useState(localStorage.theme === "light"),
    [prefs, setPrefs] = useState<Record<string, boolean>>({
      "High-risk alerts": true,
      "Include attachments": false,
      "Hide sender addresses": false,
      "Lock on inactivity": true,
    }),
    [period, setPeriod] = useState(7),
    [interval, setIntervalValue] = useState(10);
  const [toast, show] = useState(""),
    [dialog, modal] = useState<ReactNode>(null);
  const notify = (s: string) => {
    show(s);
    clearTimeout(timer);
    timer = window.setTimeout(() => show(""), 3500);
  };
  return {
    active: active && accounts.length > 0,
    setActive,
    accounts,
    setAccounts,
    name,
    setName,
    light,
    toggle: () => {
      localStorage.theme = light ? "dark" : "light";
      setLight(!light);
    },
    prefs,
    setPrefs,
    period,
    setPeriod,
    interval,
    setIntervalValue,
    toast,
    notify,
    dialog,
    modal,
  };
}
let timer: number;
export const Context = createContext<ReturnType<typeof useDemo>>(null!);
export const useApp = () => useContext(Context);
export function Brand() {
  return (
    <Link className="brand" to="/welcome">
      <img width="33" src="/logo.svg" />
      Quantum<span>Shield</span>
    </Link>
  );
}
export function Panel({
  title,
  right,
  children,
  cls = "",
}: {
  title: string;
  right?: ReactNode;
  children: ReactNode;
  cls?: string;
}) {
  return (
    <section className={"panel " + cls}>
      <div className="row">
        <h2>{title}</h2>
        {right}
      </div>
      {children}
    </section>
  );
}
export function Badge({ type }: { type: number }) {
  let Icon = [Check, TriangleAlert, ShieldX, HelpCircle][type];
  return (
    <span className={"badge b" + type}>
      <Icon size={14} />
      {labels[type]}
    </span>
  );
}
export function Bank({ bank }: { bank: string }) {
  let i = banks.indexOf(bank);
  return (
    <span className={"bank bank" + i}>{["▣", "●", "𝒊", "▲", "∞", "P"][i]}</span>
  );
}
export function Table({
  list,
  full = false,
}: {
  list: typeof messages;
  full?: boolean;
}) {
  const { prefs } = useApp();
  return list.length ? (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {(full
              ? [
                  "Date",
                  "Sender",
                  "Claimed bank",
                  "Subject",
                  "Classification",
                  "Risk score",
                  "Status",
                  "",
                ]
              : [
                  "Bank / Sender",
                  "Subject",
                  "Classification",
                  "Risk score",
                  "Received",
                  "",
                ]
            ).map((x) => (
              <th key={x}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list.map((m) => (
            <tr key={m.id}>
              {full && (
                <>
                  <td>{m.date}</td>
                  <td>{prefs["Hide sender addresses"] ? "••••" : m.sender}</td>
                </>
              )}
              <td>
                <Link
                  className="flex items-center gap-3"
                  to={"/threat/" + m.id}
                >
                  <Bank bank={m.bank} />
                  <div>
                    {m.bank}
                    {!full && !prefs["Hide sender addresses"] && (
                      <small>{m.sender}</small>
                    )}
                  </div>
                </Link>
              </td>
              <td>
                <Link to={"/threat/" + m.id}>{m.subject}</Link>
              </td>
              <td>
                <Badge type={m.type} />
              </td>
              <td>
                <strong className={"t" + m.type}>{m.risk}</strong>
                <span className="muted"> / 100</span>
              </td>
              <td>{full ? "Complete" : m.time}</td>
              <td>
                <Link
                  aria-label={"Open " + m.bank + " report"}
                  to={"/threat/" + m.id}
                >
                  <ChevronRight size={16} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <p>No emails match these filters.</p>
  );
}
export function Toggle({
  label,
  on,
  change,
}: {
  label: string;
  on: boolean;
  change: () => void;
}) {
  return (
    <div className="line">
      {label}
      <button
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={change}
      >
        <i />
      </button>
    </div>
  );
}
