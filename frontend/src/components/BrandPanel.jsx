import { Crosshair } from "lucide-react";
import Brand from "./Brand";
import OperationsMap from "./OperationsMap";

export default function BrandPanel() {
  return (
    <aside className="order-2 flex flex-col bg-[radial-gradient(ellipse_at_19%_18%,#163341_0%,#102534_49%,#0d1f2d_100%)] px-[clamp(1.5rem,3.9vw,4.75rem)] py-[clamp(1.75rem,4.65vh,3.5rem)] text-white lg:order-1">
      <div className="hidden lg:block">
        <Brand light />
      </div>

      <div className="lg:mt-[clamp(1.75rem,4.8vh,3.25rem)]">
        <OperationsMap />
      </div>

      <div className="mt-[clamp(1.9rem,5.1vh,3.5rem)]">
        <p className="mb-3.5 flex items-center gap-2.5 font-mono text-[11px] font-medium tracking-[.17em] text-[#94dfc9] uppercase">
          <span className="h-px w-5 bg-[#80ddc1]" />
          Location intelligence
        </p>

        <h2 className="text-[clamp(1.85rem,2.92vw,3.25rem)] leading-[1.13] font-semibold tracking-[-.052em] text-[#f4fbfb]">
          <span className="block">Manage Every Location.</span>
          <span className="block text-[#8be7cb]">
            Coordinate Every Intervention.
          </span>
        </h2>

        <p className="mt-4 max-w-[31rem] text-[14px] leading-[1.75] text-[#b1c3ce] lg:text-[15px]">
          Visualize your sectors, manage sites, and coordinate field
          operations from one geospatial workspace.
        </p>
      </div>

      <div className="mt-auto pt-8">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-[#7899a3]/25 pt-4 font-mono text-[9px] font-medium tracking-[.085em] text-[#95afbb] sm:text-[10px]">
          <span className="flex items-center gap-2">
            <Crosshair size={14} className="text-[#84d8c0]" />
            37.7749° N / 122.4194° W
          </span>

          <span>WGS 84 / EPSG:4326</span>
        </div>
      </div>
    </aside>
  );
}