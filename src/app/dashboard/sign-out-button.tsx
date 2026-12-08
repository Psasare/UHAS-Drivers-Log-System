"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";
import { clearOfflineData } from "@/lib/offline/db";

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleSignOut() {
    setPending(true);
    try {
      await clearOfflineData();
      await authClient.signOut();
      router.push("/auth/sign-in");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <button className="btn btn-secondary" type="button" onClick={handleSignOut} disabled={pending}>
      {pending ? "Signing out..." : "Sign Out"}
    </button>
  );
}
