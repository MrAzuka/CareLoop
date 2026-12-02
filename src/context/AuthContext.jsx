"use client";
// Owner: David
// Usage in any client component:
//   const { user, profile, role, loading, login, signup, logout } = useAuth();

import { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // Firebase user (has .uid, .email)
  const [profile, setProfile] = useState(null); // { name, email, role } from Firestore
  const [loading, setLoading] = useState(true); // true until we know if someone is logged in

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const patientSnap = await getDoc(
            doc(db, "patients", firebaseUser.uid),
          );
          if (patientSnap.exists()) {
            setProfile(patientSnap.data());
          } else {
            const userSnap = await getDoc(doc(db, "users", firebaseUser.uid));
            setProfile(userSnap.exists() ? userSnap.data() : null);
          }
        } catch (err) {
          console.error("Could not load user profile:", err);
          setProfile(null);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  async function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  // role must be "patient" or "clinician"
  async function signup({ name, email, password, role }) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const newProfile = { name, email, role };
    const collectionName = role === "patient" ? "patients" : "users";
    await setDoc(doc(db, collectionName, cred.user.uid), {
      ...newProfile,
      createdAt: serverTimestamp(),
    });
    setProfile(newProfile);
    return cred;
  }

  async function logout() {
    return signOut(auth);
  }

  const value = {
    user,
    profile,
    role: profile?.role ?? null,
    //   Using firebase id for patientId is a bit of a hack, but it works for now. We can change it later if we want to support multiple patients per clinician.
    patientId: profile?.role === "patient" ? (user?.uid ?? null) : null,
    loading,
    login,
    signup,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

// Where each role lands after signing up
export const HOME_BY_ROLE = {
  patient: "/patient/log",
  clinician: "/clinician/dashboard",
};
