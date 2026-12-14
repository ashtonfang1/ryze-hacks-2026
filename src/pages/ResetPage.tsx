import { Wind } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Calm } from '../components/Calm';

export function ResetPage() {
  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <Wind size={12} aria-hidden="true" /> Wellbeing
          </>
        }
        title="Reset before you push."
        lede="A slow exhale lowers your heart rate and frees the working memory that frustration was using. One minute, then back to one card."
        meta={
          <>
            <span className="chip chip-sm">Physiological sigh</span>
            <span className="chip chip-sm">Box breathing</span>
            <span className="chip chip-sm">Tone cues optional</span>
          </>
        }
      />
      <Calm />
    </>
  );
}
