import AppShell from "@/components/layout";
import { AppUserProvider } from "@/lib/user-context";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppUserProvider>
      <AppShell>{children}</AppShell>
    </AppUserProvider>
  );
}
