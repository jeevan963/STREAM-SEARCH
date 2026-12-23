import { useEffect, useState } from "react";
import "./CommunityPage.css";
import FriendsDashboard from "./FriendsDashboard.jsx";

const API = `${(import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "")}/api`;
function CommunityPage({ goHome}) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState("login");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    usernameOrEmail: "",
    password: "",
  });

  // Check whether the user is already logged in.
  // The browser sends the HTTP-only authentication cookie.
  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await fetch(`${API}/auth/me`, {
          credentials: "include",
        });

        const data = await response.json();

        if (response.ok && data.success) {
          setUser(data.user);
        }
      } catch (err) {
        console.error("Session check failed:", err);
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      const isRegister = mode === "register";

      const endpoint = isRegister
        ? `${API}/auth/register`
        : `${API}/auth/login`;

      const payload = isRegister
        ? {
            name: form.name.trim(),
            username: form.username.trim(),
            email: form.email.trim(),
            password: form.password,
          }
        : {
            usernameOrEmail: form.usernameOrEmail.trim(),
            password: form.password,
          };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Something went wrong");
      }

      setUser(data.user);
      setMessage(data.message);

      setForm({
        name: "",
        username: "",
        email: "",
        usernameOrEmail: "",
        password: "",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Logout failed");
      }

      setUser(null);
      setMode("login");
      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <section className="community-page">
        <div className="community-loading">
          Checking your account...
        </div>
      </section>
    );
  }

  // Logged-in account screen

  // Logged-in account screen
  if (user) {
    return (
      <section className="community-page">
        <div className="community-account">
          <div className="community-account-icon">
            {user.name?.charAt(0).toUpperCase()}
          </div>

          <p className="community-eyebrow">
            STREAM SEARCH COMMUNITY
          </p>

          <h1>Welcome, {user.name}</h1>

          <p className="community-description">
            Your account is ready. Your community experience starts here.
          </p>

          <div className="community-profile-card">
            <div>
              <span>Name</span>
              <strong>{user.name}</strong>
            </div>

            <div>
              <span>Username</span>
              <strong>@{user.username}</strong>
            </div>

            <div>
              <span>Email</span>
              <strong>{user.email}</strong>
            </div>
          </div>
        <FriendsDashboard />
          {message && (
            <p className="community-success">{message}</p>
          )}

          <div className="community-account-actions">
            <button
              type="button"
              className="community-primary-button"
              onClick={goHome}
            >
              Go to Home
            </button>

            <button
              type="button"
              className="community-logout-button"
              onClick={handleLogout}
            >
              Log out
            </button>
          </div>
        </div>
      </section>
    );
  }


  // Login / registration screen
  return (
    <section className="community-page">
      <div className="community-auth-layout">
        <div className="community-intro">
          <p className="community-eyebrow">
            STREAM SEARCH
          </p>

          <h1>
            Streaming is better
            <br />
            <span>together.</span>
          </h1>

          <p className="community-description">
            Connect with friends, discover their OTT
            subscriptions and send sharing requests.
          </p>
        </div>

        <div className="community-auth-card">
          <div className="community-auth-tabs">
            <button
              className={mode === "login" ? "selected" : ""}
              onClick={() => {
                setMode("login");
                setError("");
                setMessage("");
              }}
            >
              Login
            </button>

            <button
              className={mode === "register" ? "selected" : ""}
              onClick={() => {
                setMode("register");
                setError("");
                setMessage("");
              }}
            >
              Create account
            </button>
          </div>

          <h2>
            {mode === "login"
              ? "Welcome back"
              : "Create your account"}
          </h2>

          <p className="community-form-description">
            {mode === "login"
              ? "Login to continue to your community."
              : "Join the STREAM SEARCH community."}
          </p>

          {error && (
            <div className="community-error">{error}</div>
          )}

          {message && (
            <div className="community-success">{message}</div>
          )}

          <form onSubmit={handleSubmit}>
            {mode === "register" && (
              <>
                <label htmlFor="community-name">Full name</label>
                <input
                  id="community-name"
                  name="name"
                  type="text"
                  placeholder="Enter your name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />

                <label htmlFor="community-username">Username</label>
                <input
                  id="community-username"
                  name="username"
                  type="text"
                  placeholder="Choose a username"
                  value={form.username}
                  onChange={handleChange}
                  minLength={2}
                  required
                />

                <label htmlFor="community-email">Email</label>
                <input
                  id="community-email"
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </>
            )}

            {mode === "login" && (
              <>
                <label htmlFor="community-identifier">
                  Username or email
                </label>
                <input
                  id="community-identifier"
                  name="usernameOrEmail"
                  type="text"
                  placeholder="Enter username or email"
                  value={form.usernameOrEmail}
                  onChange={handleChange}
                  required
                />
              </>
            )}

            <label htmlFor="community-password">Password</label>
            <input
              id="community-password"
              name="password"
              type="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              minLength={mode === "register" ? 8 : undefined}
              required
            />

            <button
              className="community-primary-button"
              type="submit"
              disabled={submitting}
            >
              {submitting
                ? "Please wait..."
                : mode === "login"
                  ? "Login"
                  : "Create account"}
            </button>
          </form>

          <p className="community-security-note">
            Your STREAM SEARCH password is separate from
            your email account password.
          </p>
        </div>
      </div>
    </section>
  );
}

export default CommunityPage;
