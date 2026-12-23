import Live from "./Live";
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  HashRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  LayoutDashboard,
  Mail,
  Activity,
  ShieldAlert,
  BrainCircuit,
  Atom,
  History as Clock,
  ChartColumn,
  Settings as Gear,
  Bell,
  Sun,
  Moon,
  Menu,
  Search,
  X,
  ShieldCheck,
  ChevronDown,
  Database,
} from "lucide-react";
import { Context, useDemo, Brand } from "./components/common";
import Dashboard from "./pages/Dashboard";
import { Accounts, Monitoring, History } from "./pages/Mail";
import Report from "./pages/Report";
import Research from "./pages/Research";
import Settings from "./pages/Settings";
import { Auth, Welcome } from "./pages/Public";
import { messages } from "./data";
import "@fontsource-variable/inter/index.css";
import "./style.css";
const routes = [
  "/",
  "/accounts",
  "/monitoring",
  "/threat",
  "/explain",
  "/quantum",
  "/history",
  "/analytics",
  "/settings",
];
const pages = [
  <Dashboard />,
  <Accounts />,
  <Monitoring />,
  <Report />,
  <Report explain />,
  <Research quantum />,
  <History />,
  <Research />,
  <Settings />,
];
function App() {
  const app = useDemo(),
    { active, accounts, name, light, toggle, dialog, modal, prefs } = app;
  const [open, set] = useState(false),
    [read, seen] = useState(false);
  const path = useLocation().pathname,
    go = useNavigate(),
    ref = useRef<HTMLDialogElement>(null),
    search = useRef<HTMLInputElement>(null);
  const pub = ["/login", "/register", "/forgot", "/welcome"].includes(path);
  useEffect(() => {
    window.scrollTo(0, 0);
    set(false);
    modal(null);
  }, [path]);
  useEffect(() => {
    if (dialog) ref.current?.showModal();
    else ref.current?.close();
  }, [dialog]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") set(false);
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        search.current?.focus();
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <Context.Provider value={app}>
      <div className={light ? "app light" : "app"}>
        {!pub && (
          <>
            {open && (
              <button
                className="overlay"
                aria-label="Dismiss navigation"
                onClick={() => set(false)}
              />
            )}
            <aside className={open ? "open" : ""}>
              <Brand />
              <nav>
                {routes.map((r, i) => {
                  const Icon = [
                    LayoutDashboard,
                    Mail,
                    Activity,
                    ShieldAlert,
                    BrainCircuit,
                    Atom,
                    Clock,
                    ChartColumn,
                    Gear,
                  ][i];
                  return (
                    <div key={r}>
                      {[0, 3, 6, 8].includes(i) && (
                        <small>
                          {
                            (
                              {
                                0: "Workspace",
                                3: "Intelligence",
                                6: "Reports",
                                8: "System",
                              } as Record<number, string>
                            )[i]
                          }
                        </small>
                      )}
                      <NavLink to={r} onClick={() => set(false)}>
                        <Icon size={18} />
                        {
                          [
                            "Overview",
                            "Connected Accounts",
                            "Email Monitoring",
                            "Threat Analysis",
                            "Explainable AI",
                            "Quantum Analysis",
                            "Detection History",
                            "Model Analytics",
                            "Settings",
                          ][i]
                        }
                      </NavLink>
                    </div>
                  );
                })}
              </nav>
              <Link to="/monitoring" className="status">
                <strong>
                  <ShieldCheck size={18} />
                  {active ? "Monitoring active" : "Monitoring paused"}
                </strong>
                <small>{accounts.length} connected accounts</small>
                <svg viewBox="0 0 200 48">
                  {Array.from({ length: 14 }, (_, i) => (
                    <path
                      key={i}
                      fill="none"
                      stroke="#4999ff"
                      strokeOpacity={0.3 + i * 0.03}
                      strokeWidth=".8"
                      d={
                        "M-1 " +
                        (17 + i * 2) +
                        " C60 " +
                        (80 - i * 6) +
                        " 121 " +
                        (-42 + i * 6) +
                        " 201 " +
                        (32 - i)
                      }
                    />
                  ))}
                </svg>
              </Link>
            </aside>
            <header>
              <button
                className="mobile"
                aria-label="Navigation"
                onClick={() => set(true)}
              >
                <Menu />
              </button>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  go("/history?q=" + encodeURIComponent(search.current!.value));
                  search.current!.value = "";
                }}
              >
                <Search size={18} />
                <input
                  type="search"
                  ref={search}
                  placeholder="Search emails, senders, banks..."
                  aria-label="Search emails"
                />
                <kbd>Ctrl K</kbd>
              </form>
              <div className="sample">
                <Database size={14} />
                Sample data
              </div>
              <button aria-label="Toggle theme" onClick={toggle}>
                {light ? <Moon /> : <Sun />}
              </button>
              <button
                className="bell"
                aria-label="Notifications"
                onClick={() => {
                  seen(true);
                  modal(
                    <>
                      <h2>Security alerts</h2>
                      {prefs["High-risk alerts"] ? (
                        [messages[0], messages[2]].map((m) => (
                          <Link
                            className="line"
                            key={m.id}
                            to={"/threat/" + m.id}
                          >
                            {m.subject} →
                          </Link>
                        ))
                      ) : (
                        <p>Alerts are muted in settings.</p>
                      )}
                    </>,
                  );
                }}
              >
                <Bell />
                {!read && prefs["High-risk alerts"] && <i />}
              </button>
              <button
                className="profile"
                aria-label="Profile"
                onClick={() =>
                  modal(
                    <>
                      <h2>{name}</h2>
                      <Link className="line" to="/settings">
                        Profile settings →
                      </Link>
                      <Link className="line" to="/welcome">
                        About QuantumShield →
                      </Link>
                      <Link className="line" to="/login">
                        Sign in →
                      </Link>
                    </>,
                  )
                }
              >
                <b>
                  {name
                    .split(" ")
                    .map((x) => x[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </b>
                <span>{name}</span>
                <ChevronDown size={15} />
              </button>
            </header>
          </>
        )}
        <main className={pub ? "public" : ""}>
          <Routes>
            {routes.map((r, i) => (
              <Route
                key={r}
                path={r + ([3, 4].includes(i) ? "/:id?" : "")}
                element={pages[i]}
              />
            ))}
            <Route path="/welcome" element={<Welcome />} />
            {["login", "register", "forgot"].map((r) => (
              <Route key={r} path={r} element={<Auth />} />
            ))}
            <Route
              path="*"
              element={<Link to="/">Page unavailable · Open dashboard</Link>}
            />
          </Routes>
        </main>
        <dialog ref={ref} onCancel={() => modal(null)}>
          <button
            aria-label="Close"
            className="float-right"
            onClick={() => modal(null)}
          >
            <X size={16} />
          </button>
          {dialog}
        </dialog>
        {app.toast && <div role="status">{app.toast}</div>}
      </div>
    </Context.Provider>
  );
}
createRoot(document.getElementById("root")!).render(
  location.pathname === "/demo" ? <HashRouter>
    <App />
  </HashRouter> : <Live />,
);
