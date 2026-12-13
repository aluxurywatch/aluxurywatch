/**
 * AluxuryWatch SDK: a small client for the public store API at https://aluxurywatches.com.
 * No API key. Every product in the store is a replica, not an original product of the brand it resembles.
 */
export const DEFAULT_BASE_URL = 'https://aluxurywatches.com';
export const VERSION = '1.0.0';

export class AluxuryWatchError extends Error {
  constructor(message, { status, code } = {}) {
    super(message);
    this.name = 'AluxuryWatchError';
    this.status = status;
    this.code = code;
  }
}

export class AluxuryWatch {
  /** @param {{ baseUrl?: string, fetch?: typeof fetch, userAgent?: string }} [options] */
  constructor(options = {}) {
    this.baseUrl = (options.baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, '');
    this.fetch = options.fetch || globalThis.fetch;
    this.userAgent = options.userAgent || `aluxurywatch-sdk/${VERSION}`;
    this._id = 0;
    if (typeof this.fetch !== 'function') throw new AluxuryWatchError('fetch is not available: use Node 18+ or pass options.fetch');
  }

  async _json(path, init = {}) {
    const res = await this.fetch(this.baseUrl + path, {
      ...init,
      headers: { Accept: 'application/json', 'User-Agent': this.userAgent, ...(init.headers || {}) },
    });
    let body = null;
    try { body = await res.json(); } catch { /* not JSON */ }
    if (!res.ok) throw new AluxuryWatchError((body && body.message) || `HTTP ${res.status}`, { status: res.status, code: body && body.code });
    return body;
  }

  /** Raw JSON-RPC call to the MCP endpoint. */
  async rpc(method, params) {
    const body = await this._json('/mcp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: ++this._id, method, params: params || {} }),
    });
    if (body && body.error) throw new AluxuryWatchError(body.error.message, { code: body.error.code });
    return body ? body.result : null;
  }

  /** Call an MCP tool and return its structured result. */
  async callTool(name, args = {}) {
    const r = await this.rpc('tools/call', { name, arguments: args });
    if (r && r.isError) throw new AluxuryWatchError(r.content && r.content[0] ? r.content[0].text : 'Tool error', { code: 'tool_error' });
    return r ? r.structuredContent : null;
  }

  /** Ranked search. @param {{ query?: string, brand?: string, minPrice?: number, maxPrice?: number, limit?: number }} p */
  search(p = {}) {
    const a = {};
    if (p.query) a.query = p.query;
    if (p.brand) a.brand = p.brand;
    if (p.minPrice) a.min_price = p.minPrice;
    if (p.maxPrice) a.max_price = p.maxPrice;
    if (p.limit) a.limit = p.limit;
    return this.callTool('search_products', a);
  }

  /** Product details, options the buyer must choose, and the price table. */
  getProduct(id) { return this.callTool('get_product', { id: Number(id) }); }

  /** Store facts: brands, price ranges, shipping, payment, contact. */
  getStoreInfo() { return this.callTool('get_store_info', {}); }

  /**
   * Build a checkout link. Nothing is ordered or charged: the user pays on the checkout page.
   * @param {Array<{ productId: number, quantity?: number, options?: Record<string,string>, variationId?: number }>} items
   */
  createCheckoutLink(items) {
    return this.callTool('create_checkout_link', {
      items: items.map((i) => ({ product_id: Number(i.productId), quantity: i.quantity || 1, options: i.options || {}, ...(i.variationId ? { variation_id: i.variationId } : {}) })),
    });
  }

  /** One batch of the catalog in id order. Pass the returned next_cursor as cursor for the next batch. */
  listProducts(p = {}) {
    const q = new URLSearchParams();
    if (p.q) q.set('q', p.q);
    if (p.brand) q.set('brand', p.brand);
    if (p.minPrice) q.set('min_price', String(p.minPrice));
    if (p.maxPrice) q.set('max_price', String(p.maxPrice));
    if (p.limit) q.set('limit', String(p.limit));
    if (p.cursor) q.set('cursor', p.cursor);
    const qs = q.toString();
    return this._json('/api/v1/products' + (qs ? '?' + qs : ''));
  }

  /** Async iterator over every product that matches the filters. */
  async *iterateProducts(p = {}) {
    let cursor = p.cursor;
    do {
      const page = await this.listProducts({ ...p, cursor });
      for (const item of page.items) yield item;
      cursor = page.has_more ? page.next_cursor : null;
    } while (cursor);
  }

  /** Natural-language search (NLWeb). Returns schema.org Product objects. */
  ask(text) {
    return this._json('/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: { text } }) });
  }
}

export default AluxuryWatch;
