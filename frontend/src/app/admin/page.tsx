import type { Metadata, Viewport } from "next";
import { AdminPage } from "@/components/admin/AdminPage";

export const metadata: Metadata = {
  title: "Admin: guests, story and photos",
  robots: { index: false, follow: false },
};

// Lets the menu bar reach the very bottom of phones that have no home button.
export const viewport: Viewport = { viewportFit: "cover" };

export default function Page() {
  return <AdminPage />;
}
