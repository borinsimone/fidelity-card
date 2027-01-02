/** Generic, unbranded shop articles. They never award stamps or overwrite customer data. */
export function demoPurchases(customers) {
  const ids = ["sofia", "luca", "elena", "marco", "anna", "davide"];
  const catalog = [
    {
      name: "Liquido pronto 10 ml",
      sku: "LIQ-001",
      productId: "demo-product-1",
      unitPriceCents: 590,
    },
    {
      name: "Kit resistenze di ricambio",
      sku: "RES-001",
      productId: "demo-product-2",
      unitPriceCents: 1290,
    },
    {
      name: "Base neutra 50 ml",
      sku: "BAS-001",
      productId: "demo-product-3",
      unitPriceCents: 890,
    },
    {
      name: "Dispositivo pod ricaricabile",
      sku: "POD-001",
      productId: "demo-product-4",
      unitPriceCents: 3490,
    },
    {
      name: "Batteria ricaricabile",
      sku: "BAT-001",
      productId: "demo-product-5",
      unitPriceCents: 990,
    },
  ];
  return customers.flatMap((customer) => {
    const index = ids.indexOf(customer.id);
    if (index < 0 || customer.email !== `${customer.id}@example.com`) return [];
    const joined = Date.parse(customer.joined);
    const last = Math.min(
      Date.now(),
      Math.max(joined, Date.parse(customer.lastVisit) || joined),
    );
    const stamps = [
      Math.floor(customer.stamps / 3),
      Math.floor(customer.stamps / 3),
      customer.stamps - 2 * Math.floor(customer.stamps / 3),
    ];
    return [0, 1, 2].map((visit) => {
      const at = Math.max(joined, last - (2 - visit) * 7 * 86400000);
      const favorite = catalog[index % catalog.length];
      const items = [{ ...favorite, quantity: visit === 1 ? 2 : 1 }];
      if (visit !== 1)
        items.push({
          ...catalog[(index + 2 + visit) % catalog.length],
          quantity: 1,
        });
      const id = `demo-purchase-${customer.id}-${visit + 1}`;
      return {
        id,
        customerId: customer.id,
        occurredAt: new Date(at).toISOString(),
        items,
        totalCents: items.reduce(
          (sum, item) => sum + item.quantity * item.unitPriceCents,
          0,
        ),
        stampsAwarded: stamps[visit],
        collectionId: customer.collectionId,
        note: [
          "Acquisto dimostrativo · ritiro in negozio.",
          "Acquisto dimostrativo · prodotto abituale.",
          "Acquisto dimostrativo · acquisto con articolo aggiuntivo.",
        ][visit],
        source: { system: "manual", externalId: id },
      };
    });
  });
}
