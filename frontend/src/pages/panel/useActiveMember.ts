import { useState } from "react";
import { useMembers } from "../../api/queries";
import type { Business } from "../../api/types";
import { useAuth } from "../../auth/useAuth";

export function useActiveMember(business: Business) {
  const { user } = useAuth();
  const members = useMembers(business.id);
  const [chosen, setChosen] = useState<string | null>(null);

  const mine = members.data?.find((member) => member.user.id === user?.id);
  const activeId = chosen ?? mine?.id ?? members.data?.[0]?.id ?? null;
  const visible =
    business.role === "OWNER" ? (members.data ?? []) : mine ? [mine] : [];

  return {
    members: visible,
    activeId,
    choose: setChosen,
    isPending: members.isPending,
  };
}
