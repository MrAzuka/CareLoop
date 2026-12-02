"use client";
// Owner: David
// Wrap a section of the app so only one role can see it.
//   Not logged in   -> /login
//   Wrong role      -> their own home page
//   Right role      -> shows the page

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, HOME_BY_ROLE } from "@/context/AuthContext";

export default function RequireRole({ role, children }) {
    const router = useRouter();
    const { user, role: userRole, loading } = useAuth();

    const allowed = !loading && user && userRole === role;

    useEffect(() => {
        if (loading) return;
        if (!user) {
            router.replace("/login");
        } else if (userRole !== role) {
            // Send them to their own area, or "/" which handles missing roles
            router.replace(HOME_BY_ROLE[userRole] ?? "/");
        }
    }, [loading, user, userRole, role, router]);

    if (!allowed) {
        return (
            <main className="min-h-screen flex items-center justify-center">
                <p className="text-sm text-gray-500">Loading...</p>
            </main>
        );
    }

    return children;
}