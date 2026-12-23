/**
 * The stand of lit pines in the bottom corner, shown with the Christmas look on wider screens (styles/holiday.css).
 * Inline SVG, so no files and no network; each light flickers on its own clock.
 */
export function HolidayPines() {
  return (
    <svg className="holiday-pines" viewBox="0 0 240 170" aria-hidden="true" focusable="false">
      <rect x="49" y="150" width="6" height="10" fill="#4a3322" />
      <path d="M52 107L79 151Q52 145 25 151Z" fill="#163d2b" />
      <path
        d="M25 151Q52 145 79 151"
        fill="none"
        stroke="#eef4ff"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".85"
      />
      <path d="M52 90L73 129Q52 123 31 129Z" fill="#1c4c35" />
      <path
        d="M31 129Q52 123 73 129"
        fill="none"
        stroke="#eef4ff"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".85"
      />
      <path d="M52 74L67 108Q52 102 37 108Z" fill="#163d2b" />
      <path
        d="M37 108Q52 102 67 108"
        fill="none"
        stroke="#eef4ff"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".85"
      />
      <rect x="193" y="150" width="6" height="12" fill="#4a3322" />
      <path d="M196 98L228 152Q196 144 164 152Z" fill="#163d2b" />
      <path
        d="M164 152Q196 144 228 152"
        fill="none"
        stroke="#eef4ff"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".85"
      />
      <path d="M196 78L221 125Q196 117 171 125Z" fill="#1c4c35" />
      <path
        d="M171 125Q196 117 221 125"
        fill="none"
        stroke="#eef4ff"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".85"
      />
      <path d="M196 58L214 100Q196 92 178 100Z" fill="#163d2b" />
      <path
        d="M178 100Q196 92 214 100"
        fill="none"
        stroke="#eef4ff"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".85"
      />
      <rect x="125" y="148" width="6" height="18" fill="#4a3322" />
      <path d="M128 73L174 151Q128 140 82 151Z" fill="#1b4a33" />
      <path
        d="M82 151Q128 140 174 151"
        fill="none"
        stroke="#eef4ff"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".85"
      />
      <path d="M128 44L164 112Q128 102 92 112Z" fill="#22593e" />
      <path
        d="M92 112Q128 102 164 112"
        fill="none"
        stroke="#eef4ff"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".85"
      />
      <path d="M128 16L154 76Q128 66 102 76Z" fill="#1b4a33" />
      <path
        d="M102 76Q128 66 154 76"
        fill="none"
        stroke="#eef4ff"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".85"
      />
      <g className="tree-light" data-flicker="0" style={{ animationDuration: '2.1s', animationDelay: '0.0s' }}>
        <circle cx="114" cy="62" r="5" fill="#ff4d5e" opacity=".28" />
        <circle cx="114" cy="62" r="2.2" fill="#ff4d5e" />
      </g>
      <g className="tree-light" data-flicker="1" style={{ animationDuration: '3.99s', animationDelay: '-3.77s' }}>
        <circle cx="138" cy="78" r="5" fill="#ffd166" opacity=".28" />
        <circle cx="138" cy="78" r="2.2" fill="#ffd166" />
      </g>
      <g className="tree-light" data-flicker="2" style={{ animationDuration: '2.91s', animationDelay: '-2.61s' }}>
        <circle cx="108" cy="98" r="5" fill="#5ab8ff" opacity=".28" />
        <circle cx="108" cy="98" r="2.2" fill="#5ab8ff" />
      </g>
      <g className="tree-light" data-flicker="0" style={{ animationDuration: '4.8s', animationDelay: '-1.45s' }}>
        <circle cx="146" cy="110" r="5" fill="#ff4d5e" opacity=".28" />
        <circle cx="146" cy="110" r="2.2" fill="#ff4d5e" />
      </g>
      <g className="tree-light" data-flicker="1" style={{ animationDuration: '3.72s', animationDelay: '-0.29s' }}>
        <circle cx="122" cy="120" r="5" fill="#3ddc84" opacity=".28" />
        <circle cx="122" cy="120" r="2.2" fill="#3ddc84" />
      </g>
      <g className="tree-light" data-flicker="2" style={{ animationDuration: '2.64s', animationDelay: '-4.06s' }}>
        <circle cx="96" cy="138" r="5" fill="#ffd166" opacity=".28" />
        <circle cx="96" cy="138" r="2.2" fill="#ffd166" />
      </g>
      <g className="tree-light" data-flicker="0" style={{ animationDuration: '4.53s', animationDelay: '-2.9s' }}>
        <circle cx="152" cy="140" r="5" fill="#5ab8ff" opacity=".28" />
        <circle cx="152" cy="140" r="2.2" fill="#5ab8ff" />
      </g>
      <g className="tree-light" data-flicker="1" style={{ animationDuration: '3.45s', animationDelay: '-1.74s' }}>
        <circle cx="128" cy="146" r="5" fill="#ff4d5e" opacity=".28" />
        <circle cx="128" cy="146" r="2.2" fill="#ff4d5e" />
      </g>
      <g className="tree-light" data-flicker="2" style={{ animationDuration: '2.37s', animationDelay: '-0.58s' }}>
        <circle cx="40" cy="126" r="5" fill="#ffd166" opacity=".28" />
        <circle cx="40" cy="126" r="2.2" fill="#ffd166" />
      </g>
      <g className="tree-light" data-flicker="0" style={{ animationDuration: '4.26s', animationDelay: '-4.35s' }}>
        <circle cx="64" cy="142" r="5" fill="#ff4d5e" opacity=".28" />
        <circle cx="64" cy="142" r="2.2" fill="#ff4d5e" />
      </g>
      <g className="tree-light" data-flicker="1" style={{ animationDuration: '3.18s', animationDelay: '-3.19s' }}>
        <circle cx="184" cy="112" r="5" fill="#5ab8ff" opacity=".28" />
        <circle cx="184" cy="112" r="2.2" fill="#5ab8ff" />
      </g>
      <g className="tree-light" data-flicker="2" style={{ animationDuration: '2.1s', animationDelay: '-2.03s' }}>
        <circle cx="208" cy="134" r="5" fill="#ffd166" opacity=".28" />
        <circle cx="208" cy="134" r="2.2" fill="#ffd166" />
      </g>
      <g className="tree-light" data-flicker="0" style={{ animationDuration: '3.99s', animationDelay: '-0.87s' }}>
        <circle cx="188" cy="146" r="5" fill="#3ddc84" opacity=".28" />
        <circle cx="188" cy="146" r="2.2" fill="#3ddc84" />
      </g>
      <path d="M128 6l4 9 10 1-7.500 7 2 10-8.500-5-8.500 5 2-10-7.500-7 10-1z" fill="#ffd166" />
      <path d="M0 170Q30 148 70 160T140 158T200 156T240 160V170Z" fill="#eef4ff" opacity=".92" />
    </svg>
  );
}
