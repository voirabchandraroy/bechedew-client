import { Suspense } from "react";
import DashboardShell from "@/components/DashboardShell";
import { Spinner } from "@/components/ui";

export default function SellerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<Spinner label="Loading dashboard..." />}>
      <DashboardShell role="seller">{children}</DashboardShell>
    </Suspense>
  );
}
