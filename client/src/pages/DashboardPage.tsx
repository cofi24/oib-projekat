import { useNavigate } from "react-router-dom";
import { logout, getUser } from "../utils/auth";
import "../styles/app.css";

export const DashboardPage = () => {
  const navigate = useNavigate();
  const user = getUser();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="app-bg">
      <div className="app-shell">
        <div className="app-header">
          <div>
            <h1 className="app-title">Dashboard</h1>
            <p className="app-subtitle">Perfumerija O&apos;Siњel De Or — analytics & management</p>
          </div>

          <div className="header-right">
            {user && <span className="pill">{user.username} • {user.role}</span>}
            <button className="btn btn-danger" onClick={handleLogout}>Logout</button>
          </div>
        </div>

        <div className="grid-2">
          <div className="card">
            <h3 className="card-title">Sales Analytics</h3>
            <p className="muted">Izveštaji prodaje, trendovi, top 10, PDF export.</p>
            <div className="sep" />
            <button className="btn btn-primary" onClick={() => navigate("/analytics/sales")}>
              Open Sales Analytics
            </button>
          </div>

          <div className="card">
            <h3 className="card-title">Performance Analytics</h3>
            <p className="muted">Simulacije logističkih algoritama i export u PDF.</p>
            <div className="sep" />
            <button className="btn btn-primary" onClick={() => navigate("/analytics/performance")}>
              Open Performance Analytics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
