import { useCallback, useRef, useState } from "react";
import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import CameraFeed from "../components/camera/CameraFeed";
import { recognizeAttendance } from "../services/attendanceApi";
import getApiErrorMessage from "../utils/getApiErrorMessage";
import { showToastOnce } from "../utils/toastUtils";

export default function AttendancePage() {
  const [scanning, setScanning] = useState(false);
  const [processingFrame, setProcessingFrame] = useState(false);
  const processingRef = useRef(false);
  const lastSuccessRef = useRef({ employeeId: null, at: 0 });
  const [result, setResult] = useState({
    status: "idle",
    message: "No recognition attempt yet."
  });

  const handleFrame = useCallback(
    async (imageBase64) => {
      if (processingRef.current) return;
      processingRef.current = true;
      setProcessingFrame(true);
      try {
        const response = await recognizeAttendance(imageBase64);
        if (response?.matched) {
          setResult({
            status: "success",
            message: `${response.employeeName || "Employee"} checked in successfully.`
          });
          const now = Date.now();
          const sameEmployee = lastSuccessRef.current.employeeId === response.employeeId;
          const withinCooldown = now - lastSuccessRef.current.at < 6000;
          if (!(sameEmployee && withinCooldown)) {
            showToastOnce("success", `${response.employeeName || "Employee"} recognized.`, "attendance-success");
          }
          lastSuccessRef.current = { employeeId: response.employeeId, at: now };
        } else {
          setResult({
            status: "failed",
            message: response?.message || "Face not recognized."
          });
        }
      } catch (error) {
        setResult({
          status: "failed",
          message: "Recognition request failed."
        });
        showToastOnce("error", getApiErrorMessage(error, "Recognition failed."), "attendance-failed");
      } finally {
        processingRef.current = false;
        setProcessingFrame(false);
      }
    },
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Camera"
        description="Run live recognition to mark employee check-in in real time."
        action={
          <Button variant={scanning ? "danger" : "primary"} onClick={() => setScanning((prev) => !prev)}>
            {scanning ? "Stop Scanning" : "Start Scanning"}
          </Button>
        }
      />
      <div className="grid gap-6 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <CameraFeed
            onFrame={handleFrame}
            running={scanning}
            disabled={processingFrame}
            showCaptureButton
            captureLabel="Snapshot"
            idleMessage="Camera ready. Start scanning."
            runningMessage="Recognition scanning is live"
          />
        </div>
        <Card title="Recognition Status" subtitle="Live feedback from backend recognition API">
          <div className="space-y-3">
            <p
              className={`rounded-lg px-3 py-2 text-sm font-medium ${
                result.status === "success"
                  ? "bg-emerald-100 text-emerald-800"
                  : result.status === "failed"
                    ? "bg-rose-100 text-rose-800"
                    : "bg-slate-100 text-slate-600"
              }`}
            >
              {result.message}
            </p>
            <p className="text-sm text-slate-500">
              Scan status:{" "}
              <span className="font-medium text-slate-700">
                {scanning ? "Running" : "Stopped"}
              </span>
            </p>
            <p className="text-sm text-slate-500">
              Current frame:{" "}
              <span className="font-medium text-slate-700">
                {processingFrame ? "Processing..." : "Idle"}
              </span>
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
