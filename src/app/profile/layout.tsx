import { redirect } from "next/navigation";
import { getSelf } from "@/lib/api/endpoints/self";

// Server-side guard for the authed area (middleware already bounces requests
// without a session cookie; this catches expired/invalid sessions). The
// dashboard pages themselves are Milestone 2.
export default async function ProfileLayout({ children }: { children: React.ReactNode }) {
  const self = await getSelf();
  if (!self.ok) redirect("/login/");
  return <>{children}</>;
}
