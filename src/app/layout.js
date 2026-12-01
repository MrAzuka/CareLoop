// layout.js
// Required root layout — every Next.js App Router app needs exactly one
// at the top of src/app/. Wraps every page (login, signup, patient,
// clinician — all routes) in the base <html>/<body> shell and loads
// global styles. Framework-required scaffolding, not a feature —
// that's why it breaks every route when it's empty, not just one.

import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

export const metadata = {
  title: "CareLoop",
  description: "Symptom logging and clinician review app",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}