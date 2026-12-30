"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { Button, Card, Input, Label } from "@/components/ui/primitives";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send reset email.");
        return;
      }
      setMessage(data.message);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex">
            <BrandLogo size="lg" />
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            Reset your password
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Enter the email linked to your pharmacy account.
          </p>
        </div>

        <Card className="p-7 shadow-soft">
          {message ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                <span>{message}</span>
              </div>
              <Link
                href="/login"
                className="inline-flex w-full h-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Return to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                  {error}
                </div>
              )}
              <div>
                <Label htmlFor="email">Registered Email</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@pharmacy.in"
                />
              </div>
              <Button type="submit" disabled={busy} className="w-full h-11">
                <Mail className="h-4 w-4" />
                {busy ? "Sending…" : "Send Reset Link"}
              </Button>
            </form>
          )}
        </Card>

        <p className="mt-5 text-center text-sm">
          <Link
            href="/login"
            className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-brand-700"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
