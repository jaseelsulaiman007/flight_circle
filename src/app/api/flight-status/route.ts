import { NextRequest, NextResponse } from "next/server";
import { searchFlights } from "@/lib/flightProvider";

const IATA_FLIGHT_REGEX = /^[A-Z0-9]{2}\d{1,4}[A-Z]?$/;
const AIRPORT_CODE_REGEX = /^[A-Z]{3}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;

  const flight = sp.get("flight")?.trim().toUpperCase().replace(/[\s-]/g, "");
  const depIata = sp.get("dep")?.trim().toUpperCase();
  const arrIata = sp.get("arr")?.trim().toUpperCase();
  const date = sp.get("date")?.trim();

  if (!flight && !depIata && !arrIata) {
    return NextResponse.json(
      { error: "Provide at least a flight number, departure airport, or arrival airport." },
      { status: 400 }
    );
  }

  if (flight && !IATA_FLIGHT_REGEX.test(flight)) {
    return NextResponse.json(
      { error: `Invalid flight number format: "${flight}". Example: AI101 or 6E512.` },
      { status: 400 }
    );
  }

  if (depIata && !AIRPORT_CODE_REGEX.test(depIata)) {
    return NextResponse.json(
      { error: `Invalid departure airport code: "${depIata}". Use a 3-letter IATA code like DEL.` },
      { status: 400 }
    );
  }

  if (arrIata && !AIRPORT_CODE_REGEX.test(arrIata)) {
    return NextResponse.json(
      { error: `Invalid arrival airport code: "${arrIata}". Use a 3-letter IATA code like GOI.` },
      { status: 400 }
    );
  }

  if (date && !DATE_REGEX.test(date)) {
    return NextResponse.json(
      { error: `Invalid date format: "${date}". Use YYYY-MM-DD.` },
      { status: 400 }
    );
  }

  try {
    const { flights, cached } = await searchFlights({
      flight,
      depIata,
      arrIata,
      date,
    });

    if (flights.length === 0) {
      return NextResponse.json(
        { error: "No matching flights found for your search.", flights: [] },
        { status: 404 }
      );
    }

    return NextResponse.json({
      count: flights.length,
      cached,
      flights,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "UNKNOWN";

    if (msg === "MISSING_API_KEY") {
      return NextResponse.json(
        { error: "Flight API key is not configured on the server." },
        { status: 500 }
      );
    }
    if (msg === "RATE_LIMITED") {
      return NextResponse.json(
        { error: "Flight data rate limit reached. Please try again later." },
        { status: 429 }
      );
    }
    if (msg === "AbortError") {
      return NextResponse.json(
        { error: "Flight data provider timed out. Please try again." },
        { status: 504 }
      );
    }

    return NextResponse.json(
      { error: "Failed to fetch live flight data. Please try again." },
      { status: 502 }
    );
  }
}