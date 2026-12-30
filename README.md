<p align="center">
  <img src="assets/hero.png" alt="Memecoin MCP Server" width="100%">
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/blixtrade/.github/main/assets/icons/claude.svg" alt="claude" height="26">&nbsp;&nbsp;<img src="https://raw.githubusercontent.com/blixtrade/.github/main/assets/icons/cursor.svg" alt="cursor" height="26">&nbsp;&nbsp;<img src="https://raw.githubusercontent.com/blixtrade/.github/main/assets/icons/solana.png" alt="solana" height="26">&nbsp;&nbsp;<img src="https://raw.githubusercontent.com/blixtrade/.github/main/assets/icons/pumpfun.png" alt="pumpfun" height="26">&nbsp;&nbsp;<img src="https://raw.githubusercontent.com/blixtrade/.github/main/assets/icons/blix.png" alt="blix" height="26">&nbsp;&nbsp;<img src="https://raw.githubusercontent.com/blixtrade/.github/main/assets/icons/nodejs.svg" alt="nodejs" height="26">
</p>

<p align="center">
  <a href="https://github.com/blixtrade/memecoin-mcp-server/stargazers"><img src="https://img.shields.io/github/stars/blixtrade/memecoin-mcp-server?style=for-the-badge&logo=github&color=8b5cf6&labelColor=0b101b" alt="GitHub stars"></a>
  <img src="https://img.shields.io/badge/Dependencies-0-14f195?style=for-the-badge&labelColor=0b101b" alt="0 Dependencies">
  <img src="https://img.shields.io/badge/MCP-Ready-8b5cf6?style=for-the-badge&logo=anthropic&logoColor=white&labelColor=0b101b">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-38bdf8?style=for-the-badge&labelColor=0b101b" alt="MIT"></a>
</p>

<p align="center">
  <b><a href="https://blixtrade.github.io">🌐 Live Web Hub (45+ Tools)</a></b> ·
  <b><a href="https://memecoinapi.com">🔌 Memecoin API</a></b> ·
  <b><a href="https://github.com/blixtrade">🛠️ @blixtrade Org</a></b>
</p>

---

# Memecoin MCP Server

[![Memecoin MCP Server](https://glama.ai/mcp/servers/blixtrade/memecoin-mcp-server/badges/score.svg)](https://glama.ai/mcp/servers/blixtrade/memecoin-mcp-server)

Memecoin MCP server for Claude, Cursor, Windsurf and any AI agent: pump.fun launches, rug checks, holders, bundles, dev history, wallet PnL and trending coins as tools. Hosted, or local via stdio.

<p>
  <a href="https://memecoinapi.com"><b>Powered by memecoinapi.com</b></a>: one API for pump.fun and every memecoin launchpad.
  &nbsp;<a href="https://memecoinapi.com/keys"><b>Get an API key &rarr;</b></a>
</p>

[![npm version](https://img.shields.io/npm/v/memecoin-mcp-server?color=14f195)](https://www.npmjs.com/package/memecoin-mcp-server) [![npm downloads](https://img.shields.io/npm/dm/memecoin-mcp-server)](https://www.npmjs.com/package/memecoin-mcp-server) [![GitHub stars](https://img.shields.io/github/stars/blixtrade/memecoin-mcp-server?style=flat&color=14f195)](https://github.com/blixtrade/memecoin-mcp-server/stargazers) [![MCP Registry](https://img.shields.io/badge/MCP%20Registry-io.github.blixtrade%2Fmemecoin--mcp--server-8b5cf6)](https://registry.modelcontextprotocol.io/v0/servers?search=blixtrade) [![Tests](https://github.com/blixtrade/memecoin-mcp-server/actions/workflows/test.yml/badge.svg)](https://github.com/blixtrade/memecoin-mcp-server/actions/workflows/test.yml) ![license](https://img.shields.io/badge/license-MIT-green) ![deps](https://img.shields.io/badge/dependencies-0-brightgreen)

<p align="center">
  <img src="assets/demo.svg" alt="memecoin-mcp-server terminal demo" width="820">
</p>


## Hosted (no install)

The server runs at `https://api.memecoinapi.com/mcp` (Streamable HTTP). Clients that speak remote MCP can use it directly:

```bash
claude mcp add --transport http memecoin https://api.memecoinapi.com/mcp --header "Authorization: Bearer c2a_your_key"
```

## Local (stdio)

For clients that only run local servers, this package is a tiny stdio bridge to the hosted one.

**Claude Desktop** (`claude_desktop_config.json`), **Cursor** (`.cursor/mcp.json`), **Windsurf**:

```json
{
  "mcpServers": {
    "memecoin": {
      "command": "npx",
      "args": ["-y", "memecoin-mcp-server"],
      "env": { "MEMECOINAPI_KEY": "c2a_your_key" }
    }
  }
}
```

**Claude Code**:

```bash
claude mcp add memecoin -e MEMECOINAPI_KEY=c2a_your_key -- npx -y memecoin-mcp-server
```

Then ask things like *"Is 8o9Y...pump safe to buy?"*, *"Who were the first buyers of this coin?"* or *"What is trending on pump.fun right now?"*. The tool list comes from the server, so new endpoints show up without updating this package. Details: [memecoinapi.com/mcp](https://memecoinapi.com/mcp/).

### CLI options

Use either flag on its own or combine them. This example uses a custom gateway with a 60-second timeout per request.

```bash
npx -y memecoin-mcp-server --url https://gateway.example.com/mcp --timeout 60000
```

- `--url <endpoint>` overrides the hosted MCP endpoint. The URL must start with `http://` or `https://`. Choose a trusted gateway because the bridge sends it any configured API key.
- `--timeout <ms>` sets the request timeout in milliseconds. Use a positive integer. The default is `30000` (30 seconds).

## More free tools

- [memecoin-api](https://github.com/blixtrade/memecoin-api)
- [pumpfun-new-tokens](https://github.com/blixtrade/pumpfun-new-tokens)
- [memecoin-safety-score](https://github.com/blixtrade/memecoin-safety-score)
- [pumpfun-bonding-curve](https://github.com/blixtrade/pumpfun-bonding-curve)
- [memecoin-bundle-checker](https://github.com/blixtrade/memecoin-bundle-checker)
- [pumpfun-sniper-checker](https://github.com/blixtrade/pumpfun-sniper-checker)
- [pumpfun-dev-checker](https://github.com/blixtrade/pumpfun-dev-checker)
- [memecoin-trending](https://github.com/blixtrade/memecoin-trending)
- [memecoin-holders](https://github.com/blixtrade/memecoin-holders)
- [memecoin-honeypot-checker](https://github.com/blixtrade/memecoin-honeypot-checker)
- [pumpfun-graduation-tracker](https://github.com/blixtrade/pumpfun-graduation-tracker)
- [pumpfun-stream](https://github.com/blixtrade/pumpfun-stream)
- [memecoin-wallet-pnl](https://github.com/blixtrade/memecoin-wallet-pnl)
- [memecoin-price](https://github.com/blixtrade/memecoin-price)
- [pumpfun-creator-fees](https://github.com/blixtrade/pumpfun-creator-fees)
- [memecoin-launchpad-tracker](https://github.com/blixtrade/memecoin-launchpad-tracker)
- [pumpfun-api](https://github.com/blixtrade/pumpfun-api)
- [memecoin-scanner](https://github.com/blixtrade/memecoin-scanner)
- [smart-money-tracker](https://github.com/blixtrade/smart-money-tracker)
- [pumpfun-sniper-alerts](https://github.com/blixtrade/pumpfun-sniper-alerts)
- [memecoin-telegram-bot](https://github.com/blixtrade/memecoin-telegram-bot)
- [pumpfun-discord-alerts](https://github.com/blixtrade/pumpfun-discord-alerts)
- [memecoin-portfolio-tracker](https://github.com/blixtrade/memecoin-portfolio-tracker)
- [memecoin-copycat-checker](https://github.com/blixtrade/memecoin-copycat-checker)
- [memecoin-api-python](https://github.com/blixtrade/memecoin-api-python)

## Contributing

Issues and pull requests are welcome. If this saved you time, a star helps other people find it.

Not affiliated with pump.fun, Telegram, Discord or any launchpad named here. Nothing here is financial advice.


## Multi-Chain Rug Checkers from Blix Trade

Free, zero-dependency, zero-API-key rug pull & honeypot scanners across major chains:

| Tool | Chains & Checks |
|---|---|
| [**multichain-rug-checker**](https://github.com/blixtrade/multichain-rug-checker) | Universal 15+ chain scanner (ETH, BNB, Base, Arbitrum, Optimism, Polygon, Avalanche, Robinhood Chain, Solana, Sui, TON) |
| [**bnb-rug-checker**](https://github.com/blixtrade/bnb-rug-checker) | BNB Smart Chain (BSC / BEP-20) & Four.meme honeypot simulation, buy/sell taxes, mint, proxy & LP lock |
| [**robinhood-rug-checker**](https://github.com/blixtrade/robinhood-rug-checker) | Robinhood Chain (Mainnet 4663 & Testnet 46630) direct RPC bytecode disassembly, EIP-1967 proxy & holders |
| [**solana-rug-checker**](https://github.com/blixtrade/solana-rug-checker) | Solana & pump.fun authorities, Token-2022 traps, holders, liquidity, `--batch-file` & `--csv` |
| [**base-rug-checker**](https://github.com/blixtrade/base-rug-checker) | Base (Chain ID 8453) Clanker, Virtuals, Aerodrome & Uniswap honeypot & rug scanner |
| [**eth-rug-checker**](https://github.com/blixtrade/eth-rug-checker) | Ethereum Mainnet (ERC-20) & Uniswap honeypot simulation, taxes & LP lock scanner |

## License

MIT
