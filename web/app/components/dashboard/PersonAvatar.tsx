const sizes = {
  sm: "h-8 w-8 text-xs",
  md: "h-9 w-9 text-sm",
  lg: "h-12 w-12 text-lg",
  xl: "h-20 w-20 text-2xl",
} as const

interface PersonAvatarProps {
  name: string
  size?: keyof typeof sizes
  className?: string
}

export function PersonAvatar({ name, size = "md", className = "" }: PersonAvatarProps) {
  const initial = name.trim().charAt(0).toUpperCase() || "?"

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-rose-100 font-semibold text-rose-700 ${sizes[size]} ${className}`}
    >
      {initial}
    </span>
  )
}
