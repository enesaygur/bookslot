import { useBusinesses } from "../../api/queries";
import { ErrorState, Skeleton } from "../../components/ui/States";
import Onboarding from "./Onboarding";
import Today from "./Today";

export default function PanelHome() {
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

  return <Today business={businesses.data[0]} />;
}
