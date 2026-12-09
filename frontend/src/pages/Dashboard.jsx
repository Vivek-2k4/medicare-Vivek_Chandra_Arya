import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { HeartPulse, LogOut, UserRound } from "lucide-react";

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f1f6fb",
      padding: "30px"
    }}>
      <header style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        background: "white",
        padding: "20px 30px",
        borderRadius: "12px",
        marginBottom: "30px"
      }}>
        <h2 style={{ color: "#087f91", display: "flex", gap: "10px" }}>
          <HeartPulse /> MediCare
        </h2>

        <button
          onClick={handleLogout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 18px",
            background: "#087f91",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer"
          }}
        >
          <LogOut size={18} /> Logout
        </button>
      </header>

      <div style={{
        background: "white",
        padding: "35px",
        borderRadius: "12px"
      }}>
        <h1 style={{ color: "#17354d", marginBottom: "12px" }}>
          Welcome, {user?.name}!
        </h1>

        <p style={{ color: "#778797", marginBottom: "25px" }}>
          You have successfully logged into your MediCare account.
        </p>

        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          background: "#e8f7f8",
          padding: "20px",
          borderRadius: "10px",
          width: "fit-content"
        }}>
          <UserRound color="#087f91" size={25} />

          <div>
            <p style={{ color: "#778797", fontSize: "13px" }}>
              Your account role
            </p>
            <h3 style={{ color: "#087f91" }}>
              {user?.role}
            </h3>
          </div>
        </div>

        <p style={{ marginTop: "25px", color: "#778797" }}>
          Your {user?.role?.toLowerCase()} dashboard is ready.
          More features will be added here.
        </p>
      </div>
    </div>
  );
}

export default Dashboard;