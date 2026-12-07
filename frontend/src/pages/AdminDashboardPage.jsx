import { useAuth } from "../context/AuthContext";

export default function AdminDashboardPage() {
  const { user } = useAuth();

  return (
    <div className="panel">
      <h1>Admin Ticket Console</h1>
      <p className="muted-text">
        Signed in as {user?.name} ({user?.role}). Admin queue and filters coming next.
      </p>
    </div>
  );
}
