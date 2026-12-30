"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Button, Input, Label, Select, Textarea } from "@/components/ui/primitives";

export function ContactSupportForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    pharmacySlug: "",
    category: "support",
    subject: "",
    message: "",
  });
  const [busy, setBusy] = useState(false);
  const [ticketId, setTicketId] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setTicketId("");
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit your request.");
        return;
      }
      setTicketId(data.ticketId);
      setForm({
        name: "",
        email: "",
        phone: "",
        pharmacySlug: "",
        category: "support",
        subject: "",
        message: "",
      });
    } catch {
      setError("Network error while submitting request.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mt-6">
      {ticketId && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            Request submitted! Reference ID:{" "}
            <strong className="font-mono">{ticketId}</strong>. We will respond within
            48 hours.
          </span>
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>Full Name *</Label>
          <Input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div>
          <Label>Email Address *</Label>
          <Input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div>
          <Label>Phone / WhatsApp</Label>
          <Input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>
        <div>
          <Label>Pharmacy URL Slug (optional)</Label>
          <Input
            placeholder="e.g. gupta-medical"
            value={form.pharmacySlug}
            onChange={(e) => setForm({ ...form, pharmacySlug: e.target.value })}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>Category *</Label>
          <Select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            <option value="support">Technical Support</option>
            <option value="billing">Billing &amp; Refund</option>
            <option value="grievance">Formal Grievance (IT Rules 2021)</option>
            <option value="dpdp_request">Privacy / DPDP Data Request</option>
            <option value="compliance">Report Inaccurate Listing</option>
          </Select>
        </div>
        <div>
          <Label>Subject *</Label>
          <Input
            required
            minLength={4}
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
          />
        </div>
      </div>

      <div>
        <Label>Message *</Label>
        <Textarea
          required
          minLength={10}
          rows={4}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Describe your request, payment reference, or pharmacy URL…"
        />
      </div>

      <Button type="submit" disabled={busy}>
        <Send className="h-4 w-4" />
        {busy ? "Submitting…" : "Submit Request"}
      </Button>
    </form>
  );
}
