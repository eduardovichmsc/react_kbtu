import type { Rental, RentalInput, RentalQuote } from "@/types/models";
import { request } from "./api";

export const rentalsService = {
  quote: (input: RentalInput) =>
    request<RentalQuote>("/rentals/quote", { method: "POST", body: input }),

  create: (input: RentalInput) => request<Rental>("/rentals", { method: "POST", body: input }),

  changeDates: (id: number, startDate: string, endDate: string) =>
    request<Rental>(`/rentals/${id}`, { method: "PATCH", body: { startDate, endDate } }),

  pickup: (id: number) => request<Rental>(`/rentals/${id}/pickup`, { method: "POST" }),

  cancel: (id: number) => request<Rental>(`/rentals/${id}/cancel`, { method: "POST" }),

  returnRental: (id: number, damageFee: number, notes: string) =>
    request<Rental>(`/rentals/${id}/return`, { method: "POST", body: { damageFee, notes } }),

  remove: (id: number) => request(`/rentals/${id}`, { method: "DELETE" }),
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function getDate(daysFromToday = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date.toLocaleDateString("sv-SE");
}

export function validateDates(start: string, end: string) {
  if (!start || !end) return "Выберите даты аренды";
  if (start < getDate()) return "Дата начала не может быть в прошлом";
  if (end < start) return "Дата окончания раньше даты начала";

  const days = (Date.parse(end) - Date.parse(start)) / DAY_MS + 1;
  if (days > 30) return "Максимальный срок аренды — 30 дней";
  return null;
}
