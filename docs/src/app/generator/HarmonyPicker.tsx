import { IconButton } from '@ksojecki/purpose-ui/actions';
import {
  HARMONY_SCHEMES,
  type HarmonyScheme,
  type ThemeConfigInput,
} from '@ksojecki/purpose-ui/theme-generator';

export const SCHEME_LABELS: Record<HarmonyScheme, string> = {
  monochromatic: 'Monochromatic',
  analogous: 'Analogous',
  complementary: 'Complementary',
  'split-complementary': 'Split complementary',
  triadic: 'Triadic',
  tetradic: 'Tetradic',
};

/** Hue offsets drawn on each diagram: primary first, then secondary and accent. */
const DIAGRAM_OFFSETS: Record<HarmonyScheme, readonly number[]> = {
  monochromatic: [0],
  analogous: [0, 30, -30],
  complementary: [0, 180],
  'split-complementary': [0, 150, 210],
  triadic: [0, 120, 240],
  tetradic: [0, 90, 180],
};

function point(offset: number, radius: number) {
  const angle = ((offset - 90) * Math.PI) / 180;
  return { x: 12 + radius * Math.cos(angle), y: 12 + radius * Math.sin(angle) };
}

/** A ring with a dot per seed hue and spokes from the centre. */
function HarmonyDiagram({ scheme }: { scheme: HarmonyScheme }) {
  const dots = DIAGRAM_OFFSETS[scheme].map((offset) => point(offset, 8));
  return (
    <svg aria-hidden="true" fill="none" height="24" viewBox="0 0 24 24" width="24">
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />
      {dots.map((dot, index) => (
        <g key={`${dot.x}-${dot.y}`}>
          <line stroke="currentColor" strokeWidth="1.5" x1="12" x2={dot.x} y1="12" y2={dot.y} />
          <circle cx={dot.x} cy={dot.y} fill="currentColor" r={index === 0 ? 3 : 2.25} />
        </g>
      ))}
    </svg>
  );
}

/** Six toggle buttons, one per scheme, each drawing its hue offsets. */
export function HarmonyPicker({
  config,
  onChange,
}: {
  config: ThemeConfigInput;
  onChange: (config: ThemeConfigInput) => void;
}) {
  const harmony = config.harmony;
  if (!harmony) {
    return null;
  }
  return (
    <fieldset className="flex flex-wrap gap-1">
      <legend className="sr-only">Harmony</legend>
      {HARMONY_SCHEMES.map((scheme) => (
        <IconButton
          aria-pressed={harmony.scheme === scheme}
          icon={<HarmonyDiagram scheme={scheme} />}
          key={scheme}
          label={SCHEME_LABELS[scheme]}
          onClick={() => onChange({ ...config, harmony: { ...harmony, scheme } })}
          tone={harmony.scheme === scheme ? 'primary' : undefined}
          type="button"
          variant={harmony.scheme === scheme ? 'soft' : undefined}
        />
      ))}
    </fieldset>
  );
}
