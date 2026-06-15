# Baskets (Ostium Hackathon)

Baskets is a web app for creating and investing in thematic multi-asset baskets on top of Ostium markets.

Each basket defines:

- a set of assets/pairs
- capital allocation per asset
- projected return
- leverage profile (safety-capped at 5x in UI)

Users can:

- browse predefined + locally created baskets
- open basket detail pages
- preview investment amount split + leverage breakdown
- simulate invest/close flows for demo

## Current demo behavior

- **Invest** and **Close** currently run as demo flows in UI/local storage.
- Production `openTrade` / `closeTrade` loop logic is intentionally kept as commented blocks in code for demo narration.
- Local basket publishing and portfolio positions are persisted in browser `localStorage`.

## Run locally

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` with required values (see below).

3. Start dev server:

```bash
npm run dev
```

4. Open:

```text
http://localhost:3000
```

## Builder SDK environment variables

This project is configured for **Arbitrum Sepolia testnet** using **Delegate + Gasless** mode.

Required:

```bash
TRADER_ADDRESS=0xYourTraderAddress
DELEGATE_PRIVATE_KEY=0xYourDelegatePrivateKey
```

Recommended:

```bash
PIMLICO_URL=https://builder.ostium.io/v1/pimlico/sponsor?chainId=421614
ARB_RPC_URL=https://sepolia-rollup.arbitrum.io/rpc
```

### Example `.env.local`

```bash
TRADER_ADDRESS=
DELEGATE_PRIVATE_KEY=
PIMLICO_URL=https://builder.ostium.io/v1/pimlico/sponsor?chainId=421614
```

## Notes

- Never expose private keys in client-side code.
- Keep `.env.local` out of version control.
- Wallet connect UI supports MetaMask + other injected wallets.
