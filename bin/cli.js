#!/usr/bin/env node
import { createInterface } from 'node:readline';
import { AluxuryWatch, VERSION, DEFAULT_BASE_URL } from '../src/index.js';

const HELP = `aluxurywatch ${VERSION}: CLI for the AluxuryWatch store API (replica watches, Israel, prices in ILS)

Usage:
  aluxurywatch search <query> [--brand <name>] [--min-price <n>] [--max-price <n>] [--limit <n>]
  aluxurywatch list [--q <words>] [--brand <name>] [--limit <n>] [--cursor <cursor>]
  aluxurywatch product <id>
  aluxurywatch checkout <id> [--qty <n>] [--option key=value ...]
  aluxurywatch info
  aluxurywatch ask <question>
  aluxurywatch mcp            Run a local (stdio) MCP server that forwards to the store's MCP endpoint

Options:
  --json            Print raw JSON
  --base-url <url>  API base URL (default ${DEFAULT_BASE_URL})
  -h, --help        Show this help
  -v, --version     Show the version

Every product is a replica, not an original product of the brand it resembles.
Docs: https://aluxurywatches.com/developers`;

function parse(argv) {
  const pos = [], opt = { option: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json' || a === '--help' || a === '--version') opt[a.slice(2)] = true;
    else if (a === '-h') opt.help = true;
    else if (a === '-v') opt.version = true;
    else if (a.startsWith('--')) {
      const k = a.slice(2), v = argv[++i];
      if (v === undefined) throw new Error(`Missing value for --${k}`);
      if (k === 'option') opt.option.push(v); else opt[k] = v;
    } else pos.push(a);
  }
  return { pos, opt };
}
const money = (n) => '₪' + Number(n || 0).toLocaleString('en-US');
const out = (x) => process.stdout.write(x + '\n');

function printProducts(list) {
  for (const p of list) out(`${String(p.id).padEnd(7)} ${money(p.price_from).padEnd(8)} ${p.in_stock ? 'in stock ' : 'sold out '} ${p.name}\n        ${p.url}`);
}

async function mcpStdio(store) {
  // Newline-delimited JSON-RPC on stdin/stdout, forwarded to the remote Streamable HTTP endpoint.
  const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
  for await (const line of rl) {
    const t = line.trim();
    if (!t) continue;
    let msg;
    try { msg = JSON.parse(t); } catch { out(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })); continue; }
    try {
      const res = await fetch(store.baseUrl + '/mcp', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'User-Agent': store.userAgent }, body: JSON.stringify(msg) });
      const text = await res.text();
      if (msg.id !== undefined && text.trim()) out(text.trim());
    } catch (e) {
      if (msg.id !== undefined) out(JSON.stringify({ jsonrpc: '2.0', id: msg.id, error: { code: -32000, message: 'Upstream request failed: ' + e.message } }));
    }
  }
}

async function main() {
  const { pos, opt } = parse(process.argv.slice(2));
  if (opt.version) return out(VERSION);
  const cmd = pos[0];
  if (opt.help || !cmd || cmd === 'help') return out(HELP);
  const store = new AluxuryWatch({ baseUrl: opt['base-url'], userAgent: `aluxurywatch-cli/${VERSION}` });
  const num = (k) => (opt[k] !== undefined ? Number(opt[k]) : undefined);
  let data;
  switch (cmd) {
    case 'mcp': return mcpStdio(store);
    case 'search':
      data = await store.search({ query: pos.slice(1).join(' '), brand: opt.brand, minPrice: num('min-price'), maxPrice: num('max-price'), limit: num('limit') });
      if (opt.json) break;
      out(`${data.total_matches} matching, showing ${data.returned} (replica watches, starting prices in ILS)`);
      return printProducts(data.products);
    case 'list':
      data = await store.listProducts({ q: opt.q, brand: opt.brand, minPrice: num('min-price'), maxPrice: num('max-price'), limit: num('limit'), cursor: opt.cursor });
      if (opt.json) break;
      printProducts(data.items);
      return out(data.has_more ? `More: --cursor ${data.next_cursor}` : 'End of list.');
    case 'product':
      if (!pos[1]) throw new Error('Usage: aluxurywatch product <id>');
      data = await store.getProduct(pos[1]);
      if (opt.json) break;
      out(`${data.name}\n${data.url}\nFrom ${money(data.price_from)}, ${data.in_stock ? 'in stock' : 'out of stock'}\n`);
      for (const o of data.options || []) out(`  ${o.key}${o.required ? ' (required)' : ''}: ${(o.values || []).join(' | ')}`);
      return out(`\nOrder: aluxurywatch checkout ${data.id} --option key=value ...`);
    case 'checkout': {
      if (!pos[1]) throw new Error('Usage: aluxurywatch checkout <id> [--qty n] [--option key=value ...]');
      const options = {};
      for (const kv of opt.option) { const i = kv.indexOf('='); if (i < 1) throw new Error(`Bad --option "${kv}", use key=value`); options[kv.slice(0, i)] = kv.slice(i + 1); }
      data = await store.createCheckoutLink([{ productId: Number(pos[1]), quantity: num('qty') || 1, options }]);
      if (opt.json) break;
      return out(`Total: ${money(data.total)} (${data.shipping})\nCheckout: ${data.checkout_url}\nNothing is ordered or charged until payment on the checkout page.`);
    }
    case 'info':
      data = await store.getStoreInfo();
      if (opt.json) break;
      out(`${data.store}: ${data.sells}\n${data.website}  currency ${data.currency}\n`);
      for (const b of data.brands || []) out(`  ${String(b.brand_style).padEnd(18)} ${String(b.models).padStart(4)} models  ${money(b.price_from)} to ${money(b.price_to)}`);
      return out(`\nContact: WhatsApp ${data.contact.whatsapp}, ${data.contact.email}`);
    case 'ask':
      data = await store.ask(pos.slice(1).join(' '));
      if (opt.json) break;
      for (const r of data.results || []) out(`${r.name}\n  ${r.url}\n  ${r.description}`);
      return;
    default:
      throw new Error(`Unknown command "${cmd}". Run aluxurywatch --help`);
  }
  out(JSON.stringify(data, null, 2));
}

main().catch((e) => { process.stderr.write(`Error: ${e.message}\n`); process.exitCode = 1; });
