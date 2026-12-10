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

/** The icon beside every transaction, budget and bill of a category. */
export const categoryIcons: Record<string, LucideIcon> = {
  Housing: House,
  Groceries: ShoppingBasket,
  Dining: Utensils,
  Transport: TrainFront,
  Shopping: ShoppingBag,
  Travel: Plane,
  Bills: Receipt,
  Health: HeartPulse,
  Subscriptions: Repeat,
  Income: ArrowDownLeft,
  Transfers: ArrowLeftRight,
}

/** Every category a transaction can have, spending first. */
export const CATEGORIES = Object.keys(categoryIcons)
