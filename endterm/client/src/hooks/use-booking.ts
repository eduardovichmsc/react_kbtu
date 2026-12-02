import { useCallback, useEffect, useMemo, useState } from "react";
import type { Rental, RentalInput, RentalQuote } from "@/types/models";
import { getDate, rentalsService, validateDates } from "@/services/rentals.service";

export interface BookingTarget {
  kitId?: number;
  equipmentId?: number;
  quantity?: number;
}

export function useBooking({ kitId, equipmentId, quantity = 1 }: BookingTarget) {
  const [startDate, setStartDate] = useState(getDate(1));
  const [endDate, setEndDate] = useState(getDate(3));
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [created, setCreated] = useState<Rental | null>(null);
  const [quote, setQuote] = useState<RentalQuote | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const dateError = validateDates(startDate, endDate);

  const input = useMemo<RentalInput>(() => {
    if (equipmentId) return { items: [{ equipmentId, quantity }], startDate, endDate };
    return { kitId, startDate, endDate };
  }, [kitId, equipmentId, quantity, startDate, endDate]);

  const getQuote = useCallback(async () => {
    if (validateDates(input.startDate, input.endDate)) return null;
    return rentalsService.quote(input);
  }, [input]);

  useEffect(() => {
    let ignore = false;

    async function loadQuote() {
      setQuoteError(null);
      try {
        const result = await getQuote();
        if (!ignore) setQuote(result);
      } catch (e) {
        if (!ignore) setQuoteError((e as Error).message);
      }
    }

    loadQuote();
    return () => {
      ignore = true;
    };
  }, [getQuote, created]);

  async function submit() {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const rental = await rentalsService.create({ ...input, notes: notes.trim() });
      setCreated(rental);
    } catch (e) {
      setSubmitError((e as Error).message);
    }
    setSubmitting(false);
  }

  return {
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    notes,
    setNotes,
    dateError,
    quote,
    quoteError,
    submit,
    submitting,
    submitError,
    created,
    reset: () => setCreated(null),
  };
}
