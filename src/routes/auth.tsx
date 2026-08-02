import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { registerTouristAccount } from "@/lib/business.functions";
import { useServerFn } from "@tanstack/react-start";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>) => ({
    redirect: typeof s.redirect === "string" ? s.redirect : undefined,
    mode: s.mode === "signup" ? "signup" : "signin",
  }),
  head: () => ({ meta: [{ title: "Sign in — Luxora AI" }] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { redirect, mode } = useSearch({ from: "/auth" });
  const { user, loading } = useAuth();
 const [tab, setTab] = useState<"signin" | "signup">(mode === "signup" ? "signup" : "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const registerTourist = useServerFn(registerTouristAccount);

  useEffect(() => {
    if (!loading && user) navigate({ to: redirect ?? "/" });
  }, [loading, user, redirect, navigate]);

  const onSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) setErr(error.message);
  };

  const onSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    try {
      await registerTourist({ data: { fullName, email, password } });
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Sign-up failed");
    } finally {
      setBusy(false);
    }
  };
  const onGoogleSignIn = async () => {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: window.location.origin,
    },
  });

  if (error) {
    setErr(error.message);
  }
};


  return (
    <div  className="mx-auto max-w-md px-6 py-20">
      <p className="text-gold text-xs uppercase tracking-[0.3em] divider-gold text-center">Luxora account</p>
      <h1 className="mt-3 text-center font-display text-4xl">{tab === "signin" ? "Welcome back" : "Join Luxora"}</h1>

      <div className="mt-8 flex gap-2 rounded-full border border-border/60 p-1 bg-card/50">
        <button onClick={() => setTab("signin")} className={`flex-1 rounded-full py-2 text-sm transition ${tab === "signin" ? "bg-gold/15 text-gold" : "text-foreground/70"}`}>Sign in</button>
        <button onClick={() => setTab("signup")} className={`flex-1 rounded-full py-2 text-sm transition ${tab === "signup" ? "bg-gold/15 text-gold" : "text-foreground/70"}`}>Create account</button>
      </div>

      <form onSubmit={tab === "signin" ? onSignIn : onSignUp} className="mt-6 space-y-5 rounded-2xl border border-border/60 bg-card/60 p-7">
        {tab === "signup" && (
          <div className="space-y-2"><Label>Full name</Label><Input value={fullName} onChange={(e) => setFullName(e.target.value)} required /></div>
        )}
        <div className="space-y-2"><Label>Email</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
        <div className="space-y-2"><Label>Password</Label><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} /></div>
        {err && <p className="text-sm text-destructive">{err}</p>}
        <button disabled={busy} className="w-full rounded-full bg-gradient-gold px-5 py-3 text-sm font-medium text-primary-foreground shadow-gold disabled:opacity-60">
          {busy ? "Please wait…" : tab === "signin" ? "Sign in" : "Create account"}
        </button>
        <p className="text-center text-xs text-muted-foreground">
          Are you a business owner? <Link to="/business/register" className="text-gold hover:underline">Register your business</Link>
        </p>
      </form>
      <div className="mt-6">
  <button
    type="button"
    onClick={onGoogleSignIn}
    className="w-full flex items-center justify-center gap-2 rounded-full border border-border py-3 transition hover:bg-accent"
  >
    <svg className="h-5 w-5" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>

        <span>Continue with Google</span>
  </button>
</div>

</div>

);
}