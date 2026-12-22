import { Suspense } from "react";
import DashboardShell from "@/components/DashboardShell";
import { Spinner } from "@/components/ui";

export default function UserDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<Spinner label="Loading dashboard..." />}>
      <DashboardShell role="user">{children}</DashboardShell>
    </Suspense>
  );
}
