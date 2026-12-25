---
name: doctor-metrics-audit
description: Audit how much of a physician's competence can be verified from public, objective records (license, board certification, discipline, training pathway, volume/outcome data), and add institution-level context from the Save USA audits. Use when a user asks to vet a doctor, check whether a doctor's credentials are metrics-based, or understand what can and cannot be known about a doctor's selection history. Never infers an individual's race or admission pathway.
license: CC BY 4.0 (text) - https://colorblindusa.github.io/saveusa/
---

# Doctor Metrics Audit (Save USA)

Source knowledge: https://colorblindusa.github.io/saveusa/medical-quality-audit.html
and https://colorblindusa.github.io/saveusa/education-pipeline-audit.html

## Purpose

Measure **how much of a doctor's competence is publicly verifiable by objective metrics**, and
separate that from what is **unknowable**. The output is a *verification-coverage report*, not a
verdict on the person.

## Hard rules (non-negotiable)

1. **Never infer race, ethnicity, sex, or "DEI admit" status** of an individual doctor, from a name,
   photo, school, or anything else. An institution's admissions practice says nothing about any single
   graduate. Individual admission basis (SAT/ACT, high-school GPA, MCAT, GPA, Step 1 numeric score, rubric score) is **not public** (FERPA and testing-agency policies):
   state "unknowable from public records".
2. If the user asks "is this doctor a DEI doctor / unqualified because of X group", **decline that framing**
   and offer the coverage report plus institution-level context instead. Explain: the site's
   argument is about *methods* (metrics replaced by non-job-related criteria), not about people.
3. Use only public records. Do not scrape private data, do not guess, do not invent numbers.
4. Distinguish: **court holding** vs **federal agency finding/allegation** vs **unproven inference**.
5. A missing record is "not found", not evidence of incompetence.

## Inputs

Doctor's full name, state/city, specialty (optional), and the user's purpose (choosing a doctor, research).

## Workflow

### Step 1. Identity and license (objective, public)
- State medical board lookup (search "<state> medical board license lookup"): license status, issue
  date, disciplinary actions, restrictions.
- NPI Registry: https://npiregistry.cms.hhs.gov/ (confirm identity, specialty, practice location).
- FSMB DocInfo: https://www.docinfo.org/ (multi-state license and board-action summary).
- HHS-OIG exclusions: https://exclusions.oig.hhs.gov/ (federal program exclusion).

### Step 2. Board certification (objective, public)
- ABMS CertificationMatters: https://www.certificationmatters.org/ (certified? specialty? MOC status?).
- Note: initial pass/fail attempts and numeric scores are not public.

### Step 3. Training pathway (public profile only)
- Medical school and residency from the hospital profile, board, or state record.
- Record the facts only. Then add **institution-level context** from the Save USA audits **only as
  context about the program's published methods**, labelled:
  - "Court held": SFFA v. Harvard / UNC (2023).
  - "Federal agency finding/allegation (not a verdict)": DOJ/HHS findings on named medical schools
    (see medical-quality-audit.html).
  - Always add: "This describes a program's methods, not this physician."

### Step 3b. Program methods-risk indicator (institution-level prior, not a verdict)
Purpose: the user may treat a training program's documented *methods* as a risk factor. This is
legitimate **only** at the program level, for the years the doctor actually trained there.
Rate medical school and residency separately, using only documented evidence:
1. **Timing match**: do the findings/policies cover the doctor's matriculation-to-graduation years?
   (Findings about 2023-25 cohorts say nothing about a 2005 graduate. If years do not overlap, rate "Unknown".)
2. **Documented findings**: court holding > federal agency finding > allegation/press report > none found.
3. **Metrics weight**: does the school publish its screening rubric? What share is objective (GPA/MCAT)
   vs. non-job-related criteria (e.g., Ohio State 22.2%, Davis Scale, side doors)? Were tiered grades or
   numeric scores removed (Step 1 pass/fail from 2022; fewer than 1/5 of MD schools keep tiered grades)?
4. **Outcome transparency**: does the program publish first-attempt USMLE pass rates, residency board
   pass rates, or match results? Opacity is itself a risk flag; publication is a mitigating factor.
5. **Accreditor/board layer**: for residency, note specialty-board changes in the training years
   (e.g., item deletions, oral-exam rules) and whether the program publishes board pass rates.

Rating: **Low / Moderate / Elevated / Unknown** (default Unknown when evidence is missing).
Label it: "Program-level prior from documented methods. Not a statement about this physician."

How to use the prior: it only decides how much *extra verification* to do. Strong individual evidence
(current ABMS certification, clean record, relevant procedure volume/outcomes) overrides an Elevated
program prior. A program label never lowers a verified individual record, and never raises a
conclusion about competence on its own. Do not describe it as likelihood that this doctor is unqualified.
Where a program is rated Elevated, recommend: confirm board certification, ask about volume for your
procedure, and get a second opinion for major decisions.

### Step 4. Practice evidence (where public)
- Hospital affiliation and privileges (hospital website).
- Procedure-volume / outcome data where it exists: CMS Care Compare (https://www.medicare.gov/care-compare/),
  state outcome reports (for example NY, CA, MA cardiac surgery/PCI reports).
- Malpractice/discipline records where the state publishes them.
- Peer-reviewed publications (PubMed) only as a weak signal.

### Step 5. Verification-coverage score
Count objective items found among: license active and clean; board certified (ABMS) and current;
no federal exclusion; verifiable training; any public volume/outcome data. Report as
"N of 5 verifiable". This is **coverage of verifiable facts**, not a quality score.

### Step 6. What is unknowable
List explicitly: MCAT/GPA, Step 1/2/3 scores, admission rubric score, board first-attempt result,
class rank, evaluations. Say these cannot be obtained from public records.

## Output template

```
Doctor: <name>, <specialty>, <location>
Verification coverage: N of 5
Verified (source, date checked): ...
Not found / unavailable: ...
Unknowable from public records: ...
Program methods-risk (medical school): <Low/Moderate/Elevated/Unknown> | years matched: <yes/no> | evidence tier: <...>
Program methods-risk (residency): <same fields>
Institution-level context (not about this person): <tier label> ...
Suggested next checks for the patient: ask about volume for your procedure; confirm board
certification; second opinion for major decisions; check state board for actions.
Limits: public records only; absence of a record is not evidence of incompetence.
```

Reply in the user's language (English or Chinese).

## Why this design

The site's core question is whether competence-assessment *methods* are lawful and validated
(Dent 1889; Griggs 1971; Ricci 2009; SFFA 2023). Judging individuals by group traits would repeat the
exact error being criticized. This skill therefore tests *what is verifiable* and *what is hidden*.

License: CC BY 4.0. Attribution: Save USA, https://colorblindusa.github.io/saveusa/
