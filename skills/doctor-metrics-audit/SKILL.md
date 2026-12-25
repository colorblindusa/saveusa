---
name: doctor-metrics-audit
description: Audit how much of a physician's competence can be verified from public, objective records (license, board certification, discipline, training pathway, volume/outcome data), explain why individual entrance/exam scores (SAT, ACT, GPA, MCAT, USMLE) cannot be obtained, and run a concrete step-by-step lookup of each school's publicly documented DEI and metric-softening history overlapping the doctor's attendance window (including the Save USA table of DOJ/HHS-cited medical schools). Never infers an individual's race or admission pathway, and never penalizes an individual score for school-level policy.
license: CC BY 4.0 (text) - https://colorblindusa.github.io/saveusa/
---

# Doctor Metrics Audit (Save USA)

Source knowledge: https://colorblindusa.github.io/saveusa/medical-quality-audit.html
and https://colorblindusa.github.io/saveusa/education-pipeline-audit.html

## Purpose

Measure **how much of a doctor's competence is publicly verifiable by objective metrics**, separate
that from what is **unknowable individually**, look up each school's **publicly documented DEI and
metric-softening history** during the physician's exact attendance window, and emit a **cohort-level
transparency warning** if they overlap. The output is a *verification-coverage and transparency
report*, not a verdict on the person.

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

#### Step 3C. Assign one institutional-transparency status & mandatory warning
Assign **one plain status** (about the *school's policy timeline*, NEVER about the physician):
- `No documented DEI/metric-softening overlap found in public sources checked` (state which sources were searched)
- `Partial overlap / historical record incomplete` (most schools do not publish archived rubrics or exact weights; note any active probe without treating it as a finding)
- `Documented policy overlap during attendance window` (list exact policy, years, source URL, evidence tier, and school response)

If there is a documented overlap, emit this **cohort-level warning**:
> "Transparency warning (cohort level, not an individual rating): During [years], [school/system]
> had publicly documented [specific DEI or metric-softening policy / removed objective filter]
> ([evidence tier + source]). Because individual entrance and exam scores are sealed, external
> verification cannot tell how any single graduate scored — so rely more heavily on current
> objective practice evidence (active clean license, board certification, volume, and outcomes).
> **Fairness notice:** This reflects only the institution's policy timeline. It is unfair to assume
> anything negative about an individual graduate, as many top-scoring graduates attended the exact
> same program under the same rules. Never combine this warning with a person's name, race, or
> demographics."

### Step 4. Practice evidence (where public)
- Hospital affiliation and privileges (hospital website).
- Procedure-volume / outcome data where it exists: CMS Care Compare (https://www.medicare.gov/care-compare/),
  state outcome reports (for example NY, CA, MA cardiac surgery/PCI reports).
- Malpractice/discipline records where the state publishes them.
- Peer-reviewed publications (PubMed) only as a weak signal.

### Step 5. Verification-coverage score (individual public facts ONLY)
Count objective items found among:
1. license active and clean;
2. board certified (ABMS) and current;
3. no federal exclusion;
4. verifiable training;
5. any public volume/outcome data.

Report as **"N of 5 verifiable"**. This is **coverage of verifiable facts**, not a quality score —
and **never adjust it** based on Step 3's institutional policy overlap.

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

## Output template

```
Doctor: <name>, <specialty>, <location>
Verification coverage: N of 5  (public facts only; NOT adjusted for school policy)
Verified (source, date checked): ...
Not found / unavailable: ...

Attendance window checked:
  Med school: <school> (<years or estimated/unknown>)
  Residency / fellowship: <program> (<years or unknown>)
  Undergrad / HS (only if public): <school> (<years or not public>)

School DEI & metric-softening history lookup (cohort-level warning ONLY — not about this person):
  Sources checked: <DOJ/HHS/ED OCR, Wayback/school site, grading/AOA, board, DNH, press>
  Status: <No documented overlap / Partial or incomplete record / Documented policy overlap>
  Overlapping policies & dates (with evidence tier, URL & school response): ...
  System-level evaluation changes in window: <Step 1 P/F? LCME 3.3? grading/AOA? board practices?>
  Fairness notice: Describes the institution's policy timeline only, not this physician's scores
    or competence. Cannot be combined with race, name, or demographics.

Unknowable from public records (individual scores):
  SAT / ACT / HS GPA / MCAT / Step 1-2-3 numeric scores / admission rubric / board first attempt / rank

Public institution-level benchmarks (context for the cohort):
  AAMC Table A-18 / CDS Section C / published board pass rates (source, year)

Suggested next checks for the patient:
  Ask about annual procedure volume; confirm active ABMS certification; seek a second opinion for
  major decisions; check the state medical board for disciplinary actions.

Limits:
  Public records only; absence of a record is not evidence of incompetence.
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
