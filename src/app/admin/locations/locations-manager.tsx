"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export interface LocationItem {
  id: string;
  name: string;
  category: string;
  latitude: number;
  longitude: number;
  radius_meters: number;
  is_active: boolean;
}

export function LocationsManager({
  initialLocations,
  canManage,
}: {
  initialLocations: LocationItem[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [locations, setLocations] = useState(initialLocations);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("campus");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [radiusMeters, setRadiusMeters] = useState("200");

  async function refreshLocations() {
    const res = await fetch("/api/v1/locations");
    if (res.ok) {
      const data = await res.json();
      setLocations(data.locations);
    }
    router.refresh();
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/v1/locations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          category,
          latitude: Number(latitude),
          longitude: Number(longitude),
          radius_meters: Number(radiusMeters),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create location.");
        return;
      }
      setName("");
      setLatitude("");
      setLongitude("");
      await refreshLocations();
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(loc: LocationItem) {
    setError(null);
    const res = await fetch(`/api/v1/locations/${loc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !loc.is_active }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Could not update location.");
      return;
    }
    await refreshLocations();
  }

  return (
    <>
      {canManage && (
        <details className="disclosure">
          <summary>
            <span>Add named UHAS location</span>
            <span className="badge">Add</span>
          </summary>
          <div className="disclosure-body">
          <form onSubmit={handleCreate}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="l-name">Location Name</label>
                <input
                  id="l-name"
                  required
                  placeholder="Dave Campus Gate"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="l-cat">Category</label>
                <select id="l-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="campus">Campus</option>
                  <option value="academic_block">Academic Block</option>
                  <option value="admin">Admin</option>
                  <option value="hospital">Hospital</option>
                  <option value="workshop">Workshop</option>
                  <option value="fuel_station">Fuel Station</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="l-lat">Latitude</label>
                <input
                  id="l-lat"
                  type="number"
                  step="any"
                  required
                  placeholder="6.6009"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="l-lng">Longitude</label>
                <input
                  id="l-lng"
                  type="number"
                  step="any"
                  required
                  placeholder="0.4832"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="l-rad">Radius (meters)</label>
                <input
                  id="l-rad"
                  type="number"
                  required
                  min={10}
                  value={radiusMeters}
                  onChange={(e) => setRadiusMeters(e.target.value)}
                />
              </div>
            </div>
            {error && <p className="error">{error}</p>}
            <button className="btn" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save location"}
            </button>
          </form>
          </div>
        </details>
      )}

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Named UHAS Locations ({locations.length})</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Coordinates</th>
                <th>Radius</th>
                <th>Status</th>
                {canManage && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {locations.map((loc) => (
                <tr key={loc.id}>
                  <td>
                    <strong>{loc.name}</strong>
                  </td>
                  <td>{loc.category}</td>
                  <td>
                    {loc.latitude.toFixed(5)}, {loc.longitude.toFixed(5)}
                  </td>
                  <td>{loc.radius_meters} m</td>
                  <td>
                    <span className={loc.is_active ? "badge" : "badge badge-muted"}>
                      {loc.is_active ? "active" : "inactive"}
                    </span>
                  </td>
                  {canManage && (
                    <td>
                      <button
                        className="btn btn-secondary"
                        style={{ padding: "6px 10px", fontSize: "0.82rem" }}
                        type="button"
                        onClick={() => handleToggle(loc)}
                      >
                        {loc.is_active ? "Disable" : "Enable"}
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
