import { RecoverCompleteForm } from "@/components/forms/RecoverForms";

export default async function RecoverCompletePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <RecoverCompleteForm code={decodeURIComponent(code)} />;
}
