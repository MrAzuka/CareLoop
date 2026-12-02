"use client";
// Owner: David
// Home page (/): sends people to the right place.
//   Not logged in      -> /login
//   Patient            -> /patient/log
//   Clinician          -> /clinician/dashboard

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, HOME_BY_ROLE } from "@/context/AuthContext";

export default function HomePage() {
    const router = useRouter();
    const { user, role, loading, logout } = useAuth();

    useEffect(() => {
        if (loading) return; // still checking who is logged in
        if (!user) {
            router.replace("/login");
        } else if (HOME_BY_ROLE[role]) {
            router.replace(HOME_BY_ROLE[role]);
        }
    }, [loading, user, role, router]);

    // Logged in but no role saved in Firestore
    if (!loading && user && !HOME_BY_ROLE[role]) {
        return (
            <main className="min-h-screen flex items-center justify-center p-6">
                <div className="max-w-sm text-center">
                    <p className="text-gray-700">
                        Your account has no role set up. Please contact the team.
                    </p>
                    <button
                        onClick={logout}
                        className="mt-4 rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
                    >
                        Log out
                    </button>
                </div>
            </main>
        );
    }

    // Shown briefly while checking login / redirecting
    return (
        <main className="min-h-screen flex items-center justify-center">
            <p className="text-sm text-gray-500">Loading CareLoop...</p>
        </main>
    );
}