import {
  ArrowDownLeft,
  ArrowLeftRight,
  HeartPulse,
  House,
  type LucideIcon,
  Plane,
  ReceiptText,
  Repeat,
  ShoppingBag,
  ShoppingBasket,
  TrainFront,
  Utensils,
} from "lucide-react"

type Entry = {
  icon: LucideIcon
  /** What else people call it, so that the assistant knows. A word can stand for two. */
  aka?: string
  /** What is in the names that banks have for it, so that an import can guess. */
  banks?: string
  /** What it was called before, so that what browsers have kept under that name is still about it. */
  was?: string
}

/*
 * What money is spent on. This is the only list: add a category, rename one or move it here, and
 * the forms, the budgets, the reports and the assistant follow. The type checker finds whatever
 * else names one, such as the sample data. When people have used one that you rename, say so:
 *
 *   "Eating out": { icon: Utensils, was: "Dining" },
 */
const spending = {
  Housing: { icon: House, aka: "house, apartment, flat, mortgage", banks: "rent, mortgage, apartments, lettings, landlord" },
  Groceries: {
    icon: ShoppingBasket,
    aka: "grocery, grocery trip, grocery run, food shopping, supermarket, food",
    banks: "market, supermarket, grocer, grocers, grocery, groceries, foods, butcher",
  },
  Dining: {
    icon: Utensils,
    aka: "eating out, eat out, ate out, eaten out, going out, restaurant, restaurants, takeout, take out, takeaway, takeaways, lunch, lunches, dinner, dinners, meals, food",
    banks: "coffee, espresso, cafe, bakery, restaurant, kitchen, grill, pizza, pizzeria, sushi, burger, burgers, tacos, diner, bistro, bar, pub",
  },
  Transport: {
    icon: TrainFront,
    aka: "transportation, public transport, commuting, commute, taxi, taxis, getting around",
    banks: "transit, metro, rail, railway, train, trains, bus, taxi, cab, cabs, parking, fuel, petrol, gas station, toll",
  },
  Shopping: { icon: ShoppingBag, aka: "clothes, clothing" },
  Travel: {
    icon: Plane,
    aka: "traveling, travelling, trip, trips, vacation, vacations, holiday, flight, flights, fly, flew, hotel, hotels",
    banks: "air, airline, airlines, airways, hotel, hotels, hostel, motel, inn, lodge, resort",
  },
  Bills: {
    icon: ReceiptText,
    aka: "utilities, utility",
    banks: "utilities, electric, electricity, energy, power, water, internet, broadband, fiber, fibre, wireless, mobile, insurance",
  },
  Health: {
    icon: HeartPulse,
    aka: "healthcare, medical, doctor, doctors, medicine",
    banks: "pharmacy, chemist, dental, dentist, doctor, clinic, hospital, medical, optician, fitness, gym",
  },
  Subscriptions: {
    icon: Repeat,
    aka: "subscription, subs, streaming",
    banks: "subscription, membership, streaming, music, tv",
  },
} satisfies Record<string, Entry>

/** What is not spending. lib/finance knows these by their names, so they keep them. */
const other = {
  Income: { icon: ArrowDownLeft, aka: "pay, salary, wages, earnings", banks: "salary, payroll, wages, interest, dividend, pension" },
  Transfers: { icon: ArrowLeftRight, banks: "transfer, payment received, payment thank you" },
} satisfies Record<string, Entry>

export type Spending = keyof typeof spending
export type Category = Spending | keyof typeof other

export const categories: Record<Category, Entry> = { ...spending, ...other }

/** What money is spent on, in the order the pages list it. */
export const SPENDING = Object.keys(spending) as Spending[]
/** Every category a transaction can have. */
export const CATEGORIES = Object.keys(categories) as Category[]

const RENAMED = new Map(CATEGORIES.flatMap((name) => (categories[name].was ? [[categories[name].was, name]] : [])))

/** Reads JSON with categories in it, whatever they were called when it was written. */
export const parseRenamed = (json: string, renamed: Map<string | undefined, string> = RENAMED): unknown =>
  JSON.parse(json, (key, value: unknown) => {
    if (key === "category" && typeof value === "string") return renamed.get(value) ?? value
    if (!renamed.size || typeof value !== "object" || value === null || Array.isArray(value)) return value
    // What each may spend goes by their names.
    return Object.fromEntries(Object.entries(value).map(([name, each]) => [renamed.get(name) ?? name, each]))
  })
