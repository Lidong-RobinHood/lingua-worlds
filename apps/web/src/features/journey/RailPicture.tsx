// ADR-0107 addendum: the frame of the Journal's 3D rail map. It has its final size and the calm sky from the first
// paint; the kit arrives in it a moment later (its own chunk). Without WebGL, or if the chunk cannot be fetched, the
// flat drawing stands in the same frame.
import { Component, Suspense, lazy, useCallback, useState, type ReactNode } from 'react';
import { Rail } from '../../ui/components/journey/Rail';
import { useStageEnv } from '../../ui/stage/useStageEnv';
import type { RailStageProps } from './RailStage';
import './rail3d.css';

const RailStage = lazy(() => import('./RailStage'));

class Catch extends Component<{ onFail(): void; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch() {
    this.props.onFail();
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function RailPicture({ label, ...p }: Omit<RailStageProps, 'onFlat'> & { label: string }) {
  const { night } = useStageEnv();
  const [flat, setFlat] = useState(false);
  const onFlat = useCallback(() => setFlat(true), []);
  if (flat)
    return (
      <div className="rail3d">
        <Rail stops={p.stops} at={p.at} {...(p.visit ? { visit: p.visit } : {})} tlLang={p.tl} label={label} {...(p.chest ? { chest: p.chest } : {})} />
      </div>
    );
  const sky = p.data.scenePalettes[night ? 'night' : 'day'];
  return (
    <div className="rail3d" data-testid="rail" data-at={Math.round(p.at * 100) / 100} data-sky={night ? 'night' : 'day'} style={{ background: `linear-gradient(color-mix(in srgb, ${sky.skyTop} 17%, ${sky.skyLow}), ${sky.skyLow})` }}>
      <span className="sr-only" role="img" aria-label={label} />
      <Catch onFail={onFlat}>
        <Suspense fallback={null}>
          <RailStage {...p} onFlat={onFlat} />
        </Suspense>
      </Catch>
    </div>
  );
}
