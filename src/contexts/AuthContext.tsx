import React, { createContext, useContext, useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export type UserRole = "patient" | "psychiatrist" | "psychologist" | "spiritual_counselor";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roleLabel: string;
  practitionerId?: string;
  institution?: string;
  ageGroup?: string;
}

export const DEMO_ACCOUNTS: AppUser[] = [
  {
    id: "demo-patient-1",
    name: "R. Pratama (Mahasiswa, 21 th)",
    email: "pasien@biopsikospiritual.id",
    role: "patient",
    roleLabel: "Pasien / Pengguna",
    ageGroup: "15–24 tahun",
  },
  {
    id: "demo-psikiater-1",
    name: "dr. Ratna Kusumawati, Sp.KJ",
    email: "psikiater@biopsikospiritual.id",
    role: "psychiatrist",
    roleLabel: "Dokter / Psikiater (Sp.KJ)",
    practitionerId: "prac-psikiater-1",
    institution: "RSJ Grhasia & Jejaring Rujukan DIY",
  },
  {
    id: "demo-psikolog-1",
    name: "Nadia Putri Larasati, M.Psi., Psikolog",
    email: "psikolog@biopsikospiritual.id",
    role: "psychologist",
    roleLabel: "Psikolog Klinis",
    practitionerId: "prac-psikolog-1",
    institution: "Puskesmas Depok III & Ruang Tenang",
  },
  {
    id: "demo-ustadz-1",
    name: "Ust. Dr. H. Miftahul Huda, M.Ag.",
    email: "ustadz@biopsikospiritual.id",
    role: "spiritual_counselor",
    roleLabel: "Ustadz / Konselor Psikospiritual",
    practitionerId: "prac-spiritual-1",
    institution: "Pusat Bimbingan Psikospiritual Nusantara",
  },
];

interface AuthContextValue {
  user: AppUser | null;
  isProfessional: boolean;
  loginAsDemo: (accountId: string) => void;
  loginWithCredentials: (params: {
    name: string;
    email: string;
    role: UserRole;
    institution?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
}

const STORAGE_KEY = "bps_auth_user_v1";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function roleToLabel(role: UserRole): string {
  switch (role) {
    case "psychiatrist":
      return "Dokter / Psikiater (Sp.KJ)";
    case "psychologist":
      return "Psikolog Klinis / Konselor";
    case "spiritual_counselor":
      return "Ustadz / Pemuka Agama Kolaboratif";
    default:
      return "Pasien / Pengguna";
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setUser(JSON.parse(raw) as AppUser);
      }
    } catch {
      // Ignore corrupt storage
    }
  }, []);

  const persistUser = (u: AppUser | null) => {
    setUser(u);
    if (u) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const loginAsDemo = (accountId: string) => {
    const found = DEMO_ACCOUNTS.find((a) => a.id === accountId);
    if (found) persistUser(found);
  };

  const loginWithCredentials = async (params: {
    name: string;
    email: string;
    role: UserRole;
    institution?: string;
  }) => {
    const matchingDemo = DEMO_ACCOUNTS.find(
      (a) => a.email.toLowerCase() === params.email.trim().toLowerCase(),
    );
    if (matchingDemo) {
      persistUser(matchingDemo);
      return;
    }

    const defaultPracId =
      params.role === "psychiatrist"
        ? "prac-psikiater-1"
        : params.role === "psychologist"
          ? "prac-psikolog-1"
          : params.role === "spiritual_counselor"
            ? "prac-spiritual-1"
            : undefined;

    const customUser: AppUser = {
      id: `usr-${Date.now()}`,
      name: params.name.trim() || params.email.split("@")[0] || "Pengguna",
      email: params.email.trim(),
      role: params.role,
      roleLabel: roleToLabel(params.role),
      practitionerId: defaultPracId,
      institution: params.institution?.trim() || undefined,
      ageGroup: params.role === "patient" ? "15–24 tahun" : undefined,
    };

    persistUser(customUser);
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        // Ignore if not signed in on Supabase
      }
    }
    persistUser(null);
  };

  const isProfessional = Boolean(user && user.role !== "patient");

  return (
    <AuthContext.Provider
      value={{
        user,
        isProfessional,
        loginAsDemo,
        loginWithCredentials,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
