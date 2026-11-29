import { redirect } from "next/navigation";
import { getDictionary } from "@/lib/i18n/getUiLanguage";
import { hasActiveSession } from "@/lib/auth/session";
import { AuthLayout } from "@/components/AuthLayout";
import { SignupForm } from "@/components/SignupForm";

export default async function SignupPage() {
  if (await hasActiveSession()) redirect("/dashboard");

  const { lang, t } = await getDictionary();

  return (
    <AuthLayout lang={lang} t={t.auth} title={t.auth.createAccount} subtitle={t.auth.signupSubtitle} brandTagline={t.brand.tagline}>
      <SignupForm t={t.auth} />
    </AuthLayout>
  );
}
