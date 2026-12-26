import { Link } from "react-router-dom";
import { AiOutlineClockCircle, AiOutlineStar } from "react-icons/ai";
import type { Book } from "../types/book";
import { formatTimeMMSS } from "../services/booksApi";
import { useAudioDuration } from "../utils/useAudioDuration";

export default function BookCard({ book }: { book: Book }) {
  const duration = useAudioDuration(book.audioLink);

  return (
    <Link to={`/book/${book.id}`} className="for-you__recommended--books-link">
      {book.subscriptionRequired && (
        <div className="book__pill book__pill--subscription-required">
          Premium
        </div>
      )}
      <figure className="book__image--wrapper">
        <img
          className="book__image"
          src={book.imageLink}
          alt={book.title}
          loading="lazy"
        />
      </figure>
      <div className="recommended__book--title">{book.title}</div>
      <div className="recommended__book--author">{book.author}</div>
      <div className="recommended__book--sub-title">{book.subTitle}</div>
      <div className="recommended__book--details-wrapper">
        <div className="recommended__book--details">
          <div className="recommended__book--details-icon">
            <AiOutlineClockCircle size={16} />
          </div>
          <div className="recommended__book--details-text">
            {formatTimeMMSS(duration)}
          </div>
        </div>
        <div className="recommended__book--details">
          <div className="recommended__book--details-icon">
            <AiOutlineStar size={16} />
          </div>
          <div className="recommended__book--details-text">
            {book.averageRating}
          </div>
        </div>
      </div>
    </Link>
  );
}
