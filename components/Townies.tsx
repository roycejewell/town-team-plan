/* eslint-disable @next/next/no-img-element */
import { townieSrc } from "@/lib/data";

const LABEL_COLORS = ["#b1120b", "#2e518d", "#6e4b0f", "#95154b", "#3d6b40", "#5b3f7a"];

/** A row of Townies standing on a shared ground line, with hand-written names. */
export function TownieLineup({
  names,
  height = 180,
  labels = true,
  className = "",
}: { names: string[]; height?: number; labels?: boolean; className?: string }) {
  return (
    <div className={`flex items-end justify-center ${className}`} aria-hidden>
      {names.map((n, i) => (
        <figure
          key={`${n}-${i}`}
          className="animate-pop relative -mx-1 flex flex-col items-center"
          style={{ animationDelay: `${i * 70}ms` }}
        >
          {labels && (
            <figcaption className="font-hand mb-1 text-lg leading-none" style={{ color: LABEL_COLORS[i % LABEL_COLORS.length] }}>
              {n}
            </figcaption>
          )}
          <img src={townieSrc(n)} alt="" style={{ height }} className="w-auto object-contain object-bottom" loading="lazy" />
        </figure>
      ))}
    </div>
  );
}

export function TownieAvatar({ name, size = 48, className = "" }: { name: string; size?: number; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-end justify-center overflow-hidden rounded-full border border-line bg-butter ${className}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <img src={townieSrc(name)} alt="" className="h-[115%] w-auto max-w-none object-cover object-top translate-y-[12%]" />
    </span>
  );
}
