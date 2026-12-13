# AGENTS.md

Instructions for AI coding agents working in this repository.

## What this is

The official CLI, JavaScript SDK and stdio MCP bridge for the AluxuryWatch store API (https://aluxurywatches.com). The store sells replica (העתק) watches in Israel; every product is a replica, not an original product of the brand it resembles. Keep that label in every description, example and output you write.

## Layout

- `src/index.js`: the SDK (`AluxuryWatch` class). ES module, no dependencies, Node 18+ (`fetch`).
- `src/index.d.ts`: hand-written types. Update them with every public API change.
- `bin/cli.js`: the `aluxurywatch` command. `mcp` forwards newline-delimited JSON-RPC from stdin to `https://aluxurywatches.com/mcp`.
- `skills/shop-aluxurywatch/SKILL.md`: agent skill for shopping at the store.

## Commands

- Run the CLI locally: `node bin/cli.js search "Nautilus blue"`
- Smoke test: `node bin/cli.js info && node bin/cli.js list --limit 2`
- There is no build step and no test framework. Do not add dependencies.

## API facts

- Base URL `https://aluxurywatches.com`. No authentication. 240 requests per minute per IP (`RateLimit-*` headers).
- REST list endpoint: `GET /api/v1/products` with `limit` and an opaque `cursor`; read `next_cursor` and `has_more`.
- MCP endpoint: `POST /mcp` (stateless JSON-RPC). Tools: `search_products`, `get_product`, `get_store_info`, `create_checkout_link`.
- `create_checkout_link` builds a URL only. Never write code that submits the checkout form or a payment.
- Contract and deprecation policy: https://aluxurywatches.com/developers/versioning . OpenAPI: https://aluxurywatches.com/openapi.json

## Conventions

- Plain JavaScript, 2 spaces, single quotes, semicolons.
- Errors are thrown as `AluxuryWatchError` with `status` and `code`.
- The CLI prints human text by default and raw JSON with `--json`.
