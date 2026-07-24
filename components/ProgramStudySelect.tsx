import type { SelectHTMLAttributes } from "react";
import { POLIWANGI_PROGRAM_STUDY_GROUPS } from "@/lib/poliwangi-programs";
import { cn } from "@/lib/utils";

type Props = Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> & {
  showPlaceholder?: boolean;
};

export default function ProgramStudySelect({
  className,
  showPlaceholder = true,
  ...props
}: Props) {
  return (
    <div className="relative">
      <select
        {...props}
        className={cn(
          "flex h-12 w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 pr-11 text-sm text-slate-950 shadow-sm outline-none transition",
          "hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15",
          "disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500",
          className,
        )}
      >
        {showPlaceholder && (
          <option value="" disabled>
            Pilih program studi
          </option>
        )}
        {POLIWANGI_PROGRAM_STUDY_GROUPS.map((group) => (
          <optgroup key={group.faculty} label={group.faculty}>
            {group.programs.map((program) => (
              <option key={program.value} value={program.value}>
                {program.label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 fill-none stroke-slate-500"
        strokeWidth="2"
      >
        <path d="m7 10 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
