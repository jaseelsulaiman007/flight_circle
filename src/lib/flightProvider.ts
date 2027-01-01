export type NormalizedFlightStatus =
  | "Scheduled"
  | "On Time"
  | "Active"
  | "Delayed"
  | "Landed"
  | "Cancelled"
  | "Diverted"
  | "Unknown";

export interface LiveFlight {
  flightNumber: string;
  airlineName: string;
  airlineIata: string | null;
  aircraftRegistration: string | null;
  aircraftIata: string | null;
  status: NormalizedFlightStatus;
  departure: {
    airport: string | null;
    iata: string;
    timezone: string | null;
    terminal: string | null;
    gate: string | null;
    scheduled: string | null;
    estimated: string | null;
    actual: string | null;
    delayMinutes: number | null;
  };
  arrival: {
    airport: string | null;
    iata: string;
    timezone: string | null;
    terminal: string | null;
    gate: string | null;
    scheduled: string | null;
    estimated: string | null;
    actual: string | null;
    delayMinutes: number | null;
  };
  live: {
    latitude: number;
    longitude: number;
    altitude: number | null;
    speedHorizontal: number | null;
    direction: number | null;
    updated: string | null;
  } | null;
  flightDate: string | null;
  provider: "aviationstack";
  lastUpdated: string;
}

export interface FlightSearchParams {
  flight?: string;
  depIata?: string;
  arrIata?: string;
  date?: string; // YYYY-MM-DD
}

// Simple in-memory cache to protect your API quota (10-minute TTL)
const CACHE_TTL_MS = 10 * 60 * 1000;
const flightCache = new Map<string, { data: LiveFlight[]; expiresAt: number }>();

function normalizeStatus(rawStatus: string, delayMinutes: number | null): NormalizedFlightStatus {
  const s = (rawStatus || "").toLowerCase();
  if (s === "cancelled") return "Cancelled";
  if (s === "diverted") return "Diverted";
  if (s === "landed") return "Landed";
  if (delayMinutes !== null && delayMinutes > 0) return "Delayed";
  if (s === "active") return "Active";
  if (s === "scheduled") return "Scheduled";
  if (s) return "On Time";
  return "Unknown";
}

function mapAviationstackFlight(raw: Record<string, any>): LiveFlight {
  const depDelay = typeof raw.departure?.delay === "number" ? raw.departure.delay : null;
  const arrDelay = typeof raw.arrival?.delay === "number" ? raw.arrival.delay : null;
  const effectiveDelay = arrDelay ?? depDelay;

  const hasLiveCoords =
    raw.live &&
    typeof raw.live.latitude === "number" &&
    typeof raw.live.longitude === "number";

  return {
    flightNumber: raw.flight?.iata || raw.flight?.number || "UNKNOWN",
    airlineName: raw.airline?.name || "Unknown Airline",
    airlineIata: raw.airline?.iata || null,
    aircraftRegistration: raw.aircraft?.registration || null,
    aircraftIata: raw.aircraft?.iata || null,
    status: normalizeStatus(raw.flight_status, effectiveDelay),
    departure: {
      airport: raw.departure?.airport || null,
      iata: raw.departure?.iata || "",
      timezone: raw.departure?.timezone || null,
      terminal: raw.departure?.terminal || null,
      gate: raw.departure?.gate || null,
      scheduled: raw.departure?.scheduled || null,
      estimated: raw.departure?.estimated || null,
      actual: raw.departure?.actual || null,
      delayMinutes: depDelay,
    },
    arrival: {
      airport: raw.arrival?.airport || null,
      iata: raw.arrival?.iata || "",
      timezone: raw.arrival?.timezone || null,
      terminal: raw.arrival?.terminal || null,
      gate: raw.arrival?.gate || null,
      scheduled: raw.arrival?.scheduled || null,
      estimated: raw.arrival?.estimated || null,
      actual: raw.arrival?.actual || null,
      delayMinutes: arrDelay,
    },
    live: hasLiveCoords
      ? {
          latitude: raw.live.latitude,
          longitude: raw.live.longitude,
          altitude: typeof raw.live.altitude === "number" ? raw.live.altitude : null,
          speedHorizontal:
            typeof raw.live.speed_horizontal === "number" ? raw.live.speed_horizontal : null,
          direction: typeof raw.live.direction === "number" ? raw.live.direction : null,
          updated: raw.live.updated || null,
        }
      : null,
    flightDate: raw.flight_date || null,
    provider: "aviationstack",
    lastUpdated: new Date().toISOString(),
  };
}

export async function searchFlights(params: FlightSearchParams): Promise<{
  flights: LiveFlight[];
  cached: boolean;
}> {
  const apiKey = process.env.AVIATIONSTACK_API_KEY;
  if (!apiKey) {
    throw new Error("MISSING_API_KEY");
  }

  const query = new URLSearchParams({ access_key: apiKey, limit: "10" });
  if (params.flight) query.set("flight_iata", params.flight);
  if (params.depIata) query.set("dep_iata", params.depIata);
  if (params.arrIata) query.set("arr_iata", params.arrIata);
  if (params.date) query.set("flight_date", params.date);

  const cacheKey = `${params.flight || ""}|${params.depIata || ""}|${params.arrIata || ""}|${params.date || ""}`;
  const cachedEntry = flightCache.get(cacheKey);
  if (cachedEntry && cachedEntry.expiresAt > Date.now()) {
    return { flights: cachedEntry.data, cached: true };
  }

  // Note: Aviationstack free tier requires HTTP
  const url = `http://api.aviationstack.com/v1/flights?${query.toString()}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(url, {
      cache: "no-store",
      signal: controller.signal,
    });

    if (res.status === 429) {
      throw new Error("RATE_LIMITED");
    }

    if (!res.ok) {
      throw new Error(`PROVIDER_ERROR_${res.status}`);
    }

    const json = await res.json();
    if (json?.error) {
      if (json.error.code === "usage_limit_reached") {
        throw new Error("RATE_LIMITED");
      }
      throw new Error(json.error.message || "PROVIDER_ERROR");
    }

    const rows = Array.isArray(json.data) ? json.data : [];
    const flights = rows.map(mapAviationstackFlight);

    flightCache.set(cacheKey, {
      data: flights,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });

    return { flights, cached: false };
  } finally {
    clearTimeout(timeout);
  }
}