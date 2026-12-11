import { useMutation, useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { BookingResult, PublicBusiness, Slot } from "./types";

export function usePublicBusiness(slug: string) {
  return useQuery({
    queryKey: ["public-business", slug],
    retry: false,
    queryFn: async () =>
      (await api.get<{ business: PublicBusiness }>(`/public/${slug}`)).data
        .business,
  });
}

export function usePublicSlots(
  slug: string,
  serviceId: string | null,
  memberId: string | null,
  date: string | null,
) {
  return useQuery({
    queryKey: ["public-slots", slug, serviceId, memberId, date],
    enabled: Boolean(serviceId && memberId && date),
    staleTime: 0,
    queryFn: async () =>
      (
        await api.get<{ slots: Slot[] }>(`/public/${slug}/availability`, {
          params: { serviceId, memberId, date },
        })
      ).data.slots,
  });
}

type BookInput = {
  memberId: string;
  serviceId: string;
  startsAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
};

export function usePublicBooking(slug: string) {
  return useMutation({
    mutationFn: async (input: BookInput) =>
      (
        await api.post<{ appointment: BookingResult }>(
          `/public/${slug}/appointments`,
          input,
        )
      ).data.appointment,
  });
}
