import { StaticConfirmation } from "@/components/forms/StaticConfirmation";

export default function RegistrationLetterSentPage() {
  return (
    <StaticConfirmation
      titleKey="FR_SIGN_UP"
      hintKey="FR_REG_LETTER_SENT"
      linkHref="/"
      linkKey="FR_BACK_HOME"
    />
  );
}
