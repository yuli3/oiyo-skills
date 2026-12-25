#!/usr/bin/env node
// Family money abroad — CLI. Logic: world-child-benefit-2026.mjs, world-loans-medical-2026.mjs, world-medical-2-2026.mjs, world-medical-3-2026.mjs, world-energy-2026.mjs, world-vaccines-2026.mjs, world-car-tax-2026.mjs, world-child-support-2026.mjs, world-child-support-ca-2026.mjs and world-student-loan-2-2026.mjs (same code as the tools.oiyo.net pages and the OIYO MCP tools).
//   node scripts/calc.mjs '{"topic":"child","country":"de","children":2}'
import { CHILD_BENEFIT_AS_OF, usChildTaxCredit, deKindergeld, caChildBenefit, auFtbA, frAllocationsFamiliales, esCapi, cnChildcareSubsidy, twChildAllowance, sgChildSupport } from "./world-child-benefit-2026.mjs";
import { AID_AS_OF, jpHouterasu, frAideJuridictionnelle, ukCivilLegalAid, dePkhRate, usLscEligibility } from "./world-legal-aid-2026.mjs";
import { LOANS_MEDICAL_AS_OF, usRapPayment, jpJassoIncomeLinked, deBafoegRepayment, usAcaOutOfPocket, jpKogakuLimit, deBelastungsgrenze } from "./world-loans-medical-2026.mjs";
import { MEDICAL2_AS_OF, auMedicareSafetyNet, ukPrescriptionCost } from "./world-medical-2-2026.mjs";
import { MEDICAL3_AS_OF, frFranchises, esCopagoFarmaceutico } from "./world-medical-3-2026.mjs";
import { ENERGY_AS_OF, ukEnergyPriceCap, ontarioRpp, sgElectricityTariff, auDefaultMarketOffer } from "./world-energy-2026.mjs";
import { VACCINES_AS_OF, ukVaccinationSchedule, auVaccinationSchedule, sgVaccinationSchedule, frVaccinationSchedule } from "./world-vaccines-2026.mjs";
import { CAR_TAX_AS_OF, ukVehicleTax, deKfzSteuer, jpAutomobileTax, sgRoadTax, twVehicleLicenseTax } from "./world-car-tax-2026.mjs";
import { CHILD_SUPPORT_AS_OF, ukChildMaintenance, auChildSupport } from "./world-child-support-2026.mjs";
import { onChildSupport } from "./world-child-support-ca-2026.mjs";
import { STUDENT_LOAN2_AS_OF, cnStudentAidLoan, twStudentLoan, caStudentLoan, frStudentLoan, sgTuitionFeeLoan } from "./world-student-loan-2-2026.mjs";

const FN = {
  child: { us: usChildTaxCredit, de: deKindergeld, ca: caChildBenefit, au: auFtbA, fr: frAllocationsFamiliales, es: esCapi, cn: cnChildcareSubsidy, tw: twChildAllowance, sg: sgChildSupport },
  studentLoan: { us: usRapPayment, jp: jpJassoIncomeLinked, de: deBafoegRepayment, cn: cnStudentAidLoan, tw: twStudentLoan, ca: caStudentLoan, fr: frStudentLoan, sg: sgTuitionFeeLoan },
  medical: { us: usAcaOutOfPocket, jp: jpKogakuLimit, de: deBelastungsgrenze, au: auMedicareSafetyNet, uk: ukPrescriptionCost, fr: frFranchises, es: esCopagoFarmaceutico },
  energy: { uk: ukEnergyPriceCap, ca: ontarioRpp, sg: sgElectricityTariff, au: auDefaultMarketOffer },
  vaccines: { uk: ukVaccinationSchedule, au: auVaccinationSchedule, sg: sgVaccinationSchedule, fr: frVaccinationSchedule },
  vehicleTax: { uk: ukVehicleTax, de: deKfzSteuer, jp: jpAutomobileTax, sg: sgRoadTax, tw: twVehicleLicenseTax },
  childSupport: { uk: ukChildMaintenance, au: auChildSupport, ca: onChildSupport },
  legalAid: { jp: jpHouterasu, fr: frAideJuridictionnelle, uk: ukCivilLegalAid, de: dePkhRate, us: usLscEligibility },
};
const [json] = process.argv.slice(2);
if (!json) {
  console.error("usage: node scripts/calc.mjs '{\"topic\":\"child|studentLoan|medical|legalAid|energy|vaccines|vehicleTax|childSupport\",\"country\":\"us\", ...}'");
  process.exit(2);
}
const { topic, country, ...input } = JSON.parse(json);
const f = FN[topic]?.[String(country).toLowerCase()];
if (!f) {
  console.error(`not covered: topic ${topic}, country ${country}. Covered: ${Object.entries(FN).map(([t, m]) => `${t} ${Object.keys(m).join("/")}`).join("; ")}`);
  process.exit(1);
}
console.log(JSON.stringify({ asOf: topic === "energy" ? ENERGY_AS_OF : topic === "vaccines" ? VACCINES_AS_OF : topic === "vehicleTax" ? CAR_TAX_AS_OF : topic === "childSupport" ? CHILD_SUPPORT_AS_OF : topic === "child" ? CHILD_BENEFIT_AS_OF : topic === "legalAid" ? AID_AS_OF : topic === "studentLoan" && ["cn", "tw", "ca", "fr", "sg"].includes(String(country).toLowerCase()) ? STUDENT_LOAN2_AS_OF : topic === "medical" && ["fr", "es"].includes(String(country).toLowerCase()) ? MEDICAL3_AS_OF : topic === "medical" && ["au", "uk"].includes(String(country).toLowerCase()) ? MEDICAL2_AS_OF : LOANS_MEDICAL_AS_OF, result: f(input) }, null, 2));
