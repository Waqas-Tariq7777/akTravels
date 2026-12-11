import React from 'react';
import { motion } from 'framer-motion';

export default function AnimatedFlightRadar() {
  return (
    <div 
      className="relative w-full h-full min-h-[260px] rounded-3xl bg-gradient-to-br from-sky-50/60 via-white/80 to-blue-50/50 border border-sky-100/90 shadow-lg shadow-sky-500/5 backdrop-blur-md overflow-hidden p-4 pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Ambient Radial Sky-Blue Glows */}
      <div className="absolute top-0 right-0 w-56 h-56 bg-sky-400/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* Radar Header Bar */}
      <div className="relative z-10 flex items-center justify-between pb-2 mb-1 border-b border-sky-100/80">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          <span className="text-[11px] font-black uppercase tracking-wider text-slate-700">
            Active Airspace
          </span>
        </div>
        <span className="text-[10px] font-bold text-sky-600 bg-sky-100/70 px-2 py-0.5 rounded-full border border-sky-200/60">
          Live Flight Network
        </span>
      </div>

      {/* Main SVG Airspace with Realistic Flight Paths & Airplanes */}
      <svg
        className="w-full h-[calc(100%-34px)] overflow-visible"
        viewBox="0 0 500 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Gradients */}
          <linearGradient id="corridorGrad1" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#0284c7" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.15" />
          </linearGradient>

          <linearGradient id="corridorGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#2563eb" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.15" />
          </linearGradient>

          <linearGradient id="corridorGrad3" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#0284c7" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#60a5fa" stopOpacity="0.1" />
          </linearGradient>

          {/* Airplane 1: Modern Jet (Passenger airliner top-down silhouette) */}
          <g id="jetPlane1">
            {/* Contrail trail behind jet */}
            <line x1="-30" y1="0" x2="-8" y2="0" stroke="#38bdf8" strokeWidth="2.5" strokeOpacity="0.6" strokeLinecap="round" />
            <line x1="-45" y1="0" x2="-30" y2="0" stroke="#38bdf8" strokeWidth="1.5" strokeOpacity="0.3" strokeLinecap="round" />
            {/* Airplane Body */}
            <path
              d="M 16 0 L 6 -3 L -4 -16 L -7 -16 L -5 -3 L -16 -4 L -18 -8 L -20 -8 L -19 0 L -20 8 L -18 8 L -16 4 L -5 3 L -7 16 L -4 16 L 6 3 Z"
              fill="#0369a1"
            />
            {/* Nose cockpit highlight */}
            <circle cx="12" cy="0" r="1.5" fill="#bae6fd" />
            {/* Navigation Strobe Beacon */}
            <circle cx="0" cy="0" r="2" fill="#ef4444" />
            <circle cx="0" cy="0" r="4" fill="#ef4444" opacity="0.4" />
            {/* Flight Callout Tag */}
            <g transform="translate(18, -14)">
              <rect x="0" y="0" width="62" height="15" rx="4" fill="#ffffff" stroke="#bae6fd" strokeWidth="1" filter="drop-shadow(0px 2px 4px rgba(0,0,0,0.08))" />
              <text x="31" y="11" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#0369a1" fontFamily="sans-serif">
                PK-713 • 38k
              </text>
            </g>
          </g>

          {/* Airplane 2: Second Jet */}
          <g id="jetPlane2">
            <line x1="-30" y1="0" x2="-8" y2="0" stroke="#60a5fa" strokeWidth="2.5" strokeOpacity="0.6" strokeLinecap="round" />
            <line x1="-45" y1="0" x2="-30" y2="0" stroke="#60a5fa" strokeWidth="1.5" strokeOpacity="0.3" strokeLinecap="round" />
            <path
              d="M 15 0 L 5 -3 L -4 -15 L -7 -15 L -5 -3 L -15 -4 L -17 -8 L -19 -8 L -18 0 L -19 8 L -17 8 L -15 4 L -5 3 L -7 15 L -4 15 L 5 3 Z"
              fill="#2563eb"
            />
            <circle cx="11" cy="0" r="1.5" fill="#dbeafe" />
            <circle cx="0" cy="0" r="2" fill="#10b981" />
            <circle cx="0" cy="0" r="4" fill="#10b981" opacity="0.4" />
            <g transform="translate(16, -14)">
              <rect x="0" y="0" width="62" height="15" rx="4" fill="#ffffff" stroke="#bfdbfe" strokeWidth="1" filter="drop-shadow(0px 2px 4px rgba(0,0,0,0.08))" />
              <text x="31" y="11" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#1d4ed8" fontFamily="sans-serif">
                SV-824 • 36k
              </text>
            </g>
          </g>

          {/* Airplane 3: Third Regional Jet */}
          <g id="jetPlane3">
            <line x1="-25" y1="0" x2="-7" y2="0" stroke="#0ea5e9" strokeWidth="2" strokeOpacity="0.5" strokeLinecap="round" />
            <path
              d="M 13 0 L 4 -2.5 L -3 -12 L -6 -12 L -4 -2.5 L -13 -3.5 L -15 -7 L -17 -7 L -16 0 L -17 7 L -15 7 L -13 3.5 L -4 2.5 L -6 12 L -3 12 L 4 2.5 Z"
              fill="#0284c7"
            />
            <circle cx="9" cy="0" r="1.2" fill="#e0f2fe" />
            <circle cx="0" cy="0" r="1.8" fill="#f59e0b" />
            <g transform="translate(15, -14)">
              <rect x="0" y="0" width="62" height="15" rx="4" fill="#ffffff" stroke="#bae6fd" strokeWidth="1" filter="drop-shadow(0px 2px 4px rgba(0,0,0,0.08))" />
              <text x="31" y="11" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#0284c7" fontFamily="sans-serif">
                PA-210 • 32k
              </text>
            </g>
          </g>
        </defs>

        {/* Radar Background Circular Range Rings */}
        <circle cx="250" cy="120" r="110" stroke="#e0f2fe" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
        <circle cx="250" cy="120" r="60" stroke="#e0f2fe" strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />

        {/* Airport Hub Waypoints */}
        {/* Hub 1: ISB */}
        <g transform="translate(60, 185)">
          <circle cx="0" cy="0" r="12" fill="#0284c7" opacity="0.08" className="animate-ping" />
          <circle cx="0" cy="0" r="4.5" fill="#0284c7" />
          <circle cx="0" cy="0" r="2" fill="#ffffff" />
          <text x="0" y="16" textAnchor="middle" fontSize="9" fontWeight="900" fill="#0369a1" letterSpacing="0.5">
            ISB
          </text>
        </g>

        {/* Hub 2: DXB */}
        <g transform="translate(260, 115)">
          <circle cx="0" cy="0" r="12" fill="#0284c7" opacity="0.08" className="animate-ping" />
          <circle cx="0" cy="0" r="4.5" fill="#0ea5e9" />
          <circle cx="0" cy="0" r="2" fill="#ffffff" />
          <text x="0" y="16" textAnchor="middle" fontSize="9" fontWeight="900" fill="#0284c7" letterSpacing="0.5">
            DXB
          </text>
        </g>

        {/* Hub 3: JED */}
        <g transform="translate(440, 50)">
          <circle cx="0" cy="0" r="12" fill="#2563eb" opacity="0.08" className="animate-ping" />
          <circle cx="0" cy="0" r="4.5" fill="#2563eb" />
          <circle cx="0" cy="0" r="2" fill="#ffffff" />
          <text x="0" y="16" textAnchor="middle" fontSize="9" fontWeight="900" fill="#1d4ed8" letterSpacing="0.5">
            JED
          </text>
        </g>

        {/* Hub 4: MED */}
        <g transform="translate(420, 195)">
          <circle cx="0" cy="0" r="4" fill="#0284c7" />
          <circle cx="0" cy="0" r="1.8" fill="#ffffff" />
          <text x="0" y="15" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#0369a1">
            MED
          </text>
        </g>

        {/* Flight Path 1: Lower-Left to Upper-Right (Transcontinental Arc) */}
        <path
          id="flightPath1"
          d="M -40 220 C 80 195, 230 115, 540 35"
          fill="none"
          stroke="url(#corridorGrad1)"
          strokeWidth="1.8"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />

        {/* Flight Path 2: Upper-Left through Center to Lower-Right (Sweeping Curve) */}
        <path
          id="flightPath2"
          d="M -40 45 C 130 35, 260 170, 540 215"
          fill="none"
          stroke="url(#corridorGrad2)"
          strokeWidth="1.8"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />

        {/* Flight Path 3: Mid-Altitude Dynamic Arc */}
        <path
          id="flightPath3"
          d="M -40 145 C 150 85, 310 205, 540 115"
          fill="none"
          stroke="url(#corridorGrad3)"
          strokeWidth="1.5"
          strokeDasharray="5 5"
          strokeLinecap="round"
        />

        {/* ---------------- LIVE ANIMATED AIRPLANES ---------------- */}

        {/* Airplane 1 moving along flightPath1 */}
        <use href="#jetPlane1">
          <animateMotion
            dur="14s"
            repeatCount="indefinite"
            rotate="auto"
            path="M -40 220 C 80 195, 230 115, 540 35"
          />
        </use>

        {/* Airplane 2 moving along flightPath2 */}
        <use href="#jetPlane2">
          <animateMotion
            dur="18s"
            repeatCount="indefinite"
            rotate="auto"
            begin="-8s"
            path="M -40 45 C 130 35, 260 170, 540 215"
          />
        </use>

        {/* Airplane 3 moving along flightPath3 */}
        <use href="#jetPlane3">
          <animateMotion
            dur="16s"
            repeatCount="indefinite"
            rotate="auto"
            begin="-12s"
            path="M -40 145 C 150 85, 310 205, 540 115"
          />
        </use>
      </svg>
    </div>
  );
}
