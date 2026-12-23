import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { messages, labels, banks, providers, addresses } from "../data";
import { Panel, Table, useApp, Toggle, Badge } from "../components/common";
import { enabled, api } from "../services/api";
export function History() {
  const [params, set] = useSearchParams();
  const field = (k: string) => ({
    value: params.get(k) || "",
    onChange: (e: { target: { value: string } }) => {
      params.set(k, e.target.value);
      set(params, { replace: true });
    },
  });
  const q = (k: string) => field(k).value;
  const list = messages.filter(
    (m) =>
      (m.sender + m.bank + " " + m.subject)
        .toLowerCase()
        .includes(q("q").toLowerCase()) &&
      (!q("Bank") || m.bank === q("Bank")) &&
      (!q("Classification") || labels[m.type] === q("Classification")) &&
      (!q("Risk") ||
        q("Risk") ===
          (m.risk >= 70 ? "High" : m.risk >= 30 ? "Medium" : "Low")) &&
      m.date >= q("From") &&
      m.date <= (q("To") || "9999"),
  );
  return (
    <>
      <h1>Detection history</h1>
      <Panel
        title="Search sample reports"
        right={<button onClick={() => set({})}>Reset</button>}
      >
        <div className="actions">
          <input
            aria-label="Search"
            placeholder="Sender, bank or subject"
            {...field("q")}
          />
          {Object.entries({
            Bank: banks,
            Classification: labels,
            Risk: ["High", "Medium", "Low"],
          }).map(([k, v]) => (
            <select key={k} aria-label={k} {...field(k)}>
              <option value="">{k}</option>
              {v.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          ))}
          {["From", "To"].map((x) => (
            <label key={x}>
              {x} <input type="date" {...field(x)} />
            </label>
          ))}
        </div>
      </Panel>
      <Panel title={list.length + " reports"} cls="tablepanel">
        <Table list={list} full />
      </Panel>
    </>
  );
}
export function Accounts() {
  const { accounts, setAccounts, notify, modal } = useApp();
  function open(i: number, on: boolean) {
    async function proceed() {
      if (on) {
        setAccounts(accounts.filter((a) => a !== i));
        modal(null);
        notify("Sample connection removed");
        return;
      }
      try {
        const { url } = await (i === 4
          ? api.imap()
          : api.oauth(providers[i], "mail"));
        if (new URL(url).protocol !== "https:") throw Error();
        location.assign(url);
      } catch {
        notify("Unable to start authorization");
      }
    }
    modal(
      <>
        <h2>
          {on ? "Disconnect " : "Authorize "}
          {providers[i]}
        </h2>
        <p>
          {on
            ? "Remove this sample account and stop its demo activity. No external permissions will change."
            : "Grant only the read access needed to check bank email headers, links and content. QuantumShield does not need permission to send or delete mail."}
        </p>
        <p>
          {i === 4
            ? "IMAP requires TLS and provider-approved authentication through a secure backend."
            : "Use OAuth 2.0 on your provider’s site. You can revoke access in your provider’s connected apps."}
        </p>
        {on || enabled ? (
          <button className="primary" onClick={proceed}>
            {on ? "Disconnect sample" : "Continue to provider"}
          </button>
        ) : (
          <p>
            Authorization requires a configured backend. No mailbox will be
            connected in demo mode.
          </p>
        )}
      </>,
    );
  }
  return (
    <>
      <h1>Connected accounts</h1>
      <a href="/" className="btn primary">Open live mailbox</a>
      <p>{accounts.length} sample mailboxes · Minimum required read access</p>
      <Panel title="Email providers">
        {providers.map((v, i) => {
          const on = accounts.includes(i);
          return (
            <div className="line" key={v}>
              <span className={"bank provider p" + i}>
                {["M", "G", "O", "⊞", "@"][i]}
              </span>
              <div className="flex-1">
                {v}
                <small>
                  {on
                    ? addresses[i] +
                      " · Connected · Last sync 10:4" +
                      (2 - i) +
                      " AM"
                    : "Disconnected · No sync"}
                </small>
              </div>
              <button onClick={() => open(i, on)}>
                {on ? "Disconnect" : "Connect"}
              </button>
            </div>
          );
        })}
      </Panel>
    </>
  );
}
export function Monitoring() {
  const { active, setActive, interval, setIntervalValue, accounts, notify } =
    useApp();
  const [filter, F] = useState("All emails"),
    [events, E] = useState(
      messages.slice(0, 6).filter((m) => accounts.includes(m.id % 3)),
    );
  useEffect(() => {
    if (!active) return;
    const t = setInterval(
      () =>
        E((old) => {
          const pool = messages
            .slice(0, 6)
            .filter((m) => accounts.includes(m.id % 3));
          const m = pool[old.length % pool.length];
          return [{ ...m, time: new Date().toLocaleTimeString() }, ...old];
        }),
      interval * 1000,
    );
    return () => clearInterval(t);
  }, [interval, active, accounts]);
  return (
    <>
      <h1>Email monitoring</h1>
      <Panel
        title={active ? "Monitoring on" : "Monitoring off"}
        right={
          <Link className="link" to="/accounts">
            {accounts.length} accounts
          </Link>
        }
      >
        <Toggle
          label="Simulate incoming emails"
          on={active}
          change={() =>
            accounts.length
              ? setActive(!active)
              : notify("No sample accounts connected")
          }
        />
        <label>
          Replay interval{" "}
          <select
            value={interval}
            onChange={(e) => setIntervalValue(+e.target.value)}
          >
            {[5, 10, 30].map((x) => (
              <option key={x} value={x}>
                {x} seconds
              </option>
            ))}
          </select>
        </label>
        <p>Last sync · {events[0]?.time || "Never"}</p>
      </Panel>
      <div className="metrics">
        {["Emails received", "Bank emails", "Analyzed", "Suspicious"].map(
          (x, i) => (
            <div key={x} className="panel">
              {x}
              <h1>
                {i === 3
                  ? events.filter((m) => m.type === 1).length
                  : events.length}
              </h1>
            </div>
          ),
        )}
      </div>
      <Panel
        title="Activity replay"
        right={
          <select
            aria-label="Classification"
            value={filter}
            onChange={(e) => F(e.target.value)}
          >
            {["All emails", ...labels].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        }
      >
        {events.some(
          (m) => filter === "All emails" || labels[m.type] === filter,
        ) ? (
          events.map(
            (m, i) =>
              (filter === "All emails" || labels[m.type] === filter) && (
                <Link key={i} className="line" to={"/threat/" + m.id}>
                  <Badge type={m.type} />
                  <div className="flex-1">
                    {m.bank} ·{" "}
                    {
                      [
                        "Notification analyzed",
                        "Suspicious sender detected",
                        "High-risk email identified",
                        "Review required",
                      ][m.type]
                    }
                    <small>{m.subject}</small>
                  </div>
                  {m.time}
                </Link>
              ),
          )
        ) : (
          <p>No matching activity yet.</p>
        )}
      </Panel>
    </>
  );
}
