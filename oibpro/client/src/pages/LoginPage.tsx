
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useServices } from "../hooks/useServices";
import "../styles/login.css";

export const LoginPage = () =>  {
  const { authService } = useServices();
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();


  async function handleLogin() {
    setError("");
    
    try {
      const res = await authService.login(usernameOrEmail, password );
      localStorage.setItem("token", res.token);
      localStorage.setItem("user", JSON.stringify(res.user));
      navigate("/");

      //alert("Login uspešan");
    } catch (err: any) {
      setError(err.response?.data?.message || "Greška pri loginu");
    }
  }

  return (
    <div className="auth-bg">
      <div className="auth-card">
        <h2 className="auth-title">Authentication</h2>

        <div className="auth-tabs">
          <button className="active">Login</button>
          <button onClick={() => navigate("/register")}>Register</button>
        </div>

        <input
          placeholder="Username or email"
          value={usernameOrEmail}
          onChange={(e) => setUsernameOrEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="primary-btn" onClick={handleLogin}>
          Login
        </button>

        {error && <p className="error">{error}</p>}
      </div>
    </div>
  );
};
