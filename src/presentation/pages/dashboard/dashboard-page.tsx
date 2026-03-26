import { useAuth } from "@app/auth";

export const DashboardPage = () => {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Dashboard</h1>
      <p>Welcome back, {user?.name ?? "User"}!</p>
    </div>
  );
};
