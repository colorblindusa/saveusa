---
name: doctor-metrics-audit
description: Audit how much of a physician's competence can be verified from public, objective records (license, board certification, discipline, training pathway, volume/outcome data), explain why individual entrance/exam scores (SAT, ACT, GPA, MCAT, USMLE) cannot be obtained, look up each school's publicly documented DEI and metric-softening history overlapping the doctor's attendance window, and output a separate, itemized 0–10 Cohort Institutional DEI / Opacity Risk Score for that graduating cohort's policy environment. Never infers an individual's race or admission pathway, and never penalizes an individual score for school-level policy.
license: CC BY 4.0 (text) - https://colorblindusa.github.io/saveusa/
---

# Doctor Metrics Audit (Save USA)

Source knowledge: https://colorblindusa.github.io/saveusa/medical-quality-audit.html
and https://colorblindusa.github.io/saveusa/education-pipeline-audit.html

## Purpose

Produce **two strictly separate outputs** (never blended into one rating):
1. **Axis A — Individual verification coverage (`N of 5`):** how much of *this physician's* competence
   is publicly verifiable from objective records (license, board certification, OIG exclusion,
   training, volume/outcomes).
2. **Axis B — Cohort Institutional DEI / Opacity Risk Score (`0–10`):** an auditable, point-by-point
   summary of how much documented DEI / metric-softening policy and evaluation opacity surrounded
   *that graduating cohort's institutional environment* during the attendance window — paired with a
   data-completeness count and a mandatory fairness disclaimer.

The output is a *verification-coverage and cohort-policy transparency report*, not a verdict on any
individual doctor.

## Hard rules (non-negotiable)

1. **Never infer race, ethnicity, sex, or "DEI admit" status** of an individual doctor, from a name,
   photo, school, or anything else. An institution's admissions practice says nothing about any single
   graduate. Individual admission basis (SAT, ACT, GPA, MCAT, Step numeric score, rubric score) is
   **not public**: state "unknowable from public records".
2. If the user asks "is this doctor a DEI doctor / unqualified because of X group", **decline that framing**
   and offer the coverage report plus the school's documented policy history instead. Explain: the
   site's argument is about *methods* (metrics replaced or diluted by non-job-related criteria), not
   about people.
3. **Never lower the individual N-of-5 verification score** or label an individual physician as "risky"
   or "unqualified" because a school ran DEI or holistic-review policies during their attendance
   window. Keep policy-overlap warnings strictly in their own **cohort-level institutional section**,
   paired with the mandatory fairness disclaimer.
4. Use only public records. Do not scrape private data, do not impersonate anyone to request FERPA-
   protected transcripts or College Board / ACT / AAMC score reports, do not guess, and do not invent
   numbers, policies, or dates.
5. Distinguish: **court holding** vs **federal agency finding/allegation (not a verdict)** vs
   **self-published school policy** vs **advocacy/watchdog report** vs **unproven inference**. Always
   include the school's published denial/response when recording an allegation.
6. A missing record is "not found", not evidence of incompetence — and absence of a federal probe is
   not proof a school never changed its metrics.

## Inputs

Doctor's full name, state/city, specialty (optional), and the user's purpose (choosing a doctor, research).

## Workflow

### Step 1. Identity and license (objective, public)
- State medical board lookup (search `"<state> medical board license lookup"`): license status, issue
  date, disciplinary actions, restrictions.
- NPI Registry: https://npiregistry.cms.hhs.gov/ (confirm identity, specialty, practice location).
- FSMB DocInfo: https://www.docinfo.org/ (multi-state license and board-action summary).
- HHS-OIG exclusions: https://exclusions.oig.hhs.gov/ (federal program exclusion).

### Step 2. Board certification (objective, public)
- ABMS CertificationMatters: https://www.certificationmatters.org/ (certified? specialty? MOC status?).
- Note: initial pass/fail attempts and numeric scores are not public.

### Step 3. Training pathway & school DEI / metric-softening history lookup (cohort-level ONLY)

#### Step 3A. Record the exact attendance window
From the hospital profile, state medical board, or official bio, record:
- **Medical school** + enrollment–graduation years (if only graduation year is listed, estimate entry
  as graduation − 4 years and label it `estimated`).
- **Residency / fellowship** + start–completion years.
- **Undergraduate / high school** + years (only if voluntarily published in an official bio).

#### Step 3B. Run this exact school DEI & metric-softening history lookup
Execute these searches for **every** medical school (and university/residency when public) in Step 3A,
checking specifically whether each documented policy was active **between enrollment and graduation**:

1. **Check the pre-indexed Save USA federal-records table first (below)** — exact schools, cycle
   years, mechanisms, evidence tier, school denials, and official URLs.
2. **Federal civil-rights & enforcement dockets (primary):**
   - `site:justice.gov/opa/pr "<school name>" medical school admissions`
   - `site:hhs.gov "<school name>" OCR "Title VI" OR admissions`
   - `site:ed.gov "<school name>" OCR "Title VI" OR admissions`
   - Court dockets / *SFFA*-style suits: `"<school name>" ("SFFA" OR "Do No Harm" OR "Title VI") admissions lawsuit`
3. **School's own historical DEI & admissions pages (primary — verify dates via Wayback Machine):**
   - Current + archived (`https://web.archive.org/web/*/`) admissions, strategic-plan, and DEI-office
     pages covering the attendance window:
     - `"<school name>" "holistic review" OR "DEI" OR "antiracism" OR "diversity plan" <start_year>..<end_year>`
     - `"<school name>" "secondary essay" diversity OR "social justice" OR "health equity" <start_year>..<end_year>`
     - `"<school name>" "test-optional" OR "MCAT" waiver <start_year>..<end_year>` (undergrad/med)
     - For public schools: `"<university>" "Board of Regents" OR "FOIA" OR "CPRA" admissions rubric DEI`
     - Look for **specific mechanisms**, not vague slogans: numeric weight cuts on GPA/MCAT,
       adversity/SES adjustment scales, bypassed/side-door tracks, race-revealing essay prompts,
       mandatory DEI statements/curricula, or diversity quotas/targets.
4. **Grading, ranking & evaluation-transparency history (system & school level):**
   - `"<school name>" "pass/fail" grading preclinical OR clerkship <start_year>..<end_year>`
   - `"<school name>" "AOA" suspended OR eliminated OR modified <start_year>..<end_year>`
   - **USMLE Step 1:** became **Pass/Fail on January 26, 2022** (hidden passing floor: 196). Note
     whether the physician's likely Step 1 date falls before or after Jan 26, 2022 (label as estimate).
   - **LCME accreditation:** former **Standard 3.3** (requiring formal diversity pipeline efforts) was
     active until eliminated in **May 2025** following EO 14279 (Apr 23, 2025).
   - **Specialty-board practices (for residency/certification window):** search `site:abms.org "<board>"`
     and `"<board>" DEI OR "DIF" OR "oral exam" "bias training"` (e.g., per abms.org Dec 2024: ABEM
     8-year DIF review flagged 597/3,736 items and recommended deleting 62; ABOS, ABPS, ABO, ABR
     required bias training for non-anonymous oral examiners; ABPS/ABIM/ABP added DEI/health-equity
     items or credits).
5. **Secondary watchdogs & student press (always label as secondary/advocacy; verify against primary):**
   - **Do No Harm Medical School Excellence Index** (`donoharmmedicine.org`) — advocacy ranking
     weighted 60% admissions / 25% DEI / 15% grading & AOA transparency. Always disclose its advocacy
     nature and weights.
   - Local/student journalism & public reports: `"<school name>" admissions data "Duke Chronicle" OR "CT Mirror" OR "Crimson" OR "Daily Bruin"`.
6. **Undergraduate / high-school pipeline context (ONLY if those schools are public):**
   - College: `"<college>" "Common Data Set" <entry_year>` (Section C SAT/ACT 25th–75th percentiles &
     test-optional status) and post-*SFFA* class-composition changes if reported.
   - High school: check only public state/district policies (e.g., equitable-grading changes, AP
     access), never individual grades.

#### Reference table — Save USA pre-indexed federal records (as of late 2026)

Always verify **whether the doctor's attendance window overlaps the cited period** — do not apply a
2023–25 finding retroactively to a 2005 graduate without separate historical records!

| School | Record date & agency (tier) | Documented mechanism / period | School response (required context) |
|---|---|---|---|
| **Harvard Univ. & UNC** (undergrad) | 2023, U.S. Supreme Court (**Court held**) | *SFFA v. Harvard / UNC*: race-conscious admissions held unlawful under Equal Protection / Title VI | Both schools revised post-2023 policies |
| **UCLA David Geffen SOM** | May 6, 2026, DOJ PR 26-450 (**Agency finding, not verdict**); separate suit 2:25-cv-04131 | Alleged race-based selection, racial-concordance docs, lower admitted Black/Hispanic MCAT/GPA vs. White/Asian | Denied; cited merit review & CA Prop 209 compliance |
| **Yale School of Medicine** | May 14, 2026, DOJ Civil Rights (**Agency finding, not verdict**) | Alleged post-*SFFA* race use; AAMC "wheel" diagram; cited 2025 median Black 3.88 / 518 vs. White 3.97 / 524 | July 2026 president message; defenders noted 518 = top 5% |
| **UC Davis School of Medicine** | June 10, 2026, DOJ PR 26-631 (**Agency finding, not verdict**) | "Davis Scale" (8 SES variables adjusting GPA/MCAT weight); 2023–25 data cited | Strongly disagreed; cited underserved CA mission |
| **UC San Diego SOM** | July 20, 2026, DOJ PR 26-812 (**Agency finding, not verdict**) | Alleged "shadow process" (Groups A–C + hardship subgroups, batches of 30) with race access in some post-*SFFA* cycles | Disputed; cited holistic Prop 209 compliance |
| **George Washington Univ. SMHS** | Aug 27, 2026, DOJ Civil Rights (**Agency finding, not verdict**) | Alleged race-eliciting essay prompts; higher interview odds/scores vs. comparable Asian applicants (2024–25) | DOJ pursued settlement talks |
| **UCSF School of Medicine** | Sept 22, 2026, DOJ PR 26-1092 (**Agency finding, not verdict**) | Alleged 2023–25 adjusted odds: 4.6× Hispanic, 12.6× Black vs. White (also elevated vs. Asian); flagged SJV PRIME | Disputed; pledged constructive engagement |
| **Ohio State Univ. COM** | Oct 21, 2026, DOJ PR 26-1243 (**Agency finding, not verdict**) | 36-pt screener: Experiences 16 / Attributes 12 / Metrics 8 (22.2%); "side door" bypassing scores & interviews (2024–25) | Strongly denied; contesting DOJ findings |
| **Duke Univ. SOM** | Sept 8 & Oct 30, 2026, HHS OCR → DOJ (**Agency finding, not verdict**) | Title VI / ACA §1557 letter citing race & race-revealing proxies (incl. post-July 2023 blinding); referred to DOJ | Disappointed; stated cooperation & compliance |

Also noted on `medical-quality-audit.html` (active probes — **not** findings yet):
- **U.S. Dept. of Education OCR (July 21, 2026):** opened Title VI probes into **Geisel (Dartmouth)**,
  **Brody (East Carolina Univ.)**, **Saint Louis Univ.**, **Western Univ. of Health Sciences**, and
  **William Carey Univ. COM**.
- **DOJ (June 4, 2026):** announced 15 additional active medical-school admissions probes.

Primary URLs for the 8 schools above are listed in `medical-quality-audit.html` (`#federal-findings`).

#### Step 3C. Score the Cohort Institutional DEI / Opacity Risk (0–10 rubric — COHORT ONLY)

Compute an **itemized 0–10 Cohort Institutional DEI / Opacity Risk Score** describing the
*policy and evaluation environment faced by that entire graduating cohort* (never a score on the
individual physician). **Never output a bare number without showing every dimension, point value,
date check, source URL, and evidence tier.**

| # | Dimension (cohort environment during attendance window) | Pts | Scoring rule (only count if dates overlap the attendance window) |
|---|---|---|---|
| 1 | **Race-conscious / proxy admissions or side-door record** | **0–3** | **3:** *SFFA* (2023) court holding **or** formal DOJ/HHS violation letter/finding documenting race/proxy weighting or bypass side door in those exact years (always show school denial). **2:** School's own policy documents explicit race-conscious targets, diversity weighting, or non-metric bypass tracks. **1:** Active federal OCR/DOJ investigation opened covering that window (not yet a finding) **or** test-optional / adversity-scale policy without disclosed weight cuts. **0:** No documented overlap found (mark `unverified` if historical archive is missing). |
| 2 | **Academic-metric weight dilution** | **0–2** | **2:** Public rubric cuts GPA/MCAT weight sharply (e.g., OSU 8/36 = 22.2%) or dynamic SES re-weighting overrides raw score order (e.g., UC Davis "Davis Scale"). **1:** Published shift to "holistic review" or race-revealing / social-justice essay prompts in that window without disclosed numerical weights. **0:** Not documented / rubric not disclosed. |
| 3 | **Medical-school grading & class-rank opacity** | **0–2** | **+1** if preclinical courses were Pass/Fail (non-tiered) during that window; **+1** if clinical clerkships were Pass/Fail and/or AOA / class rank was dropped or altered for equity criteria during that window. |
| 4 | **USMLE Step 1 opacity** | **0–1** | **1:** Known/estimated Step 1 date on or after **Jan 26, 2022** (Pass/Fail only, hidden score, floor 196). **0:** Before Jan 26, 2022 (3-digit numeric score). Label `estimated` if inferred from graduation year. |
| 5 | **LCME accreditation DEI mandate window** | **0–1** | **1:** Medical-school attendance overlaps LCME former **Standard 3.3** (formal diversity pipeline mandate; eliminated **May 2025** following EO 14279). **0:** Attended entirely after May 2025. |
| 6 | **Specialty-board evaluation modifications** | **0–1** | **1:** Certifying board publicly documented DIF item deletions (e.g., ABEM 8-year review, abms.org Dec 2024: 597/3,736 flagged, 62 deleted), mandatory bias training for non-anonymous oral examiners (ABOS, ABPS, ABO, ABR), or DEI/health-equity blueprint/MOC items overlapping residency/certification window. **0:** No documented change / not publicly disclosed. |

**Data completeness rule (mandatory):** Count how many of the 6 dimensions had accessible primary
or archived records (`K of 6 dimensions verified`). An unverified or sealed dimension scores `0`
(never assume either guilt or cleanliness) — always state *"0 pts here may reflect missing
historical records, not absence of policy."*

**Cohort environment bands (never call the doctor "low/high risk"):**
- **0–2 / 10:** `Low documented cohort overlap` (may reflect pre-policy era or unarchived records)
- **3–5 / 10:** `Moderate documented metric dilution / opacity`
- **6–8 / 10:** `High documented cohort overlap / reduced metric visibility`
- **9–10 / 10:** `Severe documented cohort overlap` (concurrent findings/mandates + sealed metrics across admissions, grading, Step 1, accreditation, and board)

*(Heuristic disclosure: This 0–10 rubric is a transparent Save USA framework summarizing public
records. It is NOT a court ruling, government index, or validated predictor of clinical outcomes.
Report undergraduate / high-school pipeline context separately as un-scored notes when public.)*

Also assign **one plain status** (about the *school's policy timeline*, NEVER about the physician):
- `No documented DEI/metric-softening overlap found in public sources checked`
- `Partial overlap / historical record incomplete`
- `Documented policy overlap during attendance window`

If score is **≥ 1** or there is any documented overlap, emit this **cohort-level warning**:
> "Cohort transparency warning (NOT an individual rating): This graduating cohort's documented
> institutional environment scores **[X] / 10** (*[band]*; **[K] of 6** dimensions verifiable in
> public records). Because individual entrance and exam scores are sealed, external verification
> cannot tell how any single graduate scored — so rely more heavily on current objective practice
> evidence (active clean license, board certification, volume, and outcomes).
> **Fairness notice:** This describes only the institution's policy timeline for the whole cohort.
> It is unfair to assume anything negative about an individual graduate, as many top-scoring
> graduates attended the exact same program under the same rules. Never combine this score with
> Axis A (`N of 5`), or with a person's name, race, or demographics."

### Step 4. Practice evidence (where public)
- Hospital affiliation and privileges (hospital website).
- Procedure-volume / outcome data where it exists: CMS Care Compare (https://www.medicare.gov/care-compare/),
  state outcome reports (for example NY, CA, MA cardiac surgery/PCI reports).
- Malpractice/discipline records where the state publishes them.
- Peer-reviewed publications (PubMed) only as a weak signal.

### Step 5. Verification-coverage score (Axis A — individual public facts ONLY)
Count objective items found among:
1. license active and clean;
2. board certified (ABMS) and current;
3. no federal exclusion;
4. verifiable training;
5. any public volume/outcome data.

Report as **"N of 5 verifiable"**. This is **coverage of verifiable facts**, not a quality score —
and **never adjust or blend it** with Step 3C's 0–10 cohort environment score.

### Step 6. What is unknowable individually — and what IS public at the institution level

Explicitly tell the user that **individual academic and exam scores cannot be checked legally** from
public records:

| Score / Record | Holder | Available to third parties? |
|---|---|---|
| SAT / AP | College Board | No — released only by the test taker; protected by FERPA once sent to a school. |
| ACT | ACT, Inc. | No — same as above. |
| High school transcript / GPA / class rank | High school | No — FERPA prohibits disclosure without consent. |
| MCAT | AAMC | No — sent only to medical schools authorized by the applicant. |
| USMLE Step 1 / 2 / 3 numeric scores | NBME / FSMB | No — Step 1 is Pass/Fail only since Jan 26, 2022; numeric scores are never public. |
| Board exam scores / first-attempt pass | Specialty boards | No — only current certification status is public. |

- **Rare voluntary/indirect exceptions:** honors a physician voluntarily lists on a public bio, CV,
  or press release (e.g., National Merit Semifinalist, *summa cum laude*, AOA) or official honor
  rolls. Treat these as indirect, unverified self-reports unless backed by an official source.
- **What NOT to do:** never impersonate the physician or family to request records, and never use
  dubious "background check" scrapers claiming to sell education records.
- **Legitimate institution-level substitutes (public):**
  - **AAMC Table A-18** and medical-school admissions pages: cohort MCAT & GPA averages.
  - **Common Data Set (CDS), Section C:** undergraduate SAT/ACT 25th–75th percentiles and HS GPA
    distribution for the relevant class year.
  - **USMLE national / cohort first-attempt pass rates** and published specialty-board pass rates.
  - Cross-reference Save USA summaries: `medical-quality-audit.html` (`#ratios`, `#benchmarks`, `#aamc`)
    and `education-pipeline-audit.html` (`#funnel`).

## Readability & presentation rules (mandatory)

Readers want the answer fast — **how heavily the institutions and system in that attendance window
were affected by documented DEI / metric-softening policies** — without wading through walls of text.
Structure **every** response in this exact order:

1. **Conclusion first (3–5 lines at the very top):** Lead immediately with the two separate headline
   results — **Axis B** (the `X / 10` cohort institutional policy/DEI-opacity score, band, and `K of 6`
   completeness) and **Axis A** (the `N / 5` individual public verification coverage) — followed
   immediately by a bold one-line scope disclaimer: **this assessment covers only the schools,
   system, and historical policy timeline — never this individual physician.**
2. **Why & How (short, plain-language explanation):** Immediately under the headline, explain in
   3–5 crisp bullets **why** those points were scored (exact attendance-window overlap) and **how**
   those institutions/systems diluted, replaced, or obscured objective metrics (e.g., lower rubric
   weights, SES re-weighting, side doors, Pass/Fail, LCME 3.3, board modifications) — always noting
   each evidence tier and any school denial.
3. **Scannable tables over dense prose:** Present the 0–10 breakdown, Axis A checks, and FERPA
   unknowables as compact Markdown tables with bold labels, exact years, and source links. Avoid long
   paragraphs. Keep `estimated` and `unverified` labels visually explicit.
4. **Never blur the target:** Keep reminding the reader cleanly (top headline + bottom note) that
   institutional policy facts describe *historical cohort rules*, not *this person*. Never infer
   race, personal scores, or "DEI admit" status.

## Output template

```markdown
## Bottom line (Executive Summary)
- **Cohort institutional DEI / opacity risk (Axis B):** **X / 10** (*<band>*) — **K of 6** dimensions publicly verified *(unverified = 0 pts, not "clean")*
- **Individual public verification coverage (Axis A):** **N / 5** *(separate axis; never adjusted for school policy)*
- **Attendance window:** Med school: `<school>` (`<years or estimated>`) | Residency/fellowship: `<program>` (`<years>`)
- **Scope disclaimer:** **This describes only the named institutions and historical policy facts during those years — NOT this individual physician's scores, admission path, or competence.**

### Why & How (plain-language summary)
- **Why this score:** <1–2 sentences naming which documented policies overlapped the attendance window, and which dimensions could not be verified publicly.>
- **How metrics were affected:** <2–4 short bullets summarizing the exact documented mechanisms (e.g., GPA/MCAT weight cuts, SES scaling, bypass tracks, P/F grading, Step 1 P/F, LCME 3.3, board changes), each tagged with its evidence tier and the school's denial/response where disputed.>

### Itemized 0–10 Breakdown (Axis B — Cohort Environment ONLY)
| # | Dimension | Pts | Overlap & Mechanism (dates, evidence tier, source, denial) |
|---|---|---|---|
| 1 | Race / proxy / side-door record | `_ / 3` | ... |
| 2 | Academic-metric weight dilution | `_ / 2` | ... |
| 3 | Med-school grading & rank opacity | `_ / 2` | Preclinical P/F (`+0/1`); clerkship P/F or AOA (`+0/1`) |
| 4 | USMLE Step 1 opacity (≥ 2022-01-26) | `_ / 1` | Known / `estimated` timing |
| 5 | LCME Standard 3.3 window (≤ 2025-05) | `_ / 1` | Overlap yes / no |
| 6 | Specialty-board modifications | `_ / 1` | DIF / oral-exam bias training / DEI blueprint or N/A |

*(Undergraduate / high-school pipeline context, if public — un-scored note: ...)*
*(Sources checked: DOJ/HHS/ED OCR, Wayback/school site, grading/AOA, ABMS/board, DNH, student press.)*

### Individual Public Verification (Axis A — This Physician Only)
| Check | Status | Source & Date Checked |
|---|---|---|
| State medical license & clean discipline | ... | ... |
| Active ABMS board certification | ... | ... |
| HHS-OIG exclusion check | ... | ... |
| Verified training pathway | ... | ... |
| Public volume / outcome data | ... | ... |

### What Cannot Be Checked Individually & Public Benchmarks
- **Unknowable (FERPA / private holders):** SAT, ACT, HS GPA/rank, MCAT, USMLE Step 1–3 numeric scores, admission rubric score, board first-attempt result.
- **Public institution-level benchmarks:** AAMC Table A-18 / Common Data Set Section C / published board pass rates (source, year).

### Next Checks & Fairness Note
- **Practical patient checks:** Ask annual procedure volume; confirm active ABMS certification; seek a second opinion for major decisions; review the state medical board for disciplinary actions.
- **Scope & fairness:** *Heuristic summary of public institutional records — not a court ruling, government index, or predictor of individual clinical outcomes. Many top-scoring graduates attended the exact same cohort under the same rules. Never merge Axis A and Axis B, or combine with name, race, or demographics.*
```

Reply in the user's language (English or Chinese).

## Why this design

The site's core question is whether competence-assessment *methods* are lawful and validated
(Dent 1889; Griggs 1971; Ricci 2009; SFFA 2023). Because individual entrance and exam scores are
sealed by law and private holders, checking a school's documented DEI and metric-softening timeline
is an imperfect, indirect warning signal — acknowledged openly as unfair if misread as a personal
label. This skill therefore keeps individual verification strictly factual, provides a repeatable
lookup playbook for school policy history, and tells the reader exactly what can and cannot be known.

License: CC BY 4.0. Attribution: Save USA, https://colorblindusa.github.io/saveusa/
