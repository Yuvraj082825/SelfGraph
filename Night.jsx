import React from "react";
export default function Night() {
  return (
    <svg
      className="night"
      viewBox="0 0 400 144"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#182865" />
          <stop offset=".55" stopColor="#526dd2" />
          <stop offset="1" stopColor="#d1aeed" />
        </linearGradient>
        <radialGradient id="glow">
          <stop stopColor="#dcefff" stopOpacity=".42" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <path
          id="fir"
          d="M0 0L-4 13 -2 12 -7 22 -4 21 -10 31 -6 29 -13 42 -1 39 -1 46 1 46 1 39 13 42 6 29 10 31 4 21 7 22 2 12 4 13Z"
        />
      </defs>
      <rect width="400" height="144" fill="url(#sky)" />
      {Array.from({ length: 90 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 149) % 400}
          cy={(i * i * 13) % 103}
          r={(i % 4) * 0.23 + 0.3}
          fill="white"
          opacity={0.35 + (i % 5) * 0.14}
        />
      ))}
      <circle cx="273" cy="52" r="65" fill="url(#glow)" />
      <path fill="#fffbea" d="M282 32a22 22 0 1 0 12 31 22 22 0 0 1-12-31" />
      <path
        stroke="white"
        opacity=".7"
        d="M83 56l40-19m31 39 23-11M324 34h7m-3.5-3.5v7M196 28h6m-3-3v6"
      />
      <path
        fill="#7887df"
        d="M0 95L50 72 93 96 121 84 144 90 184 74 233 99 267 90 303 95 353 67 400 94V144H0"
      />
      <path
        fill="#495cc0"
        d="M0 68L38 81 78 96 123 89 171 109 235 96 260 107 320 87 351 91 400 62V144H0"
      />
      <path fill="#293e91" d="M0 79Q100 93 210 127Q310 100 400 73V144H0" />
      {[0, 1].map((k) => (
        <g key={k} fill={k ? "#101e51" : "#1f3275"}>
          <path
            d={
              k
                ? "M0 100Q105 145 220 139T400 90V150H0"
                : "M0 95Q190 166 400 90V150H0"
            }
          />
          {Array.from({ length: 105 }, (_, i) => {
            const x = i * 4,
              d = Math.abs(x - 205) / 205,
              s =
                (((i * 47) % 31) / 31 + 0.2) * d * d * (k ? 1.35 : 0.9) + 0.12;
            return (
              <use
                key={i}
                href="#fir"
                transform={
                  "translate(" +
                  x +
                  " " +
                  (145 - d * d * 41 - 40 * s + k * 8) +
                  ") scale(" +
                  s +
                  ")"
                }
              />
            );
          })}
        </g>
      ))}
    </svg>
  );
}
