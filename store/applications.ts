 "use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ApplicationStatus = "new" | "in_progress" | "done" | "cancelled";

export interface Application {
  id: string;
  createdAt: string;
  status: ApplicationStatus;
  name: string;
  phone: string;
  scooterModel: string;
  problem: string;
}

interface ApplicationsStore {
  applications: Application[];
  addApplication: (
    data: Omit<Application, "id" | "createdAt" | "status">
  ) => Application;
  updateStatus: (id: string, status: ApplicationStatus) => void;
  remove: (id: string) => void;
  clear: () => void;
}

export const useApplications = create<ApplicationsStore>()(
  persist(
    (set) => ({
      applications: [],

      addApplication: (data) => {
        const application: Application = {
          id: `APP-${Date.now().toString().slice(-8)}`,
          createdAt: new Date().toISOString(),
          status: "new",
          ...data,
        };
        set((state) => ({
          applications: [application, ...state.applications],
        }));
        return application;
      },

      updateStatus: (id, status) =>
        set((state) => ({
          applications: state.applications.map((a) =>
            a.id === id ? { ...a, status } : a
          ),
        })),

      remove: (id) =>
        set((state) => ({
          applications: state.applications.filter((a) => a.id !== id),
        })),

      clear: () => set({ applications: [] }),
    }),
    { name: "escoot-applications" }
  )
);

/** Селектор: количество новых заявок */
export const selectNewApplicationsCount = (state: ApplicationsStore) =>
  state.applications.filter((a) => a.status === "new").length;
