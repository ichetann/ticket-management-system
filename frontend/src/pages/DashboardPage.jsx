import { useAuth } from "../context/AuthContext";

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="panel">
      <h1>My Support Tickets</h1>
      <p className="muted-text">
        Signed in as {user?.name} ({user?.email}). Ticket dashboard UI coming next.
      </p>
    </div>
  );
}
