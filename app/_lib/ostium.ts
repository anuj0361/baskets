import "server-only";

import { cache } from "react";
import { OstiumClient } from "@ostium/builder-sdk";

const DEFAULT_PIMLICO_URL = "https://builder.ostium.io/v1/pimlico/sponsor?chainId=421614";

function requireEnv(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

/**
 * Delegate + Gasless trading client.
 * Keep this on the server only since it uses a private key.
 */
export const getOstiumTradingClient = cache(async () => {
  const traderAddress = requireEnv("TRADER_ADDRESS") as `0x${string}`;
  const delegatePrivateKey = requireEnv("DELEGATE_PRIVATE_KEY") as `0x${string}`;
  const pimlicoUrl = process.env.PIMLICO_URL ?? DEFAULT_PIMLICO_URL;
  const rpcUrl = process.env.ARB_RPC_URL;

  return OstiumClient.createDelegatedAndGasless({
    traderAddress,
    delegatePrivateKey,
    testnet: true,
    pimlicoUrl,
    ...(rpcUrl ? { rpcUrl } : {}),
  });
});

/**
 * Read-only client for market data in server components.
 */
export const getOstiumReadClient = cache(async () => {
  const rpcUrl = process.env.ARB_RPC_URL;

  return OstiumClient.createReadOnly({
    testnet: true,
    ...(rpcUrl ? { rpcUrl } : {}),
  });
});
