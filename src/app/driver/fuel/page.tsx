import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { syncFleetUser } from "@/lib/db";
import { FuelConsole } from "./fuel-console";

export const dynamic = "force-dynamic";

export default async function DriverFuelPage() {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    redirect("/auth/sign-in");
  }

  const user = await syncFleetUser(session.user);

  return (
    <main className="container" style={{ maxWidth: 660 }}>
      <div className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <h1 style={{ margin: "0 0 4px", fontSize: "1.35rem" }}>Fuel Purchase Log</h1>
            <p className="muted" style={{ margin: 0 }}>
              {user.full_name} &middot; <code>{user.role}</code>
            </p>
          </div>
          <div className="row">
            <Link className="btn btn-secondary" href="/driver">
              Daily Trips
            </Link>
            <Link className="btn btn-secondary" href="/dashboard">
              Dashboard
            </Link>
          </div>
        </div>
      </div>

      <FuelConsole />
    </main>
  );
}
