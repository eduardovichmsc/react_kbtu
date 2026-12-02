import { useState } from "react";
import { rentalsService } from "@/services/rentals.service";
import type { Message, Rental } from "@/types/models";
import { formatPrice } from "@/utils/format";
import { useFetch } from "./use-fetch";

export function useRentals(status = "") {
  const path = status ? `/rentals?status=${status}` : "/rentals";
  const { data, loading, error, reload } = useFetch<Rental[]>(path);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [message, setMessage] = useState<Message | null>(null);

  function start(id: number) {
    setBusyId(id);
    setMessage(null);
  }

  function success(text: string) {
    setBusyId(null);
    setMessage({ kind: "success", text });
    reload();
  }

  function fail(e: unknown) {
    setBusyId(null);
    setMessage({ kind: "error", text: (e as Error).message });
  }

  async function pickup(id: number) {
    start(id);
    try {
      await rentalsService.pickup(id);
      success(`Аренда #${id} выдана`);
    } catch (e) {
      fail(e);
    }
  }

  async function cancel(id: number) {
    start(id);
    try {
      await rentalsService.cancel(id);
      success(`Аренда #${id} отменена`);
    } catch (e) {
      fail(e);
    }
  }

  async function remove(id: number) {
    start(id);
    try {
      await rentalsService.remove(id);
      success(`Аренда #${id} удалена из истории`);
    } catch (e) {
      fail(e);
    }
  }

  async function changeDates(id: number, startDate: string, endDate: string) {
    start(id);
    try {
      await rentalsService.changeDates(id, startDate, endDate);
      success(`Даты аренды #${id} обновлены`);
    } catch (e) {
      fail(e);
    }
  }

  async function returnRental(id: number, fee: number, notes: string) {
    start(id);
    try {
      await rentalsService.returnRental(id, fee, notes);
      const feeText = fee > 0 ? `, удержано ${formatPrice(fee)}` : "";
      success(`Аренда #${id} возвращена${feeText}`);
    } catch (e) {
      fail(e);
    }
  }

  return {
    rentals: data ?? [],
    loading: loading && !data,
    error,
    reload,
    busyId,
    message,
    pickup,
    cancel,
    remove,
    changeDates,
    returnRental,
  };
}
