/* Expansion Guide — content library: guides, lessons, tools, templates, onboarding questions, samples.
   Site owners: edit lessons (and their videos) here, or override videos in public/data/videos.json. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EGContent = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const TYPES = [
    { id: 'retail', name: 'Retail shop', example: 'Gift shop, boutique, hardware store' },
    { id: 'food', name: 'Food service', example: 'Café, restaurant, bakery, food truck' },
    { id: 'salon', name: 'Salon or spa', example: 'Hair, nails, barbershop, spa' },
    { id: 'service', name: 'Service business', example: 'Cleaning, trades, repair, consulting' },
    { id: 'other', name: 'Something else', example: 'Studio, clinic, online shop' }
  ];
  const TYPE_NAME = { retail: 'Retail', food: 'Food service', salon: 'Salon', service: 'Service business', other: 'Any business' };

  const DECISIONS = [
    { id: 'hire', name: 'Hiring help', q: 'Should I hire, and can I afford it?' },
    { id: 'inventory', name: 'Buying inventory', q: 'How much should I order, and when?' },
    { id: 'customers', name: 'Finding customers', q: 'How do I bring in more of the right customers?' },
    { id: 'space', name: 'More space or another location', q: 'Do I need a bigger space or a second location?' },
    { id: 'unsure', name: 'Figuring out what’s holding me back', q: 'What should I fix first?' }
  ];

  const AREAS = [
    { id: 'hiring', name: 'Hiring and HR' },
    { id: 'inventory', name: 'Inventory and suppliers' },
    { id: 'space', name: 'Space and locations' },
    { id: 'customers', name: 'Customers and sales' },
    { id: 'marketing', name: 'Marketing and campaigns' },
    { id: 'finance', name: 'Finance and cash flow' },
    { id: 'operations', name: 'Operations and team communication' }
  ];

  // ---------- Growth guides ----------
  const GUIDES = [
    {
      id: 'afford-first-employee', area: 'hiring', types: ['retail', 'food', 'salon', 'service'],
      question: 'Can I afford my first employee?',
      short: 'You can afford a hire when the extra sales it makes possible cover its full monthly cost — wages plus employer costs — and your cash can carry the role for two or three months while those sales build. Work out both numbers before you post the job.',
      gather: ['The hourly wage you would pay (check local job posts for the same role)', 'Hours per week the role needs to cover', 'Your employer-cost rate: payroll taxes, workers’ comp, unemployment insurance, benefits', 'Your contribution margin', 'Cash on hand and monthly fixed costs'],
      example: { type: 'retail', text: 'Harbor Street Goods, a gift shop, wants weekend help: 20 hours a week at $20 an hour. With 15% in employer costs, that’s about $1,993 a month. The shop keeps 40 cents of each sales dollar after product costs and card fees, so it needs about $4,983 in extra monthly sales to pay for the role. The owner counted 30 walkouts at the register last month — at a $45 average sale, that’s about $1,350. Catching walkouts alone won’t pay for the role, so the new hours also have to free the owner for ordering and the online store.' },
      mistake: 'Counting only the hourly wage. Payroll taxes, workers’ comp and any benefits add a real share on top, and the first few weeks of training produce little. Use your actual rate from your payroll provider.',
      action: { title: 'Run the hiring numbers with my real wage and hours', nextAction: 'Write down the extra sales I’d need each week to cover the role.', dueDays: 7 },
      related: { calc: 'hiring', lesson: 'afford-first-employee', templates: ['new-hire-checklist'], tools: ['scheduling', 'bookkeeping'] }
    },
    {
      id: 'part-time-vs-full-time', area: 'hiring', types: ['food', 'retail'],
      question: 'Part-time or full-time: which should I hire first?',
      short: 'Start part-time unless the work clearly fills a full shift every day. Part-time costs less, fits your busy hours and is easier to adjust. Full-time makes sense when the role covers a full shift daily, or when benefits help you keep a skill that is hard to find.',
      gather: ['Your truly busy hours for two weeks, by day and hour', 'The wage for each option', 'Any benefits you would offer a full-time hire', 'The sales each option needs to break even'],
      example: { type: 'food', text: 'Corner Table Café compared a 20-hour barista for weekend mornings with a 38-hour barista for every morning. At $17 an hour and 12% employer costs, the part-time role costs about $1,650 a month and the full-time role about $3,135 before benefits. With a 62% contribution margin, part-time needs about $2,662 in extra monthly sales; full-time needs about $5,057. The owner already covered weekday mornings, so part-time did the job.' },
      mistake: 'Hiring full-time to cover a few busy hours. You pay for the quiet hours too.',
      action: { title: 'Mark my truly busy hours for two weeks', nextAction: 'Fill in the weekly staffing planner each evening.', dueDays: 14 },
      related: { calc: 'hiring', templates: ['staffing-planner'], tools: ['scheduling'] }
    },
    {
      id: 'which-role', area: 'hiring', types: ['salon', 'service', 'retail'],
      question: 'Which role should I fill first, and how do I hire well?',
      short: 'Hire for the work that frees your most valuable hours. If you spend busy hours on tasks someone could learn in a week, hire for those first. Then write a job description that lists the real tasks, test candidates on them, and check references.',
      gather: ['A one-week log of your hours by task', 'Which tasks happen during your busiest hours', 'What an hour of your own best work earns', 'The local pay range for the role'],
      example: { type: 'salon', text: 'Willow & Ash Salon’s owner logged one week: 14 hours of booking calls, shampooing, laundry and restocking, much of it on Fridays and Saturdays, when her chair earns about $95 an hour. A part-time assistant at $16 an hour took those tasks. The job post listed the six tasks, the Friday–Saturday schedule and the pay range. Each finalist worked a short paid trial shift before an offer.' },
      extra: ['Job description outline: the title; one sentence on why the role exists; five to seven tasks and how often they happen; the schedule; the pay range; what good work looks like after 90 days.', 'Interviews: ask for real examples (“Tell me about a time a customer was upset”) and use a short paid trial task. Call two references and ask whether they would hire the person again.'],
      mistake: 'Hiring a copy of yourself. Your first hire should cover what pulls you away from revenue, not duplicate your strongest skill.',
      action: { title: 'Log my hours by task for one week', nextAction: 'Circle anything someone else could learn in a week.', dueDays: 7 },
      related: { calc: 'hiring', templates: ['new-hire-checklist'], tools: ['documents'] }
    },
    {
      id: 'onboard-team', area: 'hiring', types: ['service', 'food', 'salon'],
      question: 'How do I onboard and manage a growing team?',
      short: 'Plan the first week before the person starts: paperwork, the five tasks they learn first, who they shadow, and check-ins on day 5 and day 30. As the team grows, post the schedule two weeks ahead, give every recurring task one owner, and hold a 15-minute weekly huddle.',
      gather: ['The hiring paperwork required where you operate (tax forms, work-eligibility checks)', 'The tasks a new hire needs in week one', 'Your busiest days, for scheduling', 'Who will train them'],
      example: { type: 'service', text: 'Brightline Home Services added two cleaners in one month. The first learned on the job and quit after three weeks. For the second, the owner prepared a checklist: day 1 for paperwork and supplies, days 2–4 shadowing on three home types, day 5 solo with a check-in call. Callbacks for missed spots fell, and the new cleaner was fully booked by week three.' },
      mistake: 'Treating onboarding as paperwork only. People leave early when they don’t know what good work looks like or who to ask.',
      action: { title: 'Fill in the new-hire checklist for my next hire', nextAction: 'Write the first five tasks they will learn and who trains each.', dueDays: 7 },
      related: { lesson: 'onboarding-first-week', templates: ['new-hire-checklist', 'staffing-planner'], tools: ['scheduling', 'communication'] }
    },
    {
      id: 'order-busy-month', area: 'inventory', types: ['retail', 'food'],
      question: 'How much should I order before a busy month?',
      short: 'Order when the stock you can count on (on hand plus on order) falls to your reorder point: the sales you expect during your supplier’s lead time, plus a safety cushion. Order enough to cover your target days once it arrives. For a busy month, use the busy-month sales rate, not your yearly average.',
      gather: ['Average units sold per day — last year’s busy month if you have it', 'Supplier lead time in days', 'Units on hand and already on order', 'Safety stock', 'Cost per unit and the cash you have'],
      example: { type: 'retail', text: 'Harbor Street Goods sells about 12 holiday candles a day most of the year and 18 a day in December. The supplier needs 14 days. With 40 candles of safety stock, the December reorder point is 18 × 14 + 40 = 292. The shop has 260 on hand and none on order, so it is time to order. To cover 30 days once the order lands, it should order 572 candles — about $5,148 at $9 each.' },
      mistake: 'Ordering the whole season at once on gut feel. Big early orders tie up cash in stock that may not sell. Split it into two deliveries if your supplier allows.',
      action: { title: 'Run the inventory numbers for my top seller', nextAction: 'Use last year’s busy-month sales rate and my supplier’s real lead time.', dueDays: 5 },
      related: { calc: 'inventory', lesson: 'busy-month-inventory', templates: ['inventory-reorder'], tools: ['inventory'] }
    },
    {
      id: 'slow-movers', area: 'inventory', types: ['retail', 'food', 'salon'],
      question: 'Which products are tying up my cash?',
      short: 'Divide units on hand by average daily sales to get days of supply for each item. Anything with far more days than your reorder cycle is tying up cash. Sell it down, bundle it, or stop reordering it before you buy more — and ask suppliers for smaller minimums.',
      gather: ['Units on hand for each item', 'Units sold in the last 60–90 days', 'Cost per unit', 'Supplier minimum orders and payment terms'],
      example: { type: 'retail', text: 'Harbor Street Goods found 14 items with more than 120 days of supply, about $6,300 at cost. The owner bundled three into gift sets, marked down five and dropped four from future orders. That freed cash for the holiday candle order without touching reserves. A café can do the same with syrups and packaged goods: a flavor that sells two bottles a month doesn’t need a full case on the shelf.' },
      mistake: 'Judging products by sales dollars alone. An expensive item that sells once a quarter can tie up more cash than a cheap best seller.',
      action: { title: 'List every item with more than 90 days of supply', nextAction: 'Decide for each: sell down, bundle, or stop reordering.', dueDays: 7 },
      related: { calc: 'inventory', lesson: 'slow-stock', templates: ['inventory-reorder'], tools: ['inventory'] }
    },
    {
      id: 'busy-vs-space', area: 'space', types: ['salon', 'food', 'service'],
      question: 'Is space really my bottleneck?',
      short: 'Space is the bottleneck only when your busy hours are full and your quieter hours are nearly full too. If busy hours are booked but some days still have openings, move demand into those days or extend hours before you take on more rent.',
      gather: ['Bookings or sales by day and hour for two to four weeks', 'How much you can serve per hour (chairs, tables, staff)', 'Customers turned away, and when', 'Current rent and what a bigger space would cost'],
      example: { type: 'salon', text: 'Willow & Ash Salon’s busiest hours are already fully booked, but Tuesday and Wednesday still have openings — across the week the salon is 84% booked. Before taking on another lease, the owner offered 20 regulars a Tuesday or Wednesday slot with a small product sample. Eleven accepted, which opened Saturday slots for new clients with no new rent.' },
      mistake: 'Measuring busyness only at peak. A salon can feel slammed every Saturday and still be half empty on Tuesday.',
      action: { title: 'Offer 20 regulars a quieter-day slot', nextAction: 'Track how many accept the switch over the next two weeks.', dueDays: 14 },
      related: { calc: 'space', lesson: 'extend-hours-or-lease', templates: ['location-comparison', 'staffing-planner'], tools: ['scheduling'] }
    },
    {
      id: 'bigger-lease', area: 'space', types: ['food', 'retail', 'salon'],
      question: 'Should I sign a bigger lease?',
      short: 'Sign only if your current space is the real limit and the sales needed to cover the new costs are believable. Work out the extra monthly sales needed (new recurring costs ÷ contribution margin), keep the upfront cash separate, and make sure you can carry both while the new sales build.',
      gather: ['Extra rent, utilities and staffing per month', 'One-time costs: deposit, build-out, equipment, moving, signage, permits', 'Your contribution margin', 'Cash on hand', 'Lease length and any personal guarantee'],
      example: { type: 'food', text: 'Corner Table Café looked at a space with 30 more seats: $2,800 more rent, $600 more utilities and $3,200 more staffing each month — $6,600 in new recurring costs. At a 62% margin the café would need about $10,645 more in monthly sales just to break even on the move, before earning back $38,000 in build-out and moving. With less than a month of cash, the owner chose to fix cash first and revisit the lease in six months.' },
      mistake: 'Estimating the move from the rent alone. Build-out, permits, equipment and sales lost during the move can cost more than the rent increase. Get written quotes.',
      action: { title: 'Compare my options in the location worksheet', nextAction: 'Fill in rent, staffing, setup and moving costs for each option.', dueDays: 14 },
      related: { calc: 'space', lesson: 'extend-hours-or-lease', templates: ['location-comparison'], tools: ['documents'] }
    },
    {
      id: 'customer-sources', area: 'customers', types: ['service', 'salon', 'retail', 'food'],
      question: 'Where do my customers come from, and how do I track leads?',
      short: 'Ask every new customer how they found you and record it in one place. After a month you’ll know which two or three sources bring most of your customers — and which inquiries you lose because nobody followed up.',
      gather: ['New customers per month', 'The source for each: referral, Google or maps, social, walk-by, ads', 'Inquiries that didn’t buy, and why', 'How fast you answer inquiries'],
      example: { type: 'service', text: 'Brightline Home Services added a “How did you hear about us?” field to its quote form and logged phone inquiries in a shared sheet. After six weeks: 46% referrals, 31% Google Maps, 12% a neighborhood app, 11% other. Inquiries answered within an hour turned into jobs about twice as often as next-day replies, so the owner set up an automatic text reply for calls missed during jobs.' },
      extra: ['To convert more inquiries: answer fast, give a clear price range on the first reply, and follow up once two days later if you haven’t heard back.'],
      mistake: 'Relying on memory. It’s easy to credit the channel you spend the most time or money on.',
      action: { title: 'Ask the next 20 customers how they found me', nextAction: 'Keep a tally by the register or in booking notes.', dueDays: 14 },
      related: { calc: 'marketing', tools: ['crm'], templates: ['campaign-tracker'] }
    },
    {
      id: 'repeat-referrals', area: 'customers', types: ['salon', 'retail', 'food', 'service'],
      question: 'How do I win more repeat business and referrals?',
      short: 'Keeping a customer is often cheaper than finding a new one. Make the next visit easy — book it before they leave or remind them at the right time — follow up after a first purchase, and ask happy customers for a referral directly, with a reason to share.',
      gather: ['Share of customers who return within 90 days', 'Average time between visits', 'How you remind customers today', 'Where referrals come from now'],
      example: { type: 'salon', text: 'At Willow & Ash, 38% of new clients rebooked before leaving when the stylist offered a specific date, against 15% who were told to call later. The salon made pre-booking part of checkout and sends a reminder text at five weeks. Referral cards with a discount for both people bring in about ten new clients a month.' },
      mistake: 'Sending discounts to everyone. Regulars who would come anyway don’t need them. Start with pre-booking and reminders.',
      action: { title: 'Offer every customer a specific next date this week', nextAction: 'Ask before they leave; note how many say yes.', dueDays: 7 },
      related: { calc: 'marketing', tools: ['email', 'crm'] }
    },
    {
      id: 'test-budget', area: 'marketing', types: ['food', 'retail', 'service', 'salon'],
      question: 'How much should I spend to test a marketing channel?',
      short: 'Pick one audience and one channel, set a budget you could lose without hurting payroll, and decide in advance how many customers would make it worth repeating. Make the test big enough to bring 10–20 customers, so the result isn’t luck.',
      gather: ['Average order and contribution margin', 'Room to serve new customers at the times the campaign brings them', 'Results from anything you’ve tried before', 'A way to trace customers: a code, a landing page, or asking'],
      example: { type: 'food', text: 'Corner Table Café wanted more weekday lunch customers from nearby offices. It compared a $300 flyer drop with a free sample tray against $300 in local social ads, each with its own code. At a $14 average order and 62% margin, each first purchase keeps $8.68, so each $300 test needs 35 orders to break even on first visits. The owner put both tests on a simple campaign calendar with the date each would be judged.' },
      extra: ['Campaign calendar: run one test at a time. For each, write the audience, channel, code, start and end dates, and the date you’ll decide.'],
      mistake: 'Running three channels at once with no tracking. You spend the budget and learn nothing.',
      action: { title: 'Find my break-even for one marketing test', nextAction: 'Run the marketing numbers and write down the sales needed.', dueDays: 7 },
      related: { calc: 'marketing', lesson: 'marketing-test', templates: ['campaign-tracker'], tools: ['email'] }
    },
    {
      id: 'campaign-payoff', area: 'marketing', types: ['retail', 'food', 'salon', 'service'],
      question: 'Did that campaign earn enough to run again?',
      short: 'Judge actual results, not estimates: customers you can trace, their sales, your margin on those sales, and the full campaign cost. Run it again if contribution after spend is positive — or if repeat visits will clearly make it positive.',
      gather: ['Full campaign cost: ads, printing, discounts', 'Customers traced to it', 'Their first-purchase sales', 'How many came back within 60–90 days'],
      example: { type: 'retail', text: 'Harbor Street Goods spent $800 on a holiday email and social campaign. It traced 41 orders averaging $52 — $2,132 in sales. At a 40% margin that is $852.80 of contribution, $52.80 more than the campaign cost on first purchases alone. Twelve of those customers bought again within 60 days, so the owner ran it again with a better offer.' },
      mistake: 'Counting every sale during the campaign as caused by it. Compare with the same weeks last year, or count only customers you can trace.',
      action: { title: 'Enter my last campaign’s actual results', nextAction: 'Use the actual-results fields in the marketing calculator.', dueDays: 7 },
      related: { calc: 'marketing', lesson: 'campaign-payoff', templates: ['campaign-tracker'], tools: ['email'] }
    },
    {
      id: 'margin-breakeven', area: 'finance', types: ['service', 'retail', 'food', 'salon'],
      question: 'What is my real margin, and what is my break-even?',
      short: 'Gross margin is sales minus the direct cost of what you sold. Contribution margin also subtracts the other costs that rise with each sale, such as card fees, commissions and packaging. Break-even sales = monthly fixed costs ÷ contribution margin.',
      gather: ['Last three months of sales', 'Cost of goods, ingredients or materials', 'Card fees, commissions, packaging and delivery per sale', 'Fixed costs: rent, scheduled pay, insurance, software, loan payments'],
      example: { type: 'service', text: 'Brightline Home Services billed $38,000 last month. Supplies, fuel and per-job crew pay came to $15,960, leaving $22,040 — a 58% contribution margin. Fixed costs (office rent, insurance, vehicles, the owner’s salary, software) were $12,800. Break-even: $12,800 ÷ 0.58 ≈ $22,069 in monthly sales. Everything above that is profit.' },
      mistake: 'Using gross margin to judge new costs. If card fees and commissions rise with every sale and you leave them out, you overestimate what each sale covers.',
      action: { title: 'Calculate my contribution margin from last month', nextAction: 'Sales minus per-sale costs, divided by sales. Update it in my answers.', dueDays: 7 },
      related: { lesson: 'contribution-margin', calc: 'hiring', tools: ['bookkeeping'] }
    },
    {
      id: 'cash-reserve', area: 'finance', types: ['food', 'retail', 'salon', 'service'],
      question: 'How much cash should I keep before I grow?',
      short: 'Keep enough to cover your fixed costs through a slow stretch, plus the expansion’s upfront cost, plus a few months of its new monthly costs. Many owners aim for about three months of fixed costs before a big step. If you’re below one month, build that first.',
      gather: ['Cash you could actually use', 'Monthly fixed costs', 'Monthly cash in and out', 'The expansion’s upfront and monthly cost', 'Seasonal dips from last year'],
      example: { type: 'food', text: 'Corner Table Café has $9,800 in cash against $30,500 a month in fixed costs — about ten days’ worth. A weekend brunch shift would add $2,400 a month in staff before brunch sales built up. The owner set up an automatic $500 weekly transfer to a reserve account and pushed the brunch test back eight weeks.' },
      mistake: 'Counting this week’s deposits as reserves. Money already owed for payroll, sales tax and supplier bills isn’t available cash.',
      action: { title: 'Run my cash runway with the expansion included', nextAction: 'Enter the upfront cost and any new monthly cost.', dueDays: 7 },
      related: { calc: 'runway', lesson: 'cash-flow', tools: ['bookkeeping'] }
    },
    {
      id: 'write-process', area: 'operations', types: ['salon', 'food', 'retail', 'service'],
      question: 'How do I write down a process so someone else can run it?',
      short: 'Pick one task that happens every day and goes wrong when you’re not there. Have the person who does it best walk through it while someone writes each step as a checklist. Name one owner, keep it to one page, and update it the first time someone gets stuck.',
      gather: ['Tasks that break when you’re away', 'Who does each one best', 'Where the team will find checklists: a binder, a shared folder or an app'],
      example: { type: 'salon', text: 'Willow & Ash wrote a 14-step opening checklist, from unlocking the door to greeting the first client, including the color-bar check that kept getting missed. The front-desk lead owns it and updates it when something changes. It’s taped inside the supply-room door and saved in the shared folder.' },
      mistake: 'Writing a manual nobody reads. One page, in the order the work happens, beats twenty pages written from memory.',
      action: { title: 'Write a one-page opening or closing checklist', nextAction: 'Walk through it with the person who does it best.', dueDays: 7 },
      related: { lesson: 'first-process', tools: ['documents'] }
    },
    {
      id: 'handoffs-tools', area: 'operations', types: ['service', 'retail', 'food', 'salon'],
      question: 'How do we stop dropping handoffs, and which tools do we need?',
      short: 'Most dropped handoffs happen when a task has no single owner, or the next person can’t see where it stands. Give every recurring task one owner, keep work in one shared place, and add an app only when a shared spreadsheet and a group chat stop working.',
      gather: ['Recent handoffs that went wrong, and why', 'How many people need to see each task', 'What you already pay for (Google Workspace, Microsoft 365)'],
      example: { type: 'service', text: 'Brightline’s quotes lived in the owner’s texts, so jobs got double-booked. With four people, a shared spreadsheet (job, owner, status, next step, date) and one group chat fixed most of it. At eight people and three crews, they moved jobs to a simple board tool with one card per job.' },
      mistake: 'Buying software to fix an ownership problem. If nobody owns a task, a new app just moves the confusion.',
      action: { title: 'List my five most-dropped handoffs', nextAction: 'Write one owner next to each.', dueDays: 7 },
      related: { tools: ['communication', 'projects', 'documents'] }
    }
  ];

  // ---------- Video library: lessons ----------
  // video: verified YouTube videos (title and channel checked). length only when verified.
  const LESSONS = [
    {
      id: 'busy-month-inventory', title: 'How Much Inventory Should You Purchase?', topic: 'inventory', types: ['retail', 'food'], decision: 'inventory',
      video: { id: 'fLq-mUSBbf8', title: 'How inventory reorder points work', creator: 'Netstock', length: null },
      minutes: 4,
      takeaways: ['Use your busy-month sales rate, not your yearly average.', 'Reorder point = sales during the supplier’s lead time + safety stock.', 'Order quantity = what covers your target days once the order arrives.'],
      body: ['A busy month breaks the usual reorder rhythm because you sell faster while the supplier takes just as long. Start with the sales rate you expect in the busy month — last year’s numbers for the same weeks are the best guide.', 'Multiply that daily rate by your supplier’s lead time. That’s what you’ll sell while you wait. Add safety stock — a cushion you never plan to sell into — and you have your reorder point. When the stock you can count on (on hand plus on order) reaches it, order.', 'How much? Enough to cover your target days after the order lands, plus the safety stock, minus what you already have or have ordered. Example: 18 candles a day, 14-day lead time, 40 safety stock, 260 on hand. Reorder point: 292, so order now. Target level for 30 days of coverage: 18 × 44 + 40 = 832. Order 832 − 260 = 572 candles, about $5,148 at $9 each.', 'Before you send the order, check what it does to your cash. If it’s a large share, ask for two deliveries or 30-day terms.'],
      next: { label: 'Open the inventory calculator with these numbers', type: 'calc', id: 'inventory', preset: { current: { daily: 12, lead: 14, safety: 40, stock: 260, onOrder: 0, coverage: 30, unitCost: 9 }, overrides: { daily: 18 } } }
    },
    {
      id: 'afford-first-employee', title: 'When Should You Hire Your Next Employee?', topic: 'hiring', types: ['retail', 'food', 'salon', 'service'], decision: 'hire',
      video: null, minutes: 5,
      takeaways: ['Monthly cost = wage × hours × 52 ÷ 12, plus employer costs.', 'Sales needed = monthly cost ÷ contribution margin.', 'Check that your cash can carry the role for a few months while sales build.'],
      body: ['Start with the full monthly cost. Hourly wage times hours per week gives weekly wages. Multiply by 52 and divide by 12 for a month — not by 4, which undercounts. Then add employer costs: payroll taxes, workers’ comp, unemployment insurance and any benefits.', 'At $20 an hour for 20 hours a week, weekly wages are $400 and monthly wages about $1,733. With 15% employer costs, the role costs about $1,993 a month.', 'Next, the sales it takes to pay for that. Only part of each extra sale is yours to spend — the rest covers product and other per-sale costs. At a 40% contribution margin, $1,993 ÷ 0.40 ≈ $4,983 in extra monthly sales.', 'Ask two questions before you commit. Will the new hours land where customers wait or leave today? And can your cash carry about three months of the role while those sales build? If either answer is no, start with fewer hours.'],
      next: { label: 'Open the hiring calculator with these numbers', type: 'calc', id: 'hiring', preset: { current: { wage: 20, hours: 0, burden: 15, margin: 40 }, overrides: { hours: 20 } } }
    },
    {
      id: 'break-even', title: 'How much do I need to sell to break even?', topic: 'finance', types: ['retail', 'food', 'salon', 'service'], decision: 'finance',
      video: { id: 'r8BIz5I-aDc', title: 'Break even analysis', creator: 'The Finance Storyteller', length: null },
      minutes: 3,
      takeaways: ['Break-even sales = fixed costs ÷ contribution margin.', 'Every new fixed cost raises your break-even.', 'Know your break-even before you sign a lease or add a role.'],
      body: ['Your break-even is the sales level where you cover every cost and profit is zero. Below it you lose money; above it each sale adds profit.', 'The quick version: monthly fixed costs divided by contribution margin. A business with $12,800 in fixed costs and a 58% margin breaks even at about $22,069 in monthly sales.', 'The same math answers expansion questions. A bigger space that adds $4,250 a month in rent, utilities and staffing, at a 55% margin, needs about $7,727 more in monthly sales before it pays for itself — and that’s before you earn back the setup cost.'],
      next: { label: 'See break-even for extra hours vs. a bigger space', type: 'calc', id: 'space', preset: { current: { rent: 0, utilities: 150, staffing: 1400, setup: 500, margin: 55 }, overrides: { rent: 2400, utilities: 450, setup: 22000 } } }
    },
    {
      id: 'contribution-margin', title: 'What is contribution margin, and why does every calculator ask for it?', topic: 'finance', types: ['retail', 'food', 'salon', 'service'], decision: 'finance',
      video: { id: 'CN7dJSmnWAM', title: 'Contribution Margin explained', creator: 'The Finance Storyteller', length: null },
      minutes: 3,
      takeaways: ['Contribution margin = sales minus the costs that rise with each sale.', 'It tells you how much of each extra sale is available to pay for new costs.', 'A lower margin means you need more sales to cover the same hire or lease.'],
      body: ['Some costs rise with every sale: product, ingredients, supplies, card fees, commissions. Others stay put: rent, insurance, scheduled pay. Contribution margin is what’s left of each sales dollar after the first kind.', 'If a shop keeps 40 cents of each dollar, a $1,993 monthly hire needs $4,983 in extra sales. At a 60% margin the same hire needs only $3,322. That’s why every calculator here asks for it.', 'To find yours: take a month’s sales, subtract the per-sale costs, and divide by sales. Your profit-and-loss statement’s gross profit is a close start; then subtract card fees and commissions.'],
      next: { label: 'See how margin changes the sales a hire needs', type: 'calc', id: 'hiring', preset: { current: { wage: 20, hours: 0, burden: 15, margin: 40 }, overrides: { hours: 20, margin: 60 } } }
    },
    {
      id: 'gross-vs-contribution', title: 'Gross margin or contribution margin: which should I use?', topic: 'finance', types: ['retail', 'food'], decision: 'finance',
      video: { id: 'jgPbiq9fQrM', title: 'Gross Margin vs Contribution Margin Formula', creator: 'Edspira', length: null },
      minutes: 3,
      takeaways: ['Gross margin subtracts the cost of what you sold.', 'Contribution margin also subtracts other per-sale costs like card fees and commissions.', 'Use contribution margin when you judge a new cost or a campaign.'],
      body: ['Gross margin is on your profit-and-loss statement: sales minus cost of goods sold. It’s useful for comparing products.', 'Contribution margin goes one step further. It also subtracts the costs that rise with each sale but sit lower on the statement — card processing fees, sales commissions, packaging, delivery.', 'For decisions about new costs — a hire, a lease, a campaign — use contribution margin. Using gross margin overstates what each extra sale can pay for.'],
      next: { label: 'Try it in the marketing calculator', type: 'calc', id: 'marketing', preset: { current: { spend: 300, leads: 80, conv: 45, aov: 14, margin: 62 }, overrides: { margin: 68 } } }
    },
    {
      id: 'cash-flow', title: 'Why profitable businesses still run short of cash', topic: 'finance', types: ['retail', 'food', 'salon', 'service'], decision: 'finance',
      video: { id: 'rKUFxT_r8fs', title: 'Small Business Cash Flow Explained', creator: 'Insight Financial Group', length: '4:58' },
      minutes: 3,
      takeaways: ['Profit and cash move at different times.', 'Inventory, slow-paying customers and loan payments use cash without showing as expenses.', 'Check runway before any expansion that costs money upfront.'],
      body: ['A month can show a profit while the bank balance falls. You may have paid for inventory you haven’t sold, waited on customers who pay late, or made loan payments that don’t appear as expenses.', 'That’s why this site asks for cash on hand separately from profit. A business making $3,000 a month with ten days of fixed costs in the bank is one slow month from trouble.', 'Before an expansion, add its upfront cost and any new monthly costs to the runway calculator. If cash keeps growing, you have room. If it runs down, you’ll see roughly when.'],
      next: { label: 'Open the cash runway calculator', type: 'calc', id: 'runway', preset: { current: { cash: 9800, inflows: 54000, outflows: 51020, expense: 0, addedMonthly: 0 }, overrides: { expense: 3000, addedMonthly: 2400 } } }
    },
    {
      id: 'onboarding-first-week', title: 'Your new hire’s first week', topic: 'hiring', types: ['retail', 'food', 'salon', 'service'], decision: 'hire',
      video: { id: 'AbnkdTkjUX8', title: 'Tips to onboard your first employee', creator: 'ADP', length: null },
      minutes: 3,
      takeaways: ['Have paperwork, tools and a schedule ready before day one.', 'Teach five core tasks first, with someone to shadow.', 'Check in on day 5 and day 30.'],
      body: ['The first week decides whether a new hire feels capable or lost. Prepare before they arrive: the required paperwork for where you operate, a uniform or tools if needed, logins, and their first two weeks of shifts.', 'Pick the five tasks they’ll do most often and teach those first, one at a time, with a person to shadow. Leave the rare tasks for later.', 'Put two check-ins on your calendar: day 5 (“What’s confusing?”) and day 30 (“What does good look like, and are we there?”). Use the new-hire checklist so nothing gets missed.'],
      next: { label: 'Open the new-hire checklist', type: 'template', id: 'new-hire-checklist' }
    },
    {
      id: 'extend-hours-or-lease', title: 'Is Your Business Ready for a Second Location?', topic: 'space', types: ['salon', 'food', 'service'], decision: 'space',
      video: null, minutes: 5,
      takeaways: ['Check whether quieter hours still have openings before you pay for more space.', 'Compare the extra sales each option needs and the upfront cash separately.', 'Longer hours are usually the smaller, reversible test.'],
      body: ['Your busiest hours are already fully booked, but Tuesday and Wednesday still have openings. That pattern means demand is the issue at certain times, not space. Before you take on another lease, try moving some appointments into those quieter days, and track how many customers accept the switch over two weeks.', 'If the quiet days fill up too, compare two ways to add capacity. Extending hours at your current location adds staffing and a little in utilities but no rent. A bigger space adds rent, utilities and often staffing, plus deposit, build-out and moving.', 'For each option, divide the new monthly costs by your contribution margin to get the extra sales needed. Keep the upfront cash separate — you pay it before any new sales arrive.', 'Example: extending hours costs $1,770 a month ($1,650 staffing, $120 utilities) and needs about $3,218 in extra sales. A bigger space adds $4,630 a month and needs about $8,418, plus $24,000 upfront. Unless the bigger space unlocks clearly more sales, start with the hours.'],
      next: { label: 'Compare both options in the space calculator', type: 'calc', id: 'space', preset: { current: { rent: 0, utilities: 120, staffing: 1650, setup: 300, margin: 55 }, overrides: { rent: 2600, utilities: 380, staffing: 1650, setup: 24000 } } }
    },
    {
      id: 'marketing-test', title: 'How to Build a Profitable Marketing Campaign', topic: 'marketing', types: ['food', 'retail', 'service', 'salon'], decision: 'customers',
      video: null, minutes: 4,
      takeaways: ['One audience, one channel, one tracking method.', 'Know your break-even number of sales before you spend.', 'Decide in advance what result means “run it again.”'],
      body: ['Pick the customers you want more of — say, weekday lunch customers from nearby offices — and one way to reach them. Give the test its own code or landing page so you can count who it brings.', 'Work out the break-even before spending. At a $14 average order and a 62% margin, each first purchase leaves $8.68, so a $300 test needs 35 orders to pay for itself on first visits.', 'Write down your rule before the test starts: for example, “Run it again if it brings at least 35 traced customers, or 25 and half of them come back within a month.” Then judge the actual numbers, not your impression.'],
      next: { label: 'Open the marketing calculator with these numbers', type: 'calc', id: 'marketing', preset: { current: { spend: 300, leads: 80, conv: 45, aov: 14, margin: 62 }, overrides: { spend: 300, leads: 90 } } }
    },
    {
      id: 'campaign-payoff', title: 'Did your campaign pay off?', topic: 'marketing', types: ['retail', 'food', 'salon', 'service'], decision: 'customers',
      video: null, minutes: 4,
      takeaways: ['Use traced customers and their actual sales.', 'Contribution after spend = sales × margin − campaign cost.', 'Repeat visits can make a break-even campaign worth running again.'],
      body: ['Estimates help you plan; actual results tell you whether to repeat. After a campaign, gather four numbers: what it cost in total, how many customers you can trace to it, what they spent, and your contribution margin.', 'Example: $800 spent, 41 traced orders averaging $52, a 40% margin. Sales: $2,132. Contribution: $852.80. After the campaign cost: $52.80. It paid for itself on first purchases — barely.', 'Then look at what happened next. If 12 of those 41 customers bought again within 60 days, the campaign was worth more than its first-purchase math shows.'],
      next: { label: 'Enter actual results in the marketing calculator', type: 'calc', id: 'marketing', preset: { current: { spend: 800, leads: 300, conv: 12, aov: 52, margin: 40, actualCustomers: 41, actualRevenue: 2132 }, overrides: {} } }
    },
    {
      id: 'first-process', title: 'Write your first process checklist in 30 minutes', topic: 'operations', types: ['salon', 'food', 'retail', 'service'], decision: 'operations',
      video: null, minutes: 3,
      takeaways: ['Start with a daily task that breaks when you’re away.', 'Write it while someone does it, in the order it happens.', 'One owner keeps it current.'],
      body: ['Choose one routine — opening, closing, or handling a refund. Ask the person who does it best to do it while you write each step as a short line: “Turn on the color-bar lights and check stock levels.”', 'Keep it to one page. Mark the two or three steps that cause the most trouble when missed. Put the checklist where the work happens and in your shared folder.', 'Name one owner. The first time someone gets stuck, they fix the checklist that day.'],
      next: { label: 'Add “Write the opening checklist” to my plan', type: 'task', title: 'Write the opening checklist', nextAction: 'Walk through it with the person who does it best.', dueDays: 7 }
    },
    {
      id: 'slow-stock', title: 'Spot slow-moving stock before you reorder', topic: 'inventory', types: ['retail', 'food', 'salon'], decision: 'inventory',
      video: null, minutes: 3,
      takeaways: ['Days of supply = units on hand ÷ average daily sales.', 'Items with far more days than your reorder cycle tie up cash.', 'Sell down, bundle or stop reordering before your next order.'],
      body: ['Before your next big order, look for stock that isn’t moving. For each item, divide units on hand by average daily sales. That’s how many days it would take to sell what you have.', 'If you reorder monthly and an item has 150 days of supply, you’re holding five months of cash in it. Sort the list by days of supply and look at the top 10.', 'For each slow item choose one move: put it in a bundle, mark it down, return it if the supplier allows, or stop reordering. Use the freed cash for the products that sell.'],
      next: { label: 'Open the inventory reorder sheet', type: 'template', id: 'inventory-reorder' }
    },
    {
      id: 'revenue-without-expenses', title: 'How to Increase Revenue Without Increasing Expenses', topic: 'finance', types: ['retail', 'food', 'salon', 'service'], decision: 'finance',
      video: null, minutes: 4,
      takeaways: ['A price increase goes straight to profit if customers stay.', 'Fill quiet hours before adding space or staff.', 'Sell more to the customers you already have.'],
      body: ['Start with price. If your costs went up and your prices didn’t, you’re paying for it. A 3% increase on $40,000 of monthly sales adds $1,200 — and almost all of it is profit. Test it on a few products or services first and watch whether customers stay.', 'Next, fill the hours you already pay for. If Saturdays are full and Tuesdays are half empty, a Tuesday offer for regulars uses staff and space you already have.', 'Then add to each visit. A bundle, an add-on service, or a “most people also get” suggestion raises the average sale without new customers.', 'Last, bring people back. A reminder at the right time is cheaper than an ad. Track one number for each move — average sale, quiet-day bookings or repeat visits — for four weeks.'],
      next: { label: 'Try the price change calculator', type: 'tool', id: 'pricing' }
    },
    {
      id: 'repeat-customers', title: 'How to Turn First-Time Customers Into Repeat Customers', topic: 'customers', types: ['salon', 'retail', 'food', 'service'], decision: 'customers',
      video: null, minutes: 4,
      takeaways: ['Book or plan the next visit before they leave.', 'Follow up once, at the moment they’re likely to need you again.', 'Measure your repeat rate every month.'],
      body: ['The second visit is the hardest. Make it easy: offer a specific next date at checkout, or a reason to come back within a few weeks.', 'Follow up once, at the right time — five weeks after a haircut, two weeks after a first purchase, a month after a service call. A short, personal message beats a discount.', 'Reward loyalty simply. A punch card or “every fifth visit” works because people understand it at a glance. Skip programs that need an app nobody downloads.', 'Track one number: the share of first-time customers who return within 90 days. If 100 customers each come back twice a year at $40 with a 50% margin, those return visits are worth $4,000 a year in contribution.'],
      next: { label: 'Open the customer retention calculator', type: 'tool', id: 'retention' }
    },
    {
      id: 'automate-operations', title: 'How to Automate Your Daily Operations', topic: 'operations', types: ['retail', 'food', 'salon', 'service'], decision: 'operations',
      video: null, minutes: 4,
      takeaways: ['Automate the tasks you repeat every day or week.', 'Start with reminders, confirmations and alerts.', 'Compare the time saved with the tool’s monthly cost.'],
      body: ['List the tasks you do every day or week that follow the same steps: appointment reminders, invoice follow-ups, low-stock alerts, new-customer welcomes, posting the schedule.', 'Start with one. Booking and payment tools often handle reminders and confirmations already — turn those on before buying anything new.', 'For tasks that cross apps, connector tools such as Zapier, Make or n8n move information between them: a new booking can add a row to your sheet and send a welcome email.', 'Do the math before you commit: if a task takes five hours a week at $20 an hour and a tool handles most of it for $30 a month, the time saved is worth far more than the tool. Write down the steps first so the automation copies a process that already works.'],
      next: { label: 'Open the automation savings calculator', type: 'tool', id: 'automation' }
    }
  ];

  // ---------- Tools by problem ----------
  const TOOLS = [
    {
      id: 'communication', title: 'Team communication', problem: 'Messages about shifts, orders and customers get lost.',
      context: 'For two or three people on the same shifts, a group text and one pinned note are often enough. Move to a team chat app when messages about customers, schedules and supplies start getting buried.',
      tools: [
        { name: 'Slack', url: 'https://slack.com', suits: 'Teams of about five or more who want separate channels for schedules, orders and customers, and who use other apps that connect to it.', solves: 'Keeps conversations by topic instead of one long group text.', drawback: 'It’s easy to create too many channels and notifications, and decisions still need to be written down somewhere.', start: 'Create three channels — schedule, orders, customers — invite the team, and pin a note on what goes where.' },
        { name: 'Microsoft Teams', url: 'https://www.microsoft.com/en-us/microsoft-teams/small-medium-business', suits: 'Businesses already using Microsoft 365 for email and documents.', solves: 'Chat, calls and shared files in the same place as Outlook, Word and Excel.', drawback: 'Can feel heavy for a two-person shop; there are many features you won’t use.', start: 'Sign in with your Microsoft 365 work account, create one team, and add channels for the schedule and orders.' }
      ]
    },
    {
      id: 'projects', title: 'Project tracking', problem: 'Tasks slip because nobody can see who owns what.',
      context: 'A team of three can track projects in a shared spreadsheet with columns for task, owner, status and due date. Add a board tool when several projects run at once or you need reminders.',
      tools: [
        { name: 'Trello', url: 'https://trello.com', suits: 'Small teams that like a visual board of cards moving from To do to Doing to Done.', solves: 'Shows at a glance who owns each job and what is stuck.', drawback: 'Gets cluttered with many projects, and isn’t built for tasks that depend on each other.', start: 'Make one board with three lists, add a card for each job, and assign one person per card.' },
        { name: 'Asana', url: 'https://asana.com', suits: 'Teams running several projects with deadlines and dependencies, like opening a second location.', solves: 'Timelines, dependencies and recurring tasks, so steps don’t get skipped.', drawback: 'More setup and learning than a simple board.', start: 'Start with one project, such as “New location opening,” and list each task with an owner and a due date.' }
      ]
    },
    {
      id: 'documents', title: 'Shared documents', problem: 'Checklists, schedules and price lists live on one person’s phone.',
      context: 'Pick the suite you already use for email. The habit that matters more than the tool: one shared folder with a few clearly named subfolders.',
      tools: [
        { name: 'Google Workspace', url: 'https://workspace.google.com', suits: 'Teams that want shared docs, sheets and email on any device with little setup.', solves: 'Everyone edits the same version of the schedule, checklists and supplier lists.', drawback: 'Files scatter across personal drives unless you set up a shared folder from day one.', start: 'Create one shared folder called “Team” with subfolders for checklists, schedules and suppliers.' },
        { name: 'Microsoft 365', url: 'https://www.microsoft.com/en-us/microsoft-365/business', suits: 'Businesses that rely on Word and Excel or already use Outlook.', solves: 'Shared files in OneDrive and SharePoint with the Office apps people know.', drawback: 'Sharing and permission settings take some learning.', start: 'Create a shared team folder and move your core checklists into it.' }
      ]
    },
    {
      id: 'scheduling', title: 'Scheduling: staff and bookings', problem: 'Shifts and appointments are juggled by text and memory.',
      context: 'These are two different jobs: staff schedules (who works when) and customer bookings (who comes when). Salons and service businesses usually need booking first; cafés and shops usually need staff scheduling first. For a three-person team, a shared spreadsheet schedule posted two weeks ahead may be enough.',
      tools: [
        { name: 'Homebase', url: 'https://joinhomebase.com', suits: 'Shops and cafés with hourly staff.', solves: 'Build the weekly schedule, let staff swap shifts and track hours from their phones.', drawback: 'One more app your staff need to install and check.', start: 'Enter next week’s shifts and invite staff by text.' },
        { name: '7shifts', url: 'https://www.7shifts.com', suits: 'Restaurants and cafés.', solves: 'Restaurant-focused scheduling that ties shifts to expected sales and labor targets.', drawback: 'Built for restaurants; less useful for other businesses.', start: 'Add your roles and typical weekly shifts, then publish two weeks ahead.' },
        { name: 'When I Work', url: 'https://wheniwork.com', suits: 'Hourly teams with changing shifts or more than one location.', solves: 'Shift scheduling, staff availability and a time clock.', drawback: 'Most useful once you have more than a handful of staff.', start: 'Collect each person’s availability first, then build shifts around it.' },
        { name: 'Square Appointments', url: 'https://squareup.com/us/en/appointments', suits: 'Salons, spas and service providers who take bookings and payments.', solves: 'Online booking, reminders and payments in one place.', drawback: 'Fits best if you also take payments with Square.', start: 'Add your services and staff, then share your booking link on your website and social profiles.' },
        { name: 'Vagaro', url: 'https://www.vagaro.com', suits: 'Salons, spas and fitness studios.', solves: 'Booking, client history and reminders built for beauty and wellness businesses.', drawback: 'Many features to set up before you see the benefit.', start: 'Set up services and staff first; add marketing features later.' },
        { name: 'Calendly', url: 'https://calendly.com', suits: 'Consultants and service businesses booking calls or estimates.', solves: 'Customers pick a time from your calendar without back-and-forth.', drawback: 'Not built for walk-ins, chairs or rooms.', start: 'Connect your calendar, create one “Estimate call” event, and add the link to your email signature.' }
      ]
    },
    {
      id: 'inventory', title: 'Inventory', problem: 'You run out of best sellers while slow items pile up.',
      context: 'Under about 100 products, a reorder sheet like the template below, updated weekly, is often enough. Move to point-of-sale inventory when you sell many items across channels or locations.',
      tools: [
        { name: 'Shopify POS', url: 'https://www.shopify.com/pos/pos-inventory-system', suits: 'Retailers selling both in store and online.', solves: 'Stock counts sync between your shop and online store, with low-stock reports.', drawback: 'Best value if you also sell online with Shopify.', start: 'Turn on inventory tracking for your top 20 items first.' },
        { name: 'Lightspeed Retail', url: 'https://www.lightspeedhq.com', suits: 'Shops with many products, sizes and colors, or several locations.', solves: 'Purchase orders, reorder points and vendor management.', drawback: 'More setup than a small catalog needs.', start: 'Import your product list and set reorder points for your best sellers.' }
      ]
    },
    {
      id: 'bookkeeping', title: 'Bookkeeping', problem: 'You don’t know your margin or cash until the accountant calls.',
      context: 'Whichever you choose, connect your business bank account and categorize transactions weekly. That habit makes the margin and cash numbers on this site possible.',
      tools: [
        { name: 'QuickBooks Online', url: 'https://quickbooks.intuit.com', suits: 'Most small businesses, especially those working with an outside bookkeeper.', solves: 'Bank feeds, invoices and profit-and-loss reports; widely used by accountants.', drawback: 'Can feel complex at first, and add-ons increase the cost.', start: 'Connect your business bank account and ask your bookkeeper to review your categories.' },
        { name: 'Xero', url: 'https://www.xero.com', suits: 'Owners who want clean bank reconciliation and many app connections.', solves: 'Reconciliation, invoicing and reports in one place.', drawback: 'Payroll and some features depend on your country or add-ons; check what’s included where you operate.', start: 'Connect your bank account and reconcile one month to learn the flow.' },
        { name: 'Wave', url: 'https://www.waveapps.com', suits: 'Very small service businesses and solo owners.', solves: 'Simple invoicing and bookkeeping.', drawback: 'Fewer features for inventory and growing teams.', start: 'Set up your invoice template and connect your bank account.' }
      ]
    },
    {
      id: 'crm', title: 'Customer tracking (CRM)', problem: 'Quotes and follow-ups slip through the cracks.',
      context: 'Under about 50 active leads, a spreadsheet with name, source, last contact and next step works fine. Move to a CRM when follow-ups start slipping.',
      tools: [
        { name: 'HubSpot CRM', url: 'https://www.hubspot.com/products/crm', suits: 'Service businesses tracking inquiries, quotes and follow-ups.', solves: 'Contacts, deals and follow-up reminders in one place, connected to email.', drawback: 'Many features you won’t need at first; keep it to contacts and deals.', start: 'Import your customer list and create one pipeline: New inquiry → Quote sent → Won or Lost.' },
        { name: 'Pipedrive', url: 'https://www.pipedrive.com', suits: 'Owners who sell through quotes and follow-up calls.', solves: 'A visual pipeline so no quote is forgotten.', drawback: 'Focused on selling, with less for newsletters and marketing email.', start: 'Add every open quote as a deal with a next step and date.' }
      ]
    },
    {
      id: 'email', title: 'Email marketing', problem: 'Past customers forget you between visits.',
      context: 'Start with the customers you already have. A short monthly email to past customers often does more than buying new leads.',
      tools: [
        { name: 'Mailchimp', url: 'https://mailchimp.com', suits: 'Shops, cafés and salons sending a monthly newsletter or offers.', solves: 'Templates, signup forms and basic automations.', drawback: 'Check how plan limits scale as your list grows.', start: 'Import customers who agreed to hear from you and send one short monthly email.' },
        { name: 'Klaviyo', url: 'https://www.klaviyo.com', suits: 'Retailers selling online, especially on Shopify.', solves: 'Emails triggered by purchases and browsing, tied to sales data.', drawback: 'More than a local service business needs.', start: 'Set up a welcome email and a “we miss you” email first.' },
        { name: 'Constant Contact', url: 'https://www.constantcontact.com', suits: 'Owners who want simple newsletters and event emails.', solves: 'Easy templates and list management.', drawback: 'Fewer advanced automations for online stores.', start: 'Pick a template, add your logo, and send to your best 100 customers first.' }
      ]
    }
  ];

  // ---------- Templates (download as CSV/TXT, or copy) ----------
  function csv(rows) {
    return rows.map(r => r.map(c => {
      const s = c === null || c === undefined ? '' : String(c);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(',')).join('\n') + '\n';
  }
  function staffingPlanner() {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const rows = [['Weekly staffing planner'], ['Week of:', ''], ['Day', 'Open', 'Close', 'Busiest hours', 'Staff needed at busiest hours', 'Staff scheduled at busiest hours', 'Gap (needed - scheduled)', 'Who is working', 'Notes']];
    days.forEach((d, i) => { const r = i + 4; rows.push([d, '', '', '', '', '', '=E' + r + '-F' + r, '', '']); });
    rows.push(['Total', '', '', '', '=SUM(E4:E10)', '=SUM(F4:F10)', '=SUM(G4:G10)', '', '']);
    rows.push(['A positive gap means you are short at your busiest hours.']);
    return csv(rows);
  }
  function inventoryReorder() {
    const rows = [['Inventory reorder sheet'], ['Item', 'Avg units sold per day', 'Lead time (days)', 'Safety stock (units)', 'On hand', 'On order', 'Target days of coverage', 'Cost per unit', 'Reorder point', 'Target level', 'Suggested order today', 'Cash needed', 'Order now?']];
    const examples = [['Example: holiday candle', 12, 14, 40, 260, 0, 30, 9], ['Example: gift wrap roll', 6, 21, 20, 180, 0, 30, 2.5]];
    for (let i = 0; i < 12; i++) {
      const r = i + 3;
      const e = examples[i] || ['', '', '', '', '', '', '', ''];
      rows.push(e.concat(['=B' + r + '*C' + r + '+D' + r, '=B' + r + '*(C' + r + '+G' + r + ')+D' + r, '=MAX(0,ROUNDUP(J' + r + '-(E' + r + '+F' + r + '),0))', '=K' + r + '*H' + r, '=IF(B' + r + '="","",IF(E' + r + '+F' + r + '<=I' + r + ',"Yes","Not yet"))']));
    }
    rows.push(['Reorder point = daily sales × lead time + safety stock. Target level adds your days of coverage. Replace the example rows with your items.']);
    return csv(rows);
  }
  function campaignTracker() {
    const rows = [['Campaign tracker'], ['Campaign', 'Channel', 'Audience', 'Start date', 'End date', 'Spend', 'Leads', 'Customers traced', 'Sales from those customers', 'Contribution margin (decimal, e.g. 0.40)', 'Contribution after spend', 'Cost per customer', 'Run again? (Y/N)', 'Notes']];
    const ex = ['Example: holiday email + social', 'Email and social', 'Past customers', '2026-11-15', '2026-12-15', 800, 300, 41, 2132, 0.4];
    for (let i = 0; i < 10; i++) {
      const r = i + 3;
      const base = i === 0 ? ex : ['', '', '', '', '', '', '', '', '', ''];
      rows.push(base.concat(['=IF(F' + r + '="","",I' + r + '*J' + r + '-F' + r + ')', '=IF(H' + r + '>0,F' + r + '/H' + r + ',"")', '', '']));
    }
    rows.push(['Decide before each campaign starts what result means “run it again.”']);
    return csv(rows);
  }
  function locationComparison() {
    const rows = [
      ['Location comparison worksheet'],
      ['Monthly costs', 'Extend hours here', 'Option B', 'Option C'],
      ['Extra rent', 0, '', ''],
      ['Extra utilities', '', '', ''],
      ['Extra staffing (wages + employer costs)', '', '', ''],
      ['Other new monthly costs', '', '', ''],
      ['Total new monthly costs', '=SUM(B3:B6)', '=SUM(C3:C6)', '=SUM(D3:D6)'],
      ['Contribution margin (decimal, e.g. 0.55)', 0.55, 0.55, 0.55],
      ['Extra sales needed each month', '=IF(B8>0,B7/B8,"")', '=IF(C8>0,C7/C8,"")', '=IF(D8>0,D7/D8,"")'],
      ['One-time costs', '', '', ''],
      ['Deposit', '', '', ''],
      ['Build-out and equipment', '', '', ''],
      ['Moving and signage', '', '', ''],
      ['Permits and fees', '', '', ''],
      ['Total upfront cash', '=SUM(B11:B14)', '=SUM(C11:C14)', '=SUM(D11:D14)'],
      ['Cash available now', '', '', ''],
      ['Cash left after upfront costs', '=B16-B15', '=C16-C15', '=D16-D15'],
      ['Lease length (months)', '', '', ''],
      ['Personal guarantee? (Y/N)', '', '', ''],
      ['Notes', '', '', '']
    ];
    return csv(rows);
  }
  function newHireChecklist() {
    return [
      'NEW-HIRE CHECKLIST',
      'Name: ____________________   Role: ____________________   Start date: __________',
      '',
      'BEFORE DAY 1',
      '[ ] Offer letter signed (role, pay, schedule, start date)',
      '[ ] Hiring paperwork required where you operate (tax forms, work-eligibility check)',
      '[ ] Added to payroll and the schedule for the first two weeks',
      '[ ] Uniform, keys, tools and logins ready',
      '[ ] Trainer chosen; first five tasks written down',
      '',
      'DAY 1',
      '[ ] Welcome and tour: where things are, who to ask',
      '[ ] Safety basics and emergency procedures',
      '[ ] Shadow the trainer on task 1',
      '[ ] End-of-day check: questions so far?',
      '',
      'WEEK 1',
      '[ ] Learn tasks 1–5, one at a time, with a person to shadow',
      '[ ] Do each task once while the trainer watches',
      '[ ] Day 5 check-in: what is confusing? what is going well?',
      '',
      'DAY 30',
      '[ ] Review: what does good work look like in this role? Are we there?',
      '[ ] Agree on two things to improve and one thing to learn next',
      '',
      'DAY 90',
      '[ ] Review against the goals in the job description',
      '[ ] Decide on next responsibilities and any pay review',
      ''
    ].join('\n');
  }

  const TEMPLATES = [
    { id: 'staffing-planner', title: 'Weekly staffing planner', desc: 'Busiest hours, staff needed versus scheduled, and the gap, for each day of the week.', format: 'csv', filename: 'weekly-staffing-planner.csv', build: staffingPlanner, area: 'hiring' },
    { id: 'inventory-reorder', title: 'Inventory reorder sheet', desc: 'Reorder point, target level, suggested order and cash needed for each item, with formulas.', format: 'csv', filename: 'inventory-reorder-sheet.csv', build: inventoryReorder, area: 'inventory' },
    { id: 'campaign-tracker', title: 'Campaign tracker', desc: 'Spend, leads, traced customers, contribution after spend and cost per customer for each campaign.', format: 'csv', filename: 'campaign-tracker.csv', build: campaignTracker, area: 'marketing' },
    { id: 'new-hire-checklist', title: 'New-hire checklist', desc: 'Before day 1, day 1, week 1, day 30 and day 90.', format: 'txt', filename: 'new-hire-checklist.txt', build: newHireChecklist, area: 'hiring' },
    { id: 'location-comparison', title: 'Location comparison worksheet', desc: 'Extra monthly costs, sales needed and upfront cash for up to three options.', format: 'csv', filename: 'location-comparison-worksheet.csv', build: locationComparison, area: 'space' }
  ];

  // ---------- Onboarding questions ----------
  const Q = {
    hireWage: { label: 'Hourly wage you would offer', unit: '$/hour', kind: 'money', where: 'Check local job posts for the same role, or what you pay similar staff now.', guess: true },
    hireHours: { label: 'Hours per week for the new role', unit: 'hours/week', kind: 'number', where: 'Count the busy hours you need covered, not the whole week.', estimate: 20, estimateNote: 'a common part-time starting point' },
    hireBurden: { label: 'Employer costs on top of wages', unit: '%', kind: 'pct', where: 'Ask your payroll provider or accountant for your rate: payroll taxes, workers’ comp, unemployment insurance and any benefits.', estimate: 12, estimateNote: 'a rough placeholder for part-time staff without benefits — replace it with your real rate' },
    invItem: { label: 'Which product or supply?', kind: 'text', optional: true, placeholders: { retail: 'e.g., holiday candles', food: 'e.g., coffee beans (bags)', salon: 'e.g., retail shampoo', service: 'e.g., air filters', other: 'e.g., best seller' } },
    invDaily: { label: 'Average units sold per day', unit: 'units/day', kind: 'number', where: 'Your POS product report: units sold in the last 30 days ÷ 30. For a busy month, use last year’s busy-month rate.', guess: true },
    invStock: { label: 'Units on hand now', unit: 'units', kind: 'number', where: 'Count the shelf and back room, or check your POS inventory report.', guess: true },
    invOnOrder: { label: 'Units already on order', unit: 'units', kind: 'number', where: 'Open purchase orders or supplier confirmations.', estimate: 0, estimateNote: 'nothing on order' },
    invLead: { label: 'Supplier lead time', unit: 'days', kind: 'number', where: 'Days between placing your last few orders and having them on the shelf. Ask your rep if unsure.', guess: true },
    invUnitCost: { label: 'Cost per unit', unit: '$/unit', kind: 'money', where: 'Your last supplier invoice, including freight if you pay it.' },
    invSafety: { label: 'Safety stock', unit: 'units', kind: 'number', where: 'The cushion you never plan to sell into. Raise it if your supplier is often late.', estimateFrom: 'week', estimateNote: 'one week of sales' },
    invCoverage: { label: 'Days of sales this order should cover', unit: 'days', kind: 'number', where: 'How long the order should last once it arrives. Longer means bigger orders and more cash tied up.', estimate: 30, estimateNote: 'about a month of sales' },
    custNew: { label: 'New customers per month', unit: 'customers/month', kind: 'number', where: 'Your POS or booking system’s new-customer report, or count first-time names from last month.', guess: true },
    custAov: { label: 'Average sale per visit or order', unit: '$', kind: 'money', where: 'Monthly sales ÷ number of transactions. Your POS shows both.', guess: true },
    custRepeat: { label: 'Share of customers who come back within 90 days', unit: '%', kind: 'pct', where: 'Your POS or booking customer report. Or pick 20 customers from three months ago and count how many returned.', guess: true },
    custSource: { label: 'Where do most new customers come from?', kind: 'choice', choices: [{ v: 'referral', l: 'Word of mouth and referrals' }, { v: 'walkby', l: 'Walk-by and foot traffic' }, { v: 'search', l: 'Google search and maps' }, { v: 'social', l: 'Social media' }, { v: 'ads', l: 'Paid ads' }, { v: 'unknown', l: 'Not sure yet' }] },
    custSpend: { label: 'Monthly marketing spend', unit: '$/month', kind: 'money', where: 'Ads, printing, sponsorships and promotions on your bank statements.', estimate: 0, estimateNote: 'nothing spent yet' },
    spaceRentNow: { label: 'Current monthly rent', unit: '$/month', kind: 'money', where: 'Your lease.', guess: true },
    spaceExtraRent: { label: 'Extra monthly rent for the bigger space', unit: '$/month', kind: 'money', where: 'New rent minus current rent. Look at nearby listings or ask a broker.', guess: true },
    spaceSetup: { label: 'One-time cost to move or set up', unit: '$', kind: 'money', where: 'Deposit, build-out, equipment, signage, permits and moving. Get quotes; early guesses usually run low.', guess: true },
    booked: { labels: { salon: 'Appointments booked per week', service: 'Billable hours booked per week', food: 'Guests served on a busy day' }, units: { salon: 'per week', service: 'hrs/week', food: 'per day' }, kind: 'number', wheres: { salon: 'Your booking system’s weekly report; average the last four weeks.', service: 'Hours on the schedule last week, across the team.', food: 'Covers or transactions on your busiest day last week.' }, guess: true },
    capacity: { labels: { salon: 'Appointments you could fit per week if fully booked', service: 'Billable hours your team can deliver per week', food: 'Guests you can serve on a busy day (seats × turns)' }, units: { salon: 'per week', service: 'hrs/week', food: 'per day' }, kind: 'number', wheres: { salon: 'Chairs × open hours ÷ average appointment length.', service: 'People × hours each can bill per week.', food: 'Seats × how many times they turn over on a busy day, plus takeout you can handle.' }, guess: true },
    peakUtil: {
      labels: { salon: 'How full are your busiest days?', service: 'How full is your schedule in your busiest weeks?', other: 'How full are you at your busiest times?' },
      unit: '%', kind: 'pct', where: 'Booked slots ÷ available slots on your busiest days, or your best estimate. 100% means every slot is taken.', guess: true,
      retail: { label: 'At your busiest times, how often are you short-handed?', kind: 'choice', choices: [{ v: 50, l: 'Rarely — someone is usually free' }, { v: 75, l: 'Some weeks, at the busiest times' }, { v: 92, l: 'Most busy days — customers wait or leave' }] }
    },
    quietDays: { label: 'Which days have the most openings?', kind: 'days', optional: true },
    ownerHours: { label: 'Hours you work in the business each week', unit: 'hours/week', kind: 'number', where: 'Include admin at home: ordering, payroll, email.', guess: true },
    painPoint: { label: 'What feels hardest right now?', kind: 'choice', choices: [{ v: 'cash', l: 'Cash feels tight' }, { v: 'busy', l: 'We’re too busy to keep up' }, { v: 'customers', l: 'Not enough customers' }, { v: 'stock', l: 'Stock runs out or piles up' }, { v: 'team', l: 'Team and handoffs are messy' }] },
    sales: { label: 'Average monthly sales', unit: '$/month', kind: 'money', where: 'Add up the last three months of sales from your POS or bank deposits and divide by three.', guess: true },
    cm: { label: 'Contribution margin', unit: '%', kind: 'pct', where: 'Take a month’s sales, subtract product or ingredient costs, supplies, card fees and commissions, then divide by sales. Your P&L’s gross profit is a close start.', estimateByType: { retail: 40, food: 60, salon: 50, service: 50, other: 45 }, estimateNote: 'a rough placeholder for this kind of business, not a benchmark — replace it with your own number' },
    fixed: { label: 'Monthly fixed costs', unit: '$/month', kind: 'money', where: 'Bills that stay about the same each month: rent, scheduled staff pay, your own pay, insurance, utilities, software, loan payments.', guess: true },
    cash: { label: 'Cash available for the business', unit: '$', kind: 'money', where: 'Business checking and savings, minus money already owed this month (payroll, sales tax, supplier bills).', guess: true }
  };

  function demandKeys(type) {
    if (type === 'salon' || type === 'service') return ['booked', 'capacity', 'peakUtil'];
    if (type === 'food') return ['booked', 'capacity'];
    return ['peakUtil'];
  }
  const HEALTH = ['sales', 'cm', 'fixed', 'cash'];
  function decisionKeys(decision, type) {
    const quiet = (type === 'salon' || type === 'service' || type === 'food') ? ['quietDays'] : [];
    switch (decision) {
      case 'hire': return ['hireWage', 'hireHours', 'hireBurden'].concat(demandKeys(type), ['ownerHours']);
      case 'inventory': return ['invItem', 'invDaily', 'invStock', 'invOnOrder', 'invLead', 'invUnitCost', 'invSafety', 'invCoverage'];
      case 'customers': return ['custNew', 'custAov', 'custRepeat', 'custSource', 'custSpend'].concat(demandKeys(type));
      case 'space': return demandKeys(type).concat(quiet, ['spaceRentNow', 'spaceExtraRent', 'spaceSetup']);
      default: return demandKeys(type).concat(quiet, ['ownerHours', 'painPoint']);
    }
  }
  function question(key, type) {
    const q = Q[key];
    if (!q) return null;
    if (key === 'peakUtil' && type === 'retail') return Object.assign({ key }, q.retail);
    const out = Object.assign({ key }, q);
    if (q.labels) out.label = q.labels[type] || q.labels.other || q.labels.salon;
    if (q.units) out.unit = q.units[type] || q.units.salon;
    if (q.wheres) out.where = q.wheres[type] || q.wheres.salon;
    if (q.placeholders) out.placeholder = q.placeholders[type] || q.placeholders.other;
    return out;
  }
  function estimateFor(key, type, values) {
    const q = Q[key];
    if (!q) return null;
    if (q.estimateByType) return { value: q.estimateByType[type] || q.estimateByType.other, note: q.estimateNote };
    if (q.estimateFrom === 'week') {
      const d = Number(values && values.invDaily);
      if (Number.isFinite(d) && d > 0) return { value: Math.ceil(d * 7), note: q.estimateNote };
      return null;
    }
    if (q.estimate !== undefined) return { value: q.estimate, note: q.estimateNote };
    return null;
  }

  // ---------- Sample businesses (fictional) ----------
  const SAMPLES = [
    {
      id: 'harbor', name: 'Harbor Street Goods', type: 'retail', decision: 'hire', blurb: 'A gift and home-goods shop deciding whether to hire weekend help.',
      values: { employees: 4, custMonthly: 930, invValue: 34000, expansionBudget: 15000, sales: 42000, cm: 40, fixed: 11500, cash: 26000, hireWage: 20, hireHours: 20, hireBurden: 15, peakUtil: 92, ownerHours: 58, invItem: 'Holiday candles', invDaily: 12, invStock: 260, invOnOrder: 0, invLead: 14, invUnitCost: 9, invSafety: 40, invCoverage: 30, custAov: 45, custSpend: 300, custRepeat: 34, spaceRentNow: 3800 }
    },
    {
      id: 'willow', name: 'Willow & Ash Salon', type: 'salon', decision: 'space', blurb: 'A three-chair salon weighing a bigger space against fuller weekdays.',
      values: { employees: 5, custMonthly: 470, invValue: 6000, expansionBudget: 12000, sales: 31000, cm: 55, fixed: 12400, cash: 21000, booked: 118, capacity: 140, peakUtil: 98, quietDays: ['Tue', 'Wed'], ownerHours: 52, spaceRentNow: 3200, spaceExtraRent: 2600, spaceSetup: 24000, hireWage: 16, hireHours: 15, hireBurden: 12, custAov: 85, custRepeat: 62 }
    },
    {
      id: 'corner', name: 'Corner Table Café', type: 'food', decision: 'customers', blurb: 'A café that wants more weekday customers but is short on cash.',
      values: { employees: 11, custMonthly: 3900, invValue: 4500, expansionBudget: 3000, sales: 54000, cm: 62, fixed: 30500, cash: 9800, booked: 210, capacity: 260, quietDays: ['Mon', 'Tue'], custNew: 300, custAov: 14, custRepeat: 35, custSource: 'walkby', custSpend: 400, ownerHours: 60, hireWage: 17, hireHours: 20, hireBurden: 12 }
    },
    {
      id: 'brightline', name: 'Brightline Home Services', type: 'service', decision: 'unsure', blurb: 'A cleaning and handyman business that is booked solid and unsure what to fix first.',
      values: { employees: 7, custMonthly: 160, expansionBudget: 20000, sales: 38000, cm: 58, fixed: 12800, cash: 52000, booked: 128, capacity: 140, peakUtil: 95, ownerHours: 62, painPoint: 'busy', hireWage: 22, hireHours: 25, hireBurden: 14, custAov: 240, custRepeat: 41 }
    }
  ];

  // ---------- Glossary (used by the coach in guide-search mode) ----------
  const GLOSSARY = [
    { term: 'contribution margin', words: ['contribution margin', 'contribution', 'cm'], def: 'The share of each sales dollar left after the costs that rise with each sale — product or ingredients, supplies, card fees, commissions. It’s what pays for rent, wages and profit. Find it: (sales − per-sale costs) ÷ sales.', link: { type: 'lesson', id: 'contribution-margin' } },
    { term: 'gross margin', words: ['gross margin', 'gross profit'], def: 'Sales minus the cost of the goods you sold, divided by sales. Contribution margin goes further by also subtracting card fees, commissions and other per-sale costs.', link: { type: 'lesson', id: 'gross-vs-contribution' } },
    { term: 'break-even', words: ['break even', 'break-even', 'breakeven'], def: 'The sales level where profit is zero. Break-even sales = fixed costs ÷ contribution margin. For a new cost, extra sales needed = the new monthly cost ÷ contribution margin.', link: { type: 'lesson', id: 'break-even' } },
    { term: 'reorder point', words: ['reorder point', 'reorder', 'when to order'], def: 'The stock level that tells you to order: daily sales × supplier lead time + safety stock. Compare it with what you have on hand plus on order.', link: { type: 'lesson', id: 'busy-month-inventory' } },
    { term: 'order quantity', words: ['order quantity', 'how much to order', 'how many to order'], def: 'How much to order: enough to reach your target level (daily sales × (lead time + days of coverage) + safety stock) minus what you have on hand and on order — never below zero.', link: { type: 'calc', id: 'inventory' } },
    { term: 'safety stock', words: ['safety stock', 'buffer stock', 'cushion'], def: 'Extra units you plan never to sell into, to cover late deliveries or a surprise rush. A week of sales is a common starting point.', link: { type: 'guide', id: 'order-busy-month' } },
    { term: 'lead time', words: ['lead time'], def: 'Days from placing an order to having it on the shelf.', link: { type: 'calc', id: 'inventory' } },
    { term: 'cost per acquired customer', words: ['cac', 'cost per customer', 'acquisition cost', 'cost per acquired'], def: 'Campaign spend ÷ customers it brought in. Compare it with what each customer leaves you after variable costs.', link: { type: 'calc', id: 'marketing' } },
    { term: 'conversion rate', words: ['conversion rate', 'conversion', 'convert'], def: 'The share of leads or inquiries that become paying customers.', link: { type: 'guide', id: 'customer-sources' } },
    { term: 'cash runway', words: ['runway', 'run out of cash', 'burn'], def: 'How long your cash lasts when more goes out than comes in: cash ÷ monthly shortfall. If cash in covers cash out, there is no countdown.', link: { type: 'calc', id: 'runway' } },
    { term: 'fixed costs', words: ['fixed cost', 'fixed costs', 'overhead'], def: 'Costs that stay about the same each month regardless of sales: rent, scheduled pay, insurance, software, loan payments.', link: { type: 'guide', id: 'margin-breakeven' } },
    { term: 'employer costs', words: ['employer cost', 'payroll tax', 'burden', 'workers comp'], def: 'What you pay on top of wages: payroll taxes, workers’ comp, unemployment insurance and benefits. Your payroll provider can give you your rate.', link: { type: 'guide', id: 'afford-first-employee' } }
  ];

  return { TYPES, TYPE_NAME, DECISIONS, AREAS, GUIDES, LESSONS, TOOLS, TEMPLATES, Q, HEALTH, decisionKeys, demandKeys, question, estimateFor, SAMPLES, GLOSSARY };
});
