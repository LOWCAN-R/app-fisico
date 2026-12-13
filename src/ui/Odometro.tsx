/** Cifra que rueda hasta su valor (como un contador mecánico). */
export function Odometro({ texto, className = "" }: { texto: string; className?: string }) {
  return (
    <span className={`odo ${className}`} aria-label={texto} role="img">
      {[...texto].map((c, i) =>
        /\d/.test(c) ? (
          <span key={i} className="d" style={{ ["--d" as string]: Number(c), animationDelay: `${i * 60}ms` }} aria-hidden>
            {Array.from({ length: 10 }, (_, n) => (
              <span key={n}>{n}</span>
            ))}
          </span>
        ) : (
          <span key={i} aria-hidden>
            {c}
          </span>
        ),
      )}
    </span>
  );
}
