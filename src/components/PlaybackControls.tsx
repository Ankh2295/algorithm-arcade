import { Pause, Play, RotateCcw, SkipForward, Gauge } from 'lucide-react';
import type { usePlayback, Speed } from './usePlayback';

interface Props {
  playback: ReturnType<typeof usePlayback>;
  hasRun: boolean;
  complete: boolean;
  onRun: () => void;
  onReset: () => void;
}

export function PlaybackControls({ playback, hasRun, complete, onRun, onReset }: Props) {
  const label = playback.playing ? 'Pause' : hasRun && !complete ? 'Resume' : 'Run algorithm';
  return (
    <div className="playback-bar">
      <div className="playback-actions">
        <button
          className="button primary run-button"
          onClick={() =>
            playback.playing ? playback.pause() : hasRun && !complete ? playback.resume() : onRun()
          }
        >
          {playback.playing ? <Pause size={16} /> : <Play size={16} fill="currentColor" />}
          {label}
        </button>
        <button
          className="button icon-button"
          aria-label="Step forward"
          title="Step forward"
          disabled={!hasRun || complete}
          onClick={playback.step}
        >
          <SkipForward size={17} />
        </button>
        <button
          className="button icon-button"
          aria-label="Reset visualization"
          title="Reset visualization"
          onClick={onReset}
        >
          <RotateCcw size={16} />
        </button>
      </div>
      <label className="speed-control">
        <Gauge size={16} aria-hidden="true" />
        <span>Speed</span>
        <select
          aria-label="Playback speed"
          value={playback.speed}
          onChange={(event) => playback.setSpeed(event.target.value as Speed)}
        >
          <option value="slow">0.5×</option>
          <option value="normal">1×</option>
          <option value="fast">3×</option>
          <option value="instant">Instant</option>
        </select>
      </label>
    </div>
  );
}
