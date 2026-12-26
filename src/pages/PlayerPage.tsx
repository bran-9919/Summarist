import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { FaPause, FaPlay } from "react-icons/fa";
import { RiForward10Line, RiReplay10Line } from "react-icons/ri";
import loginImg from "../assets/login.png";
import type { Book, FontSize } from "../types/book";
import { fetchBookById, formatTimeMMSS } from "../services/booksApi";
import { useAppDispatch, useAppSelector } from "../redux/store";
import { markBookFinished, openAuthModal } from "../redux/appSlice";
import Skeleton from "../components/Skeleton";

const FONT_SIZE_MAP: Record<FontSize, number> = {
  sm: 16,
  md: 18,
  lg: 22,
  xl: 26,
};

export default function PlayerPage() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const { user, fontSize } = useAppSelector((s) => s.app);

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);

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

  const togglePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const skipBy = (delta: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const maxTime = Number.isFinite(audio.duration) ? audio.duration : duration;
    const next = Math.min(Math.max(audio.currentTime + delta, 0), maxTime || 0);
    audio.currentTime = next;
    setCurrentTime(next);
  };

  const handleSeek = (value: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrentTime(value);
  };

  const handleEnded = () => {
    setIsPlaying(false);
    if (book && user) {
      dispatch(markBookFinished(book.id));
    }
  };

  if (!user) {
    return (
      <div className="row">
        <div className="container">
          <div className="settings__login--wrapper">
            <img src={loginImg} alt="Log in" className="settings__login--img" />
            <div className="settings__login--text">
              Log in to your account to read and listen to the book.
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

  const progressPct = duration > 0 ? Math.min((currentTime / duration) * 100, 100) : 0;

  return (
    <div className="summary">
      {loading ? (
        <div className="audio__book--summary">
          <Skeleton width="60%" height={32} marginBottom={28} />
          <Skeleton width="100%" height={18} marginBottom={12} />
          <Skeleton width="96%" height={18} marginBottom={12} />
          <Skeleton width="92%" height={18} marginBottom={24} />
          <Skeleton width="100%" height={18} marginBottom={12} />
          <Skeleton width="88%" height={18} marginBottom={12} />
          <Skeleton width="95%" height={18} />
        </div>
      ) : error || !book ? (
        <div className="audio__book--summary">
          <div className="page__error">{error ?? "Book not found."}</div>
        </div>
      ) : (
        <>
          <div className="audio__book--summary">
            <div className="audio__book--summary-title">
              <b>{book.title}</b>
            </div>
            <div
              className="audio__book--summary-text"
              style={{ fontSize: `${FONT_SIZE_MAP[fontSize]}px` }}
            >
              {book.summary}
            </div>
          </div>

          <div className="audio__wrapper">
            <audio
              ref={audioRef}
              src={book.audioLink}
              preload="metadata"
              onLoadedMetadata={() => {
                if (audioRef.current && Number.isFinite(audioRef.current.duration)) {
                  setDuration(audioRef.current.duration);
                }
              }}
              onTimeUpdate={() => {
                if (audioRef.current) {
                  setCurrentTime(audioRef.current.currentTime);
                }
              }}
              onEnded={handleEnded}
            />

            <div className="audio__track--wrapper">
              <figure className="audio__track--image-mask">
                <img src={book.imageLink} alt={book.title} />
              </figure>
              <div className="audio__track--details-wrapper">
                <div className="audio__track--title">{book.title}</div>
                <div className="audio__track--author">{book.author}</div>
              </div>
            </div>

            <div className="audio__controls--wrapper">
              <div className="audio__controls">
                <button
                  type="button"
                  className="audio__controls--btn"
                  onClick={() => skipBy(-10)}
                  aria-label="Rewind 10 seconds"
                >
                  <RiReplay10Line size={28} />
                </button>
                <button
                  type="button"
                  className="audio__controls--btn audio__controls--btn-play"
                  onClick={togglePlayPause}
                  aria-label={isPlaying ? "Pause audio" : "Play audio"}
                >
                  {isPlaying ? <FaPause size={18} /> : <FaPlay size={18} />}
                </button>
                <button
                  type="button"
                  className="audio__controls--btn"
                  onClick={() => skipBy(10)}
                  aria-label="Forward 10 seconds"
                >
                  <RiForward10Line size={28} />
                </button>
              </div>
            </div>

            <div className="audio__progress--wrapper">
              <div className="audio__time">{formatTimeMMSS(currentTime)}</div>
              <input
                type="range"
                className="audio__progress--bar"
                min={0}
                max={duration || 0}
                step={0.1}
                value={currentTime}
                onChange={(e) => handleSeek(Number(e.target.value))}
                style={{
                  background: `linear-gradient(to right, #2bd97c ${progressPct}%, #6d787d ${progressPct}%)`,
                }}
                aria-label="Audio progress"
              />
              <div className="audio__time">{formatTimeMMSS(duration)}</div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
