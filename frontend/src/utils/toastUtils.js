import { toast } from "react-toastify";

export function showToastOnce(type, message, toastId) {
  if (!toast.isActive(toastId)) {
    toast[type](message, { toastId });
  }
}
