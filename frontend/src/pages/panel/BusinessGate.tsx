import { Outlet } from "react-router-dom";
import { useBusinesses } from "../../api/queries";
import { ErrorState, Skeleton } from "../../components/ui/States";
import Onboarding from "./Onboarding";
import { PanelNav } from "./PanelNav";

export default function BusinessGate() {
  const businesses = useBusinesses();

  if (businesses.isPending) {
    return (
      <div className="mx-auto max-w-3xl space-y-3 px-5 py-10">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (businesses.isError) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-10">
        <ErrorState onRetry={() => void businesses.refetch()} />
      </div>
    );
  }

  if (businesses.data.length === 0) return <Onboarding />;

  return (
    <>
      <PanelNav />
      <div className="pb-24 sm:pb-10">
        <Outlet context={businesses.data[0]} />
      </div>
    </>
  );
}
