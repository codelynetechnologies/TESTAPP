import { useCallback, useEffect, useRef, useState } from "react";
import Button from "../common/Button";

export default function CameraFeed({
  onCapture,
  onFrame,
  running = false,
  intervalMs = 1800,
  captureLabel = "Capture",
  disabled = false,
  showCaptureButton = true,
  idleMessage = "Camera is ready",
  runningMessage = "Recognition scanning is live"
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function initializeCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false
        });
        streamRef.current = stream;
        if (videoRef.current && mounted) {
          videoRef.current.srcObject = stream;
          setCameraReady(true);
        }
      } catch {
        setCameraError("Unable to access camera. Please allow browser camera permission.");
      }
    }

    initializeCamera();

    return () => {
      mounted = false;
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const captureFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || disabled) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");

    if (!context) return;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    return dataUrl.replace(/^data:image\/jpeg;base64,/, "");
  }, [disabled]);

  useEffect(() => {
    if (!running || !cameraReady || disabled || cameraError || !onFrame) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const tick = () => {
      const imageBase64 = captureFrame();
      if (imageBase64) {
        onFrame(imageBase64);
      }
    };

    tick();
    timerRef.current = setInterval(tick, intervalMs);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [running, cameraReady, disabled, cameraError, intervalMs, onFrame, captureFrame]);

  const handleCapture = () => {
    const imageBase64 = captureFrame();
    if (imageBase64 && onCapture) {
      onCapture(imageBase64);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-900">
      <div className="relative aspect-video w-full">
        <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-44 w-44 rounded-full border-4 border-blue-400/80 shadow-[0_0_0_9999px_rgba(15,23,42,0.32)]" />
        </div>
      </div>
      <canvas ref={canvasRef} className="hidden" />
      <div className="flex items-center justify-between bg-white px-4 py-3">
        <p className="text-sm text-slate-500">
          {cameraError
            ? cameraError
            : cameraReady
              ? running
                ? runningMessage
                : idleMessage
              : "Starting camera..."}
        </p>
        {showCaptureButton ? (
          <Button onClick={handleCapture} disabled={!cameraReady || Boolean(cameraError) || disabled}>
            {captureLabel}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
