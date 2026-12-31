export type FlightStatus = "On Time" | "Delayed" | "Landed" | "Boarding";

export interface GroupFlight {
  id: string;
  travelerName: string;
  airline: string;
  flightNumber: string;
  fromCity: string;
  fromCode: string;
  toCity: string;
  toCode: string;
  departureTime: string;
  scheduledArrival: string;
  estimatedArrival: string;
  etaMinutes: number; // Used to sort the arrival timeline
  delayMinutes: number;
  status: FlightStatus;
  terminal: string;
}

export const DEMO_TRIP = {
  title: "Goa Weekend Trip",
  destination: "Goa (GOI / GOX)",
  dateLabel: "Friday, Dec 25, 2026",
  inviteCode: "GOA-2026-FC",
};

export const DEMO_FLIGHTS: GroupFlight[] = [
  {
    id: "1",
    travelerName: "Aarav",
    airline: "IndiGo",
    flightNumber: "6E 512",
    fromCity: "Mumbai",
    fromCode: "BOM",
    toCity: "Goa",
    toCode: "GOI",
    departureTime: "08:15",
    scheduledArrival: "09:30",
    estimatedArrival: "09:30",
    etaMinutes: 9 * 60 + 30,
    delayMinutes: 0,
    status: "Landed",
    terminal: "T1",
  },
  {
    id: "2",
    travelerName: "Priya",
    airline: "Air India Express",
    flightNumber: "IX 1422",
    fromCity: "Bangalore",
    fromCode: "BLR",
    toCity: "Goa",
    toCode: "GOX",
    departureTime: "09:10",
    scheduledArrival: "10:25",
    estimatedArrival: "10:25",
    etaMinutes: 10 * 60 + 25,
    delayMinutes: 0,
    status: "On Time",
    terminal: "T1",
  },
  {
    id: "3",
    travelerName: "Rohan",
    airline: "IndiGo",
    flightNumber: "6E 6241",
    fromCity: "Hyderabad",
    fromCode: "HYD",
    toCity: "Goa",
    toCode: "GOI",
    departureTime: "09:50",
    scheduledArrival: "11:10",
    estimatedArrival: "11:45",
    etaMinutes: 11 * 60 + 45,
    delayMinutes: 35,
    status: "Delayed",
    terminal: "T1",
  },
  {
    id: "4",
    travelerName: "Meera",
    airline: "SpiceJet",
    flightNumber: "SG 304",
    fromCity: "Chennai",
    fromCode: "MAA",
    toCity: "Goa",
    toCode: "GOI",
    departureTime: "10:40",
    scheduledArrival: "12:15",
    estimatedArrival: "12:15",
    etaMinutes: 12 * 60 + 15,
    delayMinutes: 0,
    status: "Boarding",
    terminal: "T1",
  },
  {
    id: "5",
    travelerName: "Kabir",
    airline: "Air India",
    flightNumber: "AI 885",
    fromCity: "Delhi",
    fromCode: "DEL",
    toCity: "Goa",
    toCode: "GOX",
    departureTime: "10:05",
    scheduledArrival: "12:50",
    estimatedArrival: "13:10",
    etaMinutes: 13 * 60 + 10,
    delayMinutes: 20,
    status: "Delayed",
    terminal: "T1",
  },
];