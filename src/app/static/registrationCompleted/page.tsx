import { StaticConfirmation } from "@/components/forms/StaticConfirmation";

export default function RegistrationCompletedPage() {
  return (
    <StaticConfirmation
      title="CONGRATULATIONS"
      hintHtml='You are successfully registered on <a href="/">Radioterio</a>.<br>Now you can proceed to login into service!'
      linkHref="/login/"
      linkText="Login"
    />
  );
}
