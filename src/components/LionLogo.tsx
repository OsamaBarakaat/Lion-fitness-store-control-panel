import React from "react";

export function LionLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl ring-2 ring-[#D9FF00]/80 shadow-[0_0_20px_rgba(217,255,0,0.2)] bg-[#D9FF00]">
        <img
          src="/images/logo.jpg"
          alt="Lion Fitness Store Logo"
          className="h-full w-full object-cover"
        />
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-[15px] font-black tracking-wide text-white uppercase whitespace-nowrap">
            LION <span className="text-[#D9FF00]">FITNESS</span>
          </span>
          <span className="text-[9px] font-bold tracking-[0.18em] text-[#D9FF00]/85 uppercase mt-1 whitespace-nowrap">
            EAT. TRAIN. ROAR.
          </span>
        </div>
      )}
    </div>
  );
}
