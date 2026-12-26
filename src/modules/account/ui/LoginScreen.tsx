"use client";

import { useState } from "react";
import { env } from "@/shared/config/env";
import { language, LANGUAGE_NAMES, LANGUAGES, switchLanguage, t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui";
import { describeAuthError } from "../application/use-session";
import { getSupabase } from "../infrastructure/supabase-client";

/** signIn / signUp: entrar o crear cuenta. forgot: pedir el código. reset: escribir el código y la contraseña nueva. */
type Mode = "signIn" | "signUp" | "forgot" | "reset";

/** Se activa con NEXT_PUBLIC_PASSWORD_RESET=on, una vez configurado el correo (SMTP) en Supabase. */
const passwordResetEnabled = env.sync.enabled && env.sync.passwordReset;

const inputClass = "h-13 w-full rounded-xl border border-line bg-surface px-3.5 text-base";

/** Entrar o crear una cuenta, con Google o con mail y contraseña. */
export function LoginScreen() {
  const [mode, setMode] = useState<Mode>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");

  /** Paso 1 de "Olvidé mi contraseña": Supabase manda un mail con un código. */
  const requestCode = async () => {
    setError(null);
    setBusy(true);
    const { error: e } = await getSupabase().auth.resetPasswordForEmail(email.trim());
    setBusy(false);
    if (e) return setError(describeAuthError(e.message));
    setMode("reset");
  };

  /**
   * Paso 2: con el código se inicia sesión y se cambia la contraseña.
   * Es un código y no un link para que funcione en cualquier navegador (también la app instalada).
   */
  const resetPassword = async () => {
    setError(null);
    setBusy(true);
    const auth = getSupabase().auth;
    const verified = await auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "recovery" });
    if (verified.error) {
      setBusy(false);
      return setError(describeAuthError(verified.error.message));
    }
    const updated = await auth.updateUser({ password });
    setBusy(false);
    if (updated.error) setError(describeAuthError(updated.error.message));
  };

  const google = async () => {
    setError(null);
    setBusy(true);
    const { error: e } = await getSupabase().auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin } });
    if (e) {
      setError(describeAuthError(e.message));
      setBusy(false);
    }
  };

  const submit = async () => {
    setError(null);
    setBusy(true);
    const auth = getSupabase().auth;
    const result =
      mode === "signIn"
        ? await auth.signInWithPassword({ email: email.trim(), password })
        : await auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: window.location.origin } });
    setBusy(false);
    if (result.error) return setError(describeAuthError(result.error.message));
    // Con confirmación por mail activada, al registrarse todavía no hay sesión.
    if (mode === "signUp" && !result.data.session) setSentTo(email.trim());
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-bg px-5 py-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div role="group" aria-label={t("Language")} className="flex justify-center gap-1">
          {LANGUAGES.map((option) => (
            <button
              key={option}
              type="button"
              lang={option}
              aria-pressed={option === language}
              onClick={() => switchLanguage(option)}
              className={cn("min-h-11 cursor-pointer rounded-full px-4 text-sm font-semibold", option === language ? "bg-surface text-ink" : "text-muted")}
            >
              {LANGUAGE_NAMES[option]}
            </button>
          ))}
        </div>
        <div className="flex flex-col items-center gap-3 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/icon-192.png" alt="" className="size-16 rounded-2xl" />
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-3xl font-bold">My Routine</h1>
            <p className="text-sm text-muted">{t("Your day, your workouts, your food and what you learn, on all your devices.")}</p>
          </div>
        </div>

        {sentTo ? (
          <section className="flex flex-col gap-3 rounded-2xl bg-surface p-5 text-center">
            <p className="text-[15px] font-semibold">{t("Check your email")}</p>
            <p className="text-sm text-muted">
              {t("We sent a link to {email}. Open it to confirm your account and you'll be signed in.", { email: sentTo })}
            </p>
            <Button
              variant="link"
              onClick={() => {
                setSentTo(null);
                setMode("signIn");
              }}
            >
              {t("Back")}
            </Button>
          </section>
        ) : (
          <section className="flex flex-col gap-4 rounded-2xl bg-surface p-5">
            {mode !== "forgot" && mode !== "reset" && (
              <>
                <div role="tablist" aria-label={t("Sign in or sign up")} className="grid grid-cols-2 rounded-xl bg-bg p-1">
                  {(
                    [
                      ["signIn", t("Sign in")],
                      ["signUp", t("Sign up")],
                    ] as const
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      role="tab"
                      aria-selected={mode === value}
                      onClick={() => {
                        setMode(value);
                        setError(null);
                      }}
                      className={cn("min-h-10 cursor-pointer rounded-lg text-sm font-semibold", mode === value ? "bg-surface shadow-sm" : "text-muted")}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <Button size="lg" onClick={google} disabled={busy} className="gap-2.5">
                  <GoogleIcon />
                  {t("Continue with Google")}
                </Button>

                <div className="flex items-center gap-3 text-xs text-muted">
                  <span className="h-px flex-1 bg-line" />
                  {t("or with your email")}
                  <span className="h-px flex-1 bg-line" />
                </div>
              </>
            )}

            {mode === "forgot" || mode === "reset" ? (
              <form
                className="flex flex-col gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  void (mode === "forgot" ? requestCode() : resetPassword());
                }}
              >
                <div className="flex flex-col gap-1">
                  <p className="text-[15px] font-semibold">{mode === "forgot" ? t("Reset your password") : t("Check your email")}</p>
                  <p className="text-sm text-muted">
                    {mode === "forgot"
                      ? t("Enter your email and we'll send you a code to choose a new password.")
                      : t("We sent a code to {email}. Enter it with your new password. If it doesn't arrive, check your spam folder.", { email: email.trim() })}
                  </p>
                </div>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  aria-label={t("Email")}
                  placeholder={t("Email")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                  readOnly={mode === "reset"}
                />
                {mode === "reset" && (
                  <>
                    <input
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      required
                      aria-label={t("Code from the email")}
                      placeholder={t("Code from the email")}
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                      className={`${inputClass} tracking-widest`}
                    />
                    <input
                      type="password"
                      autoComplete="new-password"
                      required
                      minLength={6}
                      aria-label={t("New password")}
                      placeholder={t("New password (6 or more)")}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={inputClass}
                    />
                  </>
                )}
                {error && (
                  <p role="alert" className="text-sm text-warn-ink">
                    {error}
                  </p>
                )}
                <Button type="submit" variant="primary" size="lg" disabled={busy || !email || (mode === "reset" && (code.length < 6 || password.length < 6))}>
                  {busy ? t("One moment…") : mode === "forgot" ? t("Send me the code") : t("Change password and sign in")}
                </Button>
                {mode === "reset" && (
                  <Button variant="link" className="self-center" disabled={busy} onClick={() => void requestCode()}>
                    {t("Send me another code")}
                  </Button>
                )}
                <Button
                  variant="link"
                  className="self-center text-muted"
                  onClick={() => {
                    setMode("signIn");
                    setError(null);
                    setCode("");
                  }}
                >
                  {t("Back")}
                </Button>
              </form>
            ) : (
              <form
                className="flex flex-col gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  void submit();
                }}
              >
                <input type="email" autoComplete="email" required aria-label={t("Email")} placeholder={t("Email")} value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
                <input
                  type="password"
                  autoComplete={mode === "signIn" ? "current-password" : "new-password"}
                  required
                  minLength={6}
                  aria-label={t("Password")}
                  placeholder={mode === "signIn" ? t("Password") : t("Password (6 or more)")}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                />
                {error && (
                  <p role="alert" className="text-sm text-warn-ink">
                    {error}
                  </p>
                )}
                <Button type="submit" variant="primary" size="lg" disabled={busy || !email || password.length < 6}>
                  {busy ? t("One moment…") : mode === "signIn" ? t("Sign in") : t("Sign up")}
                </Button>
                {mode === "signIn" && passwordResetEnabled && (
                  <Button
                    variant="link"
                    className="self-center text-muted"
                    onClick={() => {
                      setMode("forgot");
                      setError(null);
                      setPassword("");
                    }}
                  >
                    {t("Forgot your password?")}
                  </Button>
                )}
              </form>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
