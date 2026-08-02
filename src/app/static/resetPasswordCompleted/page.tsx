import { StaticConfirmation } from "@/components/forms/StaticConfirmation";

export default function ResetPasswordCompletedPage() {
  return (
    <StaticConfirmation
      titleKey="FR_PASSWORD_CHANGED"
      hintKey="FR_PASSWORD_SUCCESS"
      linkHref="/login/"
      linkKey="FR_LOGIN"
    />
  );
}
