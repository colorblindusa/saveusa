/**
 * Pure, data-driven calculation models parameterized entirely by report JSON.
 */

export function computeRoleSnapshot(income, calcParams) {
  const inc = Number(income);
  const isExempt = calcParams.exemptBelow != null && inc <= calcParams.exemptBelow;

  const fedRate = calcParams.fedTaxRate ?? calcParams.taxRate ?? 0;
  const stateRate = !isExempt && calcParams.aboveCliffStateTaxRate != null
    ? calcParams.aboveCliffStateTaxRate
    : (calcParams.stateLocalTaxRate ?? 0);

  const fedTax = Math.round(inc * fedRate);
  const stateTax = Math.round(inc * stateRate);
  const tax = fedTax + stateTax;

  let sub = 0;
  const sr = calcParams.subsidyRule;
  if (sr?.type === 'linear-below') {
    sub = inc <= sr.threshold ? Math.round((sr.threshold - inc) * sr.rate) : 0;
  } else if (sr?.type === 'cliff-taper') {
    if (inc <= sr.fullMax) sub = sr.fullAmount;
    else if (inc <= sr.taperEnd) sub = Math.max(0, Math.round(sr.fullAmount - (inc - sr.fullMax) * sr.taperSlope));
    else sub = 0;
  }

  let insurance;
  let bills;
  if (isExempt && calcParams.lowIncomeBills) {
    const lb = calcParams.lowIncomeBills;
    insurance = {
      medical: lb.medical || 0,
      home: lb.home || 0,
      auto: lb.auto || 0
    };
    bills = {
      electric: lb.electric || 0,
      gas: lb.gas || 0,
      water: lb.water || 0,
      commute: lb.commute || 0,
      daycare: lb.daycare || 0
    };
  } else {
    const ins = calcParams.insurance || {};
    const bl = calcParams.bills || {};
    const homeDrag = ins.homeRevenueRate ? Math.round(inc * ins.homeRevenueRate) : 0;
    insurance = {
      medical: ins.medical || 0,
      home: (ins.home || 0) + homeDrag,
      auto: ins.auto || 0
    };
    bills = {
      electric: bl.electric || 0,
      gas: bl.gas || 0,
      water: bl.water || 0,
      commute: bl.commute || 0,
      daycare: bl.daycare || 0
    };
  }

  insurance.total = insurance.medical + insurance.home + insurance.auto;
  bills.total = bills.electric + bills.gas + bills.water + bills.commute + bills.daycare;
  const hidden = insurance.total + bills.total;

  return {
    income: inc,
    fedTax,
    stateTax,
    tax,
    sub,
    insurance,
    bills,
    hidden,
    net: inc - tax + sub - hidden
  };
}

export function computeFundingShare(income, calcParams, fundingParams, benchmarks) {
  const snap = computeRoleSnapshot(income, calcParams);
  const inc = snap.income;
  const fp = fundingParams || {};
  const isExempt = fp.exemptBelow != null && inc <= fp.exemptBelow;

  const nyCaSiphonYr = Math.round(snap.fedTax * (fp.fedSiphonShare ?? 0.0392));
  const fedDebtWelfareYr = Math.round(snap.fedTax * (fp.fedDebtWelfareShare ?? 0.185));
  const fedTotalYr = nyCaSiphonYr + fedDebtWelfareYr;

  const localPipeYr = isExempt ? 0 : Math.round(snap.stateTax * (fp.localPipelineShare ?? 0));
  const commercialShiftYr = isExempt ? 0 : (fp.commercialShiftAnnual ?? 0);
  const localTotalYr = localPipeYr + commercialShiftYr;

  const totalYr = fedTotalYr + localTotalYr;
  const total10Yr = totalYr * 10;
  const total20Yr = totalYr * 20;

  const taxDivertedPct = snap.tax > 0
    ? Math.round(((fedTotalYr + localPipeYr) / snap.tax) * 1000) / 10
    : 0;

  const bm = benchmarks || {
    juvenileDetentionYr: 850000,
    adultInmateYr: 556000,
    schoolPupilYr: 35000,
    breakupSubsidyYr: 85000
  };

  return {
    income: inc,
    fedTax: snap.fedTax,
    stateTax: snap.stateTax,
    tax: snap.tax,
    sub: snap.sub,
    nyCaSiphonYr,
    fedDebtWelfareYr,
    fedTotalYr,
    localPipeYr,
    commercialShiftYr,
    localTotalYr,
    totalYr,
    total10Yr,
    total20Yr,
    taxDivertedPct,
    equivalencies: {
      juvenileMonths: (total20Yr / (bm.juvenileDetentionYr / 12)).toFixed(1),
      adultMonths: (total20Yr / (bm.adultInmateYr / 12)).toFixed(1),
      schoolYears: (total20Yr / bm.schoolPupilYr).toFixed(1),
      breakupYears: (total20Yr / bm.breakupSubsidyYr).toFixed(1)
    }
  };
}

export function computeHealthcarePlan(income, plan, city = 'nyc') {
  const inc = Number(income);
  const totalPkg = plan.totalPkg[city] ?? plan.totalPkg.nyc;
  let employeeDirect;
  let noteObj;

  if (plan.acaCliff != null) {
    employeeDirect = inc > plan.acaCliff ? totalPkg : Math.round(inc * plan.belowCliffRate);
    noteObj = inc > plan.acaCliff ? plan.noteAbove : plan.noteBelow;
  } else {
    employeeDirect = plan.employeeDirect[city] ?? plan.employeeDirect.nyc;
    noteObj = plan.note;
  }

  return {
    income: inc,
    totalPkg,
    employeeDirect,
    stayOop: plan.stayOop,
    noteObj
  };
}

export function computeFairShareCliff(income, p) {
  const inc = Number(income);
  const fedStateCityTax = inc <= p.lowTaxThreshold
    ? Math.round(inc * p.lowTaxRate)
    : Math.round(inc * (p.baseTaxRate + Math.min(p.maxExtraRate, (inc - p.lowTaxThreshold) / p.extraRateDivisor)));
  const daycareOutOfPocket = inc > p.daycareThreshold ? p.daycareCost : 0;
  const hiddenBills = inc > p.hiddenBillsThreshold ? p.hiddenBillsCost : 0;
  const netMarried = inc - fedStateCityTax - daycareOutOfPocket - hiddenBills;
  const gapToSingleParent = p.singleParentBenchmark - netMarried;

  return {
    income: inc,
    fedStateCityTax,
    daycareOutOfPocket,
    hiddenBills,
    netMarried,
    singleParentBenchmark: p.singleParentBenchmark,
    gapToSingleParent
  };
}
