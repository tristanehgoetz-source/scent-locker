import { useRef, useState } from "react";
import type { P } from "./model";
import inventory from "./photos.json" with { type: "json" };

// No brand-wide or fuzzy matches. A personal edit may repurpose an existing ID.
export function matchPhoto(p: P) {
  const entry = inventory[p.id as keyof typeof inventory];
  return entry &&
    p.brand === entry.brand &&
    p.name === entry.name &&
    p.type === entry.type
    ? entry
    : undefined;
}
export const photoCount = Object.keys(inventory).length;

type PhotoProps = {
  p: P;
  personal?: string;
  hero?: boolean;
  thumbnail?: boolean;
};
function Neutral({ p }: PhotoProps) {
  return (
    <div
      className="art neutral"
      data-edition={p.id}
      role="img"
      aria-label="No bottle photo available"
    >
      <svg
        viewBox="0 0 120 120"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      >
        <circle cx="60" cy="60" r="54" opacity=".22" />
        <circle cx="60" cy="60" r="50" opacity=".14" />
        <path
          d="M60 19l2 4-2 4-2-4zM60 93l2 4-2 4-2-4z"
          fill="currentColor"
          stroke="none"
        />
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M41 84Q58 66 69 50M65 55Q62 41 80 34Q79 49 65 55ZM59 62Q44 59 50 41Q61 49 59 62ZM54 68Q69 53 84 59Q73 72 54 68ZM48 76Q34 75 32 57Q46 59 48 76ZM47 77Q66 71 74 82Q58 88 47 77Z" />
        </g>
      </svg>
    </div>
  );
}
export function Photo(props: PhotoProps) {
  const { p, personal, thumbnail } = props;
  const entry = matchPhoto(p);
  if (!personal && !entry) return <Neutral p={p} />;
  const base = "./photos/" + p.id;
  const src = personal || base + (thumbnail ? "-sm" : "") + ".webp";
  const alternate = !personal && !thumbnail ? base + "-sm.webp" : undefined;
  return (
    <LoadedPhoto
      {...props}
      key={src}
      src={src}
      alternate={alternate}
      style={personal ? "contain" : entry!.style}
    />
  );
}
function LoadedPhoto({
  p,
  hero,
  src,
  alternate,
  style,
}: PhotoProps & { src: string; alternate?: string; style: string }) {
  const [path, setPath] = useState(src);
  const [ready, setReady] = useState(false);
  if (!path) return <Neutral p={p} />;
  return (
    <div className={"art photograph " + style}>
      <img
        loading={hero ? "eager" : "lazy"}
        fetchPriority={hero ? "high" : "auto"}
        decoding="async"
        alt={p.brand + " " + p.name + " " + p.type + " bottle"}
        src={path}
        className={ready ? "loaded" : ""}
        onLoad={() => setReady(true)}
        onError={() => setPath(path === src && alternate ? alternate : "")}
      />
    </div>
  );
}

// Render the user's local file into a bounded raster. Never persist the original,
// camera metadata, a remote URL or executable image content.
async function optimize(file: File) {
  if (
    file.size > 24 * 1024 * 1024 ||
    !/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type)
  )
    throw Error();
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(
      1,
      800 / Math.max(img.naturalWidth, img.naturalHeight),
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error();
    ctx.fillStyle = "#11251d";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.85, 0.68, 0.5]) {
      const output = canvas.toDataURL("image/jpeg", quality);
      if (
        output.startsWith("data:image/jpeg;base64,") &&
        output.length < 600000
      )
        return output;
    }
    throw Error();
  } finally {
    URL.revokeObjectURL(url);
  }
}
export function PersonalPhoto({
  photo,
  change,
  busy,
  setBusy,
}: {
  photo?: string;
  change: (photo?: string) => void;
  busy: boolean;
  setBusy: (value: boolean) => void;
}) {
  const [error, setError] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  return (
    <details>
      <summary>Bottle photo{photo ? " · Personal" : ""}</summary>
      <p>
        Choose a photo you own of this exact edition. A compressed copy stays on
        this device and in your backups.
      </p>
      {photo && (
        <div className="row">
          <img
            width="90"
            height="90"
            style={{ objectFit: "contain" }}
            src={photo}
            alt="Your bottle photo"
          />
          <button
            type="button"
            className="danger"
            disabled={busy}
            onClick={() => {
              if (confirm("Remove your photo when you save this fragrance?")) {
                change(undefined);
                if (file.current) file.current.value = "";
                setError(false);
              }
            }}
          >
            Remove photo
          </button>
        </div>
      )}
      <label>
        {photo ? "Replace photo" : "Add photo"}
        <input
          ref={file}
          type="file"
          disabled={busy}
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
          onChange={async (e) => {
            const input = e.currentTarget,
              image = input.files?.[0];
            if (!image) return;
            setBusy(true);
            setError(false);
            try {
              change(await optimize(image));
            } catch {
              input.value = "";
              setError(true);
            } finally {
              setBusy(false);
            }
          }}
        />
      </label>
      {busy && <p role="status">Preparing photo…</p>}
      {error && (
        <p role="alert">
          Unable to read this photo. Try a JPEG, PNG or WebP up to 24 MB.
        </p>
      )}
    </details>
  );
}
