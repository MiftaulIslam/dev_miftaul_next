"use client";

/** A list whose cards pop up a picture (`.peek`). Before one shows, it picks the side with room for it. */
export default function PeekList({ className, children }: { className?: string; children: React.ReactNode }) {
  const place = (event: React.SyntheticEvent) => {
    const host = (event.target as Element).closest<HTMLElement>(".peek-host");
    const peek = host?.querySelector<HTMLElement>(".peek");
    if (host && peek) host.toggleAttribute("data-below", host.getBoundingClientRect().top < peek.offsetHeight);
  };
  return (
    <ul
      className={className}
      onMouseOver={place}
      onFocus={place}
      // The picture leans a little toward the cursor.
      onMouseMove={(event) => {
        const host = (event.target as Element).closest<HTMLElement>(".peek-host");
        if (!host) return;
        const box = host.getBoundingClientRect();
        host.style.setProperty("--drift", `${((event.clientX - box.left) / box.width - 0.5) * 40}px`);
      }}
    >
      {children}
    </ul>
  );
}
