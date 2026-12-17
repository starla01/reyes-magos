import type { Metadata } from "next";
import { StaffApp } from "@/components/staff/StaffApp";

export const metadata: Metadata = { title: "Caja · Reyes Magos", robots: { index: false } };

export default function StaffPage() {
  return (
    <main className="min-h-screen flex-1 bg-slate-100">
      <StaffApp />
    </main>
  );
}
