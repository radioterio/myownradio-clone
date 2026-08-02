import { getCollection } from "@/lib/api/endpoints/misc";
import { SignUpCompleteForm } from "@/components/forms/SignUpCompleteForm";

export default async function SignUpCompletePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const collection = await getCollection();
  const countries = collection.ok ? collection.data.countries : [];
  return <SignUpCompleteForm code={decodeURIComponent(code)} countries={countries} />;
}
