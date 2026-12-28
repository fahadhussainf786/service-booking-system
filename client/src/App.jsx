import { useEffect, useState } from "react";

// Scaffold shell: lists services from the API. Auth, booking form,
// my-bookings and admin dashboard are the next features to build.
export default function App() {
  const [services, setServices] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/services")
      .then((r) => r.json())
      .then(setServices)
      .catch(() => setError("Could not reach the API — is the server running on port 5000?"));
  }, []);

  return (
    <main style={{ fontFamily: "system-ui", maxWidth: 640, margin: "2rem auto" }}>
      <h1>Service Booking System</h1>
      <p>Book a slot. No double-booking, ever.</p>
      {error && <p>{error}</p>}
      {services.length === 0 && !error && <p>No services yet — add one via POST /api/services.</p>}
      <ul>
        {services.map((s) => (
          <li key={s._id}>
            {s.name} — ${s.price} · {s.durationMinutes} min
          </li>
        ))}
      </ul>
    </main>
  );
}
