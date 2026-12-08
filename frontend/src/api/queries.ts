import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import type {
  Appointment,
  Business,
  BusinessDetail,
  Member,
  Service,
  TimeOff,
  TimeOffConflict,
  WorkingHour,
} from "./types";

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

export type ServiceInput = {
  name: string;
  description?: string;
  durationMinutes: number;
  priceCents: number;
  depositCents: number;
};

export function useServices(businessId: string) {
  return useQuery({
    queryKey: ["services", businessId],
    queryFn: async () =>
      (
        await api.get<{ services: Service[] }>(
          `/businesses/${businessId}/services`,
        )
      ).data.services,
  });
}

export function useCreateService(businessId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ServiceInput) =>
      api.post(`/businesses/${businessId}/services`, data),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["services", businessId],
      }),
  });
}

export function useUpdateService(businessId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<ServiceInput> & { isActive?: boolean };
    }) => api.patch(`/businesses/${businessId}/services/${id}`, data),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["services", businessId] }),
  });
}

export function useArchiveService(businessId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      api.delete(`/businesses/${businessId}/services/${id}`),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["services", businessId],
      }),
  });
}

export function useWorkingHours(businessId: string, memberId: string) {
  return useQuery({
    queryKey: ["working-hours", businessId, memberId],
    queryFn: async () =>
      (
        await api.get<{ hours: WorkingHour[] }>(
          `/businesses/${businessId}/members/${memberId}/working-hours`,
        )
      ).data.hours,
  });
}

export function useSaveWorkingHours(businessId: string, memberId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (hours: WorkingHour[]) =>
      api.put(`/businesses/${businessId}/members/${memberId}/working-hours`, {
        hours,
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["working-hours", businessId, memberId],
      }),
  });
}

export function useTimeOff(businessId: string, memberId: string) {
  return useQuery({
    queryKey: ["time-off", businessId, memberId],
    queryFn: async () =>
      (
        await api.get<{ timeOff: TimeOff[] }>(
          `/businesses/${businessId}/members/${memberId}/time-off`,
        )
      ).data.timeOff,
  });
}

export function useAddTimeOff(businessId: string, memberId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      startDate: string;
      endDate: string;
      reason?: string;
    }) =>
      (
        await api.post<{ timeOff: TimeOff; conflicts: TimeOffConflict[] }>(
          `/businesses/${businessId}/members/${memberId}/time-off`,
          input,
        )
      ).data,

    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["time-off", businessId, memberId],
      }),
  });
}

export function useDeleteTimeOff(businessId: string, memberId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      api.delete(
        `/businesses/${businessId}/members/${memberId}/time-off/${id}`,
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["time-off", businessId, memberId],
      }),
  });
}
