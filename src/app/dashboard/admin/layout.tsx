import { Suspense } from "react";
import DashboardShell from "@/components/DashboardShell";
import { Spinner } from "@/components/ui";

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<Spinner label="Loading dashboard..." />}>
      <DashboardShell role="admin">{children}</DashboardShell>
    </Suspense>
  );
}
