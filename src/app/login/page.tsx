import { redirect } from "next/navigation";
import { getDictionary } from "@/lib/i18n/getUiLanguage";
import { hasActiveSession } from "@/lib/auth/session";
import { AuthLayout } from "@/components/AuthLayout";
import { LoginForm } from "@/components/LoginForm";

export default async function LoginPage() {
  if (await hasActiveSession()) redirect("/dashboard");

  const { lang, t } = await getDictionary();

  return (
    <AuthLayout lang={lang} t={t.auth} title={t.auth.logIn} subtitle={t.auth.loginSubtitle} brandTagline={t.brand.tagline}>
      <LoginForm t={t.auth} />
    </AuthLayout>
  );
}
