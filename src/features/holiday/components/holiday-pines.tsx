/**
 * The stand of lit fir trees in the bottom corner, shown with the Christmas look on wider screens (styles/holiday.css).
 * Inline SVG, so no files and no network; each light flickers on its own clock.
 */
export function HolidayPines() {
  return (
    <svg className="holiday-pines" viewBox="0 0 240 190" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="pine-near" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2f7a4d" />
          <stop offset="1" stopColor="#123524" />
        </linearGradient>
        <linearGradient id="pine-far" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#255f40" />
          <stop offset="1" stopColor="#0f2a1d" />
        </linearGradient>
      </defs>
      <rect x="43.3" y="166.5" width="5.4" height="13.4" fill="#4a3322" />
      <path
        d="M46 137.7C39.9 150.9 27.3 161.1 12 167L18.8 162.4L25.6 167.5L32.4 163.8L39.2 169.7L46 162.9L52.8 168.4L59.6 163L66.4 169.4L73.2 161.4L80 167C64.7 161.1 52.1 150.9 46 137.7Z"
        fill="url(#pine-far)"
      />
      <path
        d="M32.9 154l-3.4 3.2M52.7 151.8l3.1 2.5M57.1 151.4l4.3 3.8M29.9 158.9l-3.3 3M56.8 152.4l3.4 2.3M31.4 161.6l-4.8 2.9M40.8 158.1l-3.7 2.4M54.1 151.4l3.1 3.6M58.1 153.6l4.7 3.5M49 160.9l4.3 2.2M56.3 157.1l3 3.8"
        stroke="#5f9c6c"
        strokeWidth=".9"
        strokeLinecap="round"
        opacity=".55"
        fill="none"
      />
      <path
        d="M21.7 166q3.9 -3.1 7.8 0q-3.9 1.8 -7.8 0ZM35.2 168.2q4 -3.2 7.9 0q-4 1.8 -7.9 0ZM63.3 166.9q3.1 -2.5 6.1 0q-3.1 1.4 -6.1 0ZM75.2 164.5q4.8 -3.8 9.6 0q-4.8 2.2 -9.6 0Z"
        fill="#f4f8ff"
        opacity=".92"
      />
      <path
        d="M46 119.2C40.9 131.4 30.4 141 17.6 146.4L23.3 143.3L29 148.7L34.6 143.1L40.3 149.1L46 144.2L51.7 149.1L57.4 142.9L63 147L68.7 139.7L74.4 146.4C61.6 141 51.1 131.4 46 119.2Z"
        fill="url(#pine-far)"
      />
      <path
        d="M48.3 135.6l3.3 2.2M52 132.2l4.4 2.7M51.2 139.6l4.7 3.9M58.2 136.3l4.9 3.2M45.7 142l-3.4 2.5M34.8 142l-2.7 3.6M45.5 140.7l-4.6 2.1M41.3 134.5l-3.5 2.3M42.9 132.3l-4.7 4"
        stroke="#5f9c6c"
        strokeWidth=".9"
        strokeLinecap="round"
        opacity=".55"
        fill="none"
      />
      <path
        d="M13.4 144.9q4.2 -3.4 8.4 0q-4.2 1.9 -8.4 0ZM23.6 147.2q5.4 -4.3 10.8 0q-5.4 2.4 -10.8 0ZM35.5 147.6q4.8 -3.9 9.6 0q-4.8 2.2 -9.6 0ZM48.1 146.6q3.5 -2.8 7.1 0q-3.5 1.6 -7.1 0Z"
        fill="#f4f8ff"
        opacity=".92"
      />
      <path
        d="M46 100.6C41.9 112 33.5 120.9 23.2 125.9L27.8 122.5L32.3 128.5L36.9 123.4L41.4 128.3L46 124.2L50.6 129L55.1 120.6L59.7 128L64.2 121.8L68.8 125.9C58.5 120.9 50.1 112 46 100.6Z"
        fill="url(#pine-far)"
      />
      <path
        d="M49.2 118.5l4.6 3.2M44.3 114.8l-4.9 3.8M39.4 113.4l-2.7 2.1M38.6 116.9l-4.7 3.3M46.6 113.4l3.3 3M40.2 114.4l-3 2.8M47.2 119.7l2.6 3.4"
        stroke="#5f9c6c"
        strokeWidth=".9"
        strokeLinecap="round"
        opacity=".55"
        fill="none"
      />
      <path
        d="M46.4 126.5q4.2 -3.3 8.3 0q-4.2 1.9 -8.3 0ZM54.8 125.5q4.9 -3.9 9.8 0q-4.9 2.2 -9.8 0ZM64 123.4q4.8 -3.8 9.6 0q-4.8 2.2 -9.6 0Z"
        fill="#f4f8ff"
        opacity=".92"
      />
      <path
        d="M46 82C42.9 92.5 36.6 100.7 28.8 105.4L32.3 102L35.7 106.6L39.1 102.8L42.6 108.9L46 102.1L49.4 107.7L52.9 102.6L56.3 108.3L59.7 99.6L63.2 105.4C55.4 100.7 49.1 92.5 46 82Z"
        fill="url(#pine-far)"
      />
      <path
        d="M49.7 97.5l4.9 2.6M46.5 99.4l3.9 2.1M55.1 100.6l3.4 2.6M37.8 102.3l-2.7 2.1M51 100.6l3.6 3.2"
        stroke="#5f9c6c"
        strokeWidth=".9"
        strokeLinecap="round"
        opacity=".55"
        fill="none"
      />
      <path
        d="M24.2 103.9q4.6 -3.7 9.2 0q-4.6 2.1 -9.2 0ZM31.4 105.1q4.3 -3.4 8.6 0q-4.3 1.9 -8.6 0ZM38.6 107.4q4 -3.2 8 0q-4 1.8 -8 0ZM46.3 105.2q3.1 -2.5 6.2 0q-3.1 1.4 -6.2 0ZM52.7 105.8q3.6 -2.9 7.2 0q-3.6 1.6 -7.2 0ZM58.1 102.9q5 -4 10.1 0q-5 2.3 -10.1 0Z"
        fill="#f4f8ff"
        opacity=".92"
      />
      <path d="M46 81q3.1 4.8 4.4 8.6q-4.4 -2.4 -8.8 0q1.4 -3.8 4.4 -8.6Z" fill="#f4f8ff" />
      <rect x="195" y="166.6" width="5.9" height="15.7" fill="#4a3322" />
      <path
        d="M198 133C191.3 148.4 177.7 160.3 161 167.1L167.2 162.8L173.3 168.6L179.5 165.4L185.7 171L191.8 164.4L198 169.9L204.2 162.9L210.3 170.3L216.5 162.8L222.7 169.5L228.8 160.8L235 167.1C218.3 160.3 204.7 148.4 198 133Z"
        fill="url(#pine-far)"
      />
      <path
        d="M212.1 158.9l4.2 3.4M210.2 152.2l3.5 3.2M218 161.4l5 2M192.2 153.3l-3.5 2.3M182.6 157.1l-3.3 3.9M196.5 160.1l-2.8 3.9M186.2 159.5l-3.3 3.3M188.5 159.1l-4.9 2.6M208.2 152.4l2.9 3.4M200.8 151.5l3.2 2.8M196.5 163.2l-3.6 3.2M188.2 152.8l-3.5 2.5"
        stroke="#5f9c6c"
        strokeWidth=".9"
        strokeLinecap="round"
        opacity=".55"
        fill="none"
      />
      <path
        d="M155.6 165.6q5.4 -4.3 10.8 0q-5.4 2.4 -10.8 0ZM168.3 167.1q5 -4 10.1 0q-5 2.3 -10.1 0ZM195 167.4q3 -2.4 6.1 0q-3 1.4 -6.1 0ZM207.2 167.8q3.1 -2.5 6.2 0q-3.1 1.4 -6.2 0ZM217.9 167q4.8 -3.8 9.5 0q-4.8 2.1 -9.5 0ZM232 164.6q3 -2.4 6 0q-3 1.4 -6 0Z"
        fill="#f4f8ff"
        opacity=".92"
      />
      <path
        d="M198 111.3C192.4 125.7 181 136.8 167.1 143.2L173.3 139.9L179.5 146.2L185.6 139.5L191.8 144.8L198 140.3L204.2 146.8L210.4 140.4L216.5 143.6L222.7 138L228.9 143.2C215 136.8 203.6 125.7 198 111.3Z"
        fill="url(#pine-far)"
      />
      <path
        d="M189.7 133.7l-4.5 3.7M212.5 139.1l2.5 3.2M206.4 126.8l4.4 3.5M187.8 128.4l-4.5 3.2M197.1 134.7l-4.5 2.7M194.4 129.6l-3.2 3.3M182.1 138.6l-2.7 3M187.8 135.5l-3.2 2.1M197.9 126.2l-4.2 3.3M189.1 128l-4.8 3.1"
        stroke="#5f9c6c"
        strokeWidth=".9"
        strokeLinecap="round"
        opacity=".55"
        fill="none"
      />
      <path
        d="M162.4 141.7q4.7 -3.8 9.5 0q-4.7 2.1 -9.5 0ZM175.2 144.7q4.3 -3.4 8.6 0q-4.3 1.9 -8.6 0ZM186.8 143.3q5.1 -4.1 10.1 0q-5.1 2.3 -10.1 0ZM201.1 144.3q3.1 -2.5 6.2 0q-3.1 1.4 -6.2 0ZM212.2 141.1q4.3 -3.5 8.7 0q-4.3 1.9 -8.7 0ZM225.5 140.7q3.4 -2.7 6.9 0q-3.4 1.5 -6.9 0Z"
        fill="#f4f8ff"
        opacity=".92"
      />
      <path
        d="M198 89.7C193.5 103 184.4 113.3 173.2 119.2L178.2 114.3L183.1 122L188.1 117.3L193 122.5L198 115.2L203 122.8L207.9 114.3L212.9 121.1L217.8 112.3L222.8 119.2C211.6 113.3 202.5 103 198 89.7Z"
        fill="url(#pine-far)"
      />
      <path
        d="M207.6 108.2l4.8 3.6M195.7 103.1l-4 3.2M202 113l2.9 3.9M207.1 110.1l3 4M204.7 110.3l4.3 3.8M189.1 107.8l-3.5 2.4M205.6 110.1l3.4 2.3M196.8 103.3l-4 2.1"
        stroke="#5f9c6c"
        strokeWidth=".9"
        strokeLinecap="round"
        opacity=".55"
        fill="none"
      />
      <path
        d="M169.7 117.7q3.5 -2.8 7.1 0q-3.5 1.6 -7.1 0ZM177.8 120.5q5.3 -4.3 10.6 0q-5.3 2.4 -10.6 0ZM187.8 121q5.2 -4.2 10.5 0q-5.2 2.4 -10.5 0ZM199.7 120.3q3.3 -2.6 6.6 0q-3.3 1.5 -6.6 0ZM208.8 118.6q4.1 -3.2 8.1 0q-4.1 1.8 -8.1 0ZM217.9 116.7q4.9 -3.9 9.9 0q-4.9 2.2 -9.9 0Z"
        fill="#f4f8ff"
        opacity=".92"
      />
      <path
        d="M198 68C194.6 80.3 187.7 89.8 179.3 95.3L183.1 91.6L186.8 96.7L190.5 92.4L194.3 97.3L198 93.9L201.7 97.9L205.5 91.3L209.2 98.1L212.9 88.9L216.7 95.3C208.3 89.8 201.4 80.3 198 68Z"
        fill="url(#pine-far)"
      />
      <path
        d="M202.7 89.1l5 2.8M189.9 85l-4.2 3.2M207.2 87.2l3 2.5M204.3 89.1l3.7 2.1M203.2 84.7l3.7 2.9M200.1 85l4 3.4"
        stroke="#5f9c6c"
        strokeWidth=".9"
        strokeLinecap="round"
        opacity=".55"
        fill="none"
      />
      <path d="M190.6 95.8q3.6 -2.9 7.3 0q-3.6 1.6 -7.3 0Z" fill="#f4f8ff" opacity=".92" />
      <path d="M198 67q3.3 5.6 4.8 10.1q-4.8 -2.8 -9.6 0q1.5 -4.5 4.8 -10.1Z" fill="#f4f8ff" />
      <rect x="117.4" y="164.1" width="9.1" height="23.2" fill="#4a3322" />
      <path
        d="M122 125.1C111.7 143 90.7 156.9 65 164.9L71.3 160.6L77.7 166L84 161.3L90.3 166.7L96.7 162.6L103 167.9L109.3 164.4L115.7 168.4L122 163.5L128.3 168.1L134.7 163.9L141 169.2L147.3 162.8L153.7 168.3L160 161.4L166.3 167L172.7 160.3L179 164.9C153.3 156.9 132.3 143 122 125.1Z"
        fill="url(#pine-near)"
      />
      <path
        d="M103.8 145.7l-4.2 2.8M137.4 145.3l4.1 2M128 156.7l3.6 3M112.9 161.2l-4.1 3.3M114.4 149.9l-4.4 3.3M122.7 151.6l3.1 3.6M127.2 143.4l3.6 2.4M126.8 154.1l2.7 3M134.6 146.1l3.3 2.7M102.1 147.1l-3 2.3M142.7 154.8l3.1 2.2M100.4 153.1l-3.5 3.5M130.7 146.8l3.8 2.2M126.5 147.6l2.7 2.4M140.4 153.9l3.8 3.3M114.8 143.2l-3.3 3.8M136.1 149.8l2.6 3M140.9 159.9l3.9 2.4M92.2 160.5l-4.9 3.6"
        stroke="#5f9c6c"
        strokeWidth=".9"
        strokeLinecap="round"
        opacity=".55"
        fill="none"
      />
      <path
        d="M60.7 163.4q4.3 -3.5 8.7 0q-4.3 1.9 -8.7 0ZM73.8 164.5q3.9 -3.1 7.7 0q-3.9 1.7 -7.7 0ZM85.7 165.2q4.6 -3.7 9.3 0q-4.6 2.1 -9.3 0ZM98 166.4q5 -4 10 0q-5 2.3 -10 0ZM111.9 166.9q3.7 -3 7.4 0q-3.7 1.7 -7.4 0ZM124.5 165.6q3.8 -3 7.6 0q-3.8 1.7 -7.6 0ZM162.6 164.5q3.8 -3 7.5 0q-3.8 1.7 -7.5 0ZM174.3 162.4q4.7 -3.7 9.3 0q-4.7 2.1 -9.3 0Z"
        fill="#f4f8ff"
        opacity=".92"
      />
      <path
        d="M122 103.7C112.9 120.6 94.1 133.7 71.3 141.3L77.6 138L84 143.2L90.3 138.9L96.6 143.5L103 140.2L109.3 144.6L115.7 138.7L122 144.5L128.3 140.5L134.7 144.9L141 139.7L147.4 143L153.7 138.1L160 144.2L166.4 135.3L172.7 141.3C149.9 133.7 131.1 120.6 122 103.7Z"
        fill="url(#pine-near)"
      />
      <path
        d="M128 124.7l3.6 3.5M115.8 129.9l-3.2 3.2M133.4 135.3l3.7 2.7M143.4 136.3l2.9 3.4M132.2 134.2l4.9 3.8M142 124.9l3.3 2.8M100.5 137.8l-3.5 3.3M112.4 125.4l-4.5 3.2M138.5 133.7l4.7 3.8M150.4 135.1l3.7 3.4M145.1 129.7l4.1 2.9M110.9 132.3l-2.8 2.8M103.9 123l-2.7 2.9M96.1 134.1l-4.1 2.2M112 129.6l-3.6 3.4M117 127.9l-4.3 2.2"
        stroke="#5f9c6c"
        strokeWidth=".9"
        strokeLinecap="round"
        opacity=".55"
        fill="none"
      />
      <path
        d="M66.5 139.8q4.8 -3.8 9.5 0q-4.8 2.1 -9.5 0ZM104.8 143.1q4.6 -3.7 9.1 0q-4.6 2.1 -9.1 0ZM117.2 142q4.8 -3.8 9.5 0q-4.8 2.1 -9.5 0ZM143.5 140.5q3.9 -3.1 7.7 0q-3.9 1.7 -7.7 0ZM168.1 138.8q4.6 -3.7 9.2 0q-4.6 2.1 -9.2 0Z"
        fill="#f4f8ff"
        opacity=".92"
      />
      <path
        d="M122 82.2C114 98.2 97.5 110.5 77.5 117.6L83.9 115L90.2 119.2L96.6 114.6L102.9 119.6L109.3 115.9L115.6 120.7L122 115.1L128.4 121.8L134.7 115.1L141.1 122L147.4 113.4L153.8 118.6L160.1 113.3L166.5 117.6C146.5 110.5 130 98.2 122 82.2Z"
        fill="url(#pine-near)"
      />
      <path
        d="M111.5 113.4l-3.1 2.4M133.5 104.7l4.6 3.5M109.4 110.1l-3.3 2.6M137.2 105.3l5 2.2M145.4 114l3.7 3.4M106.1 111.1l-4 4M144 112.6l2.7 3.4M139.2 106.2l2.9 3.1M131.6 100.1l4.3 2.1M108.7 103.2l-4.1 3.3M135.4 99.2l4.9 2.9M115.9 107.6l-4 2.8M132.2 105.4l3 2.6M108.2 110.7l-2.7 3.8"
        stroke="#5f9c6c"
        strokeWidth=".9"
        strokeLinecap="round"
        opacity=".55"
        fill="none"
      />
      <path
        d="M73.5 116.1q4 -3.2 8.1 0q-4 1.8 -8.1 0ZM86.6 117.7q3.7 -2.9 7.3 0q-3.7 1.6 -7.3 0ZM98.6 118.1q4.3 -3.5 8.7 0q-4.3 2 -8.7 0ZM111.3 119.2q4.3 -3.5 8.7 0q-4.3 1.9 -8.7 0ZM125.2 119.3q3.2 -2.6 6.4 0q-3.2 1.4 -6.4 0ZM137.5 119.5q3.6 -2.9 7.2 0q-3.6 1.6 -7.2 0ZM150 116.1q3.7 -3 7.5 0q-3.7 1.7 -7.5 0Z"
        fill="#f4f8ff"
        opacity=".92"
      />
      <path
        d="M122 60.8C115.1 75.7 101 87.3 83.8 93.9L90.2 90.6L96.5 97L102.9 91.7L109.3 98.4L115.6 93.3L122 99.4L128.4 90.7L134.7 98.1L141.1 89.5L147.5 96.3L153.8 89.7L160.2 93.9C143 87.3 128.9 75.7 122 60.8Z"
        fill="url(#pine-near)"
      />
      <path
        d="M112.2 86.7l-4.4 2.8M112.6 83.9l-3.1 3.7M127.1 85.5l2.8 2.6M107.8 90.5l-3.8 3.4M124 83.5l4.9 3.6M119.9 79.3l-3.5 3.4M112.3 86l-4.2 2.9M116.9 76l-3.4 2.4M142 85.9l4.8 3.3M121.6 88.8l-4 3.8M118.5 76.6l-3.4 2.7M106.7 82.2l-4.2 3.9"
        stroke="#5f9c6c"
        strokeWidth=".9"
        strokeLinecap="round"
        opacity=".55"
        fill="none"
      />
      <path
        d="M80.3 92.4q3.5 -2.8 6.9 0q-3.5 1.6 -6.9 0ZM91.5 95.5q5 -4 10 0q-5 2.2 -10 0ZM104.3 96.9q4.9 -3.9 9.9 0q-4.9 2.2 -9.9 0ZM117.5 96.9q4.5 -3.6 9 0q-4.5 2 -9 0ZM130 95.6q4.7 -3.7 9.4 0q-4.7 2.1 -9.4 0ZM142.1 93.8q5.4 -4.3 10.8 0q-5.4 2.4 -10.8 0Z"
        fill="#f4f8ff"
        opacity=".92"
      />
      <path
        d="M122 39.4C116.3 53.3 104.4 64.1 90.1 70.3L96.5 66.5L102.8 72.6L109.2 70.1L115.6 74.2L122 69.7L128.4 73.3L134.8 67L141.2 73.2L147.5 64.9L153.9 70.3C139.6 64.1 127.7 53.3 122 39.4Z"
        fill="url(#pine-near)"
      />
      <path
        d="M135.1 59l3.4 3.3M122.3 56.2l2.9 2.2M111.6 58l-3.5 3.3M131.2 61l3.7 2.2M118.6 63.5l-4.4 4M114.3 60.6l-3.4 3M111.4 57.8l-3.5 3.3M131.6 64.7l4.7 3.6M126.1 59.1l2.6 3.6M113.9 63.2l-3.7 2.5"
        stroke="#5f9c6c"
        strokeWidth=".9"
        strokeLinecap="round"
        opacity=".55"
        fill="none"
      />
      <path
        d="M97.9 71.1q5 -4 9.9 0q-5 2.2 -9.9 0ZM137.3 70.7q3.9 -3.1 7.7 0q-3.9 1.7 -7.7 0Z"
        fill="#f4f8ff"
        opacity=".92"
      />
      <path
        d="M122 18C117.4 30.9 107.9 40.9 96.3 46.6L101.5 44.4L106.6 50.1L111.7 43.7L116.9 50.5L122 45.8L127.1 49.4L132.3 42.6L137.4 49.8L142.5 39.8L147.6 46.6C136.1 40.9 126.6 30.9 122 18Z"
        fill="url(#pine-near)"
      />
      <path
        d="M128.9 36.9l4.9 2.7M117.2 33.8l-4.5 2.3M132.7 37.9l3 3.3M133.5 37.6l3.8 3M129.7 42.4l2.9 3.6M132.6 36l4.9 3M115.8 36.2l-3.2 2.4M126.3 33l2.6 3.2"
        stroke="#5f9c6c"
        strokeWidth=".9"
        strokeLinecap="round"
        opacity=".55"
        fill="none"
      />
      <path
        d="M91.5 45.1q4.8 -3.9 9.7 0q-4.8 2.2 -9.7 0ZM101.3 48.6q5.3 -4.3 10.6 0q-5.3 2.4 -10.6 0ZM113.6 49q3.2 -2.6 6.5 0q-3.2 1.5 -6.5 0ZM123.5 46.9q3.7 -2.9 7.3 0q-3.7 1.7 -7.3 0Z"
        fill="#f4f8ff"
        opacity=".92"
      />
      <path d="M122 17q5.1 8.3 7.4 14.9q-7.4 -4.2 -14.8 0q2.3 -6.6 7.4 -14.9Z" fill="#f4f8ff" />
      <g className="tree-light" data-flicker="0" style={{ animationDuration: '2.1s', animationDelay: '-0.0s' }}>
        <circle cx="38.4" cy="159.2" r="6" fill="#ff4d5e" opacity=".25" />
        <circle cx="38.4" cy="159.2" r="2.6" fill="#ff4d5e" />
        <circle cx="37.6" cy="158.4" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="1" style={{ animationDuration: '2.73s', animationDelay: '-1.16s' }}>
        <circle cx="56.5" cy="161.7" r="6" fill="#ffd166" opacity=".25" />
        <circle cx="56.5" cy="161.7" r="2.6" fill="#ffd166" />
        <circle cx="55.7" cy="160.9" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="2" style={{ animationDuration: '3.36s', animationDelay: '-2.32s' }}>
        <circle cx="39.5" cy="139.7" r="6" fill="#5ab8ff" opacity=".25" />
        <circle cx="39.5" cy="139.7" r="2.6" fill="#5ab8ff" />
        <circle cx="38.7" cy="138.9" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="0" style={{ animationDuration: '3.99s', animationDelay: '-3.48s' }}>
        <circle cx="54.4" cy="141.6" r="6" fill="#3ddc84" opacity=".25" />
        <circle cx="54.4" cy="141.6" r="2.6" fill="#3ddc84" />
        <circle cx="53.6" cy="140.8" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="1" style={{ animationDuration: '4.62s', animationDelay: '-0.04s' }}>
        <circle cx="37.5" cy="119.5" r="6" fill="#ff4d5e" opacity=".25" />
        <circle cx="37.5" cy="119.5" r="2.6" fill="#ff4d5e" />
        <circle cx="36.7" cy="118.7" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="2" style={{ animationDuration: '2.55s', animationDelay: '-1.2s' }}>
        <circle cx="51.9" cy="118.1" r="6" fill="#ffd166" opacity=".25" />
        <circle cx="51.9" cy="118.1" r="2.6" fill="#ffd166" />
        <circle cx="51.1" cy="117.3" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="0" style={{ animationDuration: '3.18s', animationDelay: '-2.36s' }}>
        <circle cx="42" cy="98.5" r="6" fill="#5ab8ff" opacity=".25" />
        <circle cx="42" cy="98.5" r="2.6" fill="#5ab8ff" />
        <circle cx="41.2" cy="97.7" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="1" style={{ animationDuration: '3.81s', animationDelay: '-3.52s' }}>
        <circle cx="49.7" cy="99.9" r="6" fill="#3ddc84" opacity=".25" />
        <circle cx="49.7" cy="99.9" r="2.6" fill="#3ddc84" />
        <circle cx="48.9" cy="99.1" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="2" style={{ animationDuration: '4.44s', animationDelay: '-0.08s' }}>
        <circle cx="186.8" cy="155.7" r="6" fill="#ff4d5e" opacity=".25" />
        <circle cx="186.8" cy="155.7" r="2.6" fill="#ff4d5e" />
        <circle cx="186" cy="154.9" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="0" style={{ animationDuration: '2.37s', animationDelay: '-1.24s' }}>
        <circle cx="208.3" cy="160.1" r="6" fill="#ffd166" opacity=".25" />
        <circle cx="208.3" cy="160.1" r="2.6" fill="#ffd166" />
        <circle cx="207.5" cy="159.3" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="1" style={{ animationDuration: '3.0s', animationDelay: '-2.4s' }}>
        <circle cx="189.7" cy="134.7" r="6" fill="#5ab8ff" opacity=".25" />
        <circle cx="189.7" cy="134.7" r="2.6" fill="#5ab8ff" />
        <circle cx="188.9" cy="133.9" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="2" style={{ animationDuration: '3.63s', animationDelay: '-3.56s' }}>
        <circle cx="205.5" cy="138.9" r="6" fill="#3ddc84" opacity=".25" />
        <circle cx="205.5" cy="138.9" r="2.6" fill="#3ddc84" />
        <circle cx="204.7" cy="138.1" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="0" style={{ animationDuration: '4.26s', animationDelay: '-0.12s' }}>
        <circle cx="191.8" cy="112.2" r="6" fill="#ff4d5e" opacity=".25" />
        <circle cx="191.8" cy="112.2" r="2.6" fill="#ff4d5e" />
        <circle cx="191" cy="111.4" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="1" style={{ animationDuration: '2.19s', animationDelay: '-1.28s' }}>
        <circle cx="204.2" cy="112.9" r="6" fill="#ffd166" opacity=".25" />
        <circle cx="204.2" cy="112.9" r="2.6" fill="#ffd166" />
        <circle cx="203.4" cy="112.1" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="2" style={{ animationDuration: '2.82s', animationDelay: '-2.44s' }}>
        <circle cx="190.4" cy="89.3" r="6" fill="#5ab8ff" opacity=".25" />
        <circle cx="190.4" cy="89.3" r="2.6" fill="#5ab8ff" />
        <circle cx="189.6" cy="88.5" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="0" style={{ animationDuration: '3.45s', animationDelay: '-3.6s' }}>
        <circle cx="206.1" cy="88" r="6" fill="#3ddc84" opacity=".25" />
        <circle cx="206.1" cy="88" r="2.6" fill="#3ddc84" />
        <circle cx="205.3" cy="87.2" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="1" style={{ animationDuration: '4.08s', animationDelay: '-0.16s' }}>
        <circle cx="95.2" cy="152.4" r="6" fill="#ff4d5e" opacity=".25" />
        <circle cx="95.2" cy="152.4" r="2.6" fill="#ff4d5e" />
        <circle cx="94.4" cy="151.6" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="2" style={{ animationDuration: '4.71s', animationDelay: '-1.32s' }}>
        <circle cx="112.4" cy="157.5" r="6" fill="#ffd166" opacity=".25" />
        <circle cx="112.4" cy="157.5" r="2.6" fill="#ffd166" />
        <circle cx="111.6" cy="156.7" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="0" style={{ animationDuration: '2.64s', animationDelay: '-2.48s' }}>
        <circle cx="130.4" cy="157.7" r="6" fill="#5ab8ff" opacity=".25" />
        <circle cx="130.4" cy="157.7" r="2.6" fill="#5ab8ff" />
        <circle cx="129.6" cy="156.9" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="1" style={{ animationDuration: '3.27s', animationDelay: '-3.64s' }}>
        <circle cx="149.3" cy="157.7" r="6" fill="#3ddc84" opacity=".25" />
        <circle cx="149.3" cy="157.7" r="2.6" fill="#3ddc84" />
        <circle cx="148.5" cy="156.9" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="2" style={{ animationDuration: '3.9s', animationDelay: '-0.2s' }}>
        <circle cx="102.9" cy="129.9" r="6" fill="#ff4d5e" opacity=".25" />
        <circle cx="102.9" cy="129.9" r="2.6" fill="#ff4d5e" />
        <circle cx="102.1" cy="129.1" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="0" style={{ animationDuration: '4.53s', animationDelay: '-1.36s' }}>
        <circle cx="123.7" cy="129.9" r="6" fill="#ffd166" opacity=".25" />
        <circle cx="123.7" cy="129.9" r="2.6" fill="#ffd166" />
        <circle cx="122.9" cy="129.1" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="1" style={{ animationDuration: '2.46s', animationDelay: '-2.52s' }}>
        <circle cx="142" cy="132.3" r="6" fill="#5ab8ff" opacity=".25" />
        <circle cx="142" cy="132.3" r="2.6" fill="#5ab8ff" />
        <circle cx="141.2" cy="131.5" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="2" style={{ animationDuration: '3.09s', animationDelay: '-3.68s' }}>
        <circle cx="104.6" cy="107.8" r="6" fill="#3ddc84" opacity=".25" />
        <circle cx="104.6" cy="107.8" r="2.6" fill="#3ddc84" />
        <circle cx="103.8" cy="107" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="0" style={{ animationDuration: '3.72s', animationDelay: '-0.24s' }}>
        <circle cx="123.6" cy="110.8" r="6" fill="#ff4d5e" opacity=".25" />
        <circle cx="123.6" cy="110.8" r="2.6" fill="#ff4d5e" />
        <circle cx="122.8" cy="110" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="1" style={{ animationDuration: '4.35s', animationDelay: '-1.4s' }}>
        <circle cx="139.3" cy="111.8" r="6" fill="#ffd166" opacity=".25" />
        <circle cx="139.3" cy="111.8" r="2.6" fill="#ffd166" />
        <circle cx="138.5" cy="111" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="2" style={{ animationDuration: '2.28s', animationDelay: '-2.56s' }}>
        <circle cx="110" cy="87.2" r="6" fill="#5ab8ff" opacity=".25" />
        <circle cx="110" cy="87.2" r="2.6" fill="#5ab8ff" />
        <circle cx="109.2" cy="86.4" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="0" style={{ animationDuration: '2.91s', animationDelay: '-3.72s' }}>
        <circle cx="134.4" cy="85.6" r="6" fill="#3ddc84" opacity=".25" />
        <circle cx="134.4" cy="85.6" r="2.6" fill="#3ddc84" />
        <circle cx="133.6" cy="84.8" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="1" style={{ animationDuration: '3.54s', animationDelay: '-0.28s' }}>
        <circle cx="114.5" cy="60.3" r="6" fill="#ff4d5e" opacity=".25" />
        <circle cx="114.5" cy="60.3" r="2.6" fill="#ff4d5e" />
        <circle cx="113.7" cy="59.5" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="2" style={{ animationDuration: '4.17s', animationDelay: '-1.44s' }}>
        <circle cx="131.1" cy="66" r="6" fill="#ffd166" opacity=".25" />
        <circle cx="131.1" cy="66" r="2.6" fill="#ffd166" />
        <circle cx="130.3" cy="65.2" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="0" style={{ animationDuration: '4.8s', animationDelay: '-2.6s' }}>
        <circle cx="115.2" cy="40.8" r="6" fill="#5ab8ff" opacity=".25" />
        <circle cx="115.2" cy="40.8" r="2.6" fill="#5ab8ff" />
        <circle cx="114.4" cy="40" r=".8" fill="#fff" opacity=".8" />
      </g>
      <g className="tree-light" data-flicker="1" style={{ animationDuration: '2.73s', animationDelay: '-3.76s' }}>
        <circle cx="128.4" cy="40.8" r="6" fill="#3ddc84" opacity=".25" />
        <circle cx="128.4" cy="40.8" r="2.6" fill="#3ddc84" />
        <circle cx="127.6" cy="40" r=".8" fill="#fff" opacity=".8" />
      </g>
      <circle cx="122" cy="17" r="13" fill="#ffd166" opacity=".22" />
      <path
        d="M122 6l3.2 7.2 7.8.8-5.9 5.200 1.700 7.700-6.800-4-6.800 4 1.700-7.700-5.900-5.200 7.800-.8Z"
        fill="#ffd166"
      />
      <rect x="84" y="170" width="18" height="15" rx="1.5" fill="#c8364a" />
      <rect x="91.2" y="170" width="3.6" height="15" fill="#ffd166" />
      <path d="M93 170q-8 -8 -8 -1q3 3 8 1q5 2 8 -1q0 -7 -8 1Z" fill="#ffd166" />
      <rect x="146" y="173" width="15" height="12" rx="1.5" fill="#2f6fb5" />
      <rect x="151.7" y="173" width="3.6" height="12" fill="#f4f8ff" />
      <path d="M153.5 173q-8 -8 -8 -1q3 3 8 1q5 2 8 -1q0 -7 -8 1Z" fill="#f4f8ff" />
      <path d="M4 186Q22 176 48 181T96 184T150 181T200 179T236 185Q200 190 120 189T4 186Z" fill="#f4f8ff" />
    </svg>
  );
}
