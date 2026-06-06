import { useState } from "react";
import api from "../services/api";

function LoginPage({ onLogin }) {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(false);

  const loginWithPhone = async () => {
    const cleanedPhone = phoneNumber.trim();

    if (cleanedPhone.length !== 10) {
      alert("Enter valid 10 digit phone number");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/dev-login", {
        phoneNumber: cleanedPhone,
      });

      if (response.data.registered && response.data.token) {
        localStorage.setItem("snapflow_token", response.data.token);

        localStorage.setItem(
          "snapflow_user",
          JSON.stringify(response.data)
        );

        onLogin();
      } else {
        alert("Photographer not registered. Please register from mobile app first.");
      }
    } catch (error) {
      console.error(error);
      alert("Login failed. Check phone number or backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-grid">
        <section className="glass-card login-hero">
          <div className="brand-mark">S</div>

          <p className="eyebrow">SnapFlow Desktop</p>

          <h1>
            Enterprise photo uploader for live events.
          </h1>

          <p className="hero-copy">
            Login with your registered photographer mobile number and start
            uploading event photos from your desktop.
          </p>

          <div className="hero-stats">
            <div>
              <strong>Live</strong>
              <span>Folder Watch</span>
            </div>

            <div>
              <strong>S3</strong>
              <span>Cloud Upload</span>
            </div>

            <div>
              <strong>AI</strong>
              <span>Face Match</span>
            </div>
          </div>
        </section>

        <section className="glass-card login-panel">
          <p className="eyebrow">Development Login</p>

          <h2>Welcome back</h2>

          <p className="panel-copy">
            Enter your registered phone number. OTP is skipped for desktop
            development mode.
          </p>

          <div className="form-stack">
            <input
              className="input"
              placeholder="10 digit phone number"
              value={phoneNumber}
              onChange={(e) =>
                setPhoneNumber(e.target.value.replace(/\D/g, ""))
              }
              maxLength={10}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  loginWithPhone();
                }
              }}
            />

            <button
              className="primary-btn"
              onClick={loginWithPhone}
              disabled={loading}
            >
              {loading ? "Signing in..." : "Enter Workspace"}
            </button>
          </div>

          <div className="status-card">
            <span className="status-dot" />
            Dev login enabled
          </div>
        </section>
      </div>
    </div>
  );
}

export default LoginPage;