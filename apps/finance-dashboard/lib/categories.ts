import {
  ArrowDownLeft,
  ArrowLeftRight,
  HeartPulse,
  House,
  type LucideIcon,
  Plane,
  Receipt,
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
}

/*
 * What money is spent on. This is the only list: add a category, rename one or move it here, and
 * the forms, the budgets, the reports and the assistant follow. The type checker finds whatever
 * else names one, such as the sample data.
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
    icon: Receipt,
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
