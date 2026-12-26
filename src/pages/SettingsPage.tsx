import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import loginImg from "../assets/login.png";
import { useAppDispatch, useAppSelector } from "../redux/store";
import { openAuthModal } from "../redux/appSlice";
import Skeleton from "../components/Skeleton";

export default function SettingsPage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.app.user);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 250);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="row">
      <div className="container">
        <div className="section__title page__title">Settings</div>

        {loading ? (
          <div className="settings__skeleton">
            <Skeleton width={220} height={24} marginBottom={12} />
            <Skeleton width={140} height={20} marginBottom={32} />
            <Skeleton width={120} height={24} marginBottom={12} />
            <Skeleton width={240} height={20} />
          </div>
        ) : !user ? (
          <div className="settings__login--wrapper">
            <img src={loginImg} alt="Log in" className="settings__login--img" />
            <div className="settings__login--text">
              Log in to your account to see your details.
            </div>
            <button
              type="button"
              className="btn settings__login--btn"
              onClick={() => dispatch(openAuthModal("login"))}
            >
              Login
            </button>
          </div>
        ) : (
          <div className="settings__content">
            <div className="setting__content">
              <div className="settings__sub--title">Your Subscription plan</div>
              <div className="settings__text">{user.subscription}</div>
              {user.subscription === "basic" && (
                <Link
                  to="/choose-plan"
                  className="btn settings__upgrade--btn"
                >
                  Upgrade to Premium
                </Link>
              )}
            </div>

            <div className="setting__content">
              <div className="settings__sub--title">Email</div>
              <div className="settings__text">{user.email}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
