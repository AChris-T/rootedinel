import type { Registration, Site } from "../types";
import { api } from "./client";

/** What anyone visiting the website can do. */
export const siteApi = {
  content: async () => (await api.get<Site>("/site")).data,
  register: async (form: Registration) => void (await api.post("/registrations", form)),
};
