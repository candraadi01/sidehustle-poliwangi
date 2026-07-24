import Image from "next/image";

const SIZE_CLASSES = {
  xs: "h-7 w-7 text-[10px]",
  sm: "h-9 w-9 text-xs",
  md: "h-12 w-12 text-sm",
  lg: "h-20 w-20 text-xl",
  xl: "h-28 w-28 text-2xl",
} as const;

export default function ProfileAvatar({
  src,
  name,
  size = "sm",
  className = "",
}: {
  src?: string | null;
  name: string;
  size?: keyof typeof SIZE_CLASSES;
  className?: string;
  profileId?: string;
}) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const isInlineSource = Boolean(src?.startsWith("data:") || src?.startsWith("blob:"));

  return (
    <span
      className={`relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full border-2 border-white bg-blue-100 font-black text-blue-700 shadow-sm ${SIZE_CLASSES[size]} ${className}`}
      aria-label={`Foto profil ${name}`}
    >
      {src ? (
        <Image
          src={src}
          alt={`Foto profil ${name}`}
          fill
          sizes="112px"
          className="object-cover"
          unoptimized={isInlineSource}
        />
      ) : (
        initials || "SH"
      )}
    </span>
  );
}
