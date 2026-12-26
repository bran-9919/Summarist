import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AiOutlineBulb,
  AiOutlineClockCircle,
  AiOutlineStar,
} from "react-icons/ai";
import { BsBookmark, BsBookmarkFill, BsMic } from "react-icons/bs";
import { IoBookOutline } from "react-icons/io5";
import type { Book } from "../types/book";
import { fetchBookById, formatTimeMMSS } from "../services/booksApi";
import { useAudioDuration } from "../utils/useAudioDuration";
import { useAppDispatch, useAppSelector } from "../redux/store";
import { openAuthModal, toggleSavedBook } from "../redux/appSlice";
import Skeleton from "../components/Skeleton";

export default function BookDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.app.user);

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const duration = useAudioDuration(book?.audioLink);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError(null);

    fetchBookById(id)
      .then((data) => {
        if (active) setBook(data);
      })
      .catch((err) => {
        if (active)
          setError(err instanceof Error ? err.message : "Book not found");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const isSaved = Boolean(book && user?.savedBookIds.includes(book.id));

  const handleReadOrListen = () => {
    if (!book) return;
    if (!user) {
      dispatch(openAuthModal("login"));
      return;
    }
    if (book.subscriptionRequired && user.subscription === "basic") {
      navigate("/choose-plan");
      return;
    }
    navigate(`/player/${book.id}`);
  };

  const handleToggleLibrary = () => {
    if (!book) return;
    if (!user) {
      dispatch(openAuthModal("login"));
      return;
    }
    dispatch(toggleSavedBook(book.id));
  };

  if (loading) {
    return (
      <div className="row">
        <div className="container">
          <div className="inner__wrapper">
            <div className="inner__book">
              <Skeleton width="75%" height={36} marginBottom={16} />
              <Skeleton width="35%" height={20} marginBottom={16} />
              <Skeleton width="90%" height={24} marginBottom={20} />
              <Skeleton width="100%" height={1} marginBottom={16} />
              <Skeleton width="65%" height={64} marginBottom={16} />
              <Skeleton width="100%" height={1} marginBottom={24} />
              <div style={{ display: "flex", gap: 16, marginBottom: 24 }}>
                <Skeleton width={144} height={48} borderRadius={4} />
                <Skeleton width={144} height={48} borderRadius={4} />
              </div>
              <Skeleton width={210} height={22} marginBottom={32} />
              <Skeleton width="40%" height={22} marginBottom={16} />
              <Skeleton width="100%" height={90} marginBottom={24} />
              <Skeleton width="40%" height={22} marginBottom={16} />
              <Skeleton width="100%" height={90} />
            </div>
            <div className="inner-book--img-wrapper">
              <Skeleton width={300} height={300} borderRadius={8} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="row">
        <div className="container">
          <div className="page__error">{error ?? "Book not found."}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="row">
      <div className="container">
        <div className="inner__wrapper">
          <div className="inner__book">
            <div className="inner-book__title">
              {book.title}
              {book.subscriptionRequired && " (Premium)"}
            </div>
            <div className="inner-book__author">{book.author}</div>
            <div className="inner-book__sub--title">{book.subTitle}</div>

            <div className="inner-book__wrapper">
              <div className="inner-book__description--wrapper">
                <div className="inner-book__description">
                  <div className="inner-book__icon">
                    <AiOutlineStar size={22} />
                  </div>
                  <div className="inner-book__overall--rating">
                    {book.averageRating}
                  </div>
                  <div className="inner-book__total--rating">
                    ({book.totalRating} ratings)
                  </div>
                </div>

                <div className="inner-book__description">
                  <div className="inner-book__icon">
                    <AiOutlineClockCircle size={22} />
                  </div>
                  <div className="inner-book__duration">
                    {formatTimeMMSS(duration)}
                  </div>
                </div>

                <div className="inner-book__description">
                  <div className="inner-book__icon">
                    <BsMic size={20} />
                  </div>
                  <div className="inner-book__type">{book.type}</div>
                </div>

                <div className="inner-book__description">
                  <div className="inner-book__icon">
                    <AiOutlineBulb size={22} />
                  </div>
                  <div className="inner-book__key--ideas">
                    {book.keyIdeas} Key ideas
                  </div>
                </div>
              </div>
            </div>

            <div className="inner-book__read--btn-wrapper">
              <button
                type="button"
                className="inner-book__read--btn"
                onClick={handleReadOrListen}
              >
                <div className="inner-book__read--icon">
                  <IoBookOutline size={22} />
                </div>
                <div className="inner-book__read--text">Read</div>
              </button>
              <button
                type="button"
                className="inner-book__read--btn"
                onClick={handleReadOrListen}
              >
                <div className="inner-book__read--icon">
                  <BsMic size={20} />
                </div>
                <div className="inner-book__read--text">Listen</div>
              </button>
            </div>

            <button
              type="button"
              className="inner-book__bookmark"
              onClick={handleToggleLibrary}
            >
              <div className="inner-book__bookmark--icon">
                {isSaved ? (
                  <BsBookmarkFill size={20} />
                ) : (
                  <BsBookmark size={20} />
                )}
              </div>
              <div className="inner-book__bookmark--text">
                {isSaved ? "Saved in My Library" : "Add title to My Library"}
              </div>
            </button>

            <div className="inner-book__secondary--title">
              What&rsquo;s it about?
            </div>
            <div className="inner-book__tags--wrapper">
              {(book.tags ?? []).map((tag) => (
                <div key={tag} className="inner-book__tag">
                  {tag}
                </div>
              ))}
            </div>
            <div className="inner-book__book--description">
              {book.bookDescription}
            </div>

            <div className="inner-book__secondary--title">About the author</div>
            <div className="inner-book__author--description">
              {book.authorDescription}
            </div>
          </div>

          <div className="inner-book--img-wrapper">
            <figure className="book__image--wrapper inner-book__img--mask">
              <img
                className="book__image"
                src={book.imageLink}
                alt={book.title}
              />
            </figure>
          </div>
        </div>
      </div>
    </div>
  );
}
