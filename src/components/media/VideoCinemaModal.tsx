import { useEffect, useRef, useState } from 'react';
import {
  buildYouTubeEmbedUrl,
  extractYouTubeId,
  getPosterImage,
  type VideoDemoSlot,
} from '../../data/videoShowcase';
import { trackCorporateEvent } from '../../utils/telemetry';
import './VideoCinemaModal.css';

interface VideoCinemaModalProps {
  slot: VideoDemoSlot | null;
  onClose: () => void;
}

export function VideoCinemaModal({ slot, onClose }: VideoCinemaModalProps) {
  const [previewInput, setPreviewInput] = useState('');
  const [previewError, setPreviewError] = useState('');
  const [activePreviewId, setActivePreviewId] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setPreviewInput('');
    setPreviewError('');
    setActivePreviewId(null);
  }, [slot]);

  useEffect(() => {
    if (!slot) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 40);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [slot, onClose]);

  if (!slot) return null;

  const configuredId = extractYouTubeId(slot.youtubeUrl);
  const playbackId = configuredId || activePreviewId;
  const poster = getPosterImage(slot.posterBase);

  const handleLoadPreview = (e: React.FormEvent) => {
    e.preventDefault();
    const id = extractYouTubeId(previewInput);
    if (!id) {
      setPreviewError('Enter a valid YouTube link (e.g., https://youtu.be/... or youtube.com/watch?v=...).');
      return;
    }
    setPreviewError('');
    setActivePreviewId(id);
    trackCorporateEvent('video_preview_test', { slotId: slot.id });
  };

  return (
    <div className="cinema-backdrop" onClick={onClose} role="presentation">
      <div
        className="cinema-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cinema-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="cinema-modal__head">
          <div>
            <span className="cinema-modal__kicker">
              {slot.index} &middot; {slot.division}
            </span>
            <h2 id="cinema-modal-title">{slot.title}</h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="cinema-modal__close"
            onClick={onClose}
            aria-label="Close demonstration theater"
          >
            Close &times;
          </button>
        </header>

        <div className="cinema-stage">
          {playbackId ? (
            <iframe
              className="cinema-stage__iframe"
              src={buildYouTubeEmbedUrl(playbackId)}
              title={slot.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <div className="cinema-placeholder">
              <img
                src={poster.src}
                srcSet={poster.srcSet}
                sizes="(max-width: 900px) 95vw, 960px"
                alt={poster.src ? slot.posterAlt : ''}
                className="cinema-placeholder__bg"
              />
              <div className="cinema-placeholder__scrim" />
              <div className="cinema-placeholder__content">
                <span className="line-status line-status--active">YouTube Slot Ready</span>
                <h3>Awaiting Published YouTube URL</h3>
                <p>
                  To activate this demonstration permanently, paste your YouTube URL into{' '}
                  <code>src/data/videoShowcase.ts</code> under slot{' '}
                  <code>&apos;{slot.id}&apos;</code>.
                </p>

                <form className="cinema-tester" onSubmit={handleLoadPreview}>
                  <label htmlFor="yt-preview-input" className="sr-only">
                    Test any YouTube URL locally
                  </label>
                  <input
                    id="yt-preview-input"
                    type="url"
                    placeholder="Test a YouTube URL live right now (e.g. https://youtu.be/...)"
                    value={previewInput}
                    onChange={(e) => setPreviewInput(e.target.value)}
                  />
                  <button type="submit" className="corp-btn-primary">
                    Test Playback
                  </button>
                </form>
                {previewError && <span className="cinema-tester__err">{previewError}</span>}
              </div>
            </div>
          )}
        </div>

        <footer className="cinema-modal__foot">
          <p>{slot.description}</p>
          {activePreviewId && !configuredId && (
            <button
              type="button"
              className="corp-btn-secondary cinema-modal__reset"
              onClick={() => setActivePreviewId(null)}
            >
              Reset slot preview
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
