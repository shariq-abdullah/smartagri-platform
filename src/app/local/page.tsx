"use client";
import { useEffect, useState } from "react";
import Dashboard from "@/components/Dashboard";
import { readFarm } from "@/lib/browserFarm";

export default function LocalFarm() {
  const [farm, setFarm] = useState<ReturnType<typeof readFarm> | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    try {
      setFarm(readFarm());
    } catch {
      setError(true);
    }
  }, []);
  if (error)
    return (
      <main role="alert" className="p-8">
        Browser records could not be opened. Check storage permissions. Existing
        data has been left untouched.
      </main>
    );
  if (!farm) return <main className="p-8">Opening your local farm…</main>;
  return (
    <Dashboard
      local
      user={{ id: 0, name: "Farmer", email: "" }}
      initialCrops={farm.crops}
      initialActivities={farm.activities}
    />
  );
}
