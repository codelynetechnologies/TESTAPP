import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import EmptyState from "../components/common/EmptyState";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { getEmployees } from "../services/employeeApi";
import getApiErrorMessage from "../utils/getApiErrorMessage";
import { showToastOnce } from "../utils/toastUtils";

export default function EmployeeListPage() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchEmployees() {
      try {
        const data = await getEmployees();
        setEmployees(data.employees || data);
      } catch (error) {
        showToastOnce("error", getApiErrorMessage(error, "Failed to load employees."), "employees-load");
      } finally {
        setLoading(false);
      }
    }
    fetchEmployees();
  }, []);

  return (
    <div>
      <PageHeader
        title="Employee List"
        description="Employee profiles and face registration status."
      />
      <Card>
        {loading ? (
          <div className="flex min-h-28 items-center justify-center text-slate-500">
            <LoadingSpinner />
          </div>
        ) : employees.length === 0 ? (
          <EmptyState title="No employees available" description="Create employees from backend API." />
        ) : (
          <div className="space-y-4">
            <div className="grid gap-3 sm:hidden">
              {employees.map((employee) => (
                <button
                  type="button"
                  key={employee.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 text-left"
                  onClick={() => navigate(`/register-face?employeeId=${employee.id}`)}
                >
                  <p className="text-sm font-semibold text-slate-800">{employee.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{employee.employeeCode || employee.email || "-"}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    Face Registered: <span className="font-medium">{employee.hasFaceData ? "Yes" : "No"}</span>
                  </p>
                </button>
              ))}
            </div>
            <div className="hidden overflow-x-auto sm:block">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-3 text-left font-semibold text-slate-600">Employee ID</th>
                  <th className="px-3 py-3 text-left font-semibold text-slate-600">Name</th>
                  <th className="px-3 py-3 text-left font-semibold text-slate-600">Email</th>
                  <th className="px-3 py-3 text-left font-semibold text-slate-600">Code</th>
                  <th className="px-3 py-3 text-left font-semibold text-slate-600">Face Registered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {employees.map((employee) => (
                  <tr key={employee.id}>
                    <td className="px-3 py-3 text-slate-600">
                      <button
                        type="button"
                        className="text-blue-600 hover:underline"
                        onClick={() => navigate(`/register-face?employeeId=${employee.id}`)}
                      >
                        {employee.id}
                      </button>
                    </td>
                    <td className="px-3 py-3 font-medium text-slate-800">
                      <button
                        type="button"
                        className="text-blue-600 hover:underline"
                        onClick={() => navigate(`/register-face?employeeId=${employee.id}`)}
                      >
                        {employee.name}
                      </button>
                    </td>
                    <td className="px-3 py-3 text-slate-600">
                      <button
                        type="button"
                        className="text-blue-600 hover:underline"
                        onClick={() => navigate(`/register-face?employeeId=${employee.id}`)}
                      >
                        {employee.email || "-"}
                      </button>
                    </td>
                    <td className="px-3 py-3 text-slate-600">
                      <button
                        type="button"
                        className="text-blue-600 hover:underline"
                        onClick={() => navigate(`/register-face?employeeId=${employee.id}`)}
                      >
                        {employee.employeeCode || "-"}
                      </button>
                    </td>
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          employee.hasFaceData ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                        }`}
                        onClick={() =>
                          navigate(
                            employee.hasFaceData
                              ? "/attendance-camera"
                              : `/register-face?employeeId=${employee.id}`
                          )
                        }
                      >
                        {employee.hasFaceData ? "Yes" : "No"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </div>
        )}
      </Card>
    </div>
  );
}
