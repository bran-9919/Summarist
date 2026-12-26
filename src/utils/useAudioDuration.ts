import { useEffect, useState } from "react";
import { getCachedDuration, loadAudioDuration } from "../services/booksApi";

export function useAudioDuration(audioLink?: string): number {
  const [duration, setDuration] = useState<number>(() =>
    audioLink ? (getCachedDuration(audioLink) ?? 0) : 0
  );

  useEffect(() => {
    if (!audioLink) {
      setDuration(0);
      return;
    }
    const cached = getCachedDuration(audioLink);
    if (cached !== null) {
      setDuration(cached);
      return;
    }
    let active = true;
    loadAudioDuration(audioLink).then((dur) => {
      if (active) setDuration(dur);
    });
    return () => {
      active = false;
    };
  }, [audioLink]);

  return duration;
}
