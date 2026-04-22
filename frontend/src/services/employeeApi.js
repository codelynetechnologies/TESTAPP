import apiClient from "./apiClient";

export async function getEmployees() {
  const response = await apiClient.get("/employees");
  return response.data;
}
