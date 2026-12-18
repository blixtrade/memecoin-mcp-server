# memecoin-mcp-server has zero runtime dependencies: just Node plus source.
FROM node:22-alpine

WORKDIR /app
COPY package.json ./
COPY index.js cli.js ./
COPY lib ./lib

# Speaks MCP over stdio; keep attached to stdin.
ENTRYPOINT ["node", "cli.js"]
