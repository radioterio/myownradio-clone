import { StaticConfirmation } from "@/components/forms/StaticConfirmation";

export default function RegistrationLetterSentPage() {
  return (
    <StaticConfirmation
      title="SIGN UP"
      hintHtml="We sent to your email address a letter with further steps to continue registration.<br>Please check your mailbox in a few minutes for letter and follow confirmation link in it."
      linkHref="/"
      linkText="Back to Home"
    />
  );
}
