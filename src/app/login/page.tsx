"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Hospital, Lock, ShieldCheck, Store } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { Button, Card, Input, Label } from "@/components/ui/primitives";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoEnabled, setDemoEnabled] = useState(false);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => setDemoEnabled(Boolean(d.demoAccountsEnabled)))
      .catch(() => setDemoEnabled(false));
  }, []);

  async function doLogin(loginEmail: string, loginPassword: string) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        setLoading(false);
        return;
      }
      if (data.user.role === "super_admin") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-slate-50 flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex">
            <BrandLogo size="lg" />
          </Link>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">
            Sign in to your portal
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your pharmacy website, weekly stock, QR poster, or admin console.
          </p>
        </div>

        <Card className="p-7 shadow-soft">
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              doLogin(email, password);
            }}
            className="space-y-4"
          >
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                required
                placeholder="owner@pharmacy.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <Label htmlFor="password" className="mb-0">Password</Label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-brand-700 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full h-11">
              <Lock className="h-4 w-4" />
              {loading ? "Signing in…" : "Sign In"}
            </Button>
          </form>

          {demoEnabled && (
            <div className="mt-6 border-t border-slate-200 pt-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                Quick Demo Access (Enabled Only in Non-Prod / Demo Mode)
              </div>
              <div className="space-y-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => doLogin("abhay@guptamedical.in", "demo1234")}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs hover:border-brand-400 hover:bg-brand-50/50 transition-colors"
                >
                  <span className="flex items-center gap-2 font-semibold text-slate-800">
                    <Store className="h-4 w-4 text-brand-700" />
                    Retail Owner — Gupta Medical Store
                  </span>
                  <span className="text-slate-500">Dashboard →</span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => doLogin("admin@awadhhospital.in", "demo1234")}
                  className="flex w-full items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50/50 px-3.5 py-2.5 text-left text-xs hover:border-indigo-400 transition-colors"
                >
                  <span className="flex items-center gap-2 font-semibold text-indigo-950">
                    <Hospital className="h-4 w-4 text-indigo-700" />
                    Hospital Owner — Awadh Hospital (PTR/PTC)
                  </span>
                  <span className="text-indigo-700">Dashboard →</span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => doLogin("superadmin@pharmasetu.in", "admin1234")}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-left text-xs hover:border-slate-500 transition-colors"
                >
                  <span className="flex items-center gap-2 font-semibold text-slate-900">
                    <ShieldCheck className="h-4 w-4 text-slate-700" />
                    Super Admin — Fleet Console
                  </span>
                  <span className="text-slate-600">Admin →</span>
                </button>
              </div>
            </div>
          )}
        </Card>

        <p className="mt-6 text-center text-sm text-slate-600">
          New pharmacy in Uttar Pradesh?{" "}
          <Link href="/register" className="font-semibold text-brand-700 hover:underline">
            Register your store
          </Link>
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-4 text-xs text-slate-500">
          <Link href="/terms" className="hover:text-brand-700">Terms</Link>
          <Link href="/privacy" className="hover:text-brand-700">Privacy</Link>
          <Link href="/refund-policy" className="hover:text-brand-700">Refunds</Link>
          <Link href="/contact" className="hover:text-brand-700">Support</Link>
        </div>
      </div>
    </div>
  );
}
