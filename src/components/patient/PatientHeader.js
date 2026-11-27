"use client";
import Link from "next/link";
import { useState } from "react";

export default function PatientHeader() {
  const [styleBy, setStyleBy] = useState("log");
  const getLinkClass = (type) => {
    return styleBy === type
      ? "flex-1 border-b-2 border-teal-700 px-4 py-4 text-center text-xl font-semibold text-teal-700"
      : "flex-1 border-b-2 border-transparent px-4 py-4 text-center text-xl text-slate-600 transition-colors hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";
  };

  return (
    <header className=" p-4">
      <div className="flex items-center justify-between p-8">
        <h1 className="text-2xl font-bold">
          <img
            src="/images/CareLoopLogo.png"
            alt="CareLoop Logo"
            className="inline-block h-10 w-12 mr-4 mb-0.5"
          />
          CareLoop
        </h1>
        <p className="text-slate-500 text-xl">Hi, patient placeholder</p>
      </div>
      <hr className="border-t border-slate-300" />
      <div className="flex items-center border-b border-slate-200">
        <Link
          href="/patient/log"
          onClick={() => setStyleBy("log")}
          className={getLinkClass("log")}
        >
          Log Symptoms
        </Link>
        <Link
          href="/patient/history"
          onClick={() => setStyleBy("history")}
          className={getLinkClass("history")}
        >
          My History
        </Link>
        <Link
          href="/patient/profile"
          onClick={() => setStyleBy("profile")}
          className={getLinkClass("profile")}
        >
          Profile
        </Link>
      </div>
    </header>
  );
}
