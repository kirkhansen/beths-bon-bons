import type { OrderSummary } from "./order_types";

export const formatWallClock = (value: string | null): string => {
  if (!value) return "";

  const date = new Date(`${value}Z`);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
};

export const summaryToText = (
  summary: OrderSummary,
  cakeBallStyleLabels: Record<string, string>,
): string => {
  const lines: string[] = [];
  const section = (
    title: string,
    items: (string | false | 0 | null | undefined)[],
  ) => {
    const rows = items.filter((item): item is string => Boolean(item));
    if (rows.length) lines.push(title, ...rows.map((row) => `  - ${row}`), "");
  };

  const pickupDateText = formatWallClock(summary.customerInfo.pickupDate);
  section("Pickup", [pickupDateText && `Pickup Date: ${pickupDateText}`]);

  const customOrder = summary.customOrder;
  if (Object.keys(customOrder.flavors).length) {
    const styleLabel =
      (customOrder.cakeBallStyle &&
        cakeBallStyleLabels[customOrder.cakeBallStyle]) ??
      customOrder.cakeBallStyle;
    section("Custom Order Details", [
      customOrder.eventType && `Event Type: ${customOrder.eventType}`,
      customOrder.eventThemeDetails &&
        `Event Theme Details: ${customOrder.eventThemeDetails}`,
      styleLabel && `Style: ${styleLabel}`,
    ]);
    section(
      "Cake Pops",
      Object.values(customOrder.flavors).map(
        (flavor) =>
          `${flavor.name}: ${flavor.dozens} dozen (= ${flavor.cakePops} cake pops)`,
      ),
    );
  }

  if (Object.keys(summary.danceRecital.boxes).length) {
    section("Dancer Boxes for Recitals", [
      summary.danceRecital.danceStudio &&
        `Dance Studio: ${summary.danceRecital.danceStudio}`,
      ...Object.values(summary.danceRecital.boxes).map(
        (box) =>
          `${box.name}: ${box.boxes} ${box.boxes === 1 ? "box" : "boxes"} (= ${box.pieces} pieces)`,
      ),
    ]);
  }

  if (summary.halloween) {
    section("Halloween Sets", [
      `${summary.halloween.sets} ${summary.halloween.sets === 1 ? "set" : "sets"} (= ${summary.halloween.pieces} pieces)`,
    ]);
  }
  if (summary.thanksgiving) {
    section("Thanksgiving Sampler", [
      `Dozens: ${summary.thanksgiving.dozens} (= ${summary.thanksgiving.pieces} pieces)`,
    ]);
  }
  if (summary.christmas) {
    section("Christmas Offerings", [
      (summary.christmas.partyBoxes ?? 0) > 0 &&
        `Party Boxes: ${summary.christmas.partyBoxes}`,
      (summary.christmas.cakePopsSets ?? 0) > 0 &&
        `Cake Pops Sets (12 pcs each): ${summary.christmas.cakePopsSets}`,
      (summary.christmas.nutcrackerBoxes ?? 0) > 0 &&
        `Nutcracker Boxes (3 pops plus peppermint): ${summary.christmas.nutcrackerBoxes}`,
    ]);
  }
  if (summary.valentines) {
    section("Valentine's Offerings", [
      (summary.valentines.chocolateBouquets ?? 0) > 0 &&
        `Chocolate Bouquets (3 pops + 3 marshmallows): ${summary.valentines.chocolateBouquets}`,
      (summary.valentines.cakePopsSets ?? 0) > 0 &&
        `Cake Pops Sets (6 pcs each): ${summary.valentines.cakePopsSets}`,
    ]);
  }
  if (summary.easter) {
    section("Easter Cake Pops", [
      (summary.easter.samplers ?? 0) > 0 &&
        `Easter Cake Pops: ${summary.easter.samplers}`,
    ]);
  }
  if (summary.teacherAppreciation) {
    section("Teacher Appreciation Treats", [
      (summary.teacherAppreciation.chocolates ?? 0) > 0 &&
        `Chocolates (4 oz each): ${summary.teacherAppreciation.chocolates}`,
      (summary.teacherAppreciation.cakeBallBoxes ?? 0) > 0 &&
        `Cake Ball Boxes (2 chocolate, 2 vanilla): ${summary.teacherAppreciation.cakeBallBoxes}`,
    ]);
  }
  if (summary.mothersDay) {
    section("Mother's Day Treats", [
      (summary.mothersDay.coffeeChocolates ?? 0) > 0 &&
        `Coffee Chocolates (4 oz each): ${summary.mothersDay.coffeeChocolates}`,
      (summary.mothersDay.cakeBallBoxes ?? 0) > 0 &&
        `Cake Ball Boxes (4 balls each): ${summary.mothersDay.cakeBallBoxes}`,
    ]);
  }

  section(
    "Add-Ons",
    Object.values(summary.addOns).map((addon) => {
      const unit = addon.unit.toLowerCase();
      let quantityText = `${addon.quantity} ${unit}`;

      if (unit === "single") {
        quantityText = `${addon.quantity} ${addon.quantity === 1 ? "piece" : "pieces"}`;
      } else if (unit.includes("ounce")) {
        const itemName = addon.name.toLowerCase().includes("bar")
          ? "bar"
          : "piece";
        quantityText =
          addon.quantity === 1
            ? `1 ${itemName} @ ${addon.unit}`
            : `${addon.quantity} ${itemName === "bar" ? "bars" : "items"} @ ${addon.unit} each`;
      }

      return `${addon.name}: ${quantityText} (= ${addon.pieces} ${addon.pieces === 1 ? "piece" : "pieces"})`;
    }),
  );

  lines.push(`Grand Total Pieces: ${summary.totals.grandTotalPieces}`);
  return lines.join("\n");
};
