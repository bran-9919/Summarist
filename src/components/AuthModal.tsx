import { useEffect, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { IoClose } from "react-icons/io5";
import { FaUser } from "react-icons/fa";
import googleImg from "../assets/google.png";
import { useAppDispatch, useAppSelector } from "../redux/store";
import {
  closeAuthModal,
  setAuthModalMode,
  setUser,
} from "../redux/appSlice";
import {
  loginAccount,
  loginGoogleAccount,
  loginGuestAccount,
  registerAccount,
  sendPasswordResetEmail,
} from "../services/authStorage";

export default function AuthModal() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthModalOpen, authModalMode } = useAppSelector((s) => s.app);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthModalOpen) {
      setError(null);
      setInfo(null);
    }
  }, [isAuthModalOpen, authModalMode]);

  useEffect(() => {
    if (!isAuthModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dispatch(closeAuthModal());
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isAuthModalOpen, dispatch]);

  if (!isAuthModalOpen) return null;

  const finishAuth = (profile: ReturnType<typeof loginGuestAccount>) => {
    dispatch(setUser(profile));
    dispatch(closeAuthModal());
    setEmail("");
    setPassword("");
    if (location.pathname === "/") {
      navigate("/for-you");
    }
  };

  const handleGuestLogin = () => {
    setError(null);
    setLoading(true);
    try {
      const profile = loginGuestAccount();
      finishAuth(profile);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Guest login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    setError(null);
    setLoading(true);
    try {
      const profile = loginGoogleAccount();
      finishAuth(profile);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      if (authModalMode === "login") {
        const profile = loginAccount(email, password);
        finishAuth(profile);
      } else if (authModalMode === "register") {
        const profile = registerAccount(email, password);
        finishAuth(profile);
      } else {
        const msg = sendPasswordResetEmail(email);
        setInfo(msg);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="auth__wrapper"
      role="dialog"
      aria-modal="true"
      aria-label="Authentication modal"
      onClick={() => dispatch(closeAuthModal())}
    >
      <div className="auth" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="auth__close--btn"
          aria-label="Close authentication modal"
          onClick={() => dispatch(closeAuthModal())}
        >
          <IoClose size={28} />
        </button>

        <div className="auth__content">
          <div className="auth__title">
            {authModalMode === "login" && "Log in to Summarist"}
            {authModalMode === "register" && "Sign up to Summarist"}
            {authModalMode === "forgot" && "Reset your password"}
          </div>

          {error && (
            <div className="auth__error" role="alert">
              {error}
            </div>
          )}
          {info && (
            <div className="auth__success" role="status">
              {info}
            </div>
          )}

          {authModalMode === "login" && (
            <>
              <button
                type="button"
                className="btn guest__btn--wrapper"
                onClick={handleGuestLogin}
                disabled={loading}
              >
                <span className="auth__icon--wrapper">
                  <FaUser size={18} />
                </span>
                <span>Login as a Guest</span>
              </button>
              <div className="auth__separator">
                <span className="auth__separator--text">or</span>
              </div>
            </>
          )}

          {authModalMode !== "forgot" && (
            <>
              <button
                type="button"
                className="btn google__btn--wrapper"
                onClick={handleGoogleLogin}
                disabled={loading}
              >
                <span className="google__icon--wrapper">
                  <img src={googleImg} alt="Google" />
                </span>
                <span>
                  {authModalMode === "login"
                    ? "Login with Google"
                    : "Sign up with Google"}
                </span>
              </button>
              <div className="auth__separator">
                <span className="auth__separator--text">or</span>
              </div>
            </>
          )}

          <form className="auth__main--form" onSubmit={handleSubmit} noValidate>
            <input
              type="email"
              className="auth__main--input"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
            {authModalMode !== "forgot" && (
              <input
                type="password"
                className="auth__main--input"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={
                  authModalMode === "login" ? "current-password" : "new-password"
                }
              />
            )}
            <button type="submit" className="btn" disabled={loading}>
              {authModalMode === "login" && "Login"}
              {authModalMode === "register" && "Sign up"}
              {authModalMode === "forgot" && "Send reset password link"}
            </button>
          </form>
        </div>

        {authModalMode === "login" && (
          <button
            type="button"
            className="auth__forgot--password"
            onClick={() => dispatch(setAuthModalMode("forgot"))}
          >
            Forgot your password?
          </button>
        )}

        <button
          type="button"
          className="auth__switch--btn"
          onClick={() =>
            dispatch(
              setAuthModalMode(
                authModalMode === "login" ? "register" : "login"
              )
            )
          }
        >
          {authModalMode === "login" && "Don't have an account?"}
          {authModalMode === "register" && "Already have an account?"}
          {authModalMode === "forgot" && "Go to login"}
        </button>
      </div>
    </div>
  );
}
