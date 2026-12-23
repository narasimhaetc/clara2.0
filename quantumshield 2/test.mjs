import assert from "node:assert/strict";
import { messages } from "./src/data.ts";
import { contributions } from "./src/weights.ts";
for (const m of messages) {
  assert.equal(
    contributions(m).reduce((a, b) => a + b, 16),
    m.risk,
    m.subject,
  );
  assert.equal(messages[m.id], m);
}
console.log(
  "Verified report IDs and SHAP totals for",
  messages.length,
  "sample messages.",
);
