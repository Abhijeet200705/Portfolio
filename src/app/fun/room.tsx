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
                <stop offset="0" stopColor={night ? "#555b60" : "#f4f1e9"} />
                <stop offset=".72" stopColor={night ? "#42464a" : "#e8e3d8"} />
                <stop offset="1" stopColor={night ? "#383c3f" : "#ded8cc"} />
              </linearGradient>
              <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={night ? "#26384f" : "#8eb6cb"} />
                <stop offset="1" stopColor={night ? "#657b8a" : "#e4d8c3"} />
              </linearGradient>
              <pattern id="brick" width="60" height="26" patternUnits="userSpaceOnUse">
                <rect width="60" height="26" fill="#a8664d" />
                <path d="M0 13H60M30 0V13M0 13V26M60 13V26" fill="none" stroke="#d7a184" strokeWidth="2" />
              </pattern>
              <pattern id="floorboards" width="180" height="72" patternUnits="userSpaceOnUse">
                <rect width="180" height="72" fill={night ? "#55514a" : "#b99772"} />
                <path d="M0 2H180M0 36H180M0 70H180M55 2V36M145 36V70" fill="none" stroke={night ? "#45413b" : "#9a7959"} strokeWidth="2" />
                <path d="M12 15H42M104 50H131M153 20H171M69 27H93M20 57H38" stroke={night ? "#71695e" : "#d3b995"} strokeWidth="1.5" opacity=".62" />
              </pattern>
              <pattern id="plaster" width="84" height="84" patternUnits="userSpaceOnUse">
                <path d="M7 16L21 13M48 39L69 35M16 68L34 65M59 9L73 7" stroke={night ? "#d2cbbc" : "#8d8374"} strokeWidth="1" opacity=".2" />
                <circle cx="34" cy="27" r="1" fill={night ? "#d4cbbc" : "#9c9486"} opacity=".2" />
                <circle cx="70" cy="72" r="1.2" fill={night ? "#d4cbbc" : "#9c9486"} opacity=".16" />
              </pattern>
              <pattern id="woodGrain" width="120" height="48" patternUnits="userSpaceOnUse">
                <rect width="120" height="48" fill="url(#deskWood)" />
                <path d="M0 11Q35 7 67 11T120 10M0 28Q26 31 56 27T120 29M15 40Q45 37 78 41" fill="none" stroke="#754b32" strokeWidth="1" opacity=".3" />
                <path d="M32 16Q40 12 47 16M88 34Q94 30 100 34" fill="none" stroke="#e9c49a" strokeWidth="1" opacity=".38" />
              </pattern>
              <linearGradient id="linen" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fffdf8" />
                <stop offset=".58" stopColor="#e9e3d8" />
                <stop offset="1" stopColor="#c9c0b2" />
              </linearGradient>
              <linearGradient id="blanket" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#353b3d" />
                <stop offset=".55" stopColor="#181b1d" />
                <stop offset="1" stopColor="#292d2e" />
              </linearGradient>
              <linearGradient id="chairFabric" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#d8d3c9" />
                <stop offset=".42" stopColor="#f5f1e8" />
                <stop offset="1" stopColor="#c2bcaf" />
              </linearGradient>
              <linearGradient id="deskWood" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#c79a6f" />
                <stop offset=".48" stopColor="#a77853" />
                <stop offset="1" stopColor="#775139" />
              </linearGradient>
              <linearGradient id="skin" x1="0" y1="0" x2="1" y2=".7">
                <stop offset="0" stopColor="#d99a70" />
                <stop offset=".48" stopColor="#bb7956" />
                <stop offset="1" stopColor="#8f563f" />
              </linearGradient>
              <linearGradient id="hair" x1="0" y1="0" x2=".8" y2="1">
                <stop offset="0" stopColor="#302b29" />
                <stop offset=".42" stopColor="#181716" />
                <stop offset="1" stopColor="#0d0d0c" />
              </linearGradient>
              <linearGradient id="shirt" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#343533" />
                <stop offset=".38" stopColor="#191a19" />
                <stop offset="1" stopColor="#0d0e0e" />
              </linearGradient>
              <linearGradient id="metal" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#555b5b" />
                <stop offset=".35" stopColor="#d8d8d2" />
                <stop offset=".68" stopColor="#777e7c" />
                <stop offset="1" stopColor="#343a39" />
              </linearGradient>
              <filter id="softShadow" x="-30%" y="-30%" width="160%" height="170%">
                <feDropShadow dx="0" dy="11" stdDeviation="10" floodColor="#24201a" floodOpacity=".23" />
              </filter>
              <filter id="contactShadow" x="-50%" y="-50%" width="200%" height="220%">
                <feGaussianBlur stdDeviation="9" />
              </filter>
              <radialGradient id="lampGlow">
                <stop offset="0" stopColor="#f4c978" stopOpacity=".52" />
                <stop offset="1" stopColor="#f4c978" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect width="1200" height="720" fill={night ? "#34383a" : "#e9e5dc"} />
            <path d="M74 54H1128V560H74Z" fill="url(#wall)" stroke={night ? "#25292b" : "#807869"} strokeWidth="2" />
            <path d="M74 54H1128V560H74Z" fill="url(#plaster)" opacity=".62" pointerEvents="none" />
            <path d="M74 560H1128L1200 720H0Z" fill={night ? "#474641" : "url(#floorboards)"} />
            <path d="M74 560H1128M0 686H1200M155 565L95 720M365 565L335 720M585 565L585 720M805 565L855 720M1015 565L1115 720" fill="none" stroke={night ? "#292b2b" : "#785f47"} strokeWidth="2" opacity=".48" />
            <path d="M74 544H1128V563H74Z" fill={night ? "#303334" : "#a99274"} />
            <path d="M74 544H1128V548H74Z" fill={night ? "#71716b" : "#d8c9b2"} opacity=".72" />
            <path d="M84 560H1118" stroke={night ? "#292b2b" : "#685842"} strokeWidth="2" opacity=".7" />
            <ellipse cx="650" cy="662" rx="280" ry="54" fill="#25211d" opacity=".17" filter="url(#contactShadow)" />
            <ellipse cx="650" cy="650" rx="270" ry="66" fill={night ? "#8c8981" : "#9c8873"} opacity=".48" />
            <ellipse cx="650" cy="644" rx="251" ry="61" fill={night ? "#6d6d67" : "#d3c9b8"} />
            <ellipse cx="650" cy="644" rx="239" ry="52" fill={night ? "#424546" : "#d9d0c2"} stroke={night ? "#25292b" : "#756a5c"} strokeWidth="2" />
            <ellipse cx="650" cy="644" rx="226" ry="42" fill={night ? "#535654" : "#e5ddd0"} stroke={night ? "#898880" : "#b2a48f"} strokeWidth="1" />
            <ellipse cx="650" cy="644" rx="214" ry="33" fill="none" stroke={night ? "#363a3b" : "#998b77"} strokeWidth="1.5" strokeDasharray="2 7" opacity=".8" />
            <path d="M501 646Q650 619 799 646M512 658Q650 634 788 658" fill="none" stroke={night ? "#91918a" : "#b9aa94"} strokeWidth="1" opacity=".6" />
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
                <path d="M18 105Q34 82 53 101Q70 73 93 101Q113 91 128 110H18ZM160 86Q177 63 196 82Q217 68 238 91V115H160Z" fill={night ? "#c1c8cb" : "#f4f1e8"} opacity=".94" />
                {(weather === "rain" || weather === "storm") && (
                  <path d="M54 91L49 105M86 99L81 113M183 79L178 94M218 88L213 103" stroke="#d7edf3" strokeWidth="3" />
                )}
                {weather === "fog" && <rect x="18" y="84" width="234" height="82" fill="#f5f3ec" opacity=".5" />}
                <path d="M18 132Q53 121 88 132T158 132T253 129V183H18Z" fill="#81958a" opacity=".7" />
                <path d="M17 145Q49 134 80 143T142 141T202 144T253 138V185H17Z" fill="#64776f" />
                <path d="M27 131V158M37 127V154M60 140V161M75 136V160M100 128V156M118 132V158M146 141V163M166 136V159M190 131V158M217 140V162M238 134V160" stroke="#aeb5a4" strokeWidth="1.3" opacity=".55" />
                <path d="M21 166Q35 151 48 166Q61 150 76 168Q91 149 110 168Q123 151 137 168Q155 148 173 168Q188 151 202 167Q220 147 237 166L253 160V188H18Z" fill="#526b54" />
                <path d="M22 172Q39 164 53 173T86 171T118 173T151 170T187 173T224 169T251 172" fill="none" stroke="#91a17a" strokeWidth="4" opacity=".66" />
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
                <ellipse cx="150" cy="225" rx="155" ry="15" fill="#211c17" opacity=".2" filter="url(#contactShadow)" />
                <path d="M5 40Q7 12 33 12H258Q283 12 286 39V203H5Z" fill="#584638" stroke="#33281f" strokeWidth="4" />
                <path d="M16 43Q17 25 36 25H255Q273 25 275 44V182H16Z" fill="url(#chairFabric)" stroke="#b7a995" strokeWidth="2" />
                <path d="M27 48V171M264 48V171" stroke="#c4b9a8" strokeWidth="2" opacity=".65" />
                <path d="M8 189Q150 180 292 191L284 227H16Z" fill="url(#deskWood)" stroke="#4a3628" strokeWidth="4" />
                <path d="M22 196Q150 188 277 198" fill="none" stroke="#e0bd94" strokeWidth="2" opacity=".72" />
                <path d="M31 50Q76 36 126 53L177 78L176 122Q94 111 23 136Z" fill="url(#linen)" stroke="#c3b9aa" strokeWidth="2" />
                <path d="M146 54Q202 34 258 55L265 128Q210 106 145 133L125 88Z" fill="url(#linen)" stroke="#c3b9aa" strokeWidth="2" />
                <path d="M36 61Q77 50 110 62M156 62Q199 49 241 61" fill="none" stroke="#fffdf8" strokeWidth="2" opacity=".8" />
                <path d="M9 119Q66 94 126 119Q197 146 290 108L294 193Q220 222 134 204Q58 193 5 210Z" fill="url(#blanket)" stroke="#171819" strokeWidth="3" />
                <path d="M12 132Q72 108 126 132Q194 161 284 120M10 181Q92 196 146 195M153 196Q220 205 289 181" fill="none" stroke="#707475" strokeWidth="2" opacity=".58" />
                <path d="M30 146Q58 137 87 143M177 164Q205 175 242 160M35 180Q64 173 93 180" fill="none" stroke="#929696" strokeWidth="1.2" opacity=".55" />
                <path d="M10 207Q148 229 291 202" fill="none" stroke="#4a3628" strokeWidth="5" />
                <path d="M28 228V238M266 225V237" stroke="#38291f" strokeWidth="8" strokeLinecap="round" />
              </g>
            </RoomItem>

            <RoomItem id="desk" label="Desk" {...positionsFor("desk")} {...itemHandlers}>
              <g filter="url(#softShadow)">
                <ellipse cx="211" cy="235" rx="205" ry="16" fill="#211c17" opacity=".19" filter="url(#contactShadow)" />
                <path d="M36 113V231M388 113V231" stroke="#503a2b" strokeWidth="13" />
                <path d="M42 117V228M382 117V228" stroke="#d1a77c" strokeWidth="3" opacity=".72" />
                <path d="M16 95Q16 89 24 89H400Q408 89 408 96V113H16Z" fill="url(#woodGrain)" stroke="#523a29" strokeWidth="4" />
                <path d="M21 96H402" stroke="#e3bd95" strokeWidth="2" opacity=".75" />
                <path d="M129 115H264V143Q264 147 259 147H134Q129 147 129 143Z" fill="#9a6c4a" stroke="#523a29" strokeWidth="2" />
                <path d="M133 120H260V139H133Z" fill="url(#deskWood)" />
                <path d="M149 128H183M211 128H243" stroke="#d7b38f" strokeWidth="2" strokeLinecap="round" />
                <circle cx="197" cy="133" r="2.5" fill="#493526" />
                <rect x="133" y="21" width="157" height="82" rx="5" fill="#191b1c" stroke="#393b3b" strokeWidth="5" />
                <rect x="142" y="30" width="139" height="64" fill="#17232a" />
                <path d="M150 82L184 47L208 69L230 43L272 81V94H150Z" fill="#63776f" />
                <path d="M153 87H268M161 39H207" stroke="#9db2b0" strokeWidth="1.5" opacity=".55" />
                <circle cx="256" cy="44" r="9" fill="#e4c985" />
                <rect x="196" y="103" width="31" height="8" fill="#353535" />
                <path d="M182 110H241" stroke="#555758" strokeWidth="3" />
                <rect x="88" y="78" width="27" height="18" rx="3" fill="#35383a" />
                <path d="M80 98H126" stroke="#292722" strokeWidth="5" />
                <rect x="318" y="59" width="10" height="36" rx="5" fill="#383b3c" />
                <ellipse cx="323" cy="57" rx="14" ry="7" fill="#eee9df" stroke="#343433" strokeWidth="2" />
              </g>
            </RoomItem>

            <RoomItem id="avatar" label="Abhijeet sitting at his desk" {...positionsFor("avatar")} {...itemHandlers}>
              <g>
                <ellipse cx="111" cy="211" rx="91" ry="13" fill="#211c17" opacity=".2" filter="url(#contactShadow)" />
                <path d="M78 126C59 119 40 107 28 92C18 80 18 67 28 59C38 52 49 60 55 73L69 50C75 39 84 33 92 37C100 41 98 50 92 58L78 79C71 90 73 99 86 108L92 115C87 122 83 126 78 126Z" fill="url(#skin)" stroke="#754b39" strokeWidth="2.5" strokeLinejoin="round" />
                <path d="M32 64Q39 60 45 70M37 88Q46 99 56 104" fill="none" stroke="#e0aa7f" strokeWidth="2" strokeLinecap="round" opacity=".75" />
                <g transform="translate(222 0) scale(-1 1)">
                  <path d="M78 126C59 119 40 107 28 92C18 80 18 67 28 59C38 52 49 60 55 73L69 50C75 39 84 33 92 37C100 41 98 50 92 58L78 79C71 90 73 99 86 108L92 115C87 122 83 126 78 126Z" fill="url(#skin)" stroke="#754b39" strokeWidth="2.5" strokeLinejoin="round" />
                  <path d="M32 64Q39 60 45 70M37 88Q46 99 56 104" fill="none" stroke="#e0aa7f" strokeWidth="2" strokeLinecap="round" opacity=".75" />
                </g>
                <path d="M79 105Q104 94 137 105L169 118Q184 125 195 145L177 170L158 157V215H62V157L43 171L25 145Q37 125 53 118Z" fill="url(#shirt)" stroke="#101111" strokeWidth="3" strokeLinejoin="round" />
                <path d="M80 107Q109 123 138 107M62 145Q76 157 95 157M160 145Q145 157 127 157" fill="none" stroke="#565753" strokeWidth="2" opacity=".72" />
                <path d="M68 128Q83 135 98 141M151 128Q137 136 122 141M66 178Q83 173 101 179M158 178Q140 173 123 179" fill="none" stroke="#71716b" strokeWidth="1.5" opacity=".55" />
                <path d="M79 119L95 132M143 119L127 132" fill="none" stroke="#0d0e0e" strokeWidth="3" />
                <path d="M77 160Q110 166 143 160" fill="none" stroke="#090a0a" strokeWidth="2" opacity=".8" />
                <path d="M91 96H131L140 124Q112 139 82 124Z" fill="url(#skin)" stroke="#86563f" strokeWidth="2" />
                <ellipse cx="111" cy="55" rx="49" ry="49" fill="url(#skin)" stroke="#704836" strokeWidth="2.5" />
                <path d="M62 63Q53 28 75 10Q96 -7 128 3Q153 9 162 32L158 59Q152 69 143 73L137 50Q125 43 113 47Q95 49 83 69L73 77Z" fill="url(#hair)" stroke="#111110" strokeWidth="3" strokeLinejoin="round" />
                <path d="M68 31Q78 10 97 7M91 28Q107 7 128 12M118 32Q138 17 153 34" fill="none" stroke="#5a5149" strokeWidth="2.5" strokeLinecap="round" opacity=".56" />
                <path d="M72 54Q76 44 85 42M138 45Q148 46 152 55" fill="none" stroke="#302d2a" strokeWidth="2" opacity=".65" />
                <path d="M61 77Q76 89 91 93M155 76Q144 88 131 93" fill="none" stroke="#945d43" strokeWidth="2" opacity=".55" />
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
                <ellipse cx="80" cy="264" rx="86" ry="13" fill="#211c17" opacity=".16" filter="url(#contactShadow)" />
                <path d="M30 0H125Q145 0 145 22V113Q145 143 122 143H34Q11 143 11 115V21Q11 0 30 0Z" fill="#373735" stroke="#252524" strokeWidth="4" />
                <path d="M34 9H121Q135 9 135 25V108Q135 130 119 130H38Q21 130 21 109V25Q21 9 34 9Z" fill="url(#chairFabric)" stroke="#a8a296" strokeWidth="1.5" />
                <path d="M33 22Q78 34 124 22M28 107Q80 95 128 107" fill="none" stroke="#d8d2c7" strokeWidth="1.5" />
                <path d="M30 39Q40 61 56 76M127 39Q116 62 101 76" fill="none" stroke="#b4ad9f" strokeWidth="2" opacity=".8" />
                <path d="M35 88Q79 76 121 88" fill="none" stroke="#c2bbaf" strokeWidth="2" />
                <path d="M42 48Q78 58 113 48" fill="none" stroke="#fffdf8" strokeWidth="2" opacity=".55" />
                <path d="M11 82H0Q-8 82 -8 92V103Q-8 112 1 112H13M145 82H157Q166 82 166 92V103Q166 112 157 112H145" fill="none" stroke="#373735" strokeWidth="8" strokeLinecap="round" />
                <path d="M-3 87H10V104H-3M151 87H162V104H151" fill="url(#metal)" stroke="#3b3b39" strokeWidth="2" />
                <path d="M42 137Q80 127 118 137L112 169H48Z" fill="url(#chairFabric)" stroke="#373735" strokeWidth="4" />
                <path d="M50 145Q80 138 110 145" fill="none" stroke="#b7b0a5" strokeWidth="2" />
                <path d="M80 169V215M80 215L28 234M80 215L132 234M80 215L41 257M80 215L119 257M80 215V262" fill="none" stroke="url(#metal)" strokeWidth="9" strokeLinecap="round" />
                <path d="M80 173V214" stroke="#e5e3dd" strokeWidth="2" />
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
