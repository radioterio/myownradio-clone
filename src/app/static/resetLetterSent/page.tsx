import { StaticConfirmation } from "@/components/forms/StaticConfirmation";

export default function ResetLetterSentPage() {
  return (
    <StaticConfirmation
      titleKey="FR_PASSWORD_RECOVERY"
      titleUppercase={false}
      hintKey="FR_PASSWORD_RESET_SENT"
      linkHref="/"
      linkKey="FR_BACK_HOME"
    />
  );
}
