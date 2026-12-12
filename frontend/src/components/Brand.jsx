import { MapPin } from "lucide-react";

export default function Brand({ light = false }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-[#79e1bf] text-[#103d3a] shadow-[inset_0_1px_0_#ffffff50]">
        <MapPin size={24} strokeWidth={1.85} />
      </span>

      <div>
        <div
          className={`text-[23px] leading-6 font-bold tracking-[-.055em] ${
            light ? "text-[#f2faf8]" : "text-[#142b33]"
          }`}
        >
          GeoAssist
        </div>

        <div
          className={`mt-1 font-mono text-[9px] leading-3 font-medium tracking-[.16em] uppercase ${
            light ? "text-[#9eb5c0]" : "text-[#526a70]"
          }`}
        >
          Field operations platform
        </div>
      </div>
    </div>
  );
}