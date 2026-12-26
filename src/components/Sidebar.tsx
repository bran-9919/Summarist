import { Link, useLocation } from "react-router-dom";
import {
  AiOutlineHome,
  AiOutlineSearch,
  AiOutlineSetting,
  AiOutlineQuestionCircle,
} from "react-icons/ai";
import { BsBookmark } from "react-icons/bs";
import { RiBallPenLine } from "react-icons/ri";
import { MdOutlineLogin, MdOutlineLogout } from "react-icons/md";
import logoImg from "../assets/logo.png";
import { useAppDispatch, useAppSelector } from "../redux/store";
import {
  closeSidebar,
  logout,
  openAuthModal,
  setFontSize,
} from "../redux/appSlice";
import type { FontSize } from "../types/book";

const FONT_SIZES: { key: FontSize; px: number }[] = [
  { key: "sm", px: 16 },
  { key: "md", px: 18 },
  { key: "lg", px: 22 },
  { key: "xl", px: 26 },
];

export default function Sidebar() {
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { user, fontSize, isSidebarOpen } = useAppSelector((s) => s.app);
  const isPlayerPage = location.pathname.startsWith("/player/");

  const handleAuthAction = () => {
    dispatch(closeSidebar());
    if (user) {
      dispatch(logout());
    } else {
      dispatch(openAuthModal("login"));
    }
  };

  return (
    <>
      {isSidebarOpen && (
        <div
          className="sidebar__overlay"
          onClick={() => dispatch(closeSidebar())}
          aria-hidden="true"
        />
      )}
      <aside
        className={`sidebar ${isSidebarOpen ? "sidebar--opened" : ""} ${
          isPlayerPage ? "sidebar--player" : ""
        }`.trim()}
      >
        <div className="sidebar__logo">
          <Link to="/for-you" onClick={() => dispatch(closeSidebar())}>
            <img src={logoImg} alt="Summarist" />
          </Link>
        </div>

        <div className="sidebar__wrapper">
          <div className="sidebar__top">
            <Link
              to="/for-you"
              className="sidebar__link--wrapper"
              onClick={() => dispatch(closeSidebar())}
            >
              <div
                className={`sidebar__link--line ${
                  location.pathname === "/for-you" ? "active--tab" : ""
                }`.trim()}
              />
              <div className="sidebar__icon--wrapper">
                <AiOutlineHome size={22} />
              </div>
              <div className="sidebar__link--text">For you</div>
            </Link>

            <Link
              to="/library"
              className="sidebar__link--wrapper"
              onClick={() => dispatch(closeSidebar())}
            >
              <div
                className={`sidebar__link--line ${
                  location.pathname === "/library" ? "active--tab" : ""
                }`.trim()}
              />
              <div className="sidebar__icon--wrapper">
                <BsBookmark size={20} />
              </div>
              <div className="sidebar__link--text">My Library</div>
            </Link>

            <div
              className="sidebar__link--wrapper sidebar__link--not-allowed"
              title="Coming soon"
            >
              <div className="sidebar__link--line" />
              <div className="sidebar__icon--wrapper">
                <RiBallPenLine size={22} />
              </div>
              <div className="sidebar__link--text">Highlights</div>
            </div>

            <div
              className="sidebar__link--wrapper sidebar__link--not-allowed"
              title="Use the search bar above"
            >
              <div className="sidebar__link--line" />
              <div className="sidebar__icon--wrapper">
                <AiOutlineSearch size={22} />
              </div>
              <div className="sidebar__link--text">Search</div>
            </div>

            {isPlayerPage && (
              <div className="sidebar__font--size-wrapper" aria-label="Font size">
                {FONT_SIZES.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    className={`sidebar__font--size-btn ${
                      fontSize === item.key
                        ? "sidebar__font--size-btn--active"
                        : ""
                    }`.trim()}
                    style={{ fontSize: `${item.px}px` }}
                    onClick={() => dispatch(setFontSize(item.key))}
                    aria-label={`Set font size ${item.key}`}
                  >
                    Aa
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="sidebar__bottom">
            <Link
              to="/settings"
              className="sidebar__link--wrapper"
              onClick={() => dispatch(closeSidebar())}
            >
              <div
                className={`sidebar__link--line ${
                  location.pathname === "/settings" ? "active--tab" : ""
                }`.trim()}
              />
              <div className="sidebar__icon--wrapper">
                <AiOutlineSetting size={22} />
              </div>
              <div className="sidebar__link--text">Settings</div>
            </Link>

            <div
              className="sidebar__link--wrapper sidebar__link--not-allowed"
              title="Coming soon"
            >
              <div className="sidebar__link--line" />
              <div className="sidebar__icon--wrapper">
                <AiOutlineQuestionCircle size={22} />
              </div>
              <div className="sidebar__link--text">Help &amp; Support</div>
            </div>

            <button
              type="button"
              className="sidebar__link--wrapper sidebar__link--btn"
              onClick={handleAuthAction}
            >
              <div className="sidebar__link--line" />
              <div className="sidebar__icon--wrapper">
                {user ? (
                  <MdOutlineLogout size={22} />
                ) : (
                  <MdOutlineLogin size={22} />
                )}
              </div>
              <div className="sidebar__link--text">
                {user ? "Logout" : "Login"}
              </div>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
