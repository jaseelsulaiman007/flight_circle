import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const flightIata = req.nextUrl.searchParams.get("flight")?.trim().toUpperCase().replace("-", "");

  if (!flightIata) {
    return NextResponse.json(
      { error: "Missing flight number parameter" },
      { status: 400 }
    );
  }

  const apiKey = process.env.AVIATIONSTACK_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "AVIATIONSTACK_API_KEY is not configured in .env.local" },
      { status: 500 }
    );
  }

  try {
    // Note: Aviationstack's free tier uses HTTP
    const url = `http://api.aviationstack.com/v1/flights?access_key=${apiKey}&flight_iata=${encodeURIComponent(
      flightIata
    )}`;

    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      return NextResponse.json(
        { error: "Failed to fetch live flight data" },
        { status: res.status }
      );
    }

    const json = await res.json();
    const flight = json.data?.[0];

    if (!flight) {
      return NextResponse.json(
        { error: `No live data found for ${flightIata}` },
        { status: 404 }
      );
    }

    // Normalize status for FlightCircle
    let status = "On Time";
    const apiStatus = String(flight.flight_status || "").toLowerCase();
    const delayMins = flight.arrival?.delay ?? 0;

    if (apiStatus === "cancelled") {
      status = "Cancelled";
    } else if (apiStatus === "landed") {
      status = "Landed";
    } else if (delayMins && delayMins > 0) {
      status = "Delayed";
    }

    // Extract HH:MM from estimated or scheduled arrival
    const isoTime =
      flight.arrival?.estimated || flight.arrival?.scheduled || "";
    const arrivalTime = isoTime ? isoTime.slice(11, 16) : "";

    return NextResponse.json({
      flight_number: flight.flight?.iata || flightIata,
      origin: flight.departure?.iata || "",
      destination: flight.arrival?.iata || "",
      arrival_time: arrivalTime,
      status,
      delay_minutes: delayMins || 0,
      gate: flight.arrival?.gate || null,
      terminal: flight.arrival?.terminal || null,
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Error connecting to flight tracking API" },
      { status: 500 }
    );
  }
}