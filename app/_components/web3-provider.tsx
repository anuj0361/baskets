"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, WagmiProvider, createConfig } from "wagmi";
import { injected, metaMask } from "wagmi/connectors";
import { arbitrumSepolia } from "wagmi/chains";

const wagmiConfig = createConfig({
  chains: [arbitrumSepolia],
  connectors: [metaMask(), injected()],
  transports: {
    [arbitrumSepolia.id]: http(),
  },
});

export function Web3Provider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}
