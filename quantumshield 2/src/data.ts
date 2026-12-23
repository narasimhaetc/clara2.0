export const labels = ["Legitimate", "Suspicious", "Fraudulent", "Uncertain"];
export const colors = ["#428bff", "#f5ab48", "#f56776", "#9b86ff"];
export const banks = [
  "HDFC Bank",
  "State Bank of India",
  "ICICI Bank",
  "Axis Bank",
  "Kotak Mahindra",
  "Punjab National Bank",
];
export const providers = [
  "Gmail",
  "Google Workspace",
  "Outlook",
  "Microsoft 365",
  "IMAP",
];
export const addresses = [
  "ravi@example.com",
  "finance@example.org",
  "ravi@example.net",
  "team@example.net",
  "alerts@example.org",
];
const rows: [number, string, string, number, number, string][] = [
  [
    0,
    "alerts@hdfc-bankverify.example",
    "Urgent: Verify your recent transaction",
    1,
    82,
    "10:42 AM",
  ],
  [1, "alerts@sbi.example", "Debit alert for ₹2,450.00", 0, 4, "10:28 AM"],
  [
    2,
    "support@icici-secure.example",
    "Your account has been blocked",
    2,
    96,
    "10:15 AM",
  ],
  [
    3,
    "alerts@axis.example",
    "Credit card statement available",
    0,
    8,
    "09:56 AM",
  ],
  [4, "notify@kotak.example", "New beneficiary added", 3, 46, "09:31 AM"],
  [5, "alerts@pnb.example", "UPI payment successful", 0, 3, "08:51 AM"],
];
export const messages = Array.from({ length: 30 }, (_, day) =>
  rows.map(([bank, sender, subject, type, risk, time], i) => ({
    id: day * 6 + i,
    bank: banks[bank],
    sender,
    subject,
    type,
    risk,
    time,
    day,
    date: new Date(Date.UTC(2026, 11, 23 - day)).toISOString().slice(0, 10),
    provider: providers[i % 3],
  })),
).flat();
export const models = [
  "XGBoost",
  "Classical SVM",
  "Quantum Kernel SVM",
  "Hybrid Quantum Classifier",
];
export const metrics = [
  "Accuracy",
  "Precision",
  "Recall",
  "F1-score",
  "ROC-AUC",
  "Time (ms)",
];
export const results = [
  [98.6, 97.5, 95.5, 96.5, 0.992, 14],
  [96.8, 94, 89.6, 91.7, 0.973, 21],
  [96.9, 93.7, 90.6, 92.1, 0.978, 820],
  [98.2, 96.4, 94.5, 95.4, 0.989, 364],
];
