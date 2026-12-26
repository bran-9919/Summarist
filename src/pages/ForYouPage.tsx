import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaPlay } from "react-icons/fa";
import type { Book } from "../types/book";
import {
  fetchRecommendedBooks,
  fetchSelectedBook,
  fetchSuggestedBooks,
  formatTimeVerbose,
} from "../services/booksApi";
import { useAudioDuration } from "../utils/useAudioDuration";
import BookCard from "../components/BookCard";
import Skeleton from "../components/Skeleton";

function BookRowSkeleton() {
  return (
    <div className="for-you__recommended--books">
      {[0, 1, 2, 3, 4].map((idx) => (
        <div key={idx} className="for-you__book--skeleton">
          <Skeleton width={172} height={172} borderRadius={6} marginBottom={10} />
          <Skeleton width="90%" height={18} marginBottom={8} />
          <Skeleton width="60%" height={14} marginBottom={8} />
          <Skeleton width="100%" height={28} marginBottom={8} />
          <Skeleton width="55%" height={14} />
        </div>
      ))}
    </div>
  );
}

export default function ForYouPage() {
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [recommended, setRecommended] = useState<Book[]>([]);
  const [suggested, setSuggested] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const selectedDuration = useAudioDuration(selectedBook?.audioLink);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    Promise.all([
      fetchSelectedBook(),
      fetchRecommendedBooks(),
      fetchSuggestedBooks(),
    ])
      .then(([sel, rec, sug]) => {
        if (!active) return;
        setSelectedBook(sel);
        setRecommended(rec);
        setSuggested(sug);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load books");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="row">
      <div className="container">
        <div className="for-you__wrapper">
          {error && <div className="page__error">{error}</div>}

          <div className="for-you__title">Selected just for you</div>
          {loading ? (
            <div className="selected__book--skeleton">
              <Skeleton width="100%" height={188} borderRadius={4} />
            </div>
          ) : (
            selectedBook && (
              <Link
                to={`/book/${selectedBook.id}`}
                className="selected__book"
              >
                <div className="selected__book--sub-title">
                  {selectedBook.subTitle}
                </div>
                <div className="selected__book--line" />
                <div className="selected__book--content">
                  <figure className="book__image--wrapper selected__book--img-wrapper">
                    <img
                      className="book__image"
                      src={selectedBook.imageLink}
                      alt={selectedBook.title}
                    />
                  </figure>
                  <div className="selected__book--text">
                    <div className="selected__book--title">
                      {selectedBook.title}
                    </div>
                    <div className="selected__book--author">
                      {selectedBook.author}
                    </div>
                    <div className="selected__book--duration-wrapper">
                      <div className="selected__book--icon">
                        <FaPlay size={14} />
                      </div>
                      <div className="selected__book--duration">
                        {formatTimeVerbose(selectedDuration)}
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            )
          )}

          <div className="for-you__section">
            <div className="for-you__title">Recommended For You</div>
            <div className="for-you__sub--title">
              We think you&rsquo;ll like these
            </div>
            {loading ? (
              <BookRowSkeleton />
            ) : (
              <div className="for-you__recommended--books">
                {recommended.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            )}
          </div>

          <div className="for-you__section">
            <div className="for-you__title">Suggested Books</div>
            <div className="for-you__sub--title">Browse those books</div>
            {loading ? (
              <BookRowSkeleton />
            ) : (
              <div className="for-you__recommended--books">
                {suggested.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
