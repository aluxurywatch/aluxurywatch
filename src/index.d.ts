export declare const DEFAULT_BASE_URL: string;
export declare const VERSION: string;
export interface Product { id: number; name: string; product_type: string; brand_style: string; price_from: number; currency: string; in_stock: boolean; sku: string; url: string; markdown_url: string; image: string; relevance?: number; }
export interface SearchResult { total_matches: number; returned: number; products: Product[]; }
export interface ProductPage { items: Product[]; next_cursor: string | null; has_more: boolean; limit: number; }
export interface CheckoutLink { checkout_url: string; items: unknown[]; total: number; currency: string; shipping: string; next_steps: string; }
export declare class AluxuryWatchError extends Error { status?: number; code?: string | number; }
export declare class AluxuryWatch {
  constructor(options?: { baseUrl?: string; fetch?: typeof fetch; userAgent?: string });
  rpc(method: string, params?: unknown): Promise<any>;
  callTool(name: string, args?: Record<string, unknown>): Promise<any>;
  search(p?: { query?: string; brand?: string; minPrice?: number; maxPrice?: number; limit?: number }): Promise<SearchResult>;
  getProduct(id: number): Promise<any>;
  getStoreInfo(): Promise<any>;
  createCheckoutLink(items: Array<{ productId: number; quantity?: number; options?: Record<string, string>; variationId?: number }>): Promise<CheckoutLink>;
  listProducts(p?: { q?: string; brand?: string; minPrice?: number; maxPrice?: number; limit?: number; cursor?: string }): Promise<ProductPage>;
  iterateProducts(p?: { q?: string; brand?: string; minPrice?: number; maxPrice?: number; limit?: number }): AsyncGenerator<Product>;
  ask(text: string): Promise<any>;
}
export default AluxuryWatch;
