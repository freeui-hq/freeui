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

/** A category's icon, and what else people call it, so that the assistant knows. A word can stand for two. */
type Entry = { icon: LucideIcon; aka?: string }

/*
 * What money is spent on. This is the only list: add a category, rename one or move it here, and
 * the forms, the budgets, the reports and the assistant follow. The type checker finds whatever
 * else names one, such as the sample data.
 */
const spending = {
  Housing: { icon: House, aka: "house, apartment, flat, mortgage" },
  Groceries: {
    icon: ShoppingBasket,
    aka: "grocery, grocery trip, grocery run, food shopping, supermarket, food",
  },
  Dining: {
    icon: Utensils,
    aka: "eating out, eat out, ate out, eaten out, going out, restaurant, restaurants, takeout, take out, takeaway, takeaways, lunch, lunches, dinner, dinners, meals, food",
  },
  Transport: {
    icon: TrainFront,
    aka: "transportation, public transport, commuting, commute, taxi, taxis, getting around",
  },
  Shopping: { icon: ShoppingBag, aka: "clothes, clothing" },
  Travel: {
    icon: Plane,
    aka: "traveling, travelling, trip, trips, vacation, vacations, holiday, flight, flights, fly, flew, hotel, hotels",
  },
  Bills: { icon: Receipt, aka: "utilities, utility" },
  Health: { icon: HeartPulse, aka: "healthcare, medical, doctor, doctors, medicine" },
  Subscriptions: { icon: Repeat, aka: "subscription, subs, streaming" },
} satisfies Record<string, Entry>

/** What is not spending. lib/finance knows these by their names, so they keep them. */
const other = {
  Income: { icon: ArrowDownLeft, aka: "pay, salary, wages, earnings" },
  Transfers: { icon: ArrowLeftRight },
} satisfies Record<string, Entry>

export type Spending = keyof typeof spending
export type Category = Spending | keyof typeof other

export const categories: Record<Category, Entry> = { ...spending, ...other }

/** What money is spent on, in the order the pages list it. */
export const SPENDING = Object.keys(spending) as Spending[]
/** Every category a transaction can have. */
export const CATEGORIES = Object.keys(categories) as Category[]
