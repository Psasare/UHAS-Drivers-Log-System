import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";

export default function SignUpRestrictedPage() {
  return (
    <AuthShell
      title="Account creation restricted"
      subtitle="Only a UHAS administrator can assign new accounts for drivers, officers, department heads, or admins."
    >
      <p className="muted" style={{ marginTop: 0, marginBottom: 20 }}>
        Self-registration is disabled for University of Health and Allied Sciences fleet operations. If you are a UHAS
        driver or staff member who needs access, please request an account from your System Administrator or Transport
        Officer.
      </p>

      <Link className="btn btn-lg" href="/auth/sign-in">
        Return to sign in
      </Link>
    </AuthShell>
  );
}
