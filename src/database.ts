import type { IBooking } from "./interfaces/booking.interface";
import type { IFlight } from "./interfaces/fligth.interface";

// ─── localStorage keys ───
const STORAGE_KEY = "bookingHistory";

export const flights: IFlight[] = [
  { id: "paris",        destination: "პარიზი",        basePrice: 320 },
  { id: "milan",        destination: "მილანი",        basePrice: 280 },
  { id: "london",       destination: "ლონდონი",      basePrice: 350 },
  { id: "istanbul",     destination: "სტამბოლი",      basePrice: 180 },
  { id: "dubai",        destination: "დუბაი",         basePrice: 430 },
  { id: "barcelona",    destination: "ბარსელონა",     basePrice: 310 },
  { id: "amsterdam",    destination: "ამსტერდამი",    basePrice: 365 },
  { id: "vienna",       destination: "ვენა",           basePrice: 295 },
  { id: "prague",       destination: "პრაღა",         basePrice: 260 },
  { id: "rome",         destination: "რომი",          basePrice: 340 },
];


// ─── Load bookingHistory from localStorage ───
const loadHistory = (): IBooking[] => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as IBooking[];
  } catch {
    return [];
  }
};

export const saveHistory = (history: IBooking[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
};

export const bookingHistory: IBooking[] = loadHistory();
