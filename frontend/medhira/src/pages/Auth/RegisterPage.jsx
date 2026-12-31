import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import authService from "../../services/authService";
import { Mail, Lock, User } from "lucide-react";
import Button from "../../components/common/Button";
import AuthLayout, { AuthDivider, AuthError, AuthField } from "../../components/auth/AuthLayout";
import toast from "react-hot-toast";

const RegisterPage = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();
  const googleButtonRef = useRef(null);

  useEffect(() => {
    // Dynamically load the Google Identity Services script
    const loadGoogleScript = () => {
      if (window.google) {
        initializeGoogleAuth();
        return;
      }
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogleAuth;
      document.body.appendChild(script);
    };

    const initializeGoogleAuth = () => {
      const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
      if (!clientId) {
        console.warn("VITE_GOOGLE_CLIENT_ID is missing. Google auth will not work.");
        return;
      }

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleGoogleResponse,
      });

      if (googleButtonRef.current) {
        window.google.accounts.id.renderButton(googleButtonRef.current, {
          theme: "outline",
          size: "large",
          width: 320,
          text: "signup_with",
          shape: "rectangular",
          logo_alignment: "center",
        });
      }
    };

    loadGoogleScript();
  }, []);

  const handleGoogleResponse = async (response) => {
    setError("");
    setLoading(true);
    try {
      const { token, user } = await authService.googleLogin(response.credential);
      login(user, token);
      toast.success("Registered successfully with Google!");
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.message || "Failed to register with Google. Please try again."
      );
      toast.error(err.message || "Failed to register with Google.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const { user, token } = await authService.register(username, email, password);
      login(user, token);
      toast.success("Registered successfully!");
      navigate("/dashboard");
    } catch (err) {
      const errorMessage = err.error || err.message || "Failed to register.";
      
      if (errorMessage.includes("already registered") || errorMessage.includes("already taken")) {
        toast.error("User already exists. Redirecting to login...");
        setTimeout(() => navigate("/login"), 1500);
      } else {
        setError(errorMessage);
        toast.error(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start studying from your own material."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary hover:text-primary-dark">
            Sign in
          </Link>
        </>
      }
    >
      {/* noValidate: the server's messages are shown instead of the browser's */}
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <AuthField
          id="username"
          label="Username"
          icon={User}
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Pick a username"
          autoComplete="username"
        />
        <AuthField
          id="email"
          label="Email"
          icon={Mail}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
        />
        <AuthField
          id="password"
          label="Password"
          icon={Lock}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 6 characters"
          autoComplete="new-password"
        />

        {error && <AuthError>{error}</AuthError>}

        <Button type="submit" size="lg" loading={loading} className="w-full">
          {loading ? "Creating account…" : "Create account"}
        </Button>

        <AuthDivider />

        <div
          ref={googleButtonRef}
          className="flex justify-center min-h-[44px]"
          style={{ colorScheme: "light" }}
        />
      </form>
    </AuthLayout>
  );
};

export default RegisterPage;
