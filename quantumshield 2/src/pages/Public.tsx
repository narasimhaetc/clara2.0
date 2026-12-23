import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import { Brand, useApp, Panel } from "../components/common";
import { api, enabled } from "../services/api";
import Dashboard from "./Dashboard";
import { providers } from "../data";
export function Welcome() {
  return (
    <>
      <div className="row">
        <Brand />
        <Link className="btn" to="/login">
          Sign in
        </Link>
      </div>
      <div className="hero">
        <h1>
          Intelligent Protection for <span>Every Bank Email.</span>
        </h1>
        <p>
          QuantumShield combines Explainable AI, Machine Learning and
          experimental Quantum Computing to identify fraudulent bank transaction
          emails before they become financial threats.
        </p>
        <div className="actions justify-center">
          <Link className="btn primary" to="/accounts">
            Connect Your Email
          </Link>
          <button
            onClick={() =>
              document
                .querySelector("article")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Explore Technology
          </button>
        </div>
      </div>
      <Link to="/" className="link justify-center">
        Open dashboard · Sample data →
      </Link>
      <div className="preview" inert>
        <Dashboard />
      </div>
      <article>
        <h1>How QuantumShield works</h1>
        <p>
          One inbox view brings together bank alerts, risk scores and the
          evidence behind each decision.
        </p>
        <div className="pair">
          {[
            [
              "01 · Connect",
              "Authorize read-only monitoring for " +
                providers.join(", ") +
                ".",
            ],
            [
              "02 · Inspect",
              "Compare sender identity, authentication results, transaction language and link destinations.",
            ],
            [
              "03 · Explain",
              "Trace each risk score to its contributing features with SHAP. Compare classical models and experimental quantum classifiers.",
            ],
            [
              "04 · Control",
              "Review flagged messages, pause monitoring and revoke consent. The demo reads no real messages.",
            ],
          ].map(([t, d]) => (
            <Panel key={t} title={t}>
              <p>{d}</p>
            </Panel>
          ))}
        </div>
        <Link className="btn primary" to="/">
          Explore the dashboard
        </Link>
      </article>
      <footer className="line">
        © 2026 QuantumShield<Link to="/register">Create account</Link>
      </footer>
    </>
  );
}
export function Auth() {
  const action = useLocation().pathname.slice(1),
    { notify } = useApp(),
    [busy, set] = useState(false);
  async function send(data: object, provider?: string) {
    set(true);
    try {
      const r = provider
        ? await api.oauth(provider, "login")
        : await api.auth(action, data);
      if (provider) {
        if (new URL(r.url).protocol !== "https:") throw Error();
        location.assign(r.url);
      } else
        notify(
          r.message || "Request received. Check your email for next steps.",
        );
    } catch {
      notify("Request failed. Check your details and backend connection.");
    } finally {
      set(false);
    }
  }
  return (
    <div className="auth">
      <Brand />
      <Panel
        title={
          action === "login"
            ? "Sign in"
            : action === "register"
              ? "Create account"
              : "Reset password"
        }
      >
        {!enabled && (
          <p>
            Demo mode · Sign-in requires a backend. Do not enter real
            credentials.
          </p>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(Object.fromEntries(new FormData(e.currentTarget)));
          }}
        >
          <fieldset disabled={!enabled || busy}>
            {action !== "forgot" &&
              ["Google", "Microsoft"].map((x) => (
                <button key={x} type="button" onClick={() => send({}, x)}>
                  Continue with {x}
                </button>
              ))}
            <label>
              Email
              <input required type="email" name="email" />
            </label>
            {action !== "forgot" && (
              <label>
                QuantumShield password
                <input required type="password" name="password" minLength={8} />
              </label>
            )}
            <button className="primary">
              {busy
                ? "Please wait…"
                : action === "forgot"
                  ? "Send reset link"
                  : "Continue"}
            </button>
          </fieldset>
        </form>
        <div className="line">
          <Link to={action === "login" ? "/register" : "/login"}>
            {action === "login" ? "Register" : "Sign in"}
          </Link>
          <Link to="/forgot">Forgot password?</Link>
        </div>
        <Link className="link" to="/">
          Explore sample dashboard →
        </Link>
      </Panel>
    </div>
  );
}
