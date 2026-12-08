import { useBusinessDetail } from "../../api/queries";
import { EmptyState, Skeleton } from "../../components/ui/States";
import { MemberTabs } from "./MemberTabs";
import { TimeOffSection } from "./TimeOffSection";
import { useActiveMember } from "./useActiveMember";
import { useBusiness } from "./useBusiness";
import { WeeklyHours } from "./WeeklyHours";

export default function Schedule() {
  const business = useBusiness();
  const detail = useBusinessDetail(business.id);
  const { members, activeId, choose, isPending } = useActiveMember(business);
  const active = members.find((member) => member.id === activeId);

  return (
    <main className="mx-auto max-w-3xl px-5 pt-6">
      <p className="text-sm font-medium text-muted">{business.name}</p>
      <h1 className="mt-1 text-3xl font-bold">Saatler</h1>

      {members.length > 1 && (
        <MemberTabs members={members} activeId={activeId} onChoose={choose} />
      )}

      {isPending || !detail.data ? (
        <Skeleton className="mt-6 h-72 w-full" />
      ) : !active ? (
        <div className="mt-6">
          <EmptyState title="Personel bulunamadı" />
        </div>
      ) : (
        <>
          <section className="mt-8">
            <h2 className="text-xl font-semibold">Haftalık program</h2>
            <p className="mb-4 mt-1 text-sm text-muted">
              {active.user.name} hangi gün ve saatlerde randevu alabilir?
            </p>
            <WeeklyHours
              key={active.id}
              businessId={business.id}
              memberId={active.id}
            />
          </section>

          <section className="mt-12">
            <h2 className="text-xl font-semibold">İzin günleri</h2>
            <p className="mb-4 mt-1 text-sm text-muted">
              Bu günlerde {active.user.name} için randevu alınamaz.
            </p>
            <TimeOffSection
              key={active.id}
              businessId={business.id}
              memberId={active.id}
              timeZone={detail.data.timezone}
            />
          </section>
        </>
      )}
    </main>
  );
}
