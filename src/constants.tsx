export const ORDER_FORM_URI =
  "https://script.google.com/macros/s/AKfycbzdb1pwbv6C-2hDs0q50DSsT5-_EYPQ-9ktVvIAcPd6znmHT8JkKCOrzAksBeJr-8Bppg/exec";
export const MAIL_CHIMP_URI =
  "https://app.us8.list-manage.com/subscribe/post?u=c72545f330723e5656eae34ce&id=5dfc19aaa6&f_id=000dc9e2f0";

type PaymentMethod = "venmo" | "cash" | null;
// type CakeBallStyle = "cakeBallTruffle" | "cakePop" | "upsideDownCakePop" | null;

// key is what we send to the form, value is what should be displayed to the user
export enum CakeBallStyles {
  pop = "Cake Pop",
  upsideDownPop = "Upside Down Cake Pop",
  truffle = "Cake Ball Truffle",
}

// key is what we send to the form, value is what should be displayed to the user
export enum CakeFlavors {
  birthdayCakeBatter = "Birthday Cake Batter",
  deathByChocolate = "Death By Chocolate",
  lemon = "Lemon",
  redVelvet = "Red Velvet",
  strawberry = "Strawberry",
  veryVanilla = "Very Vanilla",
  other = "Other",
}

export enum DanceRecitalBoxFlavors {
  danceRecitalBoxBirthdayCakeBatter = "Birthday Cake Batter",
  danceRecitalBoxDeathByChocolate = "Death By Chocolate",
}

export type BaseFormState = {
  fullName: string;
  email: string;
  phone: string;
  eventDate: string;
  pickupDate: string;
  referralSource: string;
  paymentMethod: PaymentMethod;
  eventType: string;
  eventThemeDetails: string;
  cakeBallStyle?: CakeBallStyles;
  deathByChocolate?: number;
  veryVanilla?: string;
  birthdayCakeBatter?: string;
  redVelvet?: string;
  lemon?: string;
  danceStudio?: string;
  doNotMailingList?: boolean;
};

export const defaultFormState: {
  [K in keyof BaseFormState]: BaseFormState[K];
} = {
  fullName: "",
  email: "",
  phone: "",
  eventDate: "",
  pickupDate: "",
  referralSource: "",
  paymentMethod: null,
  eventType: "",
  eventThemeDetails: "",
  danceStudio: "",
  doNotMailingList: false,
};

export interface PostResponse {
  success: boolean;
  message: string;
}

export const email = "bethsbonbons@gmail.com";

export const addOns: {
  name: string;
  unit: string;
  price: string;
  displayName?: string;
  description?: string;
}[] = [
  {
    name: "Bon Bons",
    unit: "Dozen",
    price: "15",
    displayName: "Peanut Butter Bon Bons",
    description: "Not decorated; dipped in milk chocolate.",
  },
  { name: "Coffee Bites", unit: "4 Ounces", price: "10" },
  { name: "Coffee Flight", unit: "3 Bars", price: "20" },
  { name: "Custom Chocolate Bars", unit: "Single", price: "5" },
  { name: "Chocolate Oreos", unit: "Dozen", price: "20" },
  { name: "Golden Oreos", unit: "Dozen", price: "20" },
  { name: "Pretzel Rods", unit: "Dozen", price: "18" },
  { name: "S'mores Bars", unit: "Single", price: "4" },
];

// Calculate Easter Sunday using the modified Anonymous Gregorian algorithm
function getEasterSunday(year: number): Date {
  const f = Math.floor;
  const G = year % 19;
  const C = f(year / 100);
  const H = (C - f(C / 4) - f((8 * C + 13) / 25) + 19 * G + 15) % 30;
  const I = H - f(H / 28) * (1 - f(29 / (H + 1)) * f((21 - G) / 11));
  const J = (year + f(year / 4) + I + 2 - C + f(C / 4)) % 7;
  const L = I - J;
  const month = 3 + f((L + 40) / 44);
  const day = L + 28 - 31 * f(month / 4);

  return new Date(year, month - 1, day);
}

// Calculate Easter season range (3 weeks before to 2 days before Easter)
function getEasterSeasonRange(year: number): {
  start: { month: number; day: number };
  end: { month: number; day: number };
} {
  const easterDate = getEasterSunday(year);

  const startDate = new Date(easterDate);
  startDate.setDate(startDate.getDate() - 21); // 3 weeks before

  const endDate = new Date(easterDate);
  endDate.setDate(endDate.getDate() - 5); // 5 days before

  return {
    start: { month: startDate.getMonth(), day: startDate.getDate() },
    end: { month: endDate.getMonth(), day: endDate.getDate() },
  };
}

// Seasonal ranges are expressed with 0-indexed months and day numbers.
export const SEASON_RANGES = {
  christmas: { start: { month: 10, day: 15 }, end: { month: 11, day: 20 } }, // Nov 15 - Dec 20
  danceRecital: { start: { month: 3, day: 15 }, end: { month: 5, day: 15 } }, // Apr 15 - Jun 15
  easter: getEasterSeasonRange(new Date().getFullYear()),
  halloween: { start: { month: 9, day: 1 }, end: { month: 9, day: 31 } }, // Oct 1 - Oct 31
  mothersDay: { start: { month: 3, day: 15 }, end: { month: 4, day: 4 } }, // Apr 15 - May 4
  teacherAppreciation: {
    start: { month: 3, day: 15 },
    end: { month: 4, day: 4 },
  }, // Apr 15 - May 4
  thanksgiving: { start: { month: 10, day: 1 }, end: { month: 10, day: 25 } }, // Nov 1 - Nov 25
  valentines: { start: { month: 0, day: 26 }, end: { month: 1, day: 13 } }, // Jan 26 - Feb 13
};
