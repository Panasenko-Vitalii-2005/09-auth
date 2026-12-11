"use client";

import { useState, type FormEvent, type MouseEvent } from "react";
import authStyles from "../(auth routes)/sign-in/SignInPage.module.css";
import styles from "./Hw5LoginPage.module.css";

const BACKEND = "https://nodejs-hw-3-3qvw.onrender.com";
const NOTES_URL = BACKEND + "/notes";
const NETWORK_ERROR =
  "Could not reach the HW #5 server. Check your connection or try again if the browser blocked the request.";

function readEmail(user: unknown): string | null {
  if (
    typeof user === "object" &&
    user !== null &&
    "email" in user &&
    typeof user.email === "string" &&
    user.email.trim()
  ) {
    return user.email;
  }
  return null;
}

export default function Hw5LoginForm() {
  const [email, setEmail] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [notesStatus, setNotesStatus] = useState("");
  const [notesError, setNotesError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoggingIn) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    setIsLoggingIn(true);
    setLoginError("");

    try {
      const response = await fetch(BACKEND + "/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(fields.get("email") ?? "").trim(),
          password: String(fields.get("password") ?? ""),
        }),
        credentials: "include",
        redirect: "error",
        signal: AbortSignal.timeout(60_000),
      });

      if (!response.ok) {
        setLoginError(
          response.status === 401
            ? "Incorrect HW #5 email or password."
            : response.status === 400
              ? "Check your email and password and try again."
              : "The HW #5 server could not log you in. Please try again.",
        );
        return;
      }

      const account: unknown = await response.json().catch(() => null);
      const accountEmail = readEmail(account);
      if (!accountEmail) {
        setLoginError("The HW #5 server returned an invalid account response.");
        return;
      }

      form.reset();
      setEmail(accountEmail);
    } catch {
      setLoginError(NETWORK_ERROR);
    } finally {
      setIsLoggingIn(false);
    }
  }

  async function checkNotes(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    if (isChecking) return;
    setIsChecking(true);
    setNotesStatus("");
    setNotesError("");

    try {
      const response = await fetch(NOTES_URL, {
        credentials: "include",
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(60_000),
      });

      if (response.ok) {
        setNotesStatus("Session verified. You have access to /notes.");
      } else if (response.status === 401 || response.status === 403) {
        setNotesError(
          "Session not accepted. It may have expired, or your browser may have blocked third-party cookies.",
        );
      } else {
        setNotesError("The HW #5 server could not check access to notes.");
      }
    } catch {
      setNotesError(NETWORK_ERROR);
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <main className={`${authStyles.mainContent} ${styles.main}`}>
      <section className={authStyles.form} aria-labelledby="hw5-login-title">
        <h1 id="hw5-login-title" className={authStyles.formTitle}>
          HW #5 login
        </h1>
        {email ? (
          <div className={styles.session} aria-busy={isChecking}>
            <p role="status">Signed in successfully as {email}.</p>
            <a
              className={styles.checkLink}
              href={NOTES_URL}
              onClick={checkNotes}
            >
              Check access to /notes
            </a>
            {isChecking && <p role="status">Checking your session…</p>}
            {notesStatus && <p role="status">{notesStatus}</p>}
            {notesError && (
              <p className={authStyles.error} role="alert">
                {notesError}
              </p>
            )}
          </div>
        ) : (
          <form
            className={styles.fields}
            onSubmit={handleLogin}
            aria-busy={isLoggingIn}
          >
            <div className={authStyles.formGroup}>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                className={`${authStyles.input} ${styles.input}`}
                required
                disabled={isLoggingIn}
              />
            </div>
            <div className={authStyles.formGroup}>
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                className={`${authStyles.input} ${styles.input}`}
                required
                disabled={isLoggingIn}
              />
            </div>
            <div className={authStyles.actions}>
              <button
                type="submit"
                className={`${authStyles.submitButton} ${styles.submit}`}
                disabled={isLoggingIn}
              >
                {isLoggingIn ? "Logging in…" : "Log in"}
              </button>
            </div>
            {loginError && (
              <p className={authStyles.error} role="alert">
                {loginError}
              </p>
            )}
          </form>
        )}
      </section>
    </main>
  );
}
