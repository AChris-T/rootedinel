import { useState } from "react";
import { problem } from "@/lib/api/client";
import { invitationImage } from "@/lib/invitationCard";
import { emailInvitation, setGuestStatus, useAdmin } from "@/lib/store";
import { notify } from "@/lib/toast";
import type { Guest, GuestStatus } from "@/lib/types";

/** Approving also emails the card, when there is an address and it hasn't been sent before. */
export function useGuestStatus() {
  const { emailReady } = useAdmin();
  const [busy, setBusy] = useState<string | null>(null);

  async function change({ id, fullName }: Guest, status: GuestStatus) {
    setBusy(id);
    try {
      const { code, email, invitationSentAt } = await setGuestStatus(id, status);
      if (status !== "approved" || !code) return notify(`${fullName} was declined.`);
      if (invitationSentAt) return notify(`${fullName} is approved. Their invitation was emailed before.`);
      if (!email || !emailReady) return notify(`${fullName} is approved. Their invitation is ready to download and send.`);
      notify(`${fullName} is approved. Emailing their invitation…`);
      try {
        await emailInvitation(id, await invitationImage({ fullName, code }));
        notify(`${fullName} is approved, and their invitation was emailed to ${email}.`);
      } catch (error) {
        notify(`${fullName} is approved, but the email wasn't sent. ${problem(error)}`, true);
      }
    } catch (error) {
      notify(problem(error), true);
    } finally {
      setBusy(null);
    }
  }
  return { busy, change };
}
