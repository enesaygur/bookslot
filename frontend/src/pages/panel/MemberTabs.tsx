import type { Member } from "../../api/types";
import { cn } from "../../lib/cn";

type Props = {
  members: Member[];
  activeId: string | null;
  onChoose: (id: string) => void;
};

export function MemberTabs({ members, activeId, onChoose }: Props) {
  return (
    <div
      className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-1"
      role="tablist"
      aria-label="Personel"
    >
      {members.map((member) => (
        <button
          key={member.id}
          type="button"
          role="tab"
          aria-selected={member.id === activeId}
          onClick={() => onChoose(member.id)}
          className={cn(
            "min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium",
            member.id === activeId
              ? "border-ink bg-ink text-paper"
              : "border-line bg-surface text-ink",
          )}
        >
          {member.user.name}
        </button>
      ))}
    </div>
  );
}
