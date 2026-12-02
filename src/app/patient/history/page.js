"use client";
// Owner: Wallace

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PatientHeader from "@/components/patient/PatientHeader";
import TimelineList from "@/components/patient/TimelineList";
import { useAuth, HOME_BY_ROLE } from "@/context/AuthContext";
import { getPatientEntries } from "@/lib/getPatientEntries";

function normalizeEntries(rawEntries) {
  // Convert Firestore Timestamps to ISO strings and sort newest-first.
  return rawEntries
    .map((entry) => ({
      ...entry,
      createdAt: entry.createdAt?.toDate
        ? entry.createdAt.toDate().toISOString()
        : entry.createdAt || null,
    }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function getSeverityTrend(entries) {
  if (entries.length < 2) {
    return {
      direction: "none",
      text: "Log more entries to see trends",
      bannerClass: "bg-slate-100",
      countClass: "text-slate-800",
      colorClass: "text-slate-600",
    };
  }

  // Entries are newest-first: compare the more recent half to the older half.
  const mid = Math.floor(entries.length / 2);
  const recentAvg =
    entries.slice(0, mid).reduce((sum, e) => sum + e.severity, 0) / mid;
  const olderAvg =
    entries.slice(mid).reduce((sum, e) => sum + e.severity, 0) /
    (entries.length - mid);

  if (recentAvg <= olderAvg - 0.5) {
    return {
      direction: "down",
      text: "Severity trending down this week",
      bannerClass: "bg-teal-50",
      countClass: "text-teal-900",
      colorClass: "text-emerald-700",
    };
  }
  if (recentAvg >= olderAvg + 0.5) {
    return {
      direction: "up",
      text: "Severity trending up this week",
      bannerClass: "bg-red-50",
      countClass: "text-red-900",
      colorClass: "text-red-700",
    };
  }
  return {
    direction: "steady",
    text: "Severity steady this week",
    bannerClass: "bg-slate-100",
    countClass: "text-slate-800",
    colorClass: "text-slate-700",
  };
}

function TrendChevron({ direction }) {
  if (direction === "down") {
    return (
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 7.5l5 5 5-5" />
      </svg>
    );
  }
  if (direction === "up") {
    return (
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 12.5l5-5 5 5" />
      </svg>
    );
  }
  return null;
}

export default function PatientHistoryPage() {
  const router = useRouter();
  const { user, profile, role, patientId, loading: authLoading } = useAuth();

  const [entries, setEntries] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);

  // Redirect unauthenticated users to /login and non-patients to their home page.
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
    } else if (role && role !== "patient") {
      router.replace(HOME_BY_ROLE[role] || "/login");
    }
  }, [authLoading, user, role, router]);

  // Fetch only the logged-in patient's entries from Firestore.
  useEffect(() => {
    if (authLoading) return;
    if (!patientId) {
      setFetching(false);
      return;
    }

    let cancelled = false;

    async function loadEntries() {
      setFetching(true);
      setErrorMessage(null);
      try {
        const rawEntries = await getPatientEntries(patientId);
        if (!cancelled) {
          setEntries(normalizeEntries(rawEntries));
        }
      } catch (error) {
        console.error("Failed to load patient history:", error);
        if (!cancelled) {
          setErrorMessage(
            "Could not load your symptom history. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setFetching(false);
        }
      }
    }

    loadEntries();

    return () => {
      cancelled = true;
    };
  }, [authLoading, patientId]);

  const patientName = profile?.name || entries[0]?.patientName || null;
  const trend = getSeverityTrend(entries);

  return (
    <div className="min-h-screen bg-gray-50">
      <PatientHeader patientName={patientName} />

      <main className="max-w-2xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Your Recovery Timeline
        </h1>

        {authLoading || fetching ? (
          <p className="mt-4 text-sm text-gray-500">
            Loading your symptom history...
          </p>
        ) : (
          <>
            {/* Summary & Trend Banner */}
            <div
              className={`mt-4 mb-6 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm ${trend.bannerClass}`}
            >
              <p className={trend.countClass}>
                <span className="font-bold">{entries.length}</span>{" "}
                {entries.length === 1 ? "entry" : "entries"} logged
              </p>
              <p
                className={`inline-flex items-center gap-1.5 font-bold ${trend.colorClass}`}
              >
                <TrendChevron direction={trend.direction} />
                <span>{trend.text}</span>
              </p>
            </div>

            {errorMessage ? (
              <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {errorMessage}
              </p>
            ) : (
              <TimelineList entries={entries} />
            )}
          </>
        )}
      </main>
    </div>
  );
}
