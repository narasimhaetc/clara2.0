# QuantumShield | Local mailbox edition

## First run

Use Windows with Python 3.12 and the Python launcher installed. Extract the full folder. Double-click start.bat. It creates .env if missing, installs dependencies into .venv and starts FastAPI. Open http://localhost:8000 in a browser on this computer. Use localhost exactly. The compiled React frontend is included. Try the redacted text checker before setting up a mailbox.

For macOS/Linux run these commands from the extracted folder.

    python3.12 -m venv .venv
    .venv/bin/python -m pip install -r requirements.txt
    .venv/bin/python -m uvicorn server:app --host 127.0.0.1 --port 8000 --no-access-log

Copy .env.example to .env if needed. Open .env in an editor. Configure either or both providers below. Save, stop the server with Ctrl+C and restart it after changes. Never share .env, passwords, tokens or authorization codes. Use the app registration secret, never your email password.

## Google Gmail

1. In https://console.cloud.google.com/ create or choose a project. Enable Gmail API in APIs & Services.
2. Under Google Auth Platform, configure Branding and Audience. For external testing, add your Gmail address as a test user. Add https://www.googleapis.com/auth/gmail.readonly under Data Access.
3. Create an OAuth client of type Web application. Add this exact authorized redirect URI, with no trailing slash.

       http://localhost:8000/callback/google

4. Put the client ID in GOOGLE_CLIENT_ID and secret in GOOGLE_CLIENT_SECRET in .env. Restart, choose Sign in with Google and review consent. Gmail read-only is a restricted scope. Testing and public release have different requirements. Do not publish this local app.

## Microsoft Outlook

1. At https://entra.microsoft.com/ go to App registrations and create an application supporting organizational and personal Microsoft accounts. This app uses the common endpoint.
2. Add a Web platform with this exact redirect URI.

       http://localhost:8000/callback/microsoft

3. Under Microsoft Graph delegated permissions choose User.Read, Mail.Read and offline_access. Your organization may require administrator approval. Use an account with an Outlook mailbox.
4. Copy the Application (client) ID to MICROSOFT_CLIENT_ID. Create a client secret in Certificates & secrets and put its Value in MICROSOFT_CLIENT_SECRET. Restart and choose Sign in with Microsoft.

## Verify the connection

Compare the displayed address and latest inbox subjects with your own mailbox. Scan now refreshes the latest 20 messages per provider. Every 2 min repeats while the page stays open and the browser permits timers. The Banking filter is keyword based. A second connection to the same provider replaces its previous mailbox. If consent fails, check account eligibility, exact Web redirect, secret expiry and API permissions. If a scan fails, the combined list clears. Disconnect the affected provider to scan the other one separately.

Provider consent grants broader read access than the preview fields requested. The app processes sender, subject, date and preview locally. It does not open links, fetch attachments, send, delete or mark mail read. Disconnect removes local tokens. Revoke the provider grant separately in your Google or Microsoft account permissions. Restarting the server removes all in-memory sessions. Sessions expire after eight hours and expired entries are cleaned up on requests. Use a private computer, one server process and a dedicated browser profile. Do not expose the port, host publicly or run untrusted services on localhost.

## Detection and training

The default classifier fits 24 invented examples at startup. No real-world accuracy has been established. It uses TF-IDF word unigrams and bigrams with logistic regression. Positive terms are ranked by feature value times coefficient. Explicit rules flag some secret requests, pressure language and suspicious URL formats. A score of 55 or higher or any rule triggers review. The threshold is illustrative. An unfamiliar message can receive no score. Previews can omit dangerous links and details. This does not verify bank records, sender authentication or payment legitimacy. Never authorize a payment based on the score.

For a custom model, run QuantumShield_Training.ipynb in Colab with a de-identified CSV containing text and label (legitimate or phishing). Use representative subject and preview pairs, check held-out results and avoid duplicate campaigns across splits. Match the notebook's scikit-learn version to the server (1.8.0) before training. Place your own trusted quantumshield_text.joblib beside server.py and restart. Joblib can execute code. Never load an untrusted artifact. Confirm the footer says Custom notebook model.

## Development

Run python test_live.py inside the virtual environment for mocked provider tests. Node 24 with npm ci and npm run build rebuilds dist. Run npm test to check the original sample reports. Use the Python server for sign-in. The /demo route is the separate original simulation, including its sample SHAP and quantum screens. DEMO.md describes the original frontend only. This edition disables service worker registration. The live classifier is classical.

Provider references

- https://developers.google.com/identity/protocols/oauth2/web-server
- https://developers.google.com/workspace/gmail/api/auth/scopes
- https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-auth-code-flow
- https://learn.microsoft.com/en-us/graph/api/user-list-messages
