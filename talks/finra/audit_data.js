/* written by build/p4_audit.py from finra_arbitration_dataset a67ed87 -- do not edit by hand */
window.AUD = {
 "commit": "a67ed87",
 "target": 98,
 "draw": 400,
 "families": [
  {
   "family": "allegations",
   "label": "The allegations",
   "cases": 400,
   "comparisons": 684,
   "defects": 24,
   "p": 97.91,
   "lcb": 97.03,
   "pass": false
  },
  {
   "family": "categorical",
   "label": "Product, who pays the fees and counterclaims",
   "cases": 400,
   "comparisons": 2000,
   "defects": 25,
   "p": 99.14,
   "lcb": 98.77,
   "pass": true
  },
  {
   "family": "identifiers",
   "label": "Case number, dates, place and sessions",
   "cases": 400,
   "comparisons": 4000,
   "defects": 5,
   "p": 99.91,
   "lcb": 99.82,
   "pass": true
  },
  {
   "family": "money",
   "label": "Money claimed and awarded",
   "cases": 400,
   "comparisons": 7200,
   "defects": 27,
   "p": 99.81,
   "lcb": 99.7,
   "pass": true
  },
  {
   "family": "panel",
   "label": "The arbitrators",
   "cases": 400,
   "comparisons": 774,
   "defects": 2,
   "p": 99.78,
   "lcb": 99.54,
   "pass": true
  },
  {
   "family": "parties",
   "label": "Names of the parties",
   "cases": 400,
   "comparisons": 972,
   "defects": 6,
   "p": 99.9,
   "lcb": 99.82,
   "pass": true
  }
 ],
 "corpus": {
  "p": 99.65,
  "lcb": 99.55,
  "comparisons": 15630,
  "defects": 89
 },
 "rulings": {
  "differences": 214,
  "first": {
   "silent-defect": 82,
   "recode-wrong": 83,
   "both-defensible": 40,
   "flagged-defect": 7,
   "abstention": 2
  },
  "cleared": 125,
  "checked": 125,
  "upheld": 123,
  "third": 2,
  "changed": 2,
  "defects": 89
 },
 "neon": {
  "model": "Gemini 4 Neon",
  "cases": 40,
  "comparisons": 1579,
  "differ": 15,
  "agree_pct": 99.1,
  "shared": 11,
  "shared_ours_wrong": 5,
  "shared_recoder_wrong": 6,
  "own": 4,
  "own_ruled": 4,
  "own_ours_wrong": 2,
  "own_ours_wrong_awards": 1,
  "own_neon_wrong": 1,
  "own_either": 1,
  "own_pending": 0
 },
 "fix": {
  "targets": 2037,
  "differ": 735,
  "ruled": 735,
  "verdicts": {
   "ours": 177,
   "reread": 487,
   "neither": 71
  },
  "unruled": 0,
  "rows_fixed": 558
 },
 "retest": {
  "pending": false,
  "cases": 400,
  "comparisons": 647,
  "defects": 5,
  "p": 99.47,
  "lcb": 98.96,
  "pass": true
 },
 "termfix": {
  "pending": false,
  "rows": 68,
  "corrected": 49,
  "already_right": 19,
  "rows_changed": 49
 },
 "models": {
  "coder": "Claude Opus 5.5",
  "audit": "Claude Fable 5.1",
  "audit_rule": "Claude Fable 5.1",
  "final_recode": "Claude Sonnet 5.5",
  "final_rule": "Claude Fable 5.1",
  "final_check": "Claude Fable 5.1",
  "fix_reread": "Claude Opus 5.5",
  "fix_rule": "Claude Fable 5.1",
  "outside": "Gemini 4 Neon"
 },
 "coded": {
  "rows": 7750,
  "by_model": {
   "Claude Opus 5.5": 6415,
   "Claude Opus 5": 1158,
   "Claude Fable 5": 140,
   "unstamped": 37
  },
  "main": 6415,
  "main_pct": 83,
  "early_models": [
   "Claude Fable 5",
   "Claude Opus 5"
  ]
 }
};
