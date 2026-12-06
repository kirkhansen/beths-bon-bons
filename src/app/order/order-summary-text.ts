import type { OrderSummary } from "./order_types";

export interface SummaryItem {
  label: string;
  value?: string;
  pieces?: number;
  piecesLabel?: string;
}

export interface SummarySection {
  title: string;
  items: SummaryItem[];
}

export interface OrderSummaryPresentation {
  sections: SummarySection[];
  totals: SummaryItem[];
  totalPieces: number;
}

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

const pieceCount = (pieces: number) =>
  `${pieces} ${pieces === 1 ? "piece" : "pieces"}`;

export const buildOrderSummaryPresentation = (
  summary: OrderSummary,
  cakeBallStyleLabels: Record<string, string>,
): OrderSummaryPresentation => {
  const sections: SummarySection[] = [];
  const section = (
    title: string,
    items: (SummaryItem | false | string | null | undefined)[],
  ) => {
    const rows = items.filter(
      (item): item is SummaryItem => typeof item === "object" && item !== null,
    );
    if (rows.length) sections.push({ title, items: rows });
  };

  const pickupDate = formatWallClock(summary.customerInfo.pickupDate);
  section("Pickup", [
    pickupDate && { label: "Pickup Date", value: pickupDate },
  ]);

  const customOrder = summary.customOrder;
  if (Object.keys(customOrder.flavors).length) {
    const styleLabel =
      (customOrder.cakeBallStyle &&
        cakeBallStyleLabels[customOrder.cakeBallStyle]) ??
      customOrder.cakeBallStyle;
    section("Custom Order Details", [
      customOrder.eventType && {
        label: "Event Type",
        value: customOrder.eventType,
      },
      customOrder.eventThemeDetails && {
        label: "Event Theme Details",
        value: customOrder.eventThemeDetails,
      },
      styleLabel && { label: "Style", value: styleLabel },
    ]);
    section(
      "Cake Pops",
      Object.values(customOrder.flavors).map((flavor) => ({
        label: flavor.name,
        value: `${flavor.dozens} dozen`,
        pieces: flavor.cakePops,
        piecesLabel: "cake pops",
      })),
    );
  }

  if (Object.keys(summary.danceRecital.boxes).length) {
    section("Dancer Boxes for Recitals", [
      summary.danceRecital.danceStudio && {
        label: "Dance Studio",
        value: summary.danceRecital.danceStudio,
      },
      ...Object.values(summary.danceRecital.boxes).map((box) => ({
        label: box.name,
        value: `${box.boxes} ${box.boxes === 1 ? "box" : "boxes"}`,
        pieces: box.pieces,
      })),
    ]);
  }

  if (summary.halloween) {
    section("Halloween Sets", [
      {
        label: "Halloween Sets (8 pcs each)",
        value: `${summary.halloween.sets} ${summary.halloween.sets === 1 ? "set" : "sets"}`,
        pieces: summary.halloween.pieces,
      },
    ]);
  }
  if (summary.thanksgiving) {
    section("Thanksgiving Sampler", [
      {
        label: "Dozens",
        value: String(summary.thanksgiving.dozens),
        pieces: summary.thanksgiving.pieces,
      },
    ]);
  }

  if (summary.christmas) {
    const partyBoxes = summary.christmas.partyBoxes ?? 0;
    const cakePopsSets = summary.christmas.cakePopsSets ?? 0;
    const nutcrackerBoxes = summary.christmas.nutcrackerBoxes ?? 0;
    section("Christmas Offerings", [
      partyBoxes > 0 && {
        label: "Party Boxes",
        value: String(partyBoxes),
        pieces: partyBoxes * 36,
      },
      cakePopsSets > 0 && {
        label: "Cake Pops Sets (12 pcs each)",
        value: String(cakePopsSets),
        pieces: cakePopsSets * 12,
      },
      nutcrackerBoxes > 0 && {
        label: "Nutcracker Boxes (3 pops plus peppermint)",
        value: String(nutcrackerBoxes),
        pieces: nutcrackerBoxes * 3,
      },
    ]);
  }

  if (summary.valentines) {
    const chocolateBouquets = summary.valentines.chocolateBouquets ?? 0;
    const cakePopsSets = summary.valentines.cakePopsSets ?? 0;
    section("Valentine's Offerings", [
      chocolateBouquets > 0 && {
        label: "Chocolate Bouquets (3 pops + 3 marshmallows)",
        value: String(chocolateBouquets),
        pieces: chocolateBouquets * 6,
      },
      cakePopsSets > 0 && {
        label: "Cake Pops Sets (6 pcs each)",
        value: String(cakePopsSets),
        pieces: cakePopsSets * 6,
      },
    ]);
  }

  if (summary.easter) {
    const samplers = summary.easter.samplers ?? 0;
    section("Easter Cake Pops", [
      samplers > 0 && {
        label: "Easter Cake Pops",
        value: String(samplers),
        pieces: summary.easter.pieces ?? samplers * 12,
      },
    ]);
  }

  if (summary.teacherAppreciation) {
    const chocolates = summary.teacherAppreciation.chocolates ?? 0;
    const cakeBallBoxes = summary.teacherAppreciation.cakeBallBoxes ?? 0;
    section("Teacher Appreciation Treats", [
      chocolates > 0 && {
        label: "Chocolates (4 oz each)",
        value: String(chocolates),
        pieces: chocolates,
      },
      cakeBallBoxes > 0 && {
        label: "Cake Ball Boxes (2 chocolate, 2 vanilla)",
        value: String(cakeBallBoxes),
        pieces: cakeBallBoxes * 4,
      },
    ]);
  }

  if (summary.mothersDay) {
    const coffeeChocolates = summary.mothersDay.coffeeChocolates ?? 0;
    const cakeBallBoxes = summary.mothersDay.cakeBallBoxes ?? 0;
    section("Mother's Day Treats", [
      coffeeChocolates > 0 && {
        label: "Coffee Chocolates (4 oz each)",
        value: String(coffeeChocolates),
        pieces: coffeeChocolates,
      },
      cakeBallBoxes > 0 && {
        label: "Cake Ball Boxes (4 balls each)",
        value: String(cakeBallBoxes),
        pieces: cakeBallBoxes * 4,
      },
    ]);
  }

  section(
    "Add-Ons",
    Object.values(summary.addOns).map((addon) => {
      const unit = addon.unit.toLowerCase();
      let value = `${addon.quantity} ${unit}`;

      if (unit === "single") {
        value = `${addon.quantity} ${addon.quantity === 1 ? "piece" : "pieces"}`;
      } else if (unit.includes("3 bar")) {
        value = `${addon.quantity} ${addon.quantity === 1 ? "flight" : "flights"} (3 bars each)`;
      } else if (unit.includes("ounce")) {
        const itemName = addon.name.toLowerCase().includes("bar")
          ? "bar"
          : "piece";
        value =
          addon.quantity === 1
            ? `1 ${itemName} @ ${addon.unit}`
            : `${addon.quantity} ${itemName === "bar" ? "bars" : "items"} @ ${addon.unit} each`;
      }

      return { label: addon.name, value, pieces: addon.pieces };
    }),
  );

  const totals: SummaryItem[] = [];
  const addTotal = (label: string, value: number, unit: string) => {
    if (value > 0) totals.push({ label, value: `${value} ${unit}` });
  };
  addTotal("Custom Cake Pops", summary.totals.totalCakePops, "pieces");
  addTotal(
    "Dance Recital Boxes",
    summary.totals.totalBoxes,
    summary.totals.totalBoxes === 1 ? "box" : "boxes",
  );
  addTotal("Add-On Items", summary.totals.totalAddOnPieces, "pieces");
  addTotal(
    "Teacher Appreciation",
    summary.totals.totalTeacherAppreciationPieces ?? 0,
    "pieces",
  );
  addTotal(
    "Mother's Day",
    summary.totals.totalMothersDayPieces ?? 0,
    "pieces",
  );

  return {
    sections,
    totals,
    totalPieces: summary.totals.grandTotalPieces,
  };
};

export const summaryToText = (
  presentation: OrderSummaryPresentation,
): string => {
  const lines: string[] = [];
  presentation.sections.forEach(({ title, items }) => {
    lines.push(
      title,
      ...items.map((item) => {
        const details = item.value ? `: ${item.value}` : "";
        const pieces =
          item.pieces === undefined
            ? ""
            : ` (= ${item.piecesLabel ? `${item.pieces} ${item.piecesLabel}` : pieceCount(item.pieces)})`;
        return `  - ${item.label}${details}${pieces}`;
      }),
      "",
    );
  });
  if (presentation.totals.length) {
    lines.push(
      "Order Totals",
      ...presentation.totals.map(({ label, value }) => `  - ${label}: ${value}`),
      "",
    );
  }
  lines.push(`Grand Total Pieces: ${presentation.totalPieces}`);
  return lines.join("\n");
};
