"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { Button } from "@/components/ui/Button";
import { inputClass, labelClass } from "@/components/ui/styles";
import { IconArrowRight } from "@/components/ui/Icons";

export function LoginForm({ t }: { t: Dictionary["auth"] }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    let res: Response;
    try {
      res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
    } catch {
      setLoading(false);
      setError(t.errorGeneric);
      return;
    }

    setLoading(false);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error ?? t.errorGeneric);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-5">
      <div>
        <label htmlFor="login-email" className={labelClass}>
          {t.email}
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          className={inputClass}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div>
        <label htmlFor="login-password" className={labelClass}>
          {t.password}
        </label>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          className={inputClass}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      {error && (
        <p role="alert" className="rounded-lg border border-red/30 bg-red-tint px-3 py-2 text-sm text-red-dark">
          {error}
        </p>
      )}
      <Button type="submit" disabled={loading} className="w-full py-3">
        {loading ? t.loggingIn : t.logIn}
        {!loading && <IconArrowRight size={18} />}
      </Button>
      <p className="text-center text-sm text-ink-soft">
        <Link href="/signup" className="font-semibold text-ink underline decoration-gold decoration-2 underline-offset-4 transition-colors hover:text-red">
          {t.noAccount}
        </Link>
      </p>
    </form>
  );
}
