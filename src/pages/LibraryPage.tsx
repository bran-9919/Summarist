import { useEffect, useState } from "react";
import loginImg from "../assets/login.png";
import type { Book } from "../types/book";
import { fetchBookById } from "../services/booksApi";
import { useAppDispatch, useAppSelector } from "../redux/store";
import { openAuthModal } from "../redux/appSlice";
import BookCard from "../components/BookCard";
import Skeleton from "../components/Skeleton";

export default function LibraryPage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.app.user);

  const [savedBooks, setSavedBooks] = useState<Book[]>([]);
  const [finishedBooks, setFinishedBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);

  const savedKey = user?.savedBookIds.join(",") ?? "";
  const finishedKey = user?.finishedBookIds.join(",") ?? "";

  useEffect(() => {
    if (!user) {
      setSavedBooks([]);
      setFinishedBooks([]);
      return;
    }

    let active = true;
    const savedIds = user.savedBookIds;
    const finishedIds = user.finishedBookIds;

    if (savedIds.length === 0 && finishedIds.length === 0) {
      setSavedBooks([]);
      setFinishedBooks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    Promise.all([
      Promise.all(
        savedIds.map((id) => fetchBookById(id).catch(() => null))
      ),
      Promise.all(
        finishedIds.map((id) => fetchBookById(id).catch(() => null))
      ),
    ])
      .then(([saved, finished]) => {
        if (!active) return;
        setSavedBooks(saved.filter((b): b is Book => b !== null));
        setFinishedBooks(finished.filter((b): b is Book => b !== null));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.email, savedKey, finishedKey]);

  if (!user) {
    return (
      <div className="row">
        <div className="container">
          <div className="settings__login--wrapper">
            <img src={loginImg} alt="Log in" className="settings__login--img" />
            <div className="settings__login--text">
              Log in to your account to see your library.
            </div>
            <button
              type="button"
              className="btn settings__login--btn"
              onClick={() => dispatch(openAuthModal("login"))}
            >
              Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="row">
      <div className="container">
        <div className="for-you__title">Saved Books</div>
        <div className="for-you__sub--title">
          {savedBooks.length} {savedBooks.length === 1 ? "item" : "items"}
        </div>

        {loading ? (
          <div className="for-you__recommended--books">
            {[0, 1, 2].map((i) => (
              <div key={i} className="for-you__book--skeleton">
                <Skeleton width={172} height={172} marginBottom={10} />
                <Skeleton width="80%" height={18} marginBottom={8} />
                <Skeleton width="50%" height={14} />
              </div>
            ))}
          </div>
        ) : savedBooks.length === 0 ? (
          <div className="finished__books--block-wrapper">
            <div className="finished__books--title">
              Save your favorite books!
            </div>
            <div className="finished__books--sub-title">
              When you save a book, it will appear here.
            </div>
          </div>
        ) : (
          <div className="for-you__recommended--books library__books--grid">
            {savedBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}

        <div className="for-you__section">
          <div className="for-you__title">Finished</div>
          <div className="for-you__sub--title">
            {finishedBooks.length}{" "}
            {finishedBooks.length === 1 ? "item" : "items"}
          </div>

          {loading ? (
            <div className="for-you__recommended--books">
              {[0, 1].map((i) => (
                <div key={i} className="for-you__book--skeleton">
                  <Skeleton width={172} height={172} marginBottom={10} />
                  <Skeleton width="80%" height={18} marginBottom={8} />
                  <Skeleton width="50%" height={14} />
                </div>
              ))}
            </div>
          ) : finishedBooks.length === 0 ? (
            <div className="finished__books--block-wrapper">
              <div className="finished__books--title">Done and dusted!</div>
              <div className="finished__books--sub-title">
                When you finish a book, you can find them here later.
              </div>
            </div>
          ) : (
            <div className="for-you__recommended--books library__books--grid">
              {finishedBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
