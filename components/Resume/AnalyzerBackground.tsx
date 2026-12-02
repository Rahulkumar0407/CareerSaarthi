export default function AnalyzerBackground() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      <svg
        className="h-full w-full text-contour opacity-50"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <g stroke="currentColor" strokeWidth="1">
          <path d="M-40 120C160 60 300 150 430 130S720 40 900 90s220 90 360 40" />
          <path d="M-40 180C170 115 310 205 445 185S735 95 915 145s215 85 355 35" />
          <path d="M-40 240C180 170 320 260 460 240S750 150 930 200s210 80 350 30" />
          <path d="M-40 300C190 225 330 315 475 295S765 205 945 255s205 75 345 25" />
          <path d="M-40 360C200 280 340 370 490 350S780 260 960 310s200 70 340 20" />
          <path d="M-40 420C210 335 350 425 505 405S795 315 975 365s195 65 335 15" />
          <path d="M-40 480C220 390 360 480 520 460S810 370 990 420s190 60 330 10" />
          <path d="M-40 540C230 445 370 535 535 515S825 425 1005 475s185 55 325 5" />
          <path d="M-40 600C240 500 380 590 550 570S840 480 1020 530s180 50 320 0" />
          <path d="M-40 660C250 555 390 645 565 625S855 535 1035 585s175 45 315 -5" />
          <path d="M-40 720C260 610 400 700 580 680S870 590 1050 640s170 40 310 -10" />
          <path d="M-40 780C270 665 410 755 595 735S885 645 1065 695s165 35 305 -15" />
        </g>
        <g
          className="stroke-primary"
          strokeWidth="1.5"
          strokeDasharray="6 10"
          opacity="0.45"
        >
          <path d="M120 690C260 620 320 520 470 470S740 420 860 320s180 -170 260 -230" />
        </g>
        <g className="fill-primary" opacity="0.6">
          <circle cx="120" cy="690" r="3" />
          <circle cx="470" cy="470" r="3" />
          <circle cx="860" cy="320" r="3" />
          <circle cx="1120" cy="90" r="3" />
        </g>
      </svg>
    </div>
  );
}
