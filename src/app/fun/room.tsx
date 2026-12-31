"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import styles from "./room.module.css";

type RoomPanel = "room" | "desk" | "laptop" | "phone" | "weather";
type Weather = "sunny" | "cloudy" | "rain" | "storm" | "fog";
type Position = { x: number; y: number };
type DragState = {
  id: string;
  pointerX: number;
  pointerY: number;
  originX: number;
  originY: number;
  moved: boolean;
};

const startingPositions: Record<string, Position> = {
  window: { x: 116, y: 120 },
  bed: { x: 18, y: 455 },
  desk: { x: 378, y: 374 },
  chair: { x: 527, y: 444 },
  avatar: { x: 490, y: 258 },
  lamp: { x: 424, y: 202 },
  plant: { x: 355, y: 335 },
  clock: { x: 958, y: 105 },
  calendar: { x: 824, y: 190 },
  shelf: { x: 925, y: 305 },
  laptop: { x: 390, y: 392 },
  headphones: { x: 350, y: 480 },
  phone: { x: 704, y: 400 },
  mug: { x: 766, y: 450 },
  weights: { x: 1000, y: 518 },
  photo: { x: 728, y: 375 },
};

const roomTabs: { id: RoomPanel; label: string; icon: string }[] = [
  { id: "room", label: "Room", icon: "⌂" },
  { id: "desk", label: "Desk", icon: "▤" },
  { id: "laptop", label: "Laptop", icon: "⌘" },
  { id: "phone", label: "Phone", icon: "▯" },
];

const weatherOptions: Weather[] = ["sunny", "cloudy", "rain", "storm", "fog"];

function getIndiaTime() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
  return hour * 60 + minute;
}

function formatTime(minutes: number) {
  const hour24 = Math.floor(minutes / 60) % 24;
  const minute = minutes % 60;
  const hour12 = hour24 % 12 || 12;
  return `${hour12}:${String(minute).padStart(2, "0")} ${hour24 >= 12 ? "PM" : "AM"}`;
}

function RoomItem({
  id,
  label,
  x,
  y,
  onDragStart,
  onKeyDown,
  children,
}: {
  id: string;
  label: string;
  x: number;
  y: number;
  onDragStart: (event: PointerEvent<SVGGElement>, id: string, x: number, y: number) => void;
  onKeyDown: (event: KeyboardEvent<SVGGElement>, id: string) => void;
  children: ReactNode;
}) {
  return (
    <g
      className={styles.movable}
      transform={`translate(${x} ${y})`}
      pointerEvents="bounding-box"
      role="button"
      tabIndex={0}
      aria-label={`${label}. Drag to move, or use arrow keys. Press Enter for details.`}
      aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight Enter Space"
      onPointerDown={(event) => onDragStart(event, id, x, y)}
      onKeyDown={(event) => onKeyDown(event, id)}
    >
      {children}
    </g>
  );
}

export default function Room() {
  const [positions, setPositions] = useState(startingPositions);
  const [panel, setPanel] = useState<RoomPanel>("room");
  const [night, setNight] = useState(false);
  const [lampOn, setLampOn] = useState(true);
  const [weather, setWeather] = useState<Weather>("sunny");
  const [liveTime, setLiveTime] = useState(true);
  const [minutes, setMinutes] = useState(12 * 60);
  const [calendarDate, setCalendarDate] = useState({ day: 1, month: "JAN" });
  const drag = useRef<DragState | null>(null);
  const scene = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const initialSync = window.setTimeout(() => {
      if (liveTime) setMinutes(getIndiaTime());
    }, 0);
    const timer = window.setInterval(() => {
      if (liveTime) setMinutes(getIndiaTime());
    }, 30_000);
    return () => {
      window.clearTimeout(initialSync);
      window.clearInterval(timer);
    };
  }, [liveTime]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const parts = new Intl.DateTimeFormat("en", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
      }).formatToParts(new Date());
      setCalendarDate({
        day: Number(parts.find((part) => part.type === "day")?.value ?? 1),
        month: (parts.find((part) => part.type === "month")?.value ?? "Jan").toUpperCase(),
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function startDrag(event: PointerEvent<SVGGElement>, id: string, x: number, y: number) {
    event.preventDefault();
    scene.current?.setPointerCapture(event.pointerId);
    drag.current = {
      id,
      pointerX: event.clientX,
      pointerY: event.clientY,
      originX: x,
      originY: y,
      moved: false,
    };
  }

  function moveItem(event: PointerEvent<SVGGElement>) {
    const activeDrag = drag.current;
    const bounds = scene.current?.getBoundingClientRect();
    if (!activeDrag || !bounds) return;

    const dx = (event.clientX - activeDrag.pointerX) * (1200 / bounds.width);
    const dy = (event.clientY - activeDrag.pointerY) * (720 / bounds.height);
    if (Math.abs(dx) + Math.abs(dy) > 2) activeDrag.moved = true;
    if (!activeDrag.moved) return;

    setPositions((current) => ({
      ...current,
      [activeDrag.id]: {
        x: Math.max(-70, Math.min(1120, activeDrag.originX + dx)),
        y: Math.max(-70, Math.min(660, activeDrag.originY + dy)),
      },
    }));
  }

  function endDrag() {
    const endedDrag = drag.current;
    drag.current = null;
    if (endedDrag && !endedDrag.moved) activateItem(endedDrag.id);
  }

  function activateItem(id: string) {
    if (id === "lamp") {
      setLampOn((on) => !on);
      return;
    }
    if (["window", "clock", "calendar"].includes(id)) {
      setPanel("weather");
      return;
    }
    if (["laptop", "headphones", "mug", "plant", "desk", "chair", "bed", "shelf", "weights", "avatar", "photo"].includes(id)) {
      setPanel("desk");
      return;
    }
    setPanel("phone");
  }

  function moveByKeyboard(event: KeyboardEvent<SVGGElement>, id: string) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      activateItem(id);
      return;
    }
    const delta = event.shiftKey ? 24 : 8;
    const offsets: Record<string, Position> = {
      ArrowLeft: { x: -delta, y: 0 },
      ArrowRight: { x: delta, y: 0 },
      ArrowUp: { x: 0, y: -delta },
      ArrowDown: { x: 0, y: delta },
    };
    const offset = offsets[event.key];
    if (!offset) return;
    event.preventDefault();
    setPositions((current) => ({
      ...current,
      [id]: {
        x: Math.max(-70, Math.min(1120, current[id].x + offset.x)),
        y: Math.max(-70, Math.min(660, current[id].y + offset.y)),
      },
    }));
  }

  function selectTab(nextPanel: RoomPanel) {
    setPanel(nextPanel);
  }

  const positionsFor = (id: string) => positions[id];
  const clockHour = ((minutes / 60) % 12) * 30;
  const clockMinute = (minutes % 60) * 6;
  const skyFill = weather === "sunny"
    ? "url(#sky)"
    : weather === "cloudy"
      ? "#aab7ba"
      : weather === "rain" || weather === "storm"
        ? "#657884"
        : "#d4d4ce";
  const itemHandlers = {
    onDragStart: startDrag,
    onKeyDown: moveByKeyboard,
  };

  return (
    <section className={`${styles.roomSection} ${night ? styles.night : ""}`} aria-labelledby="room-title">
      <div className={styles.sectionIntro}>
        <div>
          <p className={styles.eyebrow}>AFTER HOURS / MY SPACE</p>
          <h2 id="room-title">Come on in.</h2>
        </div>
        <div className={styles.topControls} role="group" aria-label="Room controls">
          <button type="button" onClick={() => setPanel("weather")} aria-pressed={panel === "weather"}>
            <span aria-hidden="true">◷</span> Time &amp; weather
          </button>
          <button type="button" onClick={() => setNight((value) => !value)} aria-pressed={night}>
            <span aria-hidden="true">{night ? "☼" : "☾"}</span> {night ? "Daylight" : "Night"}
          </button>
        </div>
      </div>

      <div className={`${styles.sceneFrame} ${styles[`weather${weather[0].toUpperCase()}${weather.slice(1)}`]}`}>
        <div className={styles.sceneScroll} role="group" aria-label="Interactive room illustration. Scroll or swipe horizontally on a small screen.">
          <svg
            ref={scene}
            className={styles.scene}
            viewBox="0 0 1200 720"
            role="group"
            aria-label="Interactive room. Focus an item to move it with the arrow keys or press Enter for details."
            onPointerMove={moveItem}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          >
            <defs>
              <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={night ? "#686b69" : "#f7f5ef"} />
                <stop offset="1" stopColor={night ? "#414440" : "#e9e6df"} />
              </linearGradient>
              <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#7cb6e5" />
                <stop offset="1" stopColor="#d4e7ef" />
              </linearGradient>
              <pattern id="brick" width="60" height="26" patternUnits="userSpaceOnUse">
                <rect width="60" height="26" fill="#bf7653" />
                <path d="M0 13H60M30 0V13M0 13V26M60 13V26" fill="none" stroke="#e2a17b" strokeWidth="3" />
              </pattern>
              <pattern id="floorboards" width="180" height="72" patternUnits="userSpaceOnUse">
                <rect width="180" height="72" fill="#d2c9b9" />
                <path d="M0 2H180M0 36H180M0 70H180M55 2V36M145 36V70" fill="none" stroke="#b4a994" strokeWidth="2" />
                <path d="M12 15H42M104 50H131M153 20H171" stroke="#e4ded2" strokeWidth="2" opacity=".7" />
              </pattern>
              <linearGradient id="linen" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fbfaf6" />
                <stop offset="1" stopColor="#d7d3ca" />
              </linearGradient>
              <linearGradient id="blanket" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#292c2d" />
                <stop offset=".65" stopColor="#141514" />
                <stop offset="1" stopColor="#30363a" />
              </linearGradient>
              <linearGradient id="chairFabric" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#dbd8d0" />
                <stop offset=".5" stopColor="#fbfaf6" />
                <stop offset="1" stopColor="#d9d6ce" />
              </linearGradient>
              <filter id="softShadow" x="-30%" y="-30%" width="160%" height="170%">
                <feDropShadow dx="0" dy="9" stdDeviation="8" floodColor="#28241d" floodOpacity=".18" />
              </filter>
              <radialGradient id="lampGlow">
                <stop offset="0" stopColor="#ffe48a" stopOpacity=".68" />
                <stop offset="1" stopColor="#ffe48a" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect width="1200" height="720" fill={night ? "#343832" : "#e9e7e2"} />
            <path d="M74 54H1128V560H74Z" fill="url(#wall)" stroke="#24221e" strokeWidth="2" />
            <path d="M74 560H1128L1200 720H0Z" fill={night ? "#55584f" : "url(#floorboards)"} />
            <path d="M74 560H1128M0 686H1200M155 565L95 720M365 565L335 720M585 565L585 720M805 565L855 720M1015 565L1115 720" fill="none" stroke="#9f988a" strokeWidth="2" opacity=".65" />
            <path d="M84 553H1118" stroke="#25231f" strokeWidth="4" />
            <ellipse cx="650" cy="650" rx="270" ry="66" fill="#ebe9e2" stroke="#777168" strokeWidth="10" opacity=".75" />
            <ellipse cx="650" cy="646" rx="246" ry="59" fill="#f7f5ef" stroke="#292722" strokeWidth="3" />
            <ellipse cx="650" cy="646" rx="198" ry="43" fill="none" stroke="#55514a" strokeWidth="2" />
            <ellipse cx="650" cy="646" rx="174" ry="32" fill="none" stroke="#c7c2b8" strokeWidth="1.5" strokeDasharray="3 8" />
            <text x="650" y="653" textAnchor="middle" fill="#68635c" fontFamily="monospace" fontSize="13" letterSpacing="2">DRAG THINGS · CLICK TO EXPLORE</text>
            <text x="452" y="140" fill={night ? "#f5f1e8" : "#171613"} fontFamily="Arial, sans-serif" fontSize="38" fontWeight="800">Welcome to my</text>
            <g transform="rotate(-2 870 127)">
              <rect x="790" y="92" width="168" height="52" rx="11" fill="#171613" />
              <text x="805" y="129" fontFamily="monospace" fontSize="32" fontWeight="700">
                <tspan fill="#f49ca7">r</tspan><tspan fill="#f8d758">o</tspan><tspan fill="#c4df75">o</tspan><tspan fill="#8bb8ee">m</tspan><tspan fill="#e9a3d1">!</tspan>
              </text>
            </g>
            {night && (
              <g fill="#fff1ad" opacity=".85" aria-hidden="true">
                <circle cx="472" cy="83" r="2" /><circle cx="486" cy="111" r="1.5" /><circle cx="1000" cy="77" r="2" />
              </g>
            )}

            <RoomItem id="window" label="Window and weather" {...positionsFor("window")} {...itemHandlers}>
              <g filter="url(#softShadow)">
                <rect x="0" y="0" width="270" height="236" rx="6" fill="#f7f4eb" stroke="#171613" strokeWidth="8" />
                <rect x="17" y="17" width="236" height="202" fill={skyFill} stroke="#6c655a" strokeWidth="4" />
                {night ? (
                  <path d="M204 37A22 22 0 1 0 224 69A18 18 0 0 1 204 37Z" fill="#f7edbd" />
                ) : weather === "sunny" ? (
                  <circle cx="202" cy="57" r="21" fill="#ffe171" />
                ) : null}
                <path d="M18 105Q34 82 53 101Q70 73 93 101Q113 91 128 110H18ZM160 86Q177 63 196 82Q217 68 238 91V115H160Z" fill={night ? "#c1c8cb" : "#fafafa"} />
                {(weather === "rain" || weather === "storm") && (
                  <path d="M54 91L49 105M86 99L81 113M183 79L178 94M218 88L213 103" stroke="#d7edf3" strokeWidth="3" />
                )}
                {weather === "fog" && <rect x="18" y="84" width="234" height="82" fill="#f5f3ec" opacity=".5" />}
                <path d="M17 139H253V183H17Z" fill="#86b9d7" />
                <path d="M17 152H252V192H17Z" fill="#72869b" />
                <path d="M26 129H54V184H26ZM60 140H93V184H60ZM99 126H130V184H99ZM139 146H171V184H139ZM183 132H215V184H183ZM222 143H248V184H222Z" fill="#485667" />
                <path d="M17 183H253V218H17Z" fill="url(#brick)" />
                <path d="M136 18V217M18 119H252" stroke="#fbf8ef" strokeWidth="10" />
                <path d="M4 -3H266M-14 0V230M284 0V230" stroke="#181714" strokeWidth="9" />
                <path d="M-3 0V230M273 0V230" stroke="#f9f7f0" strokeWidth="8" />
                <path d="M-24 0H8M260 0H293M-18 143H5M267 143H291" stroke="#171613" strokeWidth="7" strokeLinecap="round" />
                <path d="M-18 -6H23L30 236H-10Q2 184 -9 142Q2 96 -18 57Z" fill="#e8e3d7" stroke="#171613" strokeWidth="4" />
                <path d="M-8 8L4 70L-4 117L9 179L0 225M12 4L6 74L18 127L9 201" fill="none" stroke="#c4beb3" strokeWidth="3" />
                <path d="M257 -6H293L284 58Q273 100 285 144Q274 192 290 236H250Z" fill="#e8e3d7" stroke="#171613" strokeWidth="4" />
                <path d="M268 2L279 70L266 127L280 184L272 228M287 14L276 84L288 147L277 205" fill="none" stroke="#c4beb3" strokeWidth="3" />
              </g>
            </RoomItem>

            <RoomItem id="bed" label="Bed" {...positionsFor("bed")} {...itemHandlers}>
              <g filter="url(#softShadow)">
                <rect x="2" y="5" width="288" height="212" rx="17" fill="#272622" stroke="#171613" strokeWidth="5" />
                <rect x="14" y="17" width="264" height="187" rx="10" fill="url(#linen)" stroke="#bcb7ac" strokeWidth="2" />
                <path d="M8 210H304L292 238H12Z" fill="#5b493d" stroke="#171613" strokeWidth="4" />
                <path d="M18 105Q80 81 136 105L176 124L176 152Q98 137 18 163Z" fill="#f7f4ed" stroke="#171613" strokeWidth="3" />
                <path d="M133 105Q196 79 264 105L265 153Q201 134 140 160L124 134Z" fill="#f7f4ed" stroke="#171613" strokeWidth="3" />
                <path d="M31 112Q74 103 112 113M150 113Q197 101 244 112" fill="none" stroke="#d0cbc1" strokeWidth="2" />
                <path d="M-5 153Q70 115 148 147Q224 168 296 132L298 218Q174 240 3 222Z" fill="url(#blanket)" stroke="#171613" strokeWidth="4" />
                <path d="M7 164Q80 133 147 159Q213 183 287 148M8 216Q137 231 291 210" fill="none" stroke="#626665" strokeWidth="2" opacity=".7" />
                <path d="M48 177Q73 169 98 178M159 181Q185 192 215 180M52 203Q76 196 101 205" fill="none" stroke="#777a76" strokeWidth="1.5" opacity=".75" />
                <path d="M7 219H299" stroke="#171613" strokeWidth="6" />
              </g>
            </RoomItem>

            <RoomItem id="desk" label="Desk" {...positionsFor("desk")} {...itemHandlers}>
              <g filter="url(#softShadow)">
                <rect x="16" y="93" width="392" height="22" rx="8" fill="#f8f6f0" stroke="#171613" strokeWidth="4" />
                <path d="M37 115V233M389 115V233" stroke="#171613" strokeWidth="9" />
                <path d="M45 119V231M382 119V231" stroke="#fdfbf7" strokeWidth="4" />
                <rect x="130" y="116" width="132" height="28" rx="3" fill="#e8e5dd" stroke="#171613" strokeWidth="3" />
                <path d="M151 128H181M210 128H241" stroke="#716c63" strokeWidth="3" strokeLinecap="round" />
                <path d="M17 97H407" stroke="#fffdf7" strokeWidth="2" opacity=".8" />
                <rect x="133" y="21" width="157" height="82" rx="4" fill="#23211d" stroke="#171613" strokeWidth="5" />
                <rect x="142" y="30" width="139" height="64" fill="#b9d5dd" />
                <path d="M150 79L184 46L208 69L230 44L272 82V94H150Z" fill="#758e84" />
                <circle cx="256" cy="44" r="9" fill="#f8e29b" />
                <rect x="196" y="103" width="31" height="8" fill="#26231f" />
                <rect x="88" y="78" width="27" height="18" rx="3" fill="#3b3934" />
                <path d="M80 98H126" stroke="#292722" strokeWidth="5" />
                <rect x="318" y="59" width="10" height="36" rx="5" fill="#26241f" />
                <ellipse cx="323" cy="57" rx="14" ry="7" fill="#f7f4ed" stroke="#171613" strokeWidth="3" />
              </g>
            </RoomItem>

            <RoomItem id="avatar" label="Abhijeet sitting at his desk" {...positionsFor("avatar")} {...itemHandlers}>
              <g>
                <ellipse cx="112" cy="211" rx="105" ry="12" fill="#22201c" opacity=".12" />
                <path d="M91 89H133L140 133H86Z" fill="#a66549" stroke="#171613" strokeWidth="3" />
                <ellipse cx="57" cy="62" rx="11" ry="17" fill="#a86448" stroke="#171613" strokeWidth="3" />
                <ellipse cx="151" cy="62" rx="11" ry="17" fill="#a86448" stroke="#171613" strokeWidth="3" />
                <path d="M60 42Q60 9 92 4Q127 -4 148 23Q159 37 151 67L141 83Q126 102 103 100Q77 98 65 78Z" fill="#aa6a4e" stroke="#171613" strokeWidth="3" />
                <path d="M50 67Q42 41 49 21Q58 -2 85 0Q118 -6 142 11Q163 25 159 54L151 75Q147 94 136 96L126 79Q111 87 96 78Q79 74 66 94L58 82Z" fill="#171613" stroke="#11110f" strokeWidth="4" strokeLinejoin="round" />
                <path d="M57 34Q67 13 84 9M75 42Q90 20 103 16M102 32Q119 11 138 23M124 40Q141 27 153 40M62 58Q69 48 77 46M137 56Q145 48 151 49M72 75Q80 65 90 66M105 68Q118 73 128 63M130 83L140 76" fill="none" stroke="#343431" strokeWidth="3" strokeLinecap="round" />
                <path d="M78 112Q104 101 135 111L167 122Q185 128 196 147L176 174L157 161V214H67V161L47 177L27 151Q37 128 56 121Z" fill="#181918" stroke="#11110f" strokeWidth="4" strokeLinejoin="round" />
                <path d="M43 137Q57 127 72 132L64 159L47 173L30 153Z" fill="#202220" stroke="#11110f" strokeWidth="3" />
                <path d="M158 132Q174 126 188 141L197 157L179 173L160 159Z" fill="#202220" stroke="#11110f" strokeWidth="3" />
                <path d="M47 155Q32 169 11 187Q5 194 11 201Q16 208 24 203L72 174M180 155Q193 166 218 185Q225 191 219 199Q214 206 206 201L157 173" fill="#aa6a4e" stroke="#171613" strokeWidth="4" strokeLinejoin="round" />
                <path d="M17 193L24 199M207 192L200 198" stroke="#68402f" strokeWidth="2" strokeLinecap="round" />
                <path d="M188 177L198 182M186 182L196 187" stroke="#d34855" strokeWidth="4" strokeLinecap="round" />
                <path d="M73 123Q108 135 151 122M77 150L87 156M143 151L154 145" fill="none" stroke="#454744" strokeWidth="2" opacity=".8" />
              </g>
            </RoomItem>

            <RoomItem id="plant" label="Desk plant" {...positionsFor("plant")} {...itemHandlers}>
              <g>
                <path d="M15 51Q3 24 19 8Q41 28 29 51M27 48Q32 16 54 12Q59 38 35 53M23 44Q14 25 4 23" fill="#738d64" stroke="#343d2e" strokeWidth="2" />
                <path d="M10 48H42L37 81H16Z" fill="#c57955" stroke="#171613" strokeWidth="3" />
                <path d="M8 49H44" stroke="#171613" strokeWidth="5" />
              </g>
            </RoomItem>

            <RoomItem id="lamp" label="Desk lamp — click to turn it on or off" {...positionsFor("lamp")} {...itemHandlers}>
              <g>
                {lampOn && <circle cx="39" cy="52" r="79" fill="url(#lampGlow)" pointerEvents="none" />}
                <path d="M33 93V57L18 40L31 15L60 28L43 48" fill="none" stroke="#171613" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M18 40Q38 28 60 42L49 57H28Z" fill="#f5e3ad" stroke="#171613" strokeWidth="4" />
                <path d="M24 58H51" stroke="#171613" strokeWidth="4" />
                <circle cx="33" cy="94" r="5" fill="#171613" />
              </g>
            </RoomItem>

            <RoomItem id="clock" label={`Wall clock, ${formatTime(minutes)} in India`} {...positionsFor("clock")} {...itemHandlers}>
              <g filter="url(#softShadow)">
                <circle cx="60" cy="60" r="51" fill="#fffef9" stroke="#171613" strokeWidth="4" />
                {Array.from({ length: 12 }, (_, i) => (
                  <path key={i} d="M60 17V23" stroke="#171613" strokeWidth={i % 3 === 0 ? 3.5 : 2.5} transform={`rotate(${i * 30} 60 60)`} />
                ))}
                <path d="M60 60V32" stroke="#171613" strokeWidth="4" strokeLinecap="round" transform={`rotate(${clockHour} 60 60)`} />
                <path d="M60 60V20" stroke="#171613" strokeWidth="2.5" strokeLinecap="round" transform={`rotate(${clockMinute} 60 60)`} />
                <circle cx="60" cy="60" r="4" fill="#171613" />
              </g>
            </RoomItem>

            <RoomItem id="calendar" label="Wall calendar" {...positionsFor("calendar")} {...itemHandlers}>
              <g filter="url(#softShadow)">
                <rect x="5" y="4" width="80" height="105" rx="4" fill="#fffefa" stroke="#171613" strokeWidth="3" />
                <rect x="8" y="8" width="74" height="24" fill="#171613" />
                <text x="45" y="24" textAnchor="middle" fill="white" fontSize="10" fontFamily="monospace">MY PLANS</text>
                <text x="45" y="76" textAnchor="middle" fill="#24221e" fontSize="42" fontFamily="monospace" fontWeight="500">{calendarDate.day}</text>
                <text x="45" y="96" textAnchor="middle" fill="#77736b" fontSize="8" fontFamily="monospace">{calendarDate.month}</text>
                <path d="M22 0V12M67 0V12" stroke="#171613" strokeWidth="3" />
              </g>
            </RoomItem>

            <RoomItem id="shelf" label="Wall shelf and astronaut helmet" {...positionsFor("shelf")} {...itemHandlers}>
              <g filter="url(#softShadow)">
                <path d="M0 69H144L135 81H9Z" fill="#f8f6ef" stroke="#171613" strokeWidth="4" />
                <path d="M17 81V105M126 81V105" stroke="#171613" strokeWidth="10" />
                <ellipse cx="72" cy="37" rx="36" ry="34" fill="#f4f1e9" stroke="#171613" strokeWidth="4" />
                <path d="M43 28Q66 15 99 28L96 47H45Z" fill="#25231f" />
                <path d="M49 52Q70 60 92 50" fill="none" stroke="#171613" strokeWidth="3" />
                <circle cx="93" cy="41" r="3" fill="#171613" />
              </g>
            </RoomItem>

            <RoomItem id="weights" label="Pair of dumbbells" {...positionsFor("weights")} {...itemHandlers}>
              <g fill="#171613">
                <rect x="9" y="34" width="76" height="9" rx="4" />
                <rect x="0" y="20" width="17" height="38" rx="6" />
                <rect x="78" y="20" width="17" height="38" rx="6" />
                <rect x="42" y="73" width="75" height="8" rx="4" />
                <rect x="31" y="61" width="17" height="34" rx="6" />
                <rect x="111" y="61" width="17" height="34" rx="6" />
              </g>
            </RoomItem>

            <RoomItem id="headphones" label="Headphones" {...positionsFor("headphones")} {...itemHandlers}>
              <g fill="none" stroke="#171613" strokeWidth="7">
                <path d="M7 35V26A25 25 0 0 1 57 26V35" />
                <rect x="2" y="31" width="13" height="24" rx="5" fill="#26241f" />
                <rect x="49" y="31" width="13" height="24" rx="5" fill="#26241f" />
              </g>
            </RoomItem>

            <RoomItem id="laptop" label="Laptop" {...positionsFor("laptop")} {...itemHandlers}>
              <g>
                <rect x="0" y="0" width="104" height="62" rx="5" fill="#24221e" stroke="#171613" strokeWidth="3" />
                <rect x="7" y="7" width="90" height="47" fill="#c7d9dc" />
                <path d="M12 45L37 21L52 37L70 18L93 43V52H12Z" fill="#728678" />
                <path d="M-9 64H115L103 71H2Z" fill="#d5d1c9" stroke="#171613" strokeWidth="3" />
                <circle cx="53" cy="59" r="2" fill="#77736b" />
              </g>
            </RoomItem>

            <RoomItem id="phone" label="Phone" {...positionsFor("phone")} {...itemHandlers}>
              <g filter="url(#softShadow)">
                <rect x="0" y="0" width="38" height="67" rx="7" fill="#171613" />
                <rect x="4" y="7" width="30" height="50" rx="3" fill="#b8d5de" />
                <circle cx="19" cy="62" r="2" fill="#dcd8cf" />
                <path d="M7 43L17 29L26 38L32 31V54H7Z" fill="#748a73" />
              </g>
            </RoomItem>

            <RoomItem id="mug" label="Coffee mug" {...positionsFor("mug")} {...itemHandlers}>
              <g>
                <path d="M3 14H44L39 53H9Z" fill="#f8f6ef" stroke="#171613" strokeWidth="3" />
                <path d="M43 23Q62 20 53 39L41 42" fill="none" stroke="#171613" strokeWidth="4" />
                <path d="M9 21H39" stroke="#92775a" strokeWidth="4" />
                <path d="M16 5Q11 -1 17 -6M29 5Q24 -1 30 -6" fill="none" stroke="#817c72" strokeWidth="2" />
              </g>
            </RoomItem>

            <RoomItem id="photo" label="Photo of Abhijeet" {...positionsFor("photo")} {...itemHandlers}>
              <g filter="url(#softShadow)">
                <rect x="0" y="0" width="60" height="84" rx="3" fill="#f7f4eb" stroke="#171613" strokeWidth="3" />
                <image
                  href="/abhijeet-profile.jpeg"
                  x="5"
                  y="5"
                  width="50"
                  height="59"
                  preserveAspectRatio="xMidYMid slice"
                />
                <rect x="5" y="5" width="50" height="59" fill="none" stroke="#7a756b" strokeWidth="1" />
                <text x="30" y="77" textAnchor="middle" fill="#36332d" fontSize="7" fontFamily="monospace" letterSpacing="1">ABHIJEET</text>
              </g>
            </RoomItem>

            <RoomItem id="chair" label="Desk chair" {...positionsFor("chair")} {...itemHandlers}>
              <g filter="url(#softShadow)">
                <path d="M30 0H125Q145 0 145 20V119Q145 143 123 143H35Q12 143 12 119V20Q12 0 30 0Z" fill="#292824" stroke="#171613" strokeWidth="5" />
                <path d="M34 11H121Q133 11 133 25V112Q133 128 119 128H38Q24 128 24 112V25Q24 11 34 11Z" fill="url(#chairFabric)" stroke="#b8b4ab" strokeWidth="2" />
                <path d="M34 28Q79 40 123 28M29 101Q80 91 128 101" fill="none" stroke="#c4c0b7" strokeWidth="2" />
                <path d="M31 42L56 73M128 41L104 73" stroke="#e6e3dc" strokeWidth="2" opacity=".7" />
                <path d="M30 82Q79 71 126 82" fill="none" stroke="#a8a49b" strokeWidth="3" />
                <path d="M11 83H0Q-8 83 -8 92V103Q-8 112 1 112H14M145 83H157Q166 83 166 93V103Q166 112 157 112H144" fill="#292824" stroke="#171613" strokeWidth="4" />
                <path d="M-3 87H10V104H-3M151 87H162V104H151" fill="#e6e3dc" stroke="#171613" strokeWidth="3" />
                <rect x="46" y="138" width="68" height="33" rx="8" fill="#24231f" stroke="#171613" strokeWidth="4" />
                <path d="M80 170V215M80 215L28 234M80 215L132 234M80 215L41 257M80 215L119 257M80 215V262" fill="none" stroke="#282722" strokeWidth="9" strokeLinecap="round" />
                <path d="M80 173V214" stroke="#89857c" strokeWidth="3" />
                <circle cx="28" cy="236" r="10" fill="#211f1c" stroke="#11110f" strokeWidth="3" />
                <circle cx="132" cy="236" r="10" fill="#211f1c" stroke="#11110f" strokeWidth="3" />
                <circle cx="41" cy="259" r="10" fill="#211f1c" stroke="#11110f" strokeWidth="3" />
                <circle cx="119" cy="259" r="10" fill="#211f1c" stroke="#11110f" strokeWidth="3" />
                <circle cx="80" cy="264" r="10" fill="#211f1c" stroke="#11110f" strokeWidth="3" />
                <circle cx="28" cy="234" r="3" fill="#d1cec6" />
                <circle cx="132" cy="234" r="3" fill="#d1cec6" />
                <circle cx="41" cy="257" r="3" fill="#d1cec6" />
                <circle cx="119" cy="257" r="3" fill="#d1cec6" />
                <circle cx="80" cy="262" r="3" fill="#d1cec6" />
              </g>
            </RoomItem>
          </svg>
        </div>
        <span className={styles.sceneHint}>On a phone? Swipe the room sideways. Drag items or use arrow keys.</span>
      </div>

      <div className={styles.interactionBar}>
        <nav className={styles.roomTabs} aria-label="Explore the room">
          {roomTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={panel === tab.id ? styles.activeTab : ""}
              aria-pressed={panel === tab.id}
              onClick={() => selectTab(tab.id)}
            >
              <span aria-hidden="true">{tab.icon}</span>{tab.label}
            </button>
          ))}
          <button type="button" className={panel === "weather" ? styles.activeTab : ""} aria-pressed={panel === "weather"} onClick={() => setPanel("weather")}>
            <span aria-hidden="true">◷</span>Time &amp; weather
          </button>
        </nav>

        <aside className={styles.infoPanel}>
          {panel === "weather" ? (
            <>
              <div className={styles.panelHeading}>
                <div><p className={styles.eyebrow}>TIME IN INDIA</p><h3>{formatTime(minutes)}</h3></div>
                <span className={styles.liveBadge}>{liveTime ? "LIVE" : "CUSTOM"}</span>
              </div>
              <label className={styles.timeControl}>
                <span className={styles.visuallyHidden}>Set the room time</span>
                <input
                  type="range"
                  min="0"
                  max="1439"
                  step="1"
                  value={minutes}
                  onChange={(event) => {
                    setMinutes(Number(event.target.value));
                    setLiveTime(false);
                  }}
                />
              </label>
              <div className={styles.controlLabel}><span>Sunrise · 6:33 AM</span><span>Sunset · 5:06 PM</span></div>
              <div className={styles.choiceRow}>
                {[
                  ["Sunrise", 6 * 60 + 33], ["Noon", 12 * 60], ["Sunset", 17 * 60 + 6], ["Night", 21 * 60], ["3 AM", 180],
                ].map(([label, value]) => (
                  <button key={label} type="button" onClick={() => { setMinutes(Number(value)); setLiveTime(false); }}>{label}</button>
                ))}
              </div>
              <p className={styles.eyebrow}>ROOM SKY</p>
              <div className={styles.choiceRow}>
                {weatherOptions.map((option) => (
                  <button key={option} type="button" className={weather === option ? styles.selectedChoice : ""} aria-pressed={weather === option} onClick={() => setWeather(option)}>
                    {option[0].toUpperCase() + option.slice(1)}
                  </button>
                ))}
              </div>
              <div className={styles.panelFooter}>
                <span>Lamp <strong>{lampOn ? "On" : "Off"}</strong></span>
                <button type="button" onClick={() => setLampOn((on) => !on)}>{lampOn ? "Turn off" : "Turn on"}</button>
                <button type="button" disabled={liveTime} onClick={() => { setMinutes(getIndiaTime()); setLiveTime(true); }}>Back to live</button>
              </div>
            </>
          ) : panel === "desk" ? (
            <>
              <p className={styles.eyebrow}>MY DESK / WHAT I’M BUILDING</p>
              <h3>A little room for big ideas.</h3>
              <p>Full-stack projects, AI experiments, and the occasional cup of coffee. Pick up any item in the room to move it around.</p>
              <div className={styles.linkRow}>
                <a href="https://github.com/Abhijeet200705/AI-Interview-Platform" target="_blank" rel="noopener noreferrer">AI Interview Platform ↗</a>
                <a href="https://github.com/Abhijeet200705/resume-analyser" target="_blank" rel="noopener noreferrer">MindVista ↗</a>
              </div>
            </>
          ) : panel === "laptop" ? (
            <>
              <p className={styles.eyebrow}>OPEN ON MY SCREEN</p>
              <h3>Currently making useful things.</h3>
              <p>My projects bring together clean interfaces, thoughtful APIs, and practical AI.</p>
              <div className={styles.linkRow}>
                <a href="https://github.com/Abhijeet200705" target="_blank" rel="noopener noreferrer">Explore my GitHub ↗</a>
                <a href="https://github.com/Abhijeet200705/AI-Interview-Platform" target="_blank" rel="noopener noreferrer">Interview platform ↗</a>
              </div>
            </>
          ) : panel === "phone" ? (
            <>
              <p className={styles.eyebrow}>A QUICK HELLO</p>
              <h3>Let’s make something great.</h3>
              <p>Open to internship opportunities, thoughtful collaborations, and conversations about software and AI.</p>
              <div className={styles.linkRow}>
                <a href="mailto:abhijeetbeheraab07c@gmail.com">Send me an email ↗</a>
                <a href="https://www.linkedin.com/in/abhijeet-behera-9469b0321/" target="_blank" rel="noopener noreferrer">Find me on LinkedIn ↗</a>
              </div>
            </>
          ) : (
            <>
              <p className={styles.eyebrow}>HI, I’M ABHIJEET</p>
              <h3>Welcome to my room.</h3>
              <p>A little corner of the internet for the things I build and the tools I use. Click an object to explore, or drag it wherever you like.</p>
              <div className={styles.panelFooter}>
                <span>Lighting</span>
                <button type="button" onClick={() => setLampOn((on) => !on)}>{lampOn ? "Lamp on" : "Lamp off"}</button>
                <button type="button" onClick={() => setNight((value) => !value)}>{night ? "Switch to day" : "Switch to night"}</button>
              </div>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
