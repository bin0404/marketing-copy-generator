FROM node:24.22.0-bookworm-slim AS pinned_node
FROM mcr.microsoft.com/playwright:v1.64.1-noble
COPY --from=pinned_node /usr/local/bin/node /usr/local/bin/node
COPY --from=pinned_node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -sf ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm && ln -sf ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx && npm install -g pnpm@10.34.7 --ignore-scripts
