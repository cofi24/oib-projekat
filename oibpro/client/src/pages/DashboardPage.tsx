import { useNavigate } from "react-router-dom";
import { logout, getUser } from "../utils/auth";

export const DashboardPage = () => {
  const navigate = useNavigate();
  const user = getUser();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>Dashboard</h2>

      {user && (
        <p>
          Logged in as <b>{user.username}</b> ({user.role})
        </p>
      )}

      <button onClick={handleLogout}>Logout</button>
    </div>
  );
};
