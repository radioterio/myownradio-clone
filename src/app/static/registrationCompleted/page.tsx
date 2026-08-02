import { StaticConfirmation } from "@/components/forms/StaticConfirmation";

export default function RegistrationCompletedPage() {
  return (
    <StaticConfirmation
      titleKey="FR_CONGRATULATIONS"
      hintKey="FR_REG_COMPLETED_TEXT"
      linkHref="/login/"
      linkKey="FR_LOGIN"
    />
  );
}
