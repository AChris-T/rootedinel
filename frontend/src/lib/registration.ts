import type { Registration } from "./types";

export const RELATIONSHIPS = ["Family", "Friend", "Colleague", "Church member", "Schoolmate", "Neighbour", "Other"];

export type Errors = Partial<Record<keyof Registration, string>>;

/** What is wrong with a reply, by field. The backend checks the same things again. */
export function validate(form: Registration): Errors {
  const errors: Errors = {};
  if (form.fullName.length < 3) errors.fullName = "Enter the full name.";
  const digits = form.phone.replace(/\D/g, "").length;
  if (digits < 10 || digits > 15 || /[^\d\s()+-]/.test(form.phone)) {
    errors.phone = "Enter a full phone number, such as 0803 123 4567.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = "Enter a complete email address, such as name@example.com.";
  }
  if (!form.invitedBy) errors.invitedBy = "Enter the name of the person inviting.";
  if (!form.relationship) errors.relationship = "Choose the relationship to the inviter.";
  return errors;
}

/** Reads the fields of a registration form. */
export function readForm(form: HTMLFormElement): Registration {
  const values = new FormData(form);
  const get = (name: string) => String(values.get(name) ?? "").trim();
  return {
    fullName: get("fullName"),
    phone: get("phone"),
    email: get("email"),
    invitedBy: get("invitedBy"),
    relationship: get("relationship"),
    message: get("message"),
  };
}
