"use client";

import { useEffect, useRef, useState } from "react";
import { isPriceUpdate, type PriceUpdate } from "@/lib/price-feed";

export type ConnectionState = "connecting" | "open" | "reconnecting" | "closed";

interface UsePriceFeedResult {
  latest: PriceUpdate | null;
  history: PriceUpdate[];
  connectionState: ConnectionState;
}

const MAX_HISTORY = 20;
const RECONNECT_BASE_DELAY_MS = 1000;
const RECONNECT_MAX_DELAY_MS = 15000;

export function usePriceFeed(wsUrl: string): UsePriceFeedResult {
  const [latest, setLatest] = useState<PriceUpdate | null>(null);
  const [history, setHistory] = useState<PriceUpdate[]>([]);
  const [connectionState, setConnectionState] =
    useState<ConnectionState>("connecting");

  const attemptRef = useRef(0);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let socket: WebSocket | null = null;
    let cancelled = false;

    function connect(): void {
      if (cancelled) {
        return;
      }

      setConnectionState(attemptRef.current === 0 ? "connecting" : "reconnecting");

      socket = new WebSocket(wsUrl);

      socket.onopen = () => {
        attemptRef.current = 0;
        setConnectionState("open");
      };

      socket.onmessage = (event: MessageEvent<string>) => {
        try {
          const parsed: unknown = JSON.parse(event.data);

          if (!isPriceUpdate(parsed)) {
            return;
          }

          setLatest(parsed);
          setHistory((previous) => {
            const next = [parsed, ...previous];
            return next.slice(0, MAX_HISTORY);
          });
        } catch {
          // Ignore malformed messages rather than crashing the UI.
        }
      };

      socket.onclose = () => {
        if (cancelled) {
          return;
        }

        const delay = Math.min(
          RECONNECT_BASE_DELAY_MS * 2 ** attemptRef.current,
          RECONNECT_MAX_DELAY_MS
        );

        attemptRef.current += 1;
        setConnectionState("reconnecting");

        reconnectTimerRef.current = setTimeout(connect, delay);
      };

      socket.onerror = () => {
        socket?.close();
      };
    }

    connect();

    return () => {
      cancelled = true;

      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }

      socket?.close();
      setConnectionState("closed");
    };
  }, [wsUrl]);

  return { latest, history, connectionState };
}
