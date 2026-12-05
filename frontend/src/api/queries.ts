import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { Appointment, Business, BusinessDetail, Member } from "./types";

export function useBusinesses() {
  return useQuery({
    queryKey: ["businesses"],
    queryFn: async () =>
      (await api.get<{ businesses: Business[] }>("/businesses")).data
        .businesses,
  });
}

export function useBusinessDetail(businessId: string) {
  return useQuery({
    queryKey: ["business", businessId],
    queryFn: async () =>
      (await api.get<{ business: BusinessDetail }>(`/businesses/${businessId}`))
        .data.business,
  });
}

export function useMembers(businessId: string) {
  return useQuery({
    queryKey: ["members", businessId],
    queryFn: async () =>
      (
        await api.get<{ members: Member[] }>(
          `/businesses/${businessId}/members`,
        )
      ).data.members,
  });
}

export function useDayAppointments(businessId: string, date: string | null) {
  return useQuery({
    queryKey: ["appointments", businessId, date],
    enabled: date !== null,
    queryFn: async () =>
      (
        await api.get<{ appointments: Appointment[] }>(
          `/businesses/${businessId}/appointments`,
          {
            params: { from: date, to: date },
          },
        )
      ).data.appointments,
  });
}

export function useCreateBusiness() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { name: string; slug: string }) =>
      api.post("/businesses", input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["businesses"] }),
  });
}

export function useCancelAppointment(bussinessId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (appointmentId: string) =>
      api.post(
        `/businesses/${bussinessId}/appointments/${appointmentId}/cancel`,
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["appointments", bussinessId],
      }),
  });
}
