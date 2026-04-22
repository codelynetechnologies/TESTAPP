import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import Input from "../components/common/Input";
import EmptyState from "../components/common/EmptyState";
import Button from "../components/common/Button";
import CameraFeed from "../components/camera/CameraFeed";
import { getEmployees } from "../services/employeeApi";
import { registerFace } from "../services/faceApi";
import getApiErrorMessage from "../utils/getApiErrorMessage";
import { showToastOnce } from "../utils/toastUtils";

export default function RegisterFacePage() {
  const [searchParams] = useSearchParams();
  const [employees, setEmployees] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [capturedImage, setCapturedImage] = useState("");
  const [registering, setRegistering] = useState(false);
  const [loadingEmployees, setLoadingEmployees] = useState(true);

  useEffect(() => {
    async function fetchEmployees() {
      try {
        const data = await getEmployees();
        setEmployees(data.employees || data);
      } catch (error) {
        showToastOnce("error", getApiErrorMessage(error, "Unable to load employees."), "register-face-employees");
      } finally {
        setLoadingEmployees(false);
      }
    }
    fetchEmployees();
  }, []);

  useEffect(() => {
    const employeeIdFromQuery = searchParams.get("employeeId");
    if (employeeIdFromQuery) {
      setSelectedEmployeeId(employeeIdFromQuery);
    }
  }, [searchParams]);

  const handleCapture = (imageBase64) => {
    setCapturedImage(imageBase64);
    showToastOnce("info", "Face captured. Click register to save embedding.", "face-captured");
  };

  const handleRegister = async () => {
    if (!selectedEmployeeId) {
      showToastOnce("warning", "Select an employee before registering a face.", "face-select-employee");
      return;
    }
    if (!capturedImage) {
      showToastOnce("warning", "Capture an image before registering.", "face-capture-required");
      return;
    }

    setRegistering(true);
    try {
      await registerFace({
        employeeId: Number(selectedEmployeeId),
        imageBase64: capturedImage
      });
      showToastOnce("success", "Face registered successfully.", "face-register-success");
      setCapturedImage("");
    } catch (error) {
      showToastOnce("error", getApiErrorMessage(error, "Failed to register face."), "face-register-failed");
    } finally {
      setRegistering(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Register Face"
        description="Capture a clear frontal face image and store only the embedding vector."
      />
      <div className="grid gap-6 xl:grid-cols-5">
        <div className="space-y-6 xl:col-span-3">
          <CameraFeed onCapture={handleCapture} captureLabel="Capture Face" disabled={registering} />
        </div>
        <Card
          title="Registration Details"
          subtitle="Choose employee and persist extracted embedding"
          rightAction={null}
        >
          <div className="space-y-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-slate-700">Employee</span>
              <select
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                value={selectedEmployeeId}
                onChange={(event) => setSelectedEmployeeId(event.target.value)}
                disabled={loadingEmployees || registering}
              >
                <option value="">Select employee</option>
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.name} ({employee.employeeCode || employee.email || employee.id})
                  </option>
                ))}
              </select>
            </label>
            <Input
              label="Capture Status"
              id="capture-status"
              value={capturedImage ? "Image captured and ready" : "No image captured yet"}
              readOnly
            />
            <Button
              type="button"
              className="w-full"
              onClick={handleRegister}
              disabled={loadingEmployees}
              loading={registering}
            >
              Register Face Embedding
            </Button>
            {!employees.length && !loadingEmployees ? (
              <EmptyState
                title="No employees found"
                description="Add employees in backend before registering faces."
              />
            ) : null}
          </div>
        </Card>
      </div>
    </div>
  );
}
