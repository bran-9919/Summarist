import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AiOutlineSearch, AiOutlineClockCircle } from "react-icons/ai";
import { IoClose } from "react-icons/io5";
import { RxHamburgerMenu } from "react-icons/rx";
import type { Book } from "../types/book";
import { formatTimeMMSS, searchBooks } from "../services/booksApi";
import { useAudioDuration } from "../utils/useAudioDuration";
import { useAppDispatch } from "../redux/store";
import { toggleSidebar } from "../redux/appSlice";
import Skeleton from "./Skeleton";

function SearchResultItem({
  book,
  onSelect,
}: {
  book: Book;
  onSelect: () => void;
}) {
  const duration = useAudioDuration(book.audioLink);
  return (
    <Link
      to={`/book/${book.id}`}
      className="search__book--link"
      onClick={onSelect}
    >
      <figure className="search__book--img-wrapper">
        <img src={book.imageLink} alt={book.title} />
      </figure>
      <div className="search__book--info">
        <div className="search__book--title">{book.title}</div>
        <div className="search__book--author">{book.author}</div>
        <div className="search__book--duration">
          <AiOutlineClockCircle size={14} />
          <span>{formatTimeMMSS(duration)}</span>
        </div>
      </div>
    </Link>
  );
}

export default function SearchBar() {
  const dispatch = useAppDispatch();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setLoading(false);
      setIsOpen(false);
      return;
    }

    setLoading(true);
    setIsOpen(true);

    const timer = window.setTimeout(async () => {
      try {
        const data = await searchBooks(trimmed);
        setResults(data);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutsideClick);
    return () => document.removeEventListener("mousedown", onOutsideClick);
  }, []);

  const clearSearch = () => {
    setQuery("");
    setResults([]);
    setIsOpen(false);
  };

  return (
    <div className="search__background">
      <div className="search__wrapper">
        <div className="search__left-spacer" />
        <div className="search__content" ref={containerRef}>
          <div className="search">
            <div className="search__input--wrapper">
              <input
                type="text"
                className="search__input"
                placeholder="Search for books"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => {
                  if (query.trim()) setIsOpen(true);
                }}
                aria-label="Search for books"
              />
              {query ? (
                <button
                  type="button"
                  className="search__icon"
                  onClick={clearSearch}
                  aria-label="Clear search"
                >
                  <IoClose size={22} />
                </button>
              ) : (
                <div className="search__icon" aria-hidden="true">
                  <AiOutlineSearch size={22} />
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            className="sidebar__toggle--btn"
            onClick={() => dispatch(toggleSidebar())}
            aria-label="Toggle navigation menu"
          >
            <RxHamburgerMenu size={24} />
          </button>

          {isOpen && (
            <div className="search__books--wrapper">
              {loading ? (
                <div className="search__skeleton--list">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="search__skeleton--item">
                      <Skeleton width={64} height={80} borderRadius={4} />
                      <div style={{ flex: 1 }}>
                        <Skeleton width="80%" height={16} marginBottom={8} />
                        <Skeleton width="50%" height={14} marginBottom={8} />
                        <Skeleton width="30%" height={12} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : results.length === 0 ? (
                <div className="search__no-results">No books found</div>
              ) : (
                results.map((book) => (
                  <SearchResultItem
                    key={book.id}
                    book={book}
                    onSelect={clearSearch}
                  />
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
