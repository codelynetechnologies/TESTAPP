import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../components/common/PageHeader";
import LoadingSpinner from "../components/common/LoadingSpinner";
import Card from "../components/common/Card";
import StatCard from "../components/dashboard/StatCard";
import { getDashboardStats } from "../services/dashboardApi";
import getApiErrorMessage from "../utils/getApiErrorMessage";
import { showToastOnce } from "../utils/toastUtils";

const initialStats = {
  totalEmployees: 0,
  presentToday: 0,
  absentToday: 0
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await getDashboardStats();
        setStats({
          totalEmployees: response.totalEmployees ?? 0,
          presentToday: response.presentToday ?? 0,
          absentToday: response.absentToday ?? 0
        });
      } catch (error) {
        showToastOnce("error", getApiErrorMessage(error, "Failed to load dashboard analytics."), "dashboard-stats");
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Real-time attendance overview and workforce analytics."
      />
      {loading ? (
        <Card>
          <div className="flex min-h-24 items-center justify-center text-slate-500">
            <LoadingSpinner />
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            title="Total Employees"
            value={stats.totalEmployees}
            accent="text-blue-600"
            onClick={() => navigate("/employees")}
          />
          <StatCard
            title="Present Today"
            value={stats.presentToday}
            accent="text-emerald-600"
            onClick={() => navigate("/attendance-camera")}
          />
          <StatCard
            title="Absent Today"
            value={stats.absentToday}
            accent="text-rose-600"
            onClick={() => navigate("/employees")}
          />
        </div>
      )}
    </div>
  );
}
