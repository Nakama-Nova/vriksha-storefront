import { T } from "@/components/T";
import type { Metadata } from "next";
import { Account } from "@/components/Account";

export const metadata: Metadata = { title: "My account", robots: { index: false, follow: false } };

export default function AccountPage() {
  return (
    <section className="section">
      <div className="wrap stack" style={{ gap: 28 }}>
        <h1><T k="My account" /></h1>
        <Account />
      </div>
    </section>
  );
}
