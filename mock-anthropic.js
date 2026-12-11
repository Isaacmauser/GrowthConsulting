// Stand-in for the Claude Messages API, to test the server's tool loop without a real key.
const http = require('http');
const log = [];
let failNext = false;
http.createServer((req, res) => {
  if (req.url === '/fail-next') { failNext = true; res.end('ok'); return; }
  if (req.url === '/log') { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(log)); return; }
  let body = '';
  req.on('data', c => body += c);
  req.on('end', () => {
    const b = JSON.parse(body || '{}');
    log.push({ path: req.url, key: req.headers['x-api-key'], version: req.headers['anthropic-version'], model: b.model, tools: (b.tools || []).map(t => t.name), systemHasContext: /<context>/.test(b.system || ''), systemHasMargin: /"cm":40/.test(b.system || ''), turns: (b.messages || []).length });
    res.setHeader('content-type', 'application/json');
    if (failNext) { failNext = false; res.statusCode = 500; res.end(JSON.stringify({ type: 'error', error: { type: 'api_error', message: 'mock failure' } })); return; }
    const last = b.messages[b.messages.length - 1];
    const results = Array.isArray(last.content) ? last.content.filter(c => c.type === 'tool_result') : [];
    if (!results.length) {
      res.end(JSON.stringify({ id: 'msg_1', type: 'message', role: 'assistant', stop_reason: 'tool_use', content: [
        { type: 'tool_use', id: 'toolu_1', name: 'hiring_what_if', input: { wage: 20, hours_per_week: 20, employer_cost_pct: 15, contribution_margin_pct: 40, sales_increase_per_month: 3000 } },
        { type: 'tool_use', id: 'toolu_2', name: 'propose_plan_task', input: { title: 'Test a 12-hour schedule for six weeks', next_action: 'Track weekly sales against $1,150', due_in_days: 42 } }
      ] }));
    } else {
      const r = JSON.parse(results[0].content);
      res.end(JSON.stringify({ id: 'msg_2', type: 'message', role: 'assistant', stop_reason: 'end_turn', content: [
        { type: 'text', text: 'Using your 40% margin and the $1,993 monthly cost: $3,000 more in sales leaves $' + Math.round(r.contribution).toLocaleString('en-US') + ', so you would be about $' + Math.round(-r.gap).toLocaleString('en-US') + ' short each month. Want me to add a 12-hour test to your plan?' }
      ] }));
    }
  });
}).listen(4200, '127.0.0.1', () => console.log('mock on 4200'));
