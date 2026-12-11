"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export interface VehicleItem {
  id: string;
  registration_number: string;
  chassis_number: string;
  vehicle_type: string;
  make: string;
  model: string;
  model_year: number;
  fuel_type: string;
  tank_capacity_litres: string;
  expected_km_per_litre_min: string | null;
  expected_km_per_litre_max: string | null;
  current_odometer_km: string;
  odometer_status: string;
  assigned_driver_id: string | null;
  assigned_driver_name: string | null;
  assigned_department_id: string | null;
  assigned_department_name: string | null;
  next_service_due_date: string | null;
  next_service_due_km: string | null;
}

interface OptionItem {
  id: string;
  full_name?: string;
  name?: string;
}

export function VehiclesManager({
  initialVehicles,
  drivers,
  departments,
  canManage,
}: {
  initialVehicles: VehicleItem[];
  drivers: OptionItem[];
  departments: OptionItem[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [registrationNumber, setRegistrationNumber] = useState("");
  const [chassisNumber, setChassisNumber] = useState("");
  const [vehicleType, setVehicleType] = useState("pickup_truck");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [modelYear, setModelYear] = useState("2022");
  const [fuelType, setFuelType] = useState("diesel");
  const [tankCapacity, setTankCapacity] = useState("80");
  const [kmMin, setKmMin] = useState("7");
  const [kmMax, setKmMax] = useState("11");
  const [odometerKm, setOdometerKm] = useState("0");
  const [odometerStatus, setOdometerStatus] = useState("working");
  const [assignedDriverId, setAssignedDriverId] = useState("");
  const [assignedDeptId, setAssignedDeptId] = useState("");
  const [nextServiceDate, setNextServiceDate] = useState("");

  async function refreshVehicles() {
    const res = await fetch("/api/v1/vehicles");
    if (res.ok) {
      const data = await res.json();
      setVehicles(data.vehicles);
    }
    router.refresh();
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/v1/vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registration_number: registrationNumber,
          chassis_number: chassisNumber,
          vehicle_type: vehicleType,
          make,
          model,
          model_year: Number(modelYear),
          fuel_type: fuelType,
          tank_capacity_litres: Number(tankCapacity),
          expected_km_per_litre_min: kmMin ? Number(kmMin) : null,
          expected_km_per_litre_max: kmMax ? Number(kmMax) : null,
          current_odometer_km: Number(odometerKm),
          odometer_status: odometerStatus,
          assigned_driver_id: assignedDriverId || null,
          assigned_department_id: assignedDeptId || null,
          next_service_due_date: nextServiceDate || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create vehicle.");
        return;
      }
      setRegistrationNumber("");
      setChassisNumber("");
      setMake("");
      setModel("");
      await refreshVehicles();
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive(id: string, reg: string) {
    setError(null);
    const res = await fetch(`/api/v1/vehicles/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || `Could not archive ${reg}.`);
      return;
    }
    await refreshVehicles();
  }

  return (
    <>
      {canManage && (
        <details className="disclosure">
          <summary>
            <span>Register new vehicle</span>
            <span className="badge">Add</span>
          </summary>
          <div className="disclosure-body">
          <form onSubmit={handleCreate}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="v-reg">Registration No.</label>
                <input
                  id="v-reg"
                  required
                  placeholder="GV-1234-24"
                  value={registrationNumber}
                  onChange={(e) => setRegistrationNumber(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="v-vin">Chassis / VIN</label>
                <input
                  id="v-vin"
                  required
                  value={chassisNumber}
                  onChange={(e) => setChassisNumber(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="v-type">Vehicle Type</label>
                <select id="v-type" value={vehicleType} onChange={(e) => setVehicleType(e.target.value)}>
                  <option value="pickup_truck">Pickup Truck</option>
                  <option value="suv">SUV</option>
                  <option value="saloon_car">Saloon Car</option>
                  <option value="bus">Bus</option>
                  <option value="van">Van</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="v-make">Make</label>
                <input id="v-make" required placeholder="Toyota" value={make} onChange={(e) => setMake(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="v-model">Model</label>
                <input id="v-model" required placeholder="Hilux" value={model} onChange={(e) => setModel(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="v-year">Year</label>
                <input
                  id="v-year"
                  type="number"
                  required
                  min={1980}
                  max={2100}
                  value={modelYear}
                  onChange={(e) => setModelYear(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="v-fuel">Fuel Type</label>
                <select id="v-fuel" value={fuelType} onChange={(e) => setFuelType(e.target.value)}>
                  <option value="diesel">Diesel</option>
                  <option value="petrol">Petrol</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="v-tank">Tank Size (L)</label>
                <input
                  id="v-tank"
                  type="number"
                  step="0.1"
                  required
                  value={tankCapacity}
                  onChange={(e) => setTankCapacity(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="v-km-min">Expected km/L Min</label>
                <input id="v-km-min" type="number" step="0.1" value={kmMin} onChange={(e) => setKmMin(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="v-km-max">Expected km/L Max</label>
                <input id="v-km-max" type="number" step="0.1" value={kmMax} onChange={(e) => setKmMax(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="v-odo">Current Odometer (km)</label>
                <input
                  id="v-odo"
                  type="number"
                  step="0.1"
                  required
                  value={odometerKm}
                  onChange={(e) => setOdometerKm(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="v-odo-status">Odometer Status</label>
                <select id="v-odo-status" value={odometerStatus} onChange={(e) => setOdometerStatus(e.target.value)}>
                  <option value="working">Working</option>
                  <option value="faulty">Faulty</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="v-driver">Assigned Driver</label>
                <select id="v-driver" value={assignedDriverId} onChange={(e) => setAssignedDriverId(e.target.value)}>
                  <option value="">Unassigned</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.full_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="v-dept">Assigned Department</label>
                <select id="v-dept" value={assignedDeptId} onChange={(e) => setAssignedDeptId(e.target.value)}>
                  <option value="">Unassigned</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="v-service">Next Service Date</label>
                <input
                  id="v-service"
                  type="date"
                  value={nextServiceDate}
                  onChange={(e) => setNextServiceDate(e.target.value)}
                />
              </div>
            </div>

            {error && <p className="error">{error}</p>}
            <button className="btn" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save vehicle"}
            </button>
          </form>
          </div>
        </details>
      )}

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Fleet Vehicles ({vehicles.length})</h2>
        {!canManage && error && <p className="error">{error}</p>}
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Reg. No.</th>
                <th>Vehicle</th>
                <th>Fuel / Tank</th>
                <th>Odometer</th>
                <th>Assigned To</th>
                <th>Next Service</th>
                {canManage && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {vehicles.length === 0 ? (
                <tr>
                  <td colSpan={canManage ? 7 : 6} className="muted">
                    No vehicles registered yet.
                  </td>
                </tr>
              ) : (
                vehicles.map((v) => (
                  <tr key={v.id}>
                    <td>
                      <strong>{v.registration_number}</strong>
                      <div className="muted" style={{ fontSize: "0.78rem" }}>
                        {v.chassis_number}
                      </div>
                    </td>
                    <td>
                      {v.make} {v.model} ({v.model_year})
                      <div className="muted" style={{ fontSize: "0.78rem" }}>
                        {v.vehicle_type}
                      </div>
                    </td>
                    <td>
                      {v.fuel_type} &middot; {v.tank_capacity_litres} L
                      {v.expected_km_per_litre_min && (
                        <div className="muted" style={{ fontSize: "0.78rem" }}>
                          {v.expected_km_per_litre_min}–{v.expected_km_per_litre_max ?? "?"} km/L
                        </div>
                      )}
                    </td>
                    <td>
                      {v.current_odometer_km} km{" "}
                      <span className={v.odometer_status === "faulty" ? "badge badge-warn" : "badge"}>
                        {v.odometer_status}
                      </span>
                    </td>
                    <td>
                      {v.assigned_driver_name || <span className="muted">No driver</span>}
                      <div className="muted" style={{ fontSize: "0.78rem" }}>
                        {v.assigned_department_name || "No department"}
                      </div>
                    </td>
                    <td>{v.next_service_due_date || <span className="muted">—</span>}</td>
                    {canManage && (
                      <td>
                        <button
                          className="btn btn-danger"
                          type="button"
                          onClick={() => handleArchive(v.id, v.registration_number)}
                        >
                          Archive
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
