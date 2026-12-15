import { withBase } from '../lib/base';
import { GUIDE_ART_ICONS } from '../lib/pixel';

export function GuideArt({ variant, caption }: { variant: string; caption?: string }) {
  const icons = GUIDE_ART_ICONS[variant] || ['map', 'compass', 'book'];
  return (
    <div className={'guide-art guide-art-' + variant}>
      <div className="guide-art-sea" />
      <div className="guide-art-island">
        <div className="guide-art-icons">
          {icons.map((name, i) => (
            <img key={name + i} src={withBase('/pixel/' + name + '.png')} alt="" className="guide-art-sprite" draggable={false} />
          ))}
        </div>
      </div>
      {caption && <div className="guide-art-caption">{caption}</div>}
    </div>
  );
}
