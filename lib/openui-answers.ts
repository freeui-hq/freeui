/** Answers for the demo at /docs/openui, as a model would write them. Between them they use every piece. */
export const openuiAnswers = [
  {
    id: "report",
    ask: "How did November go?",
    text: `root = Page("November in numbers", "Revenue grew 12% and refunds fell to 2.1%.", [stats, trend, split, table, next])
stats = StatCards([revenue, orders, refunds])
revenue = Stat("Revenue", "currency", 48210, 0.124, "vs October", [31000, 33800, 36100, 39900, 42900, 48210])
orders = Stat("Orders", "number", 1284, 0.061, "vs October", [980, 1010, 1105, 1160, 1210, 1284])
refunds = Stat("Refund rate", "percent", 0.021, -0.19, "vs October", [0.034, 0.031, 0.03, 0.027, 0.026, 0.021], "down")
trend = LineChart("Revenue by month", "currency", ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"], [Series("Revenue", [31000, 33800, 36100, 39900, 42900, 48210])])
split = DonutChart("Where it came from", "currency", [Slice("Web", 31900), Slice("Store", 12310), Slice("Phone", 4000)])
table = DataTable("Best sellers", [Col("Product"), Col("Sold", "number"), Col("Revenue", "currency")], [["Oak table", 42, 18900], ["Linen lamp", 118, 9440.5], ["Wool throw", 203, 8120]])
next = Suggestions(["Why did refunds fall?", "Compare with last November"])
`,
  },
  {
    id: "agent",
    ask: "Send the launch email",
    text: `root = Page("Ready to send", "Three steps are done. Sending needs your yes.", [steps, rewrite, ask, plan])
steps = AgentSteps("Launch email", [s1, s2, s3, s4])
s1 = Step("Read the brief", "done", "Launch is Thursday at 9:00.")
s2 = Step("Build the list", "done", "1,240 customers asked to hear about it.")
s3 = Step("Edit the draft", "done")
s4 = Step("Send it", "pending")
rewrite = TextDiff("The opening line", "We are very excited to announce that our new timeline is finally here.", "The new timeline is here. Plan a whole launch on one page.")
ask = ApprovalCard("Send the launch email to 1,240 customers", "high", [Detail("From", "lena@kite.example"), Detail("Subject", "Plan your next launch on one timeline")], "An email cannot be taken back.")
plan = Plan("After it is sent", [PlanStep("Watch replies for a day"), PlanStep("Answer questions about pricing", "The price page changed last week."), PlanStep("Report opens and clicks on Friday")])
`,
  },
  {
    id: "trip",
    ask: "Plan two days in Porto",
    text: `root = Page("Two days in Porto", "One day by the river, one by the sea.", [days, pack, questions, form])
days = Tabs("Days", [Tab("Saturday", [saturday]), Tab("Sunday", [sunday, note])])
saturday = Timeline("By the river", [Event("10:00", "Ribeira", "Walk the quay before it fills up."), Event("13:00", "Lunch at the market"), Event("18:30", "Cross the bridge", "The upper deck has the view.")])
sunday = Timeline("By the sea", [Event("9:30", "Tram to Foz"), Event("12:00", "Lunch on the front"), Event("16:00", "Gardens")])
note = Text("If it rains on Sunday, swap the gardens for the bookshop. It is indoors and five minutes from the tram.")
pack = Checklist("Bring", ["Shoes for steep streets", "A light rain jacket", "Tram fare in coins"])
questions = Accordion([AccordionItem("Is two days enough?", "For the river and the sea, yes. Keep the valley for another trip."), AccordionItem("Do I need a car?", "No. Both days work on foot and by tram.")])
form = Form("Find a hotel", "Search", [TextField("Your name", "text", true), TextField("Nights", "number", true), Select("Area", ["Ribeira", "Cedofeita", "Foz"]), Toggle("Breakfast included", true)])
`,
  },
  {
    id: "budget",
    ask: "Am I over budget?",
    text: `root = Page("Over by $153", "Food and fun went over. Transport came in under.", [budget, chart])
budget = Budget("This month", "November", [Limit("Housing", 2150, 2150), Limit("Food", 600, 742), Limit("Transport", 180, 131), Limit("Fun", 250, 310)])
chart = BarChart("Planned and spent", "currency", ["Food", "Transport", "Fun"], [Series("Planned", [600, 180, 250]), Series("Spent", [742, 131, 310])])
`,
  },
] as const
