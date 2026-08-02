import type { Metadata } from "next";
import { SITE_TITLE } from "@/lib/site";
import { ChangePasswordForm } from "@/components/profile/ChangePasswordForm";
import { ProfileShell } from "@/components/profile/ProfileShell";

export const metadata: Metadata = { title: `Change password on ${SITE_TITLE}` };

export default function ChangePasswordPage() {
  return (
    <ProfileShell>
      <ChangePasswordForm />
    </ProfileShell>
  );
}
