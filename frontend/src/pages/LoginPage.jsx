import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Card from "../components/common/Card";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import { loginRequest } from "../services/authApi";
import getApiErrorMessage from "../utils/getApiErrorMessage";
import useAuth from "../hooks/useAuth";
import { showToastOnce } from "../utils/toastUtils";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [credentials, setCredentials] = useState({
    email: "",
    password: ""
  });

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setCredentials((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const data = await loginRequest(credentials);
      login({
        token: data.token,
        user: data.user
      });
      showToastOnce("success", "Login successful", "login-success");
      navigate(location.state?.from || "/dashboard", { replace: true });
    } catch (error) {
      showToastOnce("error", getApiErrorMessage(error, "Invalid login credentials."), "login-error");
    } finally {
      setLoading(false);
    }
  };

  const handleUseAdminCredentials = () => {
    setCredentials({
      email: "admin@company.com",
      password: "admin123"
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-blue-100 px-4 py-10">
      <div className="w-full max-w-md">
        <Card title="Sign in" subtitle="Use your admin credentials to access attendance controls.">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <Input
              id="email"
              name="email"
              label="Email"
              type="email"
              placeholder="admin@company.com"
              required
              value={credentials.email}
              onChange={handleInputChange}
            />
            <Input
              id="password"
              name="password"
              label="Password"
              type="password"
              placeholder="********"
              required
              value={credentials.password}
              onChange={handleInputChange}
            />
            <Button type="submit" className="w-full" loading={loading}>
              Sign in
            </Button>
            <Button type="button" className="w-full" variant="secondary" onClick={handleUseAdminCredentials}>
              Use Admin Credentials
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
