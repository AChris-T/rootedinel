export type GuestStatus = "pending" | "approved" | "declined";

export type Guest = {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  invitedBy: string;
  relationship: string;
  message: string;
  status: GuestStatus;
  /** Unique invitation code, issued on first approval and kept from then on. */
  code: string | null;
  registeredAt: string;
  invitationSentAt: string | null;
  checkedInAt: string | null;
};

export type Photo = { id: string; src: string; alt: string; width: number; height: number };
export type Story = { text: string; reference: string };
export type Registration = Pick<Guest, "fullName" | "phone" | "email" | "invitedBy" | "relationship" | "message">;
export type CheckIn = { result: "admitted" | "already-used" | "not-valid"; guest?: Guest };
export type Site = { story: Story; photos: Photo[] };
/** `emailReady` is false until the backend has its email key. */
export type GuestList = { guests: Guest[]; emailReady: boolean };
