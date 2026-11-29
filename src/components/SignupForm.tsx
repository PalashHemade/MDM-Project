"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { Button } from "@/components/ui/Button";
import { inputClass, labelClass } from "@/components/ui/styles";
import { IconArrowRight } from "@/components/ui/Icons";

export function SignupForm({ t }: { t: Dictionary["auth"] }) {
  const router = useRouter();
  const [name, setName] = useState("");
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
      res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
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
        <label htmlFor="signup-name" className={labelClass}>
          {t.fullName}
        </label>
        <input id="signup-name" autoComplete="name" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div>
        <label htmlFor="signup-email" className={labelClass}>
          {t.email}
        </label>
        <input
          id="signup-email"
          type="email"
          autoComplete="email"
          className={inputClass}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div>
        <label htmlFor="signup-password" className={labelClass}>
          {t.password}
        </label>
        <input
          id="signup-password"
          type="password"
          autoComplete="new-password"
          className={inputClass}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
          aria-describedby="signup-password-hint"
        />
        <p id="signup-password-hint" className="mt-1.5 text-xs text-ink-faint">
          {t.passwordHint}
        </p>
      </div>
      {error && (
        <p role="alert" className="rounded-lg border border-red/30 bg-red-tint px-3 py-2 text-sm text-red-dark">
          {error}
        </p>
      )}
      <Button type="submit" disabled={loading} className="w-full py-3">
        {loading ? t.creatingAccount : t.createAccount}
        {!loading && <IconArrowRight size={18} />}
      </Button>
      <p className="text-center text-sm text-ink-soft">
        <Link href="/login" className="font-semibold text-ink underline decoration-gold decoration-2 underline-offset-4 transition-colors hover:text-red">
          {t.haveAccount}
        </Link>
      </p>
    </form>
  );
}
