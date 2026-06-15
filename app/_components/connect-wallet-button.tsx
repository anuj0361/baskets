"use client";

import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useAccount, useConnect, useDisconnect } from "wagmi";
import type { Connector } from "wagmi";

type InjectedProviderFlags = {
  isMetaMask?: boolean;
  isRabby?: boolean;
  isCoinbaseWallet?: boolean;
  isOkxWallet?: boolean;
  isZerion?: boolean;
  providers?: InjectedProviderFlags[];
};

function getInjectedProvider() {
  if (typeof window === "undefined") return undefined;
  return (window as typeof window & { ethereum?: InjectedProviderFlags }).ethereum;
}

function cropAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function hasWalletFlag(flag: keyof InjectedProviderFlags) {
  const ethereum = getInjectedProvider();
  if (!ethereum) return false;
  if (Boolean(ethereum[flag])) return true;

  if (Array.isArray(ethereum.providers)) {
    return ethereum.providers.some((provider) => Boolean(provider?.[flag]));
  }

  return false;
}

function isConnectorAvailable(connector: Connector) {
  if (connector.id === "injected") {
    return Boolean(getInjectedProvider());
  }

  if (connector.id === "metaMask") return hasWalletFlag("isMetaMask");
  if (connector.id === "rabby") return hasWalletFlag("isRabby");
  if (connector.id === "coinbaseWallet") return hasWalletFlag("isCoinbaseWallet");
  if (connector.id === "okxWallet") return hasWalletFlag("isOkxWallet");
  if (connector.id === "zerion") return hasWalletFlag("isZerion");

  return connector.ready;
}

export function ConnectWalletButton() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { address, isConnected } = useAccount();
  const { connectors, connect, isPending } = useConnect();
  const { disconnect } = useDisconnect();

  const uniqueConnectors = useMemo(() => {
    const seen = new Set<string>();
    return connectors.filter((connector) => {
      if (seen.has(connector.id)) return false;
      seen.add(connector.id);
      return true;
    });
  }, [connectors]);

  const walletOptions = useMemo(
    () =>
      uniqueConnectors.map((connector) => ({
        connector,
        available: isConnectorAvailable(connector),
      })),
    [uniqueConnectors],
  );

  const visibleWalletOptions = walletOptions.filter((option) => option.available);

  const portalRoot = typeof document !== "undefined" ? document.body : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsModalOpen(true)}
        className="rounded-full border border-cyan-300/40 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-100 transition hover:bg-cyan-400/20"
      >
        {isConnected && address ? cropAddress(address) : "Connect Wallet"}
      </button>

      {portalRoot &&
        isModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/70 p-4"
            onClick={() => setIsModalOpen(false)}
          >
            <div
              className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-5 shadow-xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">Wallet Connection</h2>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-md border border-white/20 px-2 py-1 text-xs text-slate-200"
                >
                  Close
                </button>
              </div>

              {!isConnected && (
                <div className="mt-4 space-y-2">
                  <p className="text-sm text-slate-300">Choose a wallet:</p>
                  {visibleWalletOptions.length > 0 ? (
                    visibleWalletOptions.map(({ connector, available }) => (
                      <button
                        key={connector.uid}
                        type="button"
                        disabled={!available || isPending}
                        onClick={() => connect({ connector })}
                        className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-left text-sm text-slate-100 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <span>{connector.name}</span>
                        <span className="text-xs text-slate-400">Available</span>
                      </button>
                    ))
                  ) : (
                    <p className="rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-slate-300">
                      No injected wallet detected. Open this site in the same browser profile where
                      your wallet extension is installed.
                    </p>
                  )}
                </div>
              )}

              {isConnected && address && (
                <div className="mt-4 rounded-xl border border-emerald-300/30 bg-emerald-400/10 p-4">
                  <p className="text-xs uppercase tracking-[0.12em] text-emerald-200">Connected</p>
                  <p className="mt-1 text-sm font-semibold text-emerald-100">{cropAddress(address)}</p>
                  <button
                    type="button"
                    onClick={() => disconnect()}
                    className="mt-3 rounded-lg border border-white/20 px-3 py-1.5 text-xs text-slate-100 transition hover:bg-slate-700"
                  >
                    Disconnect
                  </button>
                </div>
              )}
            </div>
          </div>,
          portalRoot,
        )}
    </>
  );
}
