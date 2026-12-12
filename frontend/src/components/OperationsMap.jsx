import { MapPin, Crosshair, Layers } from "lucide-react";

export default function OperationsMap() {
  return (
    <div className="relative h-[230px] overflow-hidden rounded-2xl border border-[#54717d]/30 bg-[#142f3d]">
      {/* Map background */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute inset-0 bg-[linear-gradient(35deg,transparent_48%,#72959a_49%,transparent_50%),linear-gradient(145deg,transparent_48%,#72959a_49%,transparent_50%)] bg-[size:65px_65px]" />
      </div>

      {/* Map routes */}
      <svg
        viewBox="0 0 500 230"
        className="absolute inset-0 h-full w-full"
        fill="none"
      >
        <path
          d="M-20 160 C80 110 120 180 210 110 S360 50 520 90"
          stroke="#79e1bf"
          strokeWidth="2"
          strokeDasharray="6 6"
        />

        <path
          d="M40 20 C130 90 200 40 280 120 S400 180 500 150"
          stroke="#7195a2"
          strokeWidth="1.5"
        />

        <path
          d="M100 230 L180 0 M330 230 L390 0"
          stroke="#7195a2"
          strokeWidth="1"
        />
      </svg>

      {/* Location markers */}
      <div className="absolute top-[24%] left-[25%]">
        <MapPin className="text-[#79e1bf]" size={27} />
      </div>

      <div className="absolute top-[53%] left-[58%]">
        <MapPin className="text-[#79e1bf]" size={27} />
      </div>

      <div className="absolute top-[23%] right-[17%]">
        <MapPin className="text-[#f5c875]" size={27} />
      </div>

      {/* Map controls */}
      <div className="absolute top-3 right-3 flex gap-2">
        <span className="grid size-8 place-items-center rounded-lg border border-white/10 bg-[#193746]/90 text-[#b5d2d0]">
          <Layers size={16} />
        </span>
        <span className="grid size-8 place-items-center rounded-lg border border-white/10 bg-[#193746]/90 text-[#b5d2d0]">
          <Crosshair size={16} />
        </span>
      </div>

      {/* Map label */}
      <div className="absolute bottom-3 left-3 rounded-lg border border-white/10 bg-[#102b39]/90 px-3 py-2">
        <p className="font-mono text-[9px] tracking-wider text-[#91b7b6] uppercase">
          Operational coverage
        </p>
        <p className="mt-1 text-xs font-semibold text-[#e3f5ef]">
          Live geographic overview
        </p>
      </div>
    </div>
  );
}