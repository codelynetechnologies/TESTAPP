import apiClient from "./apiClient";
import { requestWithRetry } from "./requestWithRetry";

export async function registerFace({ employeeId, imageBase64 }) {
  const response = await requestWithRetry(
    () =>
      apiClient.post("/faces/register", {
        employeeId,
        imageBase64
      }),
    { retries: 2, delayMs: 350 }
  );
  return response.data;
}

export async function recognizeFace(imageBase64) {
  const response = await requestWithRetry(
    () =>
      apiClient.post("/face/recognize", {
        imageBase64
      }),
    { retries: 2, delayMs: 350 }
  );
  return response.data;
}
