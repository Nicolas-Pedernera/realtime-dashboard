export interface PriceUpdate {
  symbol: string;
  price: string;
  timestamp: number;
}

export function formatPrice(rawPrice: string): string {
  const value = Number(rawPrice);

  if (Number.isNaN(value)) {
    return "—";
  }

  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

export function formatSymbol(symbol: string): string {
  return symbol.trim().toUpperCase();
}

export function isPriceUpdate(data: unknown): data is PriceUpdate {
  if (typeof data !== "object" || data === null) {
    return false;
  }

  const candidate = data as Record<string, unknown>;

  return (
    typeof candidate.symbol === "string" &&
    typeof candidate.price === "string" &&
    typeof candidate.timestamp === "number"
  );
}
