import { StaticConfirmation } from "@/components/forms/StaticConfirmation";

export default function ResetLetterSentPage() {
  return (
    <StaticConfirmation
      title="Password Recovery"
      hintHtml="We sent to your email address a letter with further steps to reset your password.<br>Please check your mailbox for letter and follow confirmation link in it."
      linkHref="/"
      linkText="Back to Home"
    />
  );
}
