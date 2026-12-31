export interface Airport {
  code: string;
  city: string;
  name: string;
}

export const AIRPORTS: Airport[] = [
  // India
  { code: "COK", city: "Kochi", name: "Cochin International Airport" },
  { code: "TRV", city: "Thiruvananthapuram", name: "Trivandrum International Airport" },
  { code: "CCJ", city: "Kozhikode", name: "Calicut International Airport" },
  { code: "CNN", city: "Kannur", name: "Kannur International Airport" },
  { code: "BLR", city: "Bengaluru", name: "Kempegowda International Airport" },
  { code: "MAA", city: "Chennai", name: "Chennai International Airport" },
  { code: "HYD", city: "Hyderabad", name: "Rajiv Gandhi International Airport" },
  { code: "BOM", city: "Mumbai", name: "Chhatrapati Shivaji Maharaj International Airport" },
  { code: "DEL", city: "New Delhi", name: "Indira Gandhi International Airport" },
  { code: "GOI", city: "Goa (Dabolim)", name: "Dabolim Airport" },
  { code: "GOX", city: "Goa (Mopa)", name: "Manohar International Airport" },
  { code: "CCU", city: "Kolkata", name: "Netaji Subhas Chandra Bose International Airport" },
  { code: "PNQ", city: "Pune", name: "Pune Airport" },
  { code: "AMD", city: "Ahmedabad", name: "Sardar Vallabhbhai Patel International Airport" },
  { code: "JAI", city: "Jaipur", name: "Jaipur International Airport" },
  { code: "LKO", city: "Lucknow", name: "Chaudhary Charan Singh International Airport" },
  { code: "CJB", city: "Coimbatore", name: "Coimbatore International Airport" },
  { code: "IXM", city: "Madurai", name: "Madurai Airport" },
  { code: "TRZ", city: "Tiruchirappalli", name: "Tiruchirappalli International Airport" },
  { code: "IXE", city: "Mangaluru", name: "Mangaluru International Airport" },
  { code: "GAU", city: "Guwahati", name: "Lokpriya Gopinath Bordoloi International Airport" },
  { code: "SXR", city: "Srinagar", name: "Sheikh ul-Alam International Airport" },
  { code: "IXC", city: "Chandigarh", name: "Shaheed Bhagat Singh International Airport" },

  // International Hubs
  { code: "DXB", city: "Dubai", name: "Dubai International Airport" },
  { code: "AUH", city: "Abu Dhabi", name: "Zayed International Airport" },
  { code: "SHJ", city: "Sharjah", name: "Sharjah International Airport" },
  { code: "DOH", city: "Doha", name: "Hamad International Airport" },
  { code: "SIN", city: "Singapore", name: "Singapore Changi Airport" },
  { code: "KUL", city: "Kuala Lumpur", name: "Kuala Lumpur International Airport" },
  { code: "BKK", city: "Bangkok", name: "Suvarnabhumi Airport" },
  { code: "CMB", city: "Colombo", name: "Bandaranaike International Airport" },
  { code: "LHR", city: "London", name: "Heathrow Airport" },
  { code: "JFK", city: "New York", name: "John F. Kennedy International Airport" },
];