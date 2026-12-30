import type { LoanDirection } from "../../types/entry.types"

export type Filter = "all" | LoanDirection

const tabs: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "lent", label: "Owes you" },
  { value: "borrowed", label: "You owe" },
]

interface FilterTabsProps {
  active: Filter
  onChange: (filter: Filter) => void
}

export function FilterTabs({ active, onChange }: FilterTabsProps) {
  return (
    <div className="flex gap-2">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          aria-pressed={active === tab.value}
          onClick={() => onChange(tab.value)}
          className={`rounded-full px-4 py-1 text-sm ${active === tab.value ? "bg-rose-500 text-white" : "border border-slate-300 text-black"}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
