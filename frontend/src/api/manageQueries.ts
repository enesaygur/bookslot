import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { ManagedAppointment } from "./types";

const withToken = (token: string) => ({ headers: { "x-Manage-Token": token } });

export function useManagedAppointment(token: string) {
  return useQuery({
    queryKey: ["managed", token],
    enabled: token !== "",
    retry: false,
    queryFn: async () =>
      (
        await api.get<{ appointment: ManagedAppointment }>(
          "/manage/appointment",
          withToken(token),
        )
      ).data.appointment,
  });
}

export function useCancelManaged(token: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      api.post("/manage/appointment/cancel", undefined, withToken(token)),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["managed", token] }),
  });
}

export function useRescheduleManaged(token: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (startsAt: string) =>
      api.patch("/manage/appointment", { startsAt }, withToken(token)),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["managed", token] }),
  });
}
