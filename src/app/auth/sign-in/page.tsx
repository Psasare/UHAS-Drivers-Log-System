import { Suspense } from "react";
import { SignInPortal } from "@/components/sign-in-portal";

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="container-narrow muted">Loading sign in...</div>}>
      <SignInPortal />
    </Suspense>
  );
}
