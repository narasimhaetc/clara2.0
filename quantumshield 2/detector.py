import csv, re, joblib
from pathlib import Path
from sklearn.pipeline import make_pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

path = Path(__file__).with_name("quantumshield_text.joblib")
if path.exists():
    model = joblib.load(path)  # Only install trusted, locally trained artifacts.
    source = "Custom notebook model"
else:
    with path.with_name("starter.csv").open() as f:
        rows = list(csv.DictReader(f))
    model = make_pipeline(TfidfVectorizer(ngram_range=(1,2)), LogisticRegression(class_weight="balanced"))
    model.fit([r["text"] for r in rows], [r["label"] for r in rows])
    source = "Experimental · 24 synthetic training examples"
vec, clf = model.steps[0][1], model.steps[1][1]
assert list(clf.classes_) == ["legitimate","phishing"]
terms = vec.get_feature_names_out()

def analyze(text):
    text = " ".join(text.lower().split())
    x = vec.transform([text])
    weights = sorted(((float(v*clf.coef_[0,i]),terms[i]) for i,v in zip(x.indices,x.data)),reverse=True)
    score = round(100*clf.predict_proba(x)[0,1]) if x.nnz else None
    flags = []
    if re.search(r'\b(share|enter|send|reply|confirm|provide)\b.{0,45}\b(otp|password|pin|cvv)\b',text) and not re.search(r"never|do not|don't",text):
        flags.append("Possible request for a secret")
    if re.search(r'urgent|immediately|final warning|suspended|blocked',text):
        flags.append("Pressure or suspension language")
    if re.search(r'https?://(?:\d+\.|bit\.ly/|tinyurl\.com/|xn--)',text):
        flags.append("IP, shortened or encoded link")
    return dict(score=score,flags=flags,terms=[t for w,t in weights if w>0][:4],
                review=bool(flags or (score is not None and score>=55)),
                banking=bool(re.search(r'\b(bank\w*|credit\w*|debit\w*|upi|kyc|inr|transaction|account|payment|card|otp|refund)\b|₹',text)))
