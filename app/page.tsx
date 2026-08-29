"use client";

import { usePriceFeed } from "@/lib/use-price-feed";
import { formatPrice, formatSymbol } from "@/lib/price-feed";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8080";

const STATUS_LABEL: Record<string, string> = {
  connecting: "connecting…",
  open: "connected",
  reconnecting: "disconnected — retrying…",
  closed: "closed"
};

export default function Home() {
  const { latest, history, connectionState } = usePriceFeed(WS_URL);

  return (
    <main className="main">
      <div className="card">
        <div className="symbol">
          {latest ? formatSymbol(latest.symbol) : "Waiting for data…"}
        </div>
        <div className="price">{latest ? formatPrice(latest.price) : "—"}</div>
        <div className="status">
          <span className={`dot ${connectionState === "open" ? "connected" : ""}`} />
          {STATUS_LABEL[connectionState]}
        </div>
      </div>

      {history.length > 1 && (
        <div className="history">
          <h2>Recent updates</h2>
          <ul>
            {history.slice(1, 8).map((update, index) => (
              <li key={`${update.timestamp}-${index}`}>
                <span>{formatPrice(update.price)}</span>
                <span className="time">
                  {new Date(update.timestamp).toLocaleTimeString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="hint">
        Connected to <code>{WS_URL}</code> — powered by{" "}
        <a href="https://github.com/Nicolas-Pedernera/realtime-sync-engine" target="_blank" rel="noreferrer">
          realtime-sync-engine
        </a>
      </p>
    </main>
  );
}
