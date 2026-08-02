import { StaticConfirmation } from "@/components/forms/StaticConfirmation";

export default function ResetPasswordCompletedPage() {
  return (
    <StaticConfirmation
      title="PASSWORD CHANGED"
      hintHtml="You're successfully changed your password. Now you can proceed to login with your new credentials."
      linkHref="/login/"
      linkText="Login"
    />
  );
}
