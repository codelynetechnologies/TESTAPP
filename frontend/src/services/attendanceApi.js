import apiClient from "./apiClient";
import { requestWithRetry } from "./requestWithRetry";

export async function recognizeAttendance(imageBase64) {
  const response = await requestWithRetry(
    () =>
      apiClient.post("/attendance/recognize", {
        imageBase64
      }),
    { retries: 2, delayMs: 350 }
  );
  return response.data;
}
