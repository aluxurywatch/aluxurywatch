# aluxurywatch

Official CLI, JavaScript SDK and local MCP server for the [AluxuryWatch](https://aluxurywatches.com) store API.

AluxuryWatch is a replica (העתק) watch store in Israel, prices in ILS. **Every product is a replica and not an original product of the brand it resembles.** The API is public, free and needs no API key.

- API documentation: https://aluxurywatches.com/developers
- MCP server: https://aluxurywatches.com/developers/mcp (endpoint `https://aluxurywatches.com/mcp`, registry name `com.aluxurywatches/store`)
- OpenAPI: https://aluxurywatches.com/openapi.json
- Sandbox: https://aluxurywatches.com/sandbox

## Install

```bash
brew install aluxurywatch/tap/aluxurywatch            # Homebrew (macOS, Linux)
npm install -g github:aluxurywatch/aluxurywatch       # npm, straight from the GitHub repository
npx -y github:aluxurywatch/aluxurywatch info          # run once without installing
```

Needs Node.js 18 or newer. After installing, the command is `aluxurywatch`.

## CLI

```bash
aluxurywatch search "Nautilus blue" --max-price 1500
aluxurywatch list --brand omega --limit 20        # cursor pagination: --cursor <next_cursor>
aluxurywatch product 18703                        # options the buyer must choose + prices
aluxurywatch checkout 18703 --option grade=AAA+ --option box=no --option diameter=40
aluxurywatch info
aluxurywatch ask "Seamaster under 1500"
```

Add `--json` to any command for machine-readable output. `checkout` only builds a link: nothing is ordered or charged until the user pays on the checkout page.

## Local MCP server (stdio)

The store runs a remote MCP server (Streamable HTTP). Clients that only start local servers can use this package as a bridge:

```json
{
  "mcpServers": {
    "aluxurywatch": { "command": "npx", "args": ["-y", "github:aluxurywatch/aluxurywatch", "mcp"] }
  }
}
```

Clients that support remote servers should connect directly: `https://aluxurywatches.com/mcp`.

Tools: `search_products`, `get_product`, `get_store_info`, `create_checkout_link`.

## SDK

```bash
npm install github:aluxurywatch/aluxurywatch
```

```js
import { AluxuryWatch } from 'aluxurywatch';

const store = new AluxuryWatch();

const { products } = await store.search({ query: 'Nautilus blue', maxPrice: 1500 });
const details = await store.getProduct(products[0].id);   // options + price table

for await (const p of store.iterateProducts({ brand: 'Omega' })) {
  console.log(p.id, p.name, p.price_from);
}

const link = await store.createCheckoutLink([
  { productId: products[0].id, options: { grade: 'AAA+', box: 'no', diameter: '40' } },
]);
console.log(link.checkout_url, link.total);
```

Node 18 or newer. No dependencies.

## Rules for agents

Use only details the user gave you, never pick an option the user did not choose, show the final total and get an explicit yes before payment, and never present a product from this store as an original brand product. Full guide: https://aluxurywatches.com/agents.md

## License

MIT
