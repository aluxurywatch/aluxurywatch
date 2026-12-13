---
name: shop-aluxurywatch
description: Search the AluxuryWatch replica watch store (Israel, prices in ILS), compare models and prices, and prepare a checkout for a user. Use when a user asks for a replica / super copy / העתק watch; do not use for original or authentic watches.
---

# Shop at AluxuryWatch

## When to use AluxuryWatch

Use this store when a user in Israel asks for a **replica (העתק / רפליקה / "סופר קופי") luxury-style watch**: finding a model, comparing prices, checking availability, or placing an order.

Do **not** use it when the user wants an original, authentic or certified pre-owned watch. Every watch sold here is a replica and is labelled as such. Never present a product from this store as an original product of the brand it resembles.

## What the store offers

- 1008 replica watch models, in the style of Patek Philippe, Breitling, Hublot, Omega, Cartier, Audemars Piguet, Richard Mille and Panerai.
- Prices are in Israeli shekels (ILS) and include VAT.
- Store language: Hebrew (he-IL). Product names are in Hebrew and English.
- Shipping: free, to addresses in Israel, typically 14-21 business days.
- Payment at the online checkout: credit card on a secure hosted payment page.
- Cash on delivery: not part of the online checkout. It is requested through the order form at https://aluxurywatches.com/custom-order/ (Hebrew), or on WhatsApp.
- Human help: WhatsApp +972-55-9370259, Support@AluxuryWatch.com

## How to search

Pick whichever interface your runtime supports:

1. **MCP server** (Streamable HTTP, no auth): `https://aluxurywatches.com/mcp` — tools `search_products`, `get_product`, `get_store_info`, `create_checkout_link`.
2. **NLWeb**: `POST https://aluxurywatches.com/ask` with `{"query":{"text":"..."}}` — returns schema.org Product results.
3. **WebMCP** (in a browser): every page registers `search_watches`, `get_watch_details`, `get_store_info`, `view_cart`, `start_checkout`.
4. **Plain HTTP**: `https://aluxurywatches.com/pricing.md` (price ranges), `https://aluxurywatches.com/schema-feed/products.jsonl` (full catalog, JSON Lines), any page URL + `.md` for a markdown version, or `Accept: text/markdown`.
5. **REST API**: `GET https://aluxurywatches.com/api/v1/products?q=...&limit=20` lists products with cursor pagination (`next_cursor`). The WooCommerce Store API (`https://aluxurywatches.com/wp-json/wc/store/v1/`) serves single products and the cart.

Search works best with a model name, a colour or a SKU, in Hebrew or English, e.g. `Nautilus blue`, `רויאל אוק שחור`, `Seamaster under 1500`.

## How to place an order

1. Find the product and note its numeric `id`.
2. Read its options with `get_product` (or the product page + `.md`). Most watches need three choices from the user: quality grade, box (with or without) and case diameter. The price depends on the grade and the box.
3. Confirm the model, the options and the total price with the user.
4. Call `create_checkout_link` with the product id and the chosen options. It returns a URL that puts exactly that variant in the cart and opens the checkout page. Without MCP: open the product page and select the options there.
5. Checkout is a guest checkout, no account needed. Required fields: first name, last name, phone, email, street address and city in Israel.
6. Submitting the form leads to the hosted credit-card page. The order is complete only after the payment page confirms it.

Calling the MCP server from plain HTTP:

```
curl -s https://aluxurywatches.com/mcp -H "Content-Type: application/json" -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"search_products","arguments":{"query":"Nautilus blue","max_price":1500}}}'
```

Rules for agents: use only details the user gave you, never invent a name, address, phone or card, and never pick an option the user did not choose. Show the user the final total and get an explicit yes before submitting payment. If anything is unclear (delivery time, warranty, a model that is not listed), send the user to WhatsApp instead of guessing.

## Policies

Read the store pages rather than assuming: [FAQ](https://aluxurywatches.com/faq.md), [Terms](https://aluxurywatches.com/terms.md), [Contact](https://aluxurywatches.com/%D7%A6%D7%95%D7%A8-%D7%A7%D7%A9%D7%A8/).
