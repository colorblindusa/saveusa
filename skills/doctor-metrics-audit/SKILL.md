---
name: doctor-metrics-audit
description: Audit how much of a physician's competence can be verified from public, objective records (license, board certification, discipline, training pathway, volume/outcome data), explain why individual entrance/exam scores (SAT, ACT, GPA, MCAT, USMLE) cannot be obtained, and flag cohort-level institutional policy overlaps during the doctor's attendance window using Save USA audits. Never infers an individual's race or admission pathway, and never penalizes an individual score for school-level policy.
license: CC BY 4.0 (text) - https://colorblindusa.github.io/saveusa/
---

# Doctor Metrics Audit (Save USA)

Source knowledge: https://colorblindusa.github.io/saveusa/medical-quality-audit.html
and https://colorblindusa.github.io/saveusa/education-pipeline-audit.html

## Purpose

Measure **how much of a doctor's competence is publicly verifiable by objective metrics**, separate
that from what is **unknowable individually**, and provide a **cohort-level transparency warning**
when an institution's publicly documented policy changes overlapped with the physician's attendance
window. The output is a *verification-coverage and transparency report*, not a verdict on the person.

## Hard rules (non-negotiable)

1. **Never infer race, ethnicity, sex, or "DEI admit" status** of an individual doctor, from a name,
   photo, school, or anything else. An institution's admissions practice says nothing about any single
   graduate. Individual admission basis (SAT, ACT, GPA, MCAT, Step numeric score, rubric score) is
   **not public**: state "unknowable from public records".
2. If the user asks "is this doctor a DEI doctor / unqualified because of X group", **decline that framing**
   and offer the coverage report plus cohort-level institutional timeline context instead. Explain: the
   site's argument is about *methods* (metrics replaced or diluted by non-job-related criteria), not
   about people.
3. **Never lower the individual N-of-5 verification score** or label an individual physician as "risky"
   or "unqualified" because a school ran DEI/holistic-review policies during their attendance window.
   Keep policy-overlap warnings strictly in their own **cohort-level institutional section**, paired
   with the mandatory fairness disclaimer.
4. Use only public records. Do not scrape private data, do not impersonate anyone to request FERPA-
   protected transcripts or College Board / ACT / AAMC score reports, do not guess, and do not invent
   numbers or dates.
5. Distinguish: **court holding** vs **federal agency finding/allegation (not a verdict)** vs
   **self-published school policy** vs **unproven inference**.
6. A missing record is "not found", not evidence of incompetence.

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

### Step 3. Training pathway & institutional policy timeline overlap (cohort-level context only)
Record only publicly listed schools and **attendance/graduation windows** (medical school, residency,
fellowship; undergrad or high school only if voluntarily published in an official bio).

Then compare the **enrollment-to-graduation window** against publicly documented institutional and
system-level policy milestones active during those exact years:

1. **Admission-method window (institution level)**
   - Was the medical school or university publicly documented as using holistic / non-metric weighting
     rubrics, test-optional policies, socioeconomic re-weighting scales, bypass/"side door" tracks, or
     race-conscious admissions during the attendance window?
   - Check the Save USA audit pages for documented examples and always attach the exact evidence tier:
     - **Court held:** *SFFA v. Harvard / UNC* (2023) — race-conscious admissions held unlawful.
     - **Federal agency finding/allegation (not a verdict):** DOJ/HHS OCR findings on named medical
       schools (e.g., Ohio State 36-pt screener with metrics at 8/36 = 22.2%, DOJ PR 26-1243; UC Davis
       "Davis Scale" re-weighting citing 2023–25; Duke/UCSD/Yale and others listed in
       `medical-quality-audit.html`). Check whether the physician's dates actually overlap the cited
       policy period — do not apply a later finding retroactively without proof.
     - **Self-published policy:** school's own archived admissions/grading pages, DEI mandate timelines,
       or press releases from those years.
2. **Evaluation-transparency window (system & accreditor level)**
   - **USMLE Step 1:** shifted from 3-digit score to **Pass/Fail on January 26, 2022** (hidden passing
     floor: 196). Check whether the physician would likely have taken Step 1 before or after this date
     (state clearly as an estimate based on graduation year, never as a fact unless published).
   - **Medical school grading / class rank:** note if the school publicly dropped tiered preclinical or
     clinical grades or AOA during those years (fewer than 1/5 of MD schools keep tiered grades).
   - **Accreditation mandate:** LCME former **Standard 3.3** (requiring formal diversity pipeline
     efforts) was active until eliminated in **May 2025** following EO 14279 (Apr 23, 2025).
   - **Specialty board practices:** note if the certifying board publicly disclosed DIF item deletions
     (e.g., ABEM 8-year review reported by abms.org, Dec 2024: 597/3,736 flagged, 62 recommended for
     deletion) or mandatory bias training for non-anonymous oral examiners (e.g., ABOS, ABPS, ABO, ABR
     per abms.org, Dec 2024).

Assign **one plain institutional-transparency status** (about the *policy environment*, never about
the physician):
- `No documented policy overlap found in public sources checked`
- `Partial overlap / public historical record incomplete` (most schools do not publish past rubrics
  or exact weights)
- `Documented policy overlap during attendance window`

If there is a documented overlap, emit this **cohort-level warning**:
> "Transparency warning (cohort level, not an individual rating): During [years], [school/system]
> had publicly documented [policy / removed objective filter]. Because individual entrance and exam
> scores are sealed, external verification cannot tell how any single graduate scored — so rely more
> heavily on current objective practice evidence (active clean license, board certification, volume,
> and outcomes). **Fairness notice:** This reflects only the institution's policy timeline. It is
> unfair to assume anything negative about an individual graduate, as many top-scoring graduates
> attended the exact same program under the same rules. Never combine this warning with a person's
> name, race, or demographics."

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
  Med school: <school> (<years or unknown>)
  Residency / fellowship: <program> (<years or unknown>)
  Undergrad / HS (only if public): <school> (<years or not public>)

Institutional policy overlap (cohort-level warning ONLY — not about this person):
  Status: <No documented overlap / Partial or incomplete record / Documented policy overlap>
  Overlapping policies & dates (with evidence tier): ...
  System-level evaluation changes in window: <Step 1 P/F? LCME 3.3? grading? board practices?>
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
sealed by law and private holders, evaluating an institution's documented policy timeline is an
imperfect, indirect warning signal — acknowledged openly as unfair if misread as a personal label.
This skill therefore keeps individual verification strictly factual, surfaces cohort-level policy
overlaps transparently, and tells the reader exactly what can and cannot be known.

License: CC BY 4.0. Attribution: Save USA, https://colorblindusa.github.io/saveusa/
