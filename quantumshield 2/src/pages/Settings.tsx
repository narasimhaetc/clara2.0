import { Link } from "react-router-dom";
import { Panel, Toggle, useApp } from "../components/common";
export default function Settings() {
  const {
    name,
    setName,
    light,
    toggle,
    active,
    setActive,
    prefs,
    setPrefs,
    modal,
    notify,
    accounts,
  } = useApp();
  return (
    <>
      <h1>Settings</h1>
      <p>
        Preview preferences for this demo session. Only your theme persists
        after reload.
      </p>
      <div className="pair">
        <Panel title="User profile">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setName(
                String(new FormData(e.currentTarget).get("name")).trim() ||
                  name,
              );
              notify("Sample profile updated");
            }}
          >
            <input
              name="name"
              aria-label="Name"
              required
              maxLength={32}
              defaultValue={name}
            />{" "}
            <button>Save profile</button>
          </form>
          <Toggle label="Light theme" on={light} change={toggle} />
          <Link to="/accounts" className="line link">
            Connected accounts ({accounts.length}) · Manage or revoke →
          </Link>
          <Toggle
            label="Email monitoring"
            on={active}
            change={() =>
              accounts.length
                ? setActive(!active)
                : notify("No connected accounts")
            }
          />
          <Link className="link" to="/monitoring">
            Configure replay interval →
          </Link>
        </Panel>
        <Panel title="Notifications, security & privacy">
          {Object.keys(prefs).map((k) => (
            <Toggle
              key={k}
              label={k}
              on={prefs[k]}
              change={() => setPrefs({ ...prefs, [k]: !prefs[k] })}
            />
          ))}
          <label>
            Data retention{" "}
            <select defaultValue="30 days">
              <option>Session only</option>
              <option>7 days</option>
              <option>30 days</option>
            </select>
          </label>
        </Panel>
      </div>
      <Panel title="Account deletion">
        <p>
          No live account exists in the demo. Resetting removes local
          preferences and restores all sample connections.
        </p>
        <button
          className="t2"
          onClick={() =>
            modal(
              <>
                <h2>Reset demo data?</h2>
                <p>Your sample profile, theme and preferences will be reset.</p>
                <button
                  onClick={() => {
                    localStorage.removeItem("theme");
                    location.reload();
                  }}
                >
                  Confirm reset
                </button>
              </>,
            )
          }
        >
          Reset demo
        </button>
      </Panel>
    </>
  );
}
