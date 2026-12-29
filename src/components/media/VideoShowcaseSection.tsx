import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  extractYouTubeId,
  getPosterImage,
  VIDEO_SHOWCASE_SLOTS,
  type VideoDemoSlot,
} from '../../data/videoShowcase';
import { VideoCinemaModal } from './VideoCinemaModal';
import { trackCorporateEvent } from '../../utils/telemetry';
import './VideoShowcaseSection.css';

interface VideoShowcaseSectionProps {
  compactHeading?: boolean;
}

export function VideoShowcaseSection({ compactHeading = false }: VideoShowcaseSectionProps) {
  const [activeSlot, setActiveSlot] = useState<VideoDemoSlot | null>(null);

  const openSlot = (slot: VideoDemoSlot) => {
    setActiveSlot(slot);
    trackCorporateEvent('video_slot_open', {
      slotId: slot.id,
      configured: Boolean(extractYouTubeId(slot.youtubeUrl)),
    });
  };

  return (
    <section id="demonstrations" className="cinema-band" aria-labelledby="cinema-heading">
      <div className="container">
        {!compactHeading && (
          <div className="cinema-band__head">
            <div>
              <span className="corp-kicker">Demonstrations &amp; Media Reel</span>
              <h2 id="cinema-heading" className="corp-heading">
                Systems &amp; craft, <em>shown in motion.</em>
              </h2>
              <p className="corp-lead">
                Dedicated YouTube demonstration slots across our divisions. Paste any YouTube URL
                into <code>src/data/videoShowcase.ts</code> to activate privacy-enhanced cinema
                playback—or click any slot below to test playback live.
              </p>
            </div>
            <Link to="/demonstrations" className="corp-link">
              Full demonstration theater &rarr;
            </Link>
          </div>
        )}

        <div className="reel-grid">
          {VIDEO_SHOWCASE_SLOTS.map((slot) => {
            const poster = getPosterImage(slot.posterBase);
            const hasVideo = Boolean(extractYouTubeId(slot.youtubeUrl));

            return (
              <article
                key={slot.id}
                className={`reel-card ${slot.featured ? 'reel-card--featured' : ''}`}
              >
                <button
                  type="button"
                  className="reel-card__trigger"
                  onClick={() => openSlot(slot)}
                  aria-label={`Open demonstration player for ${slot.title}`}
                >
                  <div className="reel-card__media">
                    <img
                      src={poster.src}
                      srcSet={poster.srcSet}
                      sizes={
                        slot.featured
                          ? '(max-width: 900px) 100vw, 82vw'
                          : '(max-width: 900px) 100vw, 42vw'
                      }
                      width={poster.width}
                      height={poster.height}
                      alt={slot.posterAlt}
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="reel-card__scrim" aria-hidden="true" />

                    {/* Top Coordinate Bar */}
                    <div className="reel-card__hud-top">
                      <span className="reel-card__index">{slot.index}</span>
                      <span
                        className={`line-status ${
                          hasVideo ? 'line-status--active' : 'line-status--selective'
                        }`}
                      >
                        {hasVideo ? 'YouTube Live' : slot.durationLabel}
                      </span>
                    </div>

                    {/* Center Precision Play Reticle */}
                    <div className="reel-card__play" aria-hidden="true">
                      <span className="reel-card__play-ring" />
                      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                        <path d="M8.5 6.5v11l9-5.5-9-5.5Z" />
                      </svg>
                    </div>

                    {/* Bottom Editorial Caption Overlay */}
                    <div className="reel-card__caption">
                      <span className="reel-card__div">{slot.division}</span>
                      <h3>{slot.title}</h3>
                      <p>{slot.subtitle}</p>
                    </div>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      </div>

      <VideoCinemaModal slot={activeSlot} onClose={() => setActiveSlot(null)} />
    </section>
  );
}
