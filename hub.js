/* Expansion Guide — redesign content: growth hub, tools directory, assessment questions,
   lesson extras (exercises, chapters, resources) and the personalized 30/60/90-day roadmap. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./calc.js'), require('./growth.js'));
  else root.EGHub = factory(root.EGCalc, root.EGGrowth);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (C, G) {
  'use strict';
  const { money, pct, one, monthsLabel } = C.fmt;
  const n = C.n;

  // ---------- Where do you want to grow? ----------
  const HUB = [
    { id: 'hiring', title: 'Hiring and Workforce', short: 'Hiring', tagline: 'Know when a hire pays for itself — and how to make it stick.', icon: 'people', photo: null,
      topics: [
        { t: 'Employee affordability', d: 'Monthly cost, sales needed and profit at your projection.', go: { type: 'calc', id: 'hiring' } },
        { t: 'Hiring timeline', d: 'Every step from job post to first solo shift.', go: { type: 'widget', id: 'timeline' } },
        { t: 'Productivity analysis', d: 'Sales per person and per labor hour.', go: { type: 'tool', id: 'productivity' } },
        { t: 'Payroll projections', d: 'What new hires cost this year, month by month.', go: { type: 'tool', id: 'payroll' } },
        { t: 'Workforce scheduling', d: 'Staff your busiest hours, not your quiet ones.', go: { type: 'template', id: 'staffing-planner' }, more: 'Post the schedule two weeks ahead. Mark your busiest hours first, staff those, then fill the rest. Review it each month against actual sales by hour.' },
        { t: 'Recruiting and onboarding', d: 'Write the post, interview well, plan week one.', go: { type: 'guide', id: 'which-role' } }
      ], lessons: ['afford-first-employee', 'onboarding-first-week'], guides: ['afford-first-employee', 'part-time-vs-full-time', 'which-role', 'onboard-team'] },
    { id: 'inventory', title: 'Inventory Management', short: 'Inventory', tagline: 'Order the right amount at the right time — and free up cash.', icon: 'boxes', photo: null,
      topics: [
        { t: 'Inventory calculator', d: 'Reorder point, order size and cash required.', go: { type: 'calc', id: 'inventory' } },
        { t: 'Reorder indicators', d: 'See at a glance when an item needs ordering.', go: { type: 'calc', id: 'inventory' } },
        { t: 'Demand forecasting', d: 'Project the next six months, busy season included.', go: { type: 'tool', id: 'forecast' } },
        { t: 'Supplier comparison', d: 'Unit price versus lead time and cash tied up.', go: { type: 'tool', id: 'supplier' } },
        { t: 'Overstock prevention', d: 'Find slow movers before you reorder.', go: { type: 'guide', id: 'slow-movers' } },
        { t: 'Turnover analysis', d: 'Days of stock and turns per year.', go: { type: 'tool', id: 'turnover' } }
      ], lessons: ['busy-month-inventory', 'slow-stock'], guides: ['order-busy-month', 'slow-movers'] },
    { id: 'marketing', title: 'Marketing and Advertising', short: 'Marketing', tagline: 'Spend a little, measure everything, repeat what works.', icon: 'megaphone', photo: null,
      topics: [
        { t: 'Budget simulator', d: 'Customers, cost per customer and payback.', go: { type: 'calc', id: 'marketing' } },
        { t: 'Campaign builder', d: 'Plan one tracked campaign in two minutes.', go: { type: 'widget', id: 'campaign' } },
        { t: 'Acquisition funnel', d: 'See where prospects drop off.', go: { type: 'tool', id: 'funnel' } },
        { t: 'Social media strategy', d: 'One platform, two good posts a week.', go: null, more: 'Pick the one platform your customers already use. Post what they care about — new arrivals, before-and-after, behind the scenes. Two strong posts a week beat daily filler. Track which posts bring messages or bookings and do more of those.' },
        { t: 'Advertising return', d: 'Did the ads pay for themselves?', go: { type: 'tool', id: 'roas' } },
        { t: 'Performance tracking', d: 'Log every campaign and its real results.', go: { type: 'template', id: 'campaign-tracker' } }
      ], lessons: ['marketing-test', 'campaign-payoff'], guides: ['test-budget', 'campaign-payoff'] },
    { id: 'customers', title: 'Customer Growth', short: 'Customers', tagline: 'Keep the customers you have and turn them into referrals.', icon: 'heart', photo: null,
      topics: [
        { t: 'Retention analysis', d: 'What a few more returning customers are worth.', go: { type: 'tool', id: 'retention' } },
        { t: 'Referral program builder', d: 'Rewards, referral rate and cost per customer.', go: { type: 'tool', id: 'referral' } },
        { t: 'Acquisition strategies', d: 'Find which sources bring your best customers.', go: { type: 'guide', id: 'customer-sources' } },
        { t: 'Conversion optimization', d: 'Answer fast, quote clearly, follow up once.', go: { type: 'tool', id: 'funnel' }, more: 'Most lost sales are slow replies. Answer inquiries within an hour when you can, give a clear price range in the first reply, and follow up once two days later.' },
        { t: 'Loyalty programs', d: 'Simple rewards people understand at a glance.', go: { type: 'lesson', id: 'repeat-customers' } },
        { t: 'Lifetime value', d: 'What a customer is worth over the years.', go: { type: 'tool', id: 'clv' } }
      ], lessons: ['repeat-customers', 'marketing-test'], guides: ['repeat-referrals', 'customer-sources'] },
    { id: 'space', title: 'Physical Expansion', short: 'Expansion', tagline: 'Prove space is the limit before you sign a bigger lease.', icon: 'building', photo: null,
      topics: [
        { t: 'New location calculator', d: 'Extra hours here versus a bigger space.', go: { type: 'calc', id: 'space' } },
        { t: 'Rent affordability', d: 'Rent as a share of sales, against your target.', go: { type: 'tool', id: 'rent' } },
        { t: 'Space utilization', d: 'Full at peak, or full all week?', go: { type: 'tool', id: 'utilization' } },
        { t: 'Expansion cost projections', d: 'Cash month by month through the move.', go: { type: 'calc', id: 'runway' } },
        { t: 'Location comparison', d: 'Up to three options side by side.', go: { type: 'template', id: 'location-comparison' } },
        { t: 'Expansion readiness', d: 'Your stage and what’s left before expanding.', go: { type: 'widget', id: 'readiness' } }
      ], lessons: ['extend-hours-or-lease', 'break-even'], guides: ['busy-vs-space', 'bigger-lease'] },
    { id: 'finance', title: 'Financial Management', short: 'Finance', tagline: 'Know your margin, your break-even and your cash runway.', icon: 'coins', photo: null,
      topics: [
        { t: 'Cash flow forecasting', d: 'How long your cash lasts after a big expense.', go: { type: 'calc', id: 'runway' } },
        { t: 'Profit margin calculator', d: 'What you keep from each sale.', go: { type: 'tool', id: 'margin' } },
        { t: 'Expense optimization', d: 'Where you could save each month.', go: { type: 'tool', id: 'expense' } },
        { t: 'Pricing strategy', d: 'What a price change does to profit.', go: { type: 'tool', id: 'pricing' } },
        { t: 'Break-even analysis', d: 'The sales you need every month.', go: { type: 'tool', id: 'breakeven' } },
        { t: 'Investment planning', d: 'Payback and first-year return.', go: { type: 'tool', id: 'payback' } }
      ], lessons: ['contribution-margin', 'cash-flow', 'revenue-without-expenses'], guides: ['margin-breakeven', 'cash-reserve'] },
    { id: 'hr', title: 'Human Resources', short: 'People', tagline: 'Clear expectations, fair pay and a team that stays.', icon: 'badge', photo: null,
      topics: [
        { t: 'Performance management', d: 'Ten-minute check-ins every two weeks.', go: null, more: 'Agree on two or three clear expectations for each role. Check in for ten minutes every two weeks: what’s going well, what’s stuck, one thing to improve. Write it down. If reviews bring surprises, the check-ins aren’t happening.' },
        { t: 'Compensation planning', d: 'What a raise costs and the sales to cover it.', go: { type: 'tool', id: 'raise' } },
        { t: 'Training programs', d: 'Teach five core tasks first, one at a time.', go: { type: 'template', id: 'new-hire-checklist' } },
        { t: 'Workplace organization', d: 'One-page checklists for daily routines.', go: { type: 'guide', id: 'write-process' } },
        { t: 'Employee retention', d: 'What losing someone really costs.', go: { type: 'tool', id: 'turnoverCost' }, more: 'People stay where they know what good work looks like, get regular feedback and see a next step. A predictable schedule matters as much as pay for hourly staff.' },
        { t: 'Team development', d: 'One owner for every recurring task.', go: { type: 'guide', id: 'handoffs-tools' } }
      ], lessons: ['onboarding-first-week', 'first-process'], guides: ['onboard-team', 'write-process'] },
    { id: 'tech', title: 'Technology and Automation', short: 'Technology', tagline: 'Hand repetitive work to tools so you can run the business.', icon: 'chip', photo: null,
      topics: [
        { t: 'AI business tools', d: 'Drafts in seconds — you stay the editor.', go: null, more: 'Use AI assistants for first drafts: job posts, replies to reviews, product descriptions, simple policies. Edit before you send, check every number yourself, and keep customer personal or payment details out of tools that aren’t approved for them.' },
        { t: 'Workflow automation', d: 'Connect your apps; skip the copy-paste.', go: { type: 'tool', id: 'automation' } },
        { t: 'Customer relationship management', d: 'Every lead and follow-up in one place.', go: { type: 'tools', id: 'crm' } },
        { t: 'Accounting software', d: 'Live numbers instead of year-end surprises.', go: { type: 'tools', id: 'accounting' } },
        { t: 'Communication platforms', d: 'Messages by topic, not one endless thread.', go: { type: 'tools', id: 'communication' } },
        { t: 'Operational efficiency', d: 'Write the process before you automate it.', go: { type: 'lesson', id: 'automate-operations' } }
      ], lessons: ['automate-operations', 'first-process'], guides: ['handoffs-tools', 'write-process'] }
  ];

  // ---------- Tools directory ----------
  const TOOL_CATS = [
    { id: 'communication', name: 'Team communication' }, { id: 'projects', name: 'Project management' }, { id: 'accounting', name: 'Accounting' },
    { id: 'marketing', name: 'Marketing' }, { id: 'inventory', name: 'Inventory' }, { id: 'crm', name: 'Customer management' },
    { id: 'automation', name: 'Automation' }, { id: 'scheduling', name: 'Scheduling' }, { id: 'ecommerce', name: 'E-commerce and payments' },
    { id: 'organization', name: 'Organization' }, { id: 'hr', name: 'Human resources' }
  ];
  const T = (id, name, cats, url, sizes, inds, free, needs, purpose, pros, cons, setup, price) => ({ id, name, cats, url, sizes, inds, free, needs, purpose, pros, cons, setup, price: price || null });
  const ALL = ['retail', 'food', 'salon', 'service'];
  const DIRECTORY = [
    T('slack', 'Slack', ['communication'], 'https://slack.com', ['small', 'growing'], ALL, true, ['team chat', 'integrations'], 'Team chat organized by topic channels.', ['Keeps conversations out of personal texts', 'Connects to many business apps'], ['Easy to create too many channels and alerts'], ['Create channels for schedule, orders and customers', 'Invite the team', 'Pin a note on what goes where']),
    T('teams', 'Microsoft Teams', ['communication'], 'https://www.microsoft.com/en-us/microsoft-teams/small-medium-business', ['small', 'growing'], ALL, true, ['team chat', 'video calls', 'Microsoft 365'], 'Chat, calls and files alongside Microsoft 365.', ['Fits naturally if you use Outlook, Word and Excel', 'Meetings and chat in one app'], ['Can feel heavy for a two-person shop'], ['Sign in with your Microsoft 365 work account', 'Create one team', 'Add channels for schedule and orders'], 'Free version available. Teams Essentials listed at $4.00 per user/month, paid yearly, on Microsoft’s site.'),
    T('monday', 'Monday.com', ['projects'], 'https://monday.com', ['small', 'growing'], ALL, true, ['projects', 'workflows'], 'Visual boards for projects and recurring workflows.', ['Flexible boards, timelines and automations', 'Easy to see who owns what'], ['Many options to configure at first'], ['Start from a project template', 'Add owners and due dates', 'Turn on one status automation']),
    T('asana', 'Asana', ['projects'], 'https://asana.com', ['small', 'growing'], ALL, true, ['projects', 'deadlines'], 'Projects with deadlines, dependencies and recurring tasks.', ['Good for multi-step projects like a new location', 'Recurring tasks don’t get forgotten'], ['More setup than a simple board'], ['Create one project', 'List tasks with owners and dates', 'Review weekly']),
    T('trello', 'Trello', ['projects'], 'https://trello.com', ['solo', 'small'], ALL, true, ['simple boards'], 'Simple card boards: To do, Doing, Done.', ['Learn it in minutes', 'Clear at a glance'], ['Gets cluttered with many projects'], ['Make one board with three lists', 'Add a card per job', 'Assign one person per card']),
    T('quickbooks', 'QuickBooks', ['accounting'], 'https://quickbooks.intuit.com', ['solo', 'small', 'growing'], ALL, false, ['bookkeeping', 'invoices', 'accountant friendly'], 'Bookkeeping, invoices and profit reports.', ['Widely used by accountants', 'Bank feeds keep numbers current'], ['Add-ons raise the cost'], ['Connect your business bank account', 'Review categories with your bookkeeper', 'Run a monthly profit report']),
    T('xero', 'Xero', ['accounting'], 'https://www.xero.com', ['solo', 'small', 'growing'], ALL, false, ['bookkeeping', 'bank reconciliation'], 'Accounting with clean bank reconciliation.', ['Fast reconciliation', 'Many app connections'], ['Features vary by country; check what’s included'], ['Connect your bank', 'Reconcile one month', 'Invite your accountant']),
    T('mailchimp', 'Mailchimp', ['marketing'], 'https://mailchimp.com', ['solo', 'small'], ALL, null, ['email', 'newsletters'], 'Email newsletters and simple automations.', ['Templates and signup forms', 'Welcome and win-back emails'], ['Check how plan limits scale with your list'], ['Import customers who opted in', 'Set up a welcome email', 'Send one short monthly email']),
    T('canva', 'Canva', ['marketing'], 'https://www.canva.com', ['solo', 'small', 'growing'], ALL, true, ['design', 'social posts', 'flyers'], 'Design social posts, flyers and menus.', ['Thousands of templates', 'No design skills needed'], ['Templates can look generic unless you add your brand'], ['Set your brand colors and logo', 'Pick a template', 'Make a week of posts at once']),
    T('hubspot', 'HubSpot', ['marketing', 'crm'], 'https://www.hubspot.com/products/crm', ['small', 'growing'], ALL, true, ['crm', 'email', 'leads'], 'CRM for contacts, deals and follow-ups, with marketing tools.', ['Free CRM to start', 'Email and CRM connected'], ['More features than you need at first'], ['Import your customer list', 'Create one pipeline', 'Log follow-ups as tasks'], 'HubSpot’s site lists a free CRM with no time limit; paid Starter tools advertised from $10/month.'),
    T('zoho-inventory', 'Zoho Inventory', ['inventory'], 'https://www.zoho.com/inventory/', ['small', 'growing'], ['retail', 'food'], true, ['inventory', 'orders', 'multi-channel'], 'Stock, orders and reorder levels across channels.', ['Reorder alerts', 'Works with other Zoho apps'], ['Setup takes time for large catalogs'], ['Import your products', 'Set reorder levels for top sellers', 'Connect your sales channel']),
    T('inflow', 'inFlow', ['inventory'], 'https://www.inflowinventory.com', ['small', 'growing'], ['retail', 'food'], false, ['inventory', 'barcodes', 'purchase orders'], 'Inventory with barcodes and purchase orders.', ['Barcode scanning', 'Purchase-order tracking'], ['More than a small catalog needs'], ['Import products', 'Print barcodes', 'Create your first purchase order']),
    T('salesforce', 'Salesforce', ['crm'], 'https://www.salesforce.com', ['growing'], ['service'], false, ['crm', 'sales teams'], 'CRM built for growing sales teams.', ['Highly customizable', 'Scales with large teams'], ['Usually more than a small team needs'], ['Start with a small-business edition', 'Import contacts', 'Define your sales stages']),
    T('zapier', 'Zapier', ['automation'], 'https://zapier.com', ['solo', 'small', 'growing'], ALL, true, ['automation', 'app connections'], 'Connect apps so tasks run automatically.', ['Thousands of app connections', 'No code needed'], ['Costs grow with the number of tasks'], ['Pick one repeated task', 'Connect the two apps involved', 'Test with real data']),
    T('make', 'Make', ['automation'], 'https://www.make.com', ['small', 'growing'], ALL, true, ['automation', 'visual workflows'], 'Visual automation builder for multi-step workflows.', ['See the whole workflow as a diagram', 'Handles branching steps'], ['Steeper learning curve than simple tools'], ['Start from a template', 'Map one workflow', 'Turn on error alerts']),
    T('n8n', 'n8n', ['automation'], 'https://n8n.io', ['small', 'growing'], ALL, true, ['automation', 'self-hosting'], 'Workflow automation you can host yourself.', ['Can run on your own server', 'Flexible for technical users'], ['Best with someone technical to maintain it'], ['Choose cloud or self-hosted', 'Build one workflow', 'Add monitoring']),
    T('calendly', 'Calendly', ['scheduling'], 'https://calendly.com', ['solo', 'small'], ['service', 'salon'], true, ['bookings', 'appointments'], 'Customers book a time from your calendar.', ['No back-and-forth emails', 'Automatic reminders'], ['Not built for walk-ins, chairs or rooms'], ['Connect your calendar', 'Create one event type', 'Add the link to your email signature']),
    T('wheniwork', 'When I Work', ['scheduling'], 'https://wheniwork.com', ['small', 'growing'], ['food', 'retail'], null, ['staff schedules', 'time clock'], 'Staff scheduling, availability and time clock.', ['Shift swaps from phones', 'Availability in one place'], ['Most useful beyond a handful of staff'], ['Collect availability', 'Build next week’s shifts', 'Publish two weeks ahead']),
    T('shopify', 'Shopify', ['ecommerce'], 'https://www.shopify.com', ['solo', 'small', 'growing'], ['retail'], false, ['online store', 'point of sale', 'inventory'], 'Online store and in-person sales in one system.', ['Stock syncs between shop and website', 'Large app ecosystem'], ['Apps add monthly costs'], ['Add your products', 'Turn on inventory tracking', 'Connect a payment method']),
    T('square', 'Square', ['ecommerce', 'scheduling'], 'https://squareup.com', ['solo', 'small', 'growing'], ['retail', 'food', 'salon'], true, ['payments', 'point of sale', 'appointments'], 'Payments, point of sale and appointment booking.', ['Quick to start taking payments', 'Booking and payments together'], ['Best value if you use Square across the business'], ['Create your item list', 'Set up the point of sale', 'Turn on online booking if you take appointments']),
    T('notion', 'Notion', ['organization'], 'https://www.notion.com', ['solo', 'small', 'growing'], ALL, true, ['docs', 'wiki', 'checklists'], 'Docs, checklists and a team wiki in one place.', ['Flexible pages and databases', 'Good for SOPs'], ['Blank-page flexibility can slow you down'], ['Create a Team Handbook page', 'Add your opening checklist', 'Share with the team']),
    T('google-workspace', 'Google Workspace', ['organization'], 'https://workspace.google.com', ['solo', 'small', 'growing'], ALL, false, ['email', 'docs', 'shared drive'], 'Business email, docs, sheets and shared drives.', ['Everyone edits the same file', 'Works on any device'], ['Files scatter without a shared drive'], ['Set up business email', 'Create a shared drive', 'Move core checklists in']),
    T('gusto', 'Gusto', ['hr'], 'https://gusto.com', ['small', 'growing'], ALL, false, ['payroll', 'benefits', 'onboarding'], 'Payroll, benefits and new-hire paperwork.', ['Handles payroll tax filings', 'Digital onboarding'], ['Paid only; compare plans for your state'], ['Add your company details', 'Invite employees to onboard', 'Run a first payroll']),
    T('bamboohr', 'BambooHR', ['hr'], 'https://www.bamboohr.com', ['growing'], ALL, false, ['HR records', 'time off', 'performance'], 'HR records, time off and performance reviews.', ['Central employee records', 'Time-off tracking'], ['Built for teams larger than a few people'], ['Import employee records', 'Set time-off policies', 'Schedule review cycles'])
  ];
  function recommendTools(p) {
    const v = (p && p.values) || {};
    const type = p && p.type;
    const goals = Array.isArray(v.goals) ? v.goals : [];
    const emp = n(v.employees) || 1;
    const picks = [];
    const add = (id, why) => { if (!picks.find(x => x.id === id)) picks.push({ id, why }); };
    if (type === 'retail') add(v.painPoint === 'stock' || goals.includes('inventory') ? 'zoho-inventory' : 'shopify', 'Keeps stock and sales in sync');
    if (type === 'food') { add('square', 'Fast payments and a simple point of sale'); add('wheniwork', 'Schedules around your busy hours'); }
    if (type === 'salon') { add('square', 'Bookings, reminders and payments together'); add('canva', 'Quick posts that show your work'); }
    if (type === 'service') { add('calendly', 'Customers book estimates themselves'); add('hubspot', 'No quote or follow-up slips'); }
    if (goals.includes('automate')) add('zapier', 'Connects your apps without code');
    if (goals.includes('customers') || v.painPoint === 'customers') add('mailchimp', 'Brings past customers back');
    add(emp >= 6 ? 'slack' : 'trello', emp >= 6 ? 'Keeps a larger team in sync' : 'Simple task tracking for a small team');
    add('quickbooks', 'Live margin and cash numbers');
    return picks.slice(0, 4);
  }

  // ---------- Growth Assessment ----------
  const INDUSTRIES = [
    { id: 'retail', name: 'Retail', sub: 'Shops and boutiques', icon: 'shop' },
    { id: 'food', name: 'Food and beverage', sub: 'Cafés and restaurants', icon: 'cup' },
    { id: 'salon', name: 'Salon and spa', sub: 'Hair, nails, beauty', icon: 'scissors' },
    { id: 'service', name: 'Services', sub: 'Trades, cleaning, consulting', icon: 'wrench' },
    { id: 'other', name: 'Something else', sub: 'Studios, clinics, online', icon: 'spark' }
  ];
  const CM_EST = { retail: 40, food: 60, salon: 50, service: 50, other: 45 };
  const AOV = G.AOV;
  const ASSESS = [
    { id: 'industry', kind: 'choice', title: 'What industry are you in?', help: 'We’ll tailor every question and example to it.', options: INDUSTRIES },
    { id: 'sales', kind: 'money', title: 'What is your monthly revenue?', help: 'Your average monthly sales over the last three months.', range: () => [0, 500000], step: 500, scale: 'sq', graph: 'year', def: (a) => ({ retail: 40000, food: 50000, salon: 30000, service: 35000 }[a.industry] || 30000) },
    { id: 'profit', kind: 'money', title: 'What is your monthly profit?', help: 'What’s left after every cost. A loss is fine — slide below zero.', range: (a) => { const s = Math.max(n(a.sales) || 10000, 5000); return [-Math.round(s * 0.5 / 100) * 100, Math.round(s * 0.6 / 100) * 100]; }, step: 100, scale: 'lin', graph: 'margin', def: (a) => Math.round((n(a.sales) || 30000) * 0.1 / 100) * 100 },
    { id: 'cm', kind: 'pct', title: 'Of every $100 in sales, what do you keep?', help: 'After product, ingredients, supplies, card fees and commissions.', range: () => [5, 95], step: 1, graph: 'split', def: (a) => CM_EST[a.industry] || 45, estimateNote: 'a typical starting point for your industry' },
    { id: 'employees', kind: 'number', title: 'How many people are on your team?', help: 'Everyone who works in the business, including you.', range: () => [1, 60], step: 1, graph: 'people', def: () => 4 },
    { id: 'custMonthly', kind: 'number', title: (a) => ({ retail: 'How many customers do you serve monthly?', food: 'How many guests do you serve monthly?', salon: 'How many clients do you see monthly?', service: 'How many jobs do you complete monthly?' }[a.industry] || 'How many customers do you serve monthly?'), help: 'A rough count is fine.', range: () => [0, 20000], step: 10, scale: 'sq', graph: 'dots', def: (a) => Math.round((n(a.sales) || 30000) / (AOV[a.industry] || 60) / 10) * 10 },
    { id: 'invValue', kind: 'money', title: 'How much inventory do you hold?', help: 'Stock on hand, valued at what you paid for it.', show: (a) => ['retail', 'food', 'salon'].includes(a.industry), range: () => [0, 300000], step: 500, scale: 'sq', graph: 'invdays', def: (a) => Math.round((n(a.sales) || 30000) * (1 - (n(a.cm) || 45) / 100) * 1.5 / 500) * 500 },
    { id: 'custSpend', kind: 'money', title: 'How much do you spend on marketing?', help: 'Each month: ads, printing, promotions, sponsorships.', range: () => [0, 30000], step: 50, scale: 'sq', graph: 'share', def: (a) => Math.round((n(a.sales) || 30000) * 0.02 / 50) * 50 },
    { id: 'cash', kind: 'money', title: 'How much cash could the business use?', help: 'Bank balance minus bills already owed this month.', range: () => [0, 500000], step: 500, scale: 'sq', graph: 'runway', def: (a) => Math.round((n(a.sales) || 30000) * 0.6 / 500) * 500 },
    { id: 'expansionBudget', kind: 'money', title: 'What is your expansion budget?', help: 'What you could invest in growth without touching payroll money.', range: () => [0, 300000], step: 500, scale: 'sq', graph: 'budget', def: (a) => Math.round((n(a.cash) || 20000) * 0.4 / 500) * 500 },
    { id: 'peakUtil', kind: 'pct', title: 'How full are you at your busiest times?', help: 'Share of what you can handle that’s booked or busy at peak.', range: () => [0, 100], step: 1, graph: 'fill', def: () => 80 },
    { id: 'painPoint', kind: 'choice', title: 'What is your biggest challenge?', help: 'Pick the one that costs you the most sleep.', options: [{ id: 'cash', name: 'Cash flow', icon: 'coins' }, { id: 'customers', name: 'Not enough customers', icon: 'people' }, { id: 'busy', name: 'Too busy to keep up', icon: 'clock' }, { id: 'costs', name: 'Rising costs', icon: 'trend' }, { id: 'stock', name: 'Inventory problems', icon: 'boxes' }, { id: 'team', name: 'Team and hiring', icon: 'badge' }, { id: 'unsure', name: 'Not sure where to focus', icon: 'compass' }] },
    { id: 'goals', kind: 'multi', title: 'What are your growth goals?', help: 'Choose up to three.', max: 3, options: [{ id: 'hire', name: 'Hire help', icon: 'people' }, { id: 'customers', name: 'More customers', icon: 'megaphone' }, { id: 'space', name: 'More space or a location', icon: 'building' }, { id: 'profit', name: 'Higher profit', icon: 'coins' }, { id: 'inventory', name: 'Better inventory', icon: 'boxes' }, { id: 'automate', name: 'Automate operations', icon: 'chip' }] }
  ];
  const GOAL_DECISION = { hire: 'hire', customers: 'customers', space: 'space', inventory: 'inventory', profit: 'unsure', automate: 'unsure' };
  const PAIN_DECISION = { cash: 'unsure', customers: 'customers', busy: 'hire', costs: 'unsure', stock: 'inventory', team: 'hire', unsure: 'unsure' };
  function questionsFor(a) { return ASSESS.filter(q => !q.show || q.show(a)); }
  function profileFromAnswers(a, est, prior) {
    const values = Object.assign({}, (prior && prior.values) || {});
    ['sales', 'profit', 'cm', 'employees', 'custMonthly', 'invValue', 'custSpend', 'cash', 'expansionBudget', 'peakUtil'].forEach(k => { if (n(a[k]) !== null) values[k] = n(a[k]); });
    if (a.painPoint) values.painPoint = a.painPoint;
    values.goals = Array.isArray(a.goals) ? a.goals.slice(0, 3) : [];
    if (!['retail', 'food', 'salon'].includes(a.industry)) delete values.invValue;
    let warn = null;
    if (n(values.sales) !== null && n(values.cm) !== null && n(values.profit) !== null) {
      const contribution = values.sales * values.cm / 100;
      values.fixed = Math.round(contribution - values.profit);
      if (values.fixed < 0) { values.fixed = 0; warn = 'Your profit is higher than your margin allows, so fixed costs came out below zero. Check your margin.'; }
    }
    const goal = values.goals[0];
    const decision = goal ? GOAL_DECISION[goal] : PAIN_DECISION[values.painPoint] || 'unsure';
    const estimates = Object.assign({}, (prior && prior.estimates) || {});
    Object.keys(est || {}).forEach(k => { if (est[k]) estimates[k] = true; else delete estimates[k]; });
    if (estimates.cm || estimates.profit) estimates.fixed = true; else delete estimates.fixed;
    return { type: a.industry, decision, values, estimates, warn };
  }
  function answersFromProfile(p) {
    if (!p) return {};
    const v = p.values || {};
    const a = { industry: p.type };
    ['sales', 'cm', 'employees', 'custMonthly', 'invValue', 'custSpend', 'cash', 'expansionBudget', 'peakUtil', 'painPoint'].forEach(k => { if (v[k] !== undefined) a[k] = v[k]; });
    if (v.profit !== undefined) a.profit = v.profit;
    else if (n(v.sales) !== null && n(v.cm) !== null && n(v.fixed) !== null) a.profit = Math.round(v.sales * v.cm / 100 - v.fixed);
    if (Array.isArray(v.goals)) a.goals = v.goals.slice();
    return a;
  }

  // ---------- Academy extras ----------
  const FEATURED = ['afford-first-employee', 'busy-month-inventory', 'extend-hours-or-lease', 'marketing-test', 'revenue-without-expenses', 'repeat-customers', 'automate-operations'];
  const ROWS = [
    { t: 'Hiring and people', ids: ['afford-first-employee', 'onboarding-first-week', 'first-process'] },
    { t: 'Inventory', ids: ['busy-month-inventory', 'slow-stock'] },
    { t: 'Customers and marketing', ids: ['marketing-test', 'campaign-payoff', 'repeat-customers'] },
    { t: 'Money and cash', ids: ['contribution-margin', 'gross-vs-contribution', 'break-even', 'cash-flow', 'revenue-without-expenses'] },
    { t: 'Space and operations', ids: ['extend-hours-or-lease', 'automate-operations'] }
  ];
  // Chapters only where the creator's own timestamps were verified.
  const CHAPTERS = { 'contribution-margin': [[0, 'Purpose of contribution margin'], [13, 'What contribution margin is'], [30, 'Variable versus fixed costs'], [106, 'Contribution margin per unit'], [133, 'At low volumes'], [200, 'When it equals fixed costs']] };
  const RESOURCES = { 'busy-month-inventory': ['inventory-reorder'], 'afford-first-employee': ['new-hire-checklist', 'staffing-planner'], 'extend-hours-or-lease': ['location-comparison'], 'marketing-test': ['campaign-tracker'], 'campaign-payoff': ['campaign-tracker'], 'onboarding-first-week': ['new-hire-checklist'], 'slow-stock': ['inventory-reorder'], 'first-process': ['staffing-planner'] };
  const EXERCISES = {
    'busy-month-inventory': { q: 'You sell 10 units a day, your supplier takes 7 days, and you keep 20 as safety stock. What is your reorder point?', c: ['70 units', '90 units', '27 units'], a: 1, e: '10 × 7 = 70 sold while you wait, plus 20 safety stock = 90.' },
    'afford-first-employee': { q: 'A role costs $2,000 a month and you keep 50% of each sale. How much extra monthly revenue do you need?', c: ['$1,000', '$2,000', '$4,000'], a: 2, e: '$2,000 ÷ 0.50 = $4,000. Only half of each new sale pays for the role.' },
    'break-even': { q: 'Fixed costs are $10,000 a month and your contribution margin is 40%. What is your break-even revenue?', c: ['$14,000', '$25,000', '$4,000'], a: 1, e: '$10,000 ÷ 0.40 = $25,000.' },
    'contribution-margin': { q: 'You sell an item for $50 and it costs $20 in product and fees. What is the contribution margin?', c: ['40%', '60%', '30%'], a: 1, e: '($50 − $20) ÷ $50 = 60%.' },
    'gross-vs-contribution': { q: 'Which margin should you use to judge whether a new hire pays off?', c: ['Gross margin', 'Contribution margin', 'Net margin'], a: 1, e: 'Contribution margin includes card fees, commissions and other per-sale costs.' },
    'cash-flow': { q: 'You’re profitable but cash keeps falling. Which is the least likely cause?', c: ['Buying extra inventory', 'Customers paying late', 'A small price increase'], a: 2, e: 'A price increase brings cash in; inventory and late payers tie it up.' },
    'onboarding-first-week': { q: 'What should a new hire learn first?', c: ['Every task, all at once', 'The five tasks they’ll do most', 'Only the paperwork'], a: 1, e: 'Teach the common tasks first, one at a time, with someone to shadow.' },
    'extend-hours-or-lease': { q: 'Saturdays are full but Tuesdays are half empty. What’s the first step?', c: ['Sign a bigger lease', 'Move some demand to Tuesday', 'Hire two people'], a: 1, e: 'Fill the time you already pay for before adding rent.' },
    'marketing-test': { q: 'A $300 test leaves $10 of contribution per first sale. How many sales to break even?', c: ['30', '300', '10'], a: 0, e: '$300 ÷ $10 = 30 sales.' },
    'campaign-payoff': { q: '$500 spent, 30 orders at $40, 50% margin. Contribution after spend?', c: ['$100', '$700', '−$200'], a: 0, e: '30 × $40 = $1,200 × 0.50 = $600 − $500 = $100.' },
    'first-process': { q: 'Who should own a checklist?', c: ['Everyone', 'One named person', 'Whoever has time'], a: 1, e: 'One owner keeps it current; “everyone” means no one.' },
    'slow-stock': { q: 'You have 200 units and sell 2 a day. How many days of supply is that?', c: ['400 days', '100 days', '50 days'], a: 1, e: '200 ÷ 2 = 100 days.' },
    'revenue-without-expenses': { q: 'You raise prices 5% on $10,000 of monthly sales and keep every customer. How much more profit?', c: ['$500', '$200', '$5,000'], a: 0, e: '5% of $10,000 = $500, and it’s nearly all profit.' },
    'repeat-customers': { q: '100 customers each return twice a year at $40 with a 50% margin. Yearly contribution from those visits?', c: ['$8,000', '$4,000', '$2,000'], a: 1, e: '100 × 2 × $40 = $8,000 in sales × 50% = $4,000.' },
    'automate-operations': { q: 'Automation saves 5 hours a week of $20-an-hour work and costs $30 a month. Monthly net value?', c: ['About $70', 'About $403', 'About $433'], a: 1, e: '5 × $20 × 4.33 weeks ≈ $433 − $30 ≈ $403.' }
  };

  // ---------- hiring timeline (widget) ----------
  const TIMELINE = [['Define the role', 3], ['Write and post the job', 2], ['Collect applicants', 10], ['Interview', 7], ['Paid trial shift', 3], ['Offer and paperwork', 3], ['First week of training', 7]];

  // ---------- personalized 30 / 60 / 90 roadmap ----------
  function roadmap(p) {
    const st = G.stage5(p);
    const { m, v } = G.metrics(p);
    const est = (p && p.estimates) || {};
    const d = (p && p.decision) || 'unsure';
    const goals = Array.isArray(v.goals) ? v.goals : [];
    const P1 = [], P2 = [], P3 = [];
    const L = (type, id, label) => ({ type, id, label });
    if (est.cm || m.cm === null) P1.push({ id: 'margin', a: 'Confirm your true margin', cost: '$0', ben: 'Every number on the site gets sharper', time: '1 hour', target: 'Margin from last month’s real numbers', links: [L('tool', 'margin', 'Margin calculator')] });
    if (m.cashMonths !== undefined && m.cashMonths < 3) {
      const weekly = Math.max(50, Math.round(Math.max(m.profit || 0, 400) * 0.4 / C.WPM / 50) * 50);
      P1.push({ id: 'reserve', a: 'Start an automatic cash reserve', cost: money(weekly) + ' a week', ben: 'A cushion for slow months', time: '15 minutes', target: 'Reserve reaches ' + money(m.cashMonths < 1 ? m.fixed : 3 * m.fixed), links: [L('calc', 'runway', 'Cash runway')] });
    }
    if (m.profitMargin !== undefined && m.profitMargin !== null && m.profitMargin < 10) P1.push({ id: 'costs', a: 'Cut or renegotiate one big expense', cost: '$0', ben: 'About ' + money((m.fixed || 0) * 0.03) + ' a month', time: '2 hours', target: 'One expense down 5% or more', links: [L('tool', 'expense', 'Expense optimizer')] });
    P1.push({ id: 'track', a: m.peak === null || m.peak >= 85 ? 'Track busy hours for two weeks' : 'Track where customers come from', cost: '$0', ben: 'Know where growth will come from', time: '10 minutes a day', target: 'Two weeks of data', links: [m.peak === null || m.peak >= 85 ? L('template', 'staffing-planner', 'Staffing planner') : L('guide', 'customer-sources', 'Customer sources guide')] });
    if (m.sales) P1.push({ id: 'price', a: 'Review prices on your top 10 sellers', cost: '$0', ben: '+' + money(m.sales * 0.02) + ' a month at +2%', time: '2 hours', target: 'Prices updated where costs rose', links: [L('tool', 'pricing', 'Price change calculator')] });
    const hire = C.hiring({ wage: v.hireWage || 18, hours: v.hireHours || 20, burden: v.hireBurden || 12, margin: m.cm || 45 });
    if (d === 'hire' || goals.includes('hire')) P2.push({ id: 'hire-test', a: 'Test a part-time hire', cost: hire.ok ? money(hire.monthlyCost) + ' a month' : 'Wage × hours', ben: hire.ok ? 'Pays for itself at +' + money(hire.salesNeeded) + ' in sales' : 'Frees your busiest hours', time: '5 hours to hire', target: hire.ok ? 'Sales up ' + money(hire.salesNeeded / C.WPM) + ' a week by day 60' : 'Role covers busy hours', links: [L('calc', 'hiring', 'Hiring calculator'), L('widget', 'timeline', 'Hiring timeline')] });
    if (d === 'customers' || goals.includes('customers')) {
      const budget = Math.max(200, Math.round((m.sales || 20000) * 0.01 / 50) * 50);
      const per = m.aov && m.cm ? m.aov * m.cm / 100 : null;
      P2.push({ id: 'mkt-test', a: 'Run one tracked marketing test', cost: money(budget), ben: per ? 'Break-even at ' + Math.ceil(budget / per) + ' new customers' : 'Learn which channel works', time: '3 hours', target: per ? Math.ceil(budget / per) + '+ traced customers' : 'Every customer traced', links: [L('calc', 'marketing', 'Marketing calculator'), L('widget', 'campaign', 'Campaign builder')] });
      P2.push({ id: 'repeat', a: 'Offer every customer a next visit', cost: '$0', ben: 'More repeat sales', time: '5 minutes a day', target: 'Repeat rate up 5 points', links: [L('lesson', 'repeat-customers', 'Repeat customers lesson')] });
    }
    if (d === 'space' || goals.includes('space')) P2.push(Array.isArray(v.quietDays) && v.quietDays.length || (m.peak !== null && m.peak >= 85) ? { id: 'shift', a: 'Move demand into quieter days', cost: 'A small offer for regulars', ben: 'Frees peak slots with no new rent', time: '1 hour a week', target: '20 regulars offered, half accept', links: [L('tool', 'utilization', 'Space utilization')] } : { id: 'hours-test', a: 'Test extended hours for six weeks', cost: 'Extra staffing and utilities', ben: 'Capacity without a lease', time: '2 hours to plan', target: 'Extra hours cover their cost', links: [L('calc', 'space', 'Space calculator')] });
    if (d === 'inventory' || goals.includes('inventory')) P2.push({ id: 'reorder', a: 'Reorder top sellers by reorder point', cost: 'Your next order', ben: 'Fewer stockouts, less cash tied up', time: '2 hours', target: 'No stockouts on your top 10', links: [L('calc', 'inventory', 'Inventory calculator'), L('tool', 'turnover', 'Turnover analysis')] });
    if (goals.includes('automate')) P2.push({ id: 'automate', a: 'Automate one weekly task', cost: 'Tool plan varies', ben: 'Hours back every week', time: '3 hours to set up', target: '2+ hours saved a week', links: [L('tool', 'automation', 'Automation savings'), L('tools', 'automation', 'Automation tools')] });
    if (!P2.length || goals.includes('profit')) P2.push({ id: 'price-test', a: 'Test a 3% price increase', cost: '$0', ben: m.sales ? '+' + money(m.sales * 0.03) + ' a month' : 'Higher margin', time: '1 hour', target: 'Customer count holds within 2%', links: [L('tool', 'pricing', 'Price change calculator')] });
    P3.push({ id: 'review', a: 'Review each test against its target', cost: '$0', ben: 'Decide with evidence, not hope', time: '1 hour', target: 'Each test: keep, adjust or stop', links: [L('page', 'plan', 'My Plan')] });
    if (st.index >= 3) P3.push({ id: 'expand', a: d === 'space' ? 'Price out the bigger space' : 'Plan your next growth step', cost: m.budget ? 'Up to ' + money(m.budget) : 'Your expansion budget', ben: 'A step sized to your cash', time: '3 hours', target: 'Simulator shows positive cash at month 12', links: [L('page', 'simulator', 'Growth Simulator')] });
    else P3.push({ id: 'cushion', a: 'Reach the next stage requirement', cost: '$0', ben: 'Unlocks the next growth step', time: 'Ongoing', target: st.next && st.next[0] ? st.next[0].label : 'Hold your gains', links: [L('page', 'dashboard', 'Dashboard')] });
    P3.push({ id: 'next90', a: 'Set your next 90-day goals', cost: '$0', ben: 'Momentum into the next quarter', time: '1 hour', target: 'Three written goals', links: [L('page', 'assessment', 'Retake the assessment')] });
    return [
      { id: 'p1', days: 'First 30 days', title: 'Identify and improve', items: P1.slice(0, 4) },
      { id: 'p2', days: 'Days 31–60', title: 'Implement and test', items: P2.slice(0, 3) },
      { id: 'p3', days: 'Days 61–90', title: 'Evaluate and expand', items: P3.slice(0, 3) }
    ];
  }

  return { HUB, TOOL_CATS, DIRECTORY, recommendTools, INDUSTRIES, ASSESS, questionsFor, profileFromAnswers, answersFromProfile, FEATURED, ROWS, CHAPTERS, RESOURCES, EXERCISES, TIMELINE, roadmap, CM_EST };
});
