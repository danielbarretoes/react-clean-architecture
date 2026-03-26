import { Outlet, Link, useNavigate } from "react-router-dom";
import { useAuth } from "@app/auth";
import { Button } from "@/ui/button";

export const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-svh">
      <aside className="flex w-64 flex-col border-r bg-sidebar p-4">
        <h2 className="mb-6 text-lg font-bold">Access Control</h2>
        <nav className="flex flex-col gap-2">
          <Link to="/dashboard" className="rounded-md px-3 py-2 hover:bg-muted">
            Dashboard
          </Link>
          <Link to="/doors" className="rounded-md px-3 py-2 hover:bg-muted">
            Doors
          </Link>
          <Link to="/logs" className="rounded-md px-3 py-2 hover:bg-muted">
            Logs
          </Link>
        </nav>
        <div className="mt-auto">
          <p className="mb-2 text-xs text-muted-foreground">{user?.email}</p>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            Sign out
          </Button>
        </div>
      </aside>
      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
};
