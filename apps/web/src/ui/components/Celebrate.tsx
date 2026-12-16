// ADR-0081 celebration confetti for reward moments outside a lesson: the same CSS confetti as the finish screen
// (`.confetti` in base.css — hidden under reduced motion and focus mode), deterministic layout, decorative only.
const COLOURS = ['var(--c-primary)', 'var(--c-accent)', 'var(--c-ornament-2)', 'var(--c-ok)', 'var(--c-ornament)'];

export function CelebrateConfetti({ pieces = 24 }: { pieces?: number }) {
  return (
    <div className="confetti" aria-hidden="true" data-testid="celebrate-confetti">
      {Array.from({ length: pieces }, (_, k) => {
        const style = {
          left: `${(k * 41) % 100}%`,
          animationDelay: `${(k % 6) * 110}ms`,
          ['--c' as string]: COLOURS[k % COLOURS.length],
          ['--dx' as string]: `${((k * 47) % 120) - 60}px`,
          ['--rot' as string]: `${360 + ((k * 89) % 360)}deg`,
        };
        return <i key={k} style={style} />;
      })}
    </div>
  );
}
