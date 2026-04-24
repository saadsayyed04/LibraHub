"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useCallback,
} from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  User as FirebaseUser,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, isFirebaseConfigured } from "@/lib/firebase";
import { COLLECTIONS } from "@/lib/constants";
import { AuthUser, RegisterForm } from "@/types";

// ---- Context Shape ----

interface AuthContextType {
  user: AuthUser | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  error: string | null;
  isConfigured: boolean;
  loginAsLibrarian: (email: string, password: string) => Promise<void>;
  loginAsMember: (email: string, password: string) => Promise<void>;
  registerMember: (form: RegisterForm) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  firebaseUser: null,
  loading: true,
  error: null,
  isConfigured: false,
  loginAsLibrarian: async () => {},
  loginAsMember: async () => {},
  registerMember: async () => {},
  logout: async () => {},
  clearError: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

// ---- Provider ----

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  // Resolve the user's role from Firestore
  const resolveUser = useCallback(
    async (fbUser: FirebaseUser): Promise<AuthUser | null> => {
      try {
        // Check if librarian
        const librarianDoc = await getDoc(
          doc(db, COLLECTIONS.USERS, fbUser.uid)
        );
        if (librarianDoc.exists()) {
          const data = librarianDoc.data();
          return {
            uid: fbUser.uid,
            name: data.name,
            email: data.email,
            role: "librarian",
          };
        }

        // Check if member
        const memberDoc = await getDoc(
          doc(db, COLLECTIONS.MEMBERS, fbUser.uid)
        );
        if (memberDoc.exists()) {
          const data = memberDoc.data();
          return {
            uid: fbUser.uid,
            name: data.name,
            email: data.email,
            role: "member",
            enrollmentNumber: data.enrollmentNumber,
          };
        }
      } catch (err) {
        console.warn("Error resolving user role:", err);
      }

      return null;
    },
    []
  );

  // Listen to Firebase auth state
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      try {
        if (fbUser) {
          setFirebaseUser(fbUser);
          const resolved = await resolveUser(fbUser);
          setUser(resolved);
        } else {
          setFirebaseUser(null);
          setUser(null);
        }
      } catch (err) {
        console.error("Auth state error:", err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [resolveUser]);

  // ---- Login as Librarian ----
  const loginAsLibrarian = useCallback(
    async (email: string, password: string) => {
      if (!isFirebaseConfigured) {
        setError("Firebase is not configured. Please add your Firebase credentials to .env.local");
        throw new Error("Firebase not configured");
      }

      setLoading(true);
      setError(null);
      try {
        const result = await signInWithEmailAndPassword(auth, email, password);

        // Verify user is librarian
        const librarianDoc = await getDoc(
          doc(db, COLLECTIONS.USERS, result.user.uid)
        );
        if (!librarianDoc.exists() || librarianDoc.data().role !== "librarian") {
          await signOut(auth);
          throw new Error("This account is not registered as a librarian.");
        }

        // Update last login
        await setDoc(
          doc(db, COLLECTIONS.USERS, result.user.uid),
          { lastLogin: serverTimestamp() },
          { merge: true }
        );

        const data = librarianDoc.data();
        setUser({
          uid: result.user.uid,
          name: data.name,
          email: data.email,
          role: "librarian",
        });
        setFirebaseUser(result.user);
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Login failed. Please try again.";
        setError(
          message.includes("auth/invalid-credential")
            ? "Invalid email or password."
            : message.includes("auth/user-not-found")
              ? "No account found with this email."
              : message.includes("auth/wrong-password")
                ? "Incorrect password."
                : message.includes("auth/too-many-requests")
                  ? "Too many failed attempts. Try again later."
                  : message
        );
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // ---- Login as Member ----
  const loginAsMember = useCallback(
    async (email: string, password: string) => {
      if (!isFirebaseConfigured) {
        setError("Firebase is not configured. Please add your Firebase credentials to .env.local");
        throw new Error("Firebase not configured");
      }

      setLoading(true);
      setError(null);
      try {
        const result = await signInWithEmailAndPassword(auth, email, password);

        // Verify user is member
        const memberDoc = await getDoc(
          doc(db, COLLECTIONS.MEMBERS, result.user.uid)
        );
        if (!memberDoc.exists()) {
          await signOut(auth);
          throw new Error("This account is not registered as a student member.");
        }

        const data = memberDoc.data();
        if (data.status !== "active") {
          await signOut(auth);
          throw new Error(
            `Your account is ${data.status}. Please contact the librarian.`
          );
        }

        // Update last login
        await setDoc(
          doc(db, COLLECTIONS.MEMBERS, result.user.uid),
          { lastLogin: serverTimestamp() },
          { merge: true }
        );

        setUser({
          uid: result.user.uid,
          name: data.name,
          email: data.email,
          role: "member",
          enrollmentNumber: data.enrollmentNumber,
        });
        setFirebaseUser(result.user);
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Login failed. Please try again.";
        setError(
          message.includes("auth/invalid-credential")
            ? "Invalid email or password."
            : message.includes("auth/user-not-found")
              ? "No account found with this email."
              : message.includes("auth/wrong-password")
                ? "Incorrect password."
                : message.includes("auth/too-many-requests")
                  ? "Too many failed attempts. Try again later."
                  : message
        );
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // ---- Register Member ----
  const registerMember = useCallback(
    async (form: RegisterForm) => {
      if (!isFirebaseConfigured) {
        setError("Firebase is not configured. Please add your Firebase credentials to .env.local");
        throw new Error("Firebase not configured");
      }

      setLoading(true);
      setError(null);
      try {
        const result = await createUserWithEmailAndPassword(
          auth,
          form.email,
          form.password
        );

        // Create Firestore member document
        await setDoc(doc(db, COLLECTIONS.MEMBERS, result.user.uid), {
          uid: result.user.uid,
          name: form.name,
          email: form.email,
          phone: form.phone,
          enrollmentNumber: form.enrollmentNumber,
          membershipDate: new Date().toISOString(),
          status: "active",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          lastLogin: serverTimestamp(),
        });

        setUser({
          uid: result.user.uid,
          name: form.name,
          email: form.email,
          role: "member",
          enrollmentNumber: form.enrollmentNumber,
        });
        setFirebaseUser(result.user);
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Registration failed.";
        setError(
          message.includes("auth/email-already-in-use")
            ? "An account with this email already exists."
            : message.includes("auth/weak-password")
              ? "Password must be at least 6 characters."
              : message.includes("auth/invalid-email")
                ? "Please enter a valid email address."
                : message
        );
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // ---- Logout ----
  const logout = useCallback(async () => {
    try {
      await signOut(auth);
      setUser(null);
      setFirebaseUser(null);
    } catch (err) {
      console.error("Logout error:", err);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        loading,
        error,
        isConfigured: isFirebaseConfigured,
        loginAsLibrarian,
        loginAsMember,
        registerMember,
        logout,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
