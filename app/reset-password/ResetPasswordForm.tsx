"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import authStyles from "../(auth routes)/sign-in/SignInPage.module.css";
import styles from "./ResetPasswordPage.module.css";

const RESET_ENDPOINT =
  "https://nodejs-hw-3-3qvw.onrender.com/auth/reset-password";
const MIN_PASSWORD_LENGTH = 8;
const JWT_FORMAT = /^[\w-]+\.[\w-]+\.[\w-]+$/;
const RETRY_MESSAGE = "Could not reset your password. Please try again.";
const responseMessages: Record<number, string> = {
  400: "The request could not be validated. Check your new password.",
  401: "This password reset link is invalid or has expired.",
  404: "The account for this password reset link was not found.",
  500: "The server could not reset your password. Please try again later.",
};

export default function ResetPasswordForm() {
  const [token, setToken] = useState<string | null>();
  const [error, setError] = useState("");
  const [succeeded, setSucceeded] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const submitting = useRef(false);

  useEffect(() => {
    let active = true;

    // Read the query after hydration so the token stays out of the page payload.
    queueMicrotask(() => {
      if (!active) return;

      const url = new URL(window.location.href);
      const tokens = url.searchParams.getAll("token");

      if (tokens.length > 0) {
        url.searchParams.delete("token");
        window.history.replaceState(
          null,
          "",
          url.pathname + url.search + url.hash,
        );
      }

      setToken(
        tokens.length === 1 && JWT_FORMAT.test(tokens[0]) ? tokens[0] : null,
      );
    });

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || submitting.current) return;

    const password = String(
      new FormData(event.currentTarget).get("password") ?? "",
    );
    if (!password || password.length < MIN_PASSWORD_LENGTH) {
      setError("Enter a new password with at least 8 characters.");
      return;
    }

    submitting.current = true;
    setIsPending(true);
    setError("");

    try {
      const response = await fetch(RESET_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
        credentials: "omit",
        referrerPolicy: "no-referrer",
        redirect: "error",
        signal: AbortSignal.timeout(60_000),
      });

      if (response.status === 200) {
        setSucceeded(true);
        setToken(null);
      } else {
        setError(responseMessages[response.status] ?? RETRY_MESSAGE);
        if (response.status === 401 || response.status === 404) setToken(null);
      }
    } catch {
      setError(RETRY_MESSAGE);
    } finally {
      submitting.current = false;
      setIsPending(false);
    }
  }

  return (
    <main className={`${authStyles.mainContent} ${styles.main}`}>
      <section className={authStyles.form} aria-labelledby="reset-title">
        <h1 id="reset-title" className={authStyles.formTitle}>
          Reset password
        </h1>
        {succeeded ? (
          <p role="status">Your password has been changed successfully.</p>
        ) : token === undefined ? (
          <p role="status">Checking your password reset link…</p>
        ) : token === null ? (
          <p className={authStyles.error} role="alert">
            {error || "This password reset link is missing or invalid."}
          </p>
        ) : (
          <form
            className={styles.fields}
            onSubmit={handleSubmit}
            aria-busy={isPending}
          >
            <div className={authStyles.formGroup}>
              <label htmlFor="password">New password</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                className={authStyles.input}
                aria-describedby="password-hint"
                required
                minLength={MIN_PASSWORD_LENGTH}
                disabled={isPending}
              />
              <span id="password-hint" className={styles.hint}>
                Use at least 8 characters.
              </span>
            </div>
            <div className={authStyles.actions}>
              <button
                type="submit"
                className={`${authStyles.submitButton} ${styles.submit}`}
                disabled={isPending}
              >
                {isPending ? "Saving…" : "Change password"}
              </button>
            </div>
            {error && (
              <p className={authStyles.error} role="alert">
                {error}
              </p>
            )}
          </form>
        )}
        {(succeeded || token === null) && (
          <Link className={styles.link} href="/sign-in">
            Go to sign in
          </Link>
        )}
      </section>
    </main>
  );
}
