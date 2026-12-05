import { Routes, Route, Navigate } from "react-router-dom";

function HomePage() {
  return (
    <main className="page-shell">
      <div className="setup-card">
        <h1>Support Ticket Management System</h1>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
