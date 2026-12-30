import { useEffect, useRef } from "react"
import { PersonAvatar } from "../dashboard/PersonAvatar"

interface ProfileSavedDialogProps {
  name: string
  onClose: () => void
}

export function ProfileSavedDialog({ name, onClose }: ProfileSavedDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby="profile-saved-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/40 backdrop:backdrop-blur-[2px]"
    >
      <div className="p-6">
        <div className="flex items-center gap-3">
          <PersonAvatar name={name} size="md" />
          <div className="min-w-0">
            <h2 id="profile-saved-title" className="text-base font-semibold text-slate-900">
              Profile saved
            </h2>
            <p className="truncate text-sm text-slate-500">Your name is now {name}.</p>
          </div>
        </div>
        <p className="mt-4 text-sm text-slate-600">
          Your dashboard greeting and avatar have been updated to match.
        </p>
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-rose-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 focus-visible:ring-offset-2"
          >
            Done
          </button>
        </div>
      </div>
    </dialog>
  )
}
