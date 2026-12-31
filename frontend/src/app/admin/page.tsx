import type { Metadata } from "next";
import { AdminPage } from "@/components/admin/AdminPage";

export const metadata: Metadata = {
  title: "Admin: guests, story and photos",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <AdminPage />;
}
