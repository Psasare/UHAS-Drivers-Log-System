import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { syncFleetUser } from "@/lib/db";
import { DriverConsole } from "./driver-console";

export const dynamic = "force-dynamic";

export default async function DriverPage() {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    redirect("/auth/sign-in");
  }

  const user = await syncFleetUser(session.user);

  return (
    <main className="container" style={{ maxWidth: 620 }}>
      <div className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <h1 style={{ margin: "0 0 4px", fontSize: "1.35rem" }}>Driver Activity Log</h1>
            <p className="muted" style={{ margin: 0 }}>
              {user.full_name} &middot; <code>{user.role}</code>
            </p>
          </div>
          <div className="row">
            <Link className="btn" href="/driver/fuel">
              Log Fuel
            </Link>
            <Link className="btn btn-secondary" href="/dashboard">
              Dashboard
            </Link>
          </div>
        </div>
      </div>

      <DriverConsole />
    </main>
  );
}
