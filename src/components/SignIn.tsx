"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { GOOGLE_CLIENT_ID, getSupabase } from "@/lib/supabase";

/* Minimal typing for Google Identity Services */
type GoogleId = {
  initialize: (o: Record<string, unknown>) => void;
  renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
};
declare global {
  interface Window { google?: { accounts?: { id?: GoogleId } } }
}

const sha256 = async (s: string) =>
  Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

/**
 * Google sign-in that runs on this site's own domain (Google Identity Services),
 * then hands the ID token to Supabase. Google's popup therefore shows this site's
 * address rather than the Supabase project URL.
 */
export default function SignIn() {
  const btnRef = useRef<HTMLDivElement>(null);
  const [msg, setMsg] = useState<{ text: string; err?: boolean }>({ text: "" });
  const [fallback, setFallback] = useState(!GOOGLE_CLIENT_ID);

  const init = useCallback(async () => {
    const gid = window.google?.accounts?.id;
    const sb = getSupabase();
    if (!gid || !sb || !btnRef.current || !GOOGLE_CLIENT_ID) return;
    const raw = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
    gid.initialize({
      client_id: GOOGLE_CLIENT_ID,
      nonce: await sha256(raw),
      use_fedcm_for_prompt: true,
      callback: async (r: { credential: string }) => {
        setMsg({ text: "Signing in…" });
        const { error } = await sb.auth.signInWithIdToken({ provider: "google", token: r.credential, nonce: raw });
        if (error) { setMsg({ text: error.message, err: true }); init(); }
      },
    });
    btnRef.current.innerHTML = "";
    gid.renderButton(btnRef.current, { theme: "outline", size: "large", shape: "pill", text: "continue_with", width: 300 });
  }, []);

  useEffect(() => {
    if (window.google?.accounts?.id) init();
    const t = setTimeout(() => { if (!window.google?.accounts?.id) setFallback(true); }, 6000);
    return () => clearTimeout(t);
  }, [init]);

  /* Fallback: Supabase-hosted OAuth redirect */
  const redirectSignIn = async () => {
    const sb = getSupabase();
    if (!sb) return;
    setMsg({ text: "Opening Google…" });
    const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin } });
    if (error) setMsg({ text: error.message, err: true });
  };

  return (
    <section className="mx-auto w-full max-w-[420px] px-4 py-6 sm:py-10">
      <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onLoad={init} />
      <div className="flex flex-col gap-3 rounded-2xl bg-panel p-5 sm:gap-4 sm:p-6">
        <h2 className="font-display text-xl font-extrabold sm:text-2xl">Sign in</h2>
        <p className="text-sm text-mute">Track your expenses, income, EMIs, schedule, to-dos and workouts. Everything is private to your account.</p>
        <div ref={btnRef} className="flex min-h-11 justify-center" />
        {fallback && (
          <button type="button" className="btn border border-[#dadce0] bg-white text-[#1f1f1f] hover:bg-[#f2f2f2]" onClick={redirectSignIn}>
            Continue with Google
          </button>
        )}
        <p role="status" className={`min-h-6 text-sm ${msg.err ? "font-bold text-ink" : "text-mute"}`}>{msg.text}</p>
      </div>
    </section>
  );
}
