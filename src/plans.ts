export const plans = [
  {
    id: "carta",
    monthly: 60,
    setup: 390,
    name: "Carta",
    communications: false,
    customerRecords: false,
    description: "Carta digitale, clienti, timbri e premi.",
  },
  {
    id: "comunicazioni",
    monthly: 75,
    setup: 490,
    name: "Comunicazioni",
    communications: true,
    customerRecords: false,
    description:
      "Carta digitale e comunicazioni WhatsApp con template e automazioni.",
  },
  {
    id: "schede",
    monthly: 75,
    setup: 490,
    name: "Carta + Schede clienti",
    communications: false,
    customerRecords: true,
    description: "Carta digitale, acquisti, storico cliente e grafici.",
  },
  {
    id: "completo",
    monthly: 90,
    setup: 590,
    name: "Completo",
    communications: true,
    customerRecords: true,
    description: "Carta digitale, comunicazioni e gestione degli acquisti.",
  },
] as const;
export type Plan = (typeof plans)[number];
export type PlanId = Plan["id"];
export type Features = Pick<Plan, "communications" | "customerRecords">;
export function readPlan(search = location.search): Plan {
  const id = new URLSearchParams(search).get("piano");
  return plans.find((plan) => plan.id === id) ?? plans[0];
}
export function pageIncluded(page: string, features: Features) {
  return (
    (page !== "communications" || features.communications) &&
    (page !== "customer" || features.customerRecords)
  );
}
