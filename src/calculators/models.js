/**
 * Pure, data-driven calculation models parameterized entirely by report JSON.
 */

export function computeRoleSnapshot(income, calcParams) {
  const inc = Number(income);
  const tax = Math.round(inc * calcParams.taxRate);

  let sub = 0;
  const sr = calcParams.subsidyRule;
  if (sr?.type === 'linear-below') {
    sub = inc <= sr.threshold ? Math.round((sr.threshold - inc) * sr.rate) : 0;
  } else if (sr?.type === 'cliff-taper') {
    if (inc <= sr.fullMax) sub = sr.fullAmount;
    else if (inc <= sr.taperEnd) sub = Math.max(0, Math.round(sr.fullAmount - (inc - sr.fullMax) * sr.taperSlope));
    else sub = 0;
  }

  let hidden = 0;
  const hr = calcParams.hiddenRule;
  if (hr) {
    if (hr.exemptBelow != null && inc <= hr.exemptBelow) {
      hidden = 0;
    } else {
      hidden = (hr.base || 0) + (hr.rate ? Math.round(inc * hr.rate) : 0);
    }
  }

  return {
    income: inc,
    tax,
    sub,
    hidden,
    net: inc - tax + sub - hidden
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
