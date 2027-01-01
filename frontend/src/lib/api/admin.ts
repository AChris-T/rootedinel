import type { CheckIn, Guest, GuestList, GuestStatus, Photo, Registration, Story } from "../types";
import { api } from "./client";

/** What needs the admin login. */
export const adminApi = {
  logIn: async (password: string) => void (await api.post("/admin/login", { password })),
  logOut: async () => void (await api.post("/admin/logout")),

  guests: async () => (await api.get<GuestList>("/admin/guests")).data,
  addGuest: async (form: Registration) => (await api.post<Guest>("/admin/guests", form)).data,
  setStatus: async (id: string, status: GuestStatus) => (await api.patch<Guest>(`/admin/guests/${id}`, { status })).data,
  emailInvitation: async (id: string, card: Blob) => {
    const form = new FormData();
    form.append("image", card, "invitation.jpg");
    return (await api.post<Guest>(`/admin/guests/${id}/invitation`, form)).data;
  },
  checkIn: async (code: string) => (await api.post<CheckIn>("/admin/check-in", { code })).data,

  saveStory: async (story: Story) => (await api.put<Story>("/admin/story", story)).data,

  // Each of these answers with the whole list in its new order.
  addPhoto: async (image: Blob, { alt, width, height }: Omit<Photo, "id" | "src">) => {
    const form = new FormData();
    form.append("alt", alt);
    form.append("width", String(width));
    form.append("height", String(height));
    form.append("image", image, "photo");
    return (await api.post<Photo[]>("/admin/photos", form)).data;
  },
  describePhoto: async (id: string, alt: string) => (await api.patch<Photo[]>(`/admin/photos/${id}`, { alt })).data,
  movePhoto: async (id: string, by: -1 | 1) => (await api.post<Photo[]>(`/admin/photos/${id}/move`, { by })).data,
  removePhoto: async (id: string) => (await api.delete<Photo[]>(`/admin/photos/${id}`)).data,
};
