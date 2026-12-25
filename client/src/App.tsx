import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { api } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
const FIELDS = actionFields<typeof Actions>();

// ── App directory ─────────────────────────────────────────────────────
// English names plus Hindi/Hinglish aliases, so voice commands are
// understood in either language while the interface stays in English.
const APPS = [
  { name: "WhatsApp", icon: "💬", url: "https://wa.me/", color: "#25D366", aliases: ["whatsapp", "whats app", "व्हाट्सएप", "वाट्सएप", "वॉट्सऐप"] },
  { name: "YouTube", icon: "▶️", url: "https://www.youtube.com", color: "#FF0000", aliases: ["youtube", "you tube", "यूट्यूब", "युट्यूब"] },
  { name: "Instagram", icon: "📸", url: "https://www.instagram.com", color: "#E1306C", aliases: ["instagram", "insta", "इंस्टाग्राम"] },
  { name: "Gmail", icon: "✉️", url: "https://mail.google.com", color: "#EA4335", aliases: ["gmail", "जीमेल"] },
  { name: "Google", icon: "🔍", url: "https://www.google.com", color: "#4285F4", aliases: ["google", "गूगल"] },
  { name: "Maps", icon: "🗺️", url: "https://maps.google.com", color: "#34A853", aliases: ["maps", "map", "मैप्स", "मैप", "नक्शा"] },
  { name: "Spotify", icon: "🎵", url: "https://open.spotify.com", color: "#1DB954", aliases: ["spotify", "स्पॉटिफाई"] },
  { name: "Telegram", icon: "✈️", url: "https://web.telegram.org", color: "#229ED9", aliases: ["telegram", "टेलीग्राम"] },
  { name: "Facebook", icon: "👍", url: "https://www.facebook.com", color: "#1877F2", aliases: ["facebook", "face book", "फेसबुक"] },
  { name: "X", icon: "𝕏", url: "https://x.com", color: "#e2e8f0", aliases: ["twitter", "ट्विटर"] },
  { name: "LinkedIn", icon: "💼", url: "https://www.linkedin.com", color: "#0A66C2", aliases: ["linkedin", "लिंक्डइन"] },
  { name: "GitHub", icon: "🐙", url: "https://github.com", color: "#e2e8f0", aliases: ["github", "गिटहब"] },
  { name: "Amazon", icon: "🛒", url: "https://www.amazon.in", color: "#FF9900", aliases: ["amazon", "अमेज़न", "अमेजन"] },
  { name: "Flipkart", icon: "🛍️", url: "https://www.flipkart.com", color: "#2874F0", aliases: ["flipkart", "फ्लिपकार्ट"] },
  { name: "Netflix", icon: "🎬", url: "https://www.netflix.com", color: "#E50914", aliases: ["netflix", "नेटफ्लिक्स"] },
  { name: "ChatGPT", icon: "🧠", url: "https://chatgpt.com", color: "#10a37f", aliases: ["chatgpt", "chat gpt", "चैटजीपीटी"] },
  { name: "Drive", icon: "📁", url: "https://drive.google.com", color: "#FBBC04", aliases: ["drive", "ड्राइव"] },
  { name: "Photos", icon: "🖼️", url: "https://photos.google.com", color: "#f472b6", aliases: ["photos", "gallery", "फोटो", "गैलरी"] },
  { name: "Calendar", icon: "📅", url: "https://calendar.google.com", color: "#38bdf8", aliases: ["calendar", "कैलेंडर"] },
  { name: "News", icon: "📰", url: "https://news.google.com", color: "#facc15", aliases: ["news", "खबर", "न्यूज़", "समाचार"] },
  { name: "Weather", icon: "🌤️", url: "https://www.google.com/search?q=weather+today", color: "#7dd3fc", aliases: ["weather", "मौसम"] },
  { name: "Zomato", icon: "🍔", url: "https://www.zomato.com", color: "#e23744", aliases: ["zomato", "ज़ोमैटो", "जोमैटो"] },
  { name: "Swiggy", icon: "🛵", url: "https://www.swiggy.com", color: "#fc8019", aliases: ["swiggy", "स्विगी"] },
  { name: "Uber", icon: "🚖", url: "https://www.uber.com", color: "#e2e8f0", aliases: ["uber", "उबर"] },
  { name: "Paytm", icon: "💳", url: "https://paytm.com", color: "#00b9f1", aliases: ["paytm", "पेटीएम"] },
  { name: "PhonePe", icon: "📲", url: "https://www.phonepe.com", color: "#a78bfa", aliases: ["phonepe", "phone pe", "फोनपे"] },
  { name: "Hotstar", icon: "⭐", url: "https://www.hotstar.com", color: "#38bdf8", aliases: ["hotstar", "हॉटस्टार"] },
  { name: "Call", icon: "📞", url: "tel:", color: "#22d3ee", aliases: ["dialer", "डायलर"] },
  { name: "Message", icon: "💌", url: "sms:", color: "#a78bfa", aliases: ["sms app"] },
];

type PlatformId = "iphone" | "android" | "mac" | "windows" | "other";

// ── Platform logos, drawn in code as SVG ──────────────────────────────
// Recognisable brand-style marks (Apple, Windows, Android) rendered
// locally — no trademark image files are hotlinked or copied in.
const APPLE_PATH =
  "M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.4-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-33.8z";

function PlatformLogo({ platform, className = "h-12 w-12" }: { platform: string; className?: string }) {
  const common = { viewBox: "0 0 100 100", className, "aria-hidden": true, focusable: false } as const;
  if (platform === "iphone") {
    return (
      <svg {...common}>
        <rect x="29" y="4" width="42" height="92" rx="11" fill="#0b1220" stroke="#cbd5e1" strokeWidth="3" />
        <rect x="42" y="10" width="16" height="4.5" rx="2.25" fill="#334155" />
        <g transform="translate(37.5 33) scale(0.065)"><path d={APPLE_PATH} fill="#f8fafc" /></g>
        <rect x="41" y="88" width="18" height="3" rx="1.5" fill="#64748b" />
      </svg>
    );
  }
  if (platform === "mac") {
    return (
      <svg {...common}>
        <rect x="13" y="18" width="74" height="52" rx="6" fill="#0b1220" stroke="#cbd5e1" strokeWidth="3" />
        <g transform="translate(40.5 29) scale(0.05)"><path d={APPLE_PATH} fill="#f8fafc" /></g>
        <path d="M6 78 L94 78 L100 88 Q100 91 96 91 L4 91 Q0 91 0 88 Z" fill="#94a3b8" />
        <rect x="42" y="78" width="16" height="4" rx="2" fill="#64748b" />
      </svg>
    );
  }
  if (platform === "windows") {
    return (
      <svg {...common}>
        <polygon points="10,20 45,15 45,46 10,46" fill="#f25022" />
        <polygon points="51,14 90,8 90,46 51,46" fill="#7fba00" />
        <polygon points="10,52 45,52 45,83 10,78" fill="#00a4ef" />
        <polygon points="51,52 90,52 90,90 51,84" fill="#ffb900" />
      </svg>
    );
  }
  if (platform === "android") {
    return (
      <svg {...common}>
        <line x1="35" y1="24" x2="27" y2="10" stroke="#3ddc84" strokeWidth="4" strokeLinecap="round" />
        <line x1="65" y1="24" x2="73" y2="10" stroke="#3ddc84" strokeWidth="4" strokeLinecap="round" />
        <path d="M24 46 a26 22 0 0 1 52 0 Z" fill="#3ddc84" />
        <circle cx="39" cy="36" r="3.2" fill="#0b1220" />
        <circle cx="61" cy="36" r="3.2" fill="#0b1220" />
        <rect x="24" y="50" width="52" height="34" rx="7" fill="#3ddc84" />
        <rect x="12" y="52" width="9" height="26" rx="4.5" fill="#3ddc84" />
        <rect x="79" y="52" width="9" height="26" rx="4.5" fill="#3ddc84" />
        <rect x="34" y="84" width="10" height="12" rx="5" fill="#3ddc84" />
        <rect x="56" y="84" width="10" height="12" rx="5" fill="#3ddc84" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <rect x="30" y="6" width="40" height="88" rx="9" fill="#0b1220" stroke="#94a3b8" strokeWidth="3" />
      <circle cx="50" cy="86" r="3" fill="#64748b" />
      <rect x="38" y="18" width="24" height="52" rx="3" fill="#1e293b" />
    </svg>
  );
}

const PLATFORMS: { id: PlatformId; label: string; setup: string[] }[] = [
  {
    id: "iphone", label: "iPhone / iPad",
    setup: [
      "Go to Settings → Accessibility → Voice Control and turn it on. You can then say “Open WhatsApp”, “Scroll down” or “Tap Camera” to operate the whole phone by voice.",
      "Siri can also open any app: say “Hey Siri, open WhatsApp”.",
      "Use the Shortcuts app to build automations that run several actions from one phrase.",
      "Open this page in Safari, tap Share → Add to Home Screen, and it will behave like an app.",
    ],
  },
  {
    id: "android", label: "Android",
    setup: [
      "Say “Hey Google, open WhatsApp” — Google Assistant can open apps and place calls or send messages.",
      "Go to Settings → Accessibility → Voice Access and turn it on to operate the whole phone by voice, including tapping by number.",
      "Open this page in Chrome, tap ⋮ → Add to Home screen.",
    ],
  },
  {
    id: "mac", label: "Mac",
    setup: [
      "Go to System Settings → Accessibility → Voice Control and turn it on. Commands such as “Open Safari” and “Click” will work across the Mac.",
      "Say “Hey Siri, open Safari”, or press Cmd + Space (Spotlight) and type the app name.",
      "Bookmark this page in your browser and use it as your command centre.",
    ],
  },
  {
    id: "windows", label: "Windows",
    setup: [
      "Go to Settings → Accessibility → Speech → Voice access and turn it on to operate the whole PC by voice.",
      "Press the Windows key, type the app name and press Enter to open it.",
      "Install this page as an app from Edge or Chrome (⋮ → Install).",
    ],
  },
];

const LIBRARY: { title: string; cmds: string[] }[] = [
  { title: "📱 Open apps", cmds: ["Open WhatsApp", "Open YouTube", "Open Instagram", "Open Maps", "Open Spotify", "Open Gmail", "Open Camera", "Open Photos"] },
  { title: "📞 Calls and messages", cmds: ["Call", "Send a message", "Send an email"] },
  { title: "🔍 Search and music", cmds: ["Play Arijit Singh on YouTube", "Search for cricket score", "Play Kesariya", "Directions to Delhi", "What's the weather?", "Open News"] },
  { title: "🧠 Agent tasks", cmds: ["Remind me to drink water in 5 minutes", "Note that I need to go to the market tomorrow", "Create a plan for a Goa trip", "Remember that my favourite food is biryani", "What time is it?", "What is 25 plus 30?", "Tell me a joke"] },
];

type Tab = "control" | "agent" | "apps" | "devices" | "routines" | "memory" | "notes" | "setup";
type Contact = { id: number; kind: string; label: string; value: string };
type Local = { intent: string; url: string | null; label: string; reply: string; waitServer?: boolean };
const has = (t: string, ws: string[]) => ws.some((w) => t.includes(w));

// ── Instant command engine ────────────────────────────────────────────
// Runs in the browser the moment a command is heard, without waiting
// for the server, so the phone does not block the app from opening.
function parseLocal(text: string, contacts: Contact[]): Local {
  const t = text.toLowerCase();
  const digits = text.replace(/[^0-9]/g, "");
  const server = (reply = "One moment…"): Local => ({ intent: "server", url: null, label: "", reply, waitServer: true });

  // Tasks the server stores: reminders, notes, plans, memory
  if (/\b(remind me|set a reminder|reminder)\b/.test(t) || has(t, ["yaad dilao", "याद दिलाओ", "रिमाइंडर"])) return server("Setting your reminder…");
  if (/^(note|take a note|save a note|write down)\b/.test(t) || has(t, ["note karo", "नोट करो", "likh lo", "लिख लो"])) return server("Saving your note…");
  if (/\b(create|make|build|prepare)\b.*\bplan\b/.test(t) || /^plan\b/.test(t) || has(t, ["plan banao", "प्लान बनाओ", "planning karo"])) return server("Preparing your plan…");
  if (/^remember\b/.test(t) || has(t, ["yaad rakho", "याद रखो"])) return server("Saving that to memory…");

  if (has(t, ["camera", "कैमरा"])) return { intent: "camera", url: null, label: "Camera", reply: "Opening the camera. If it does not appear, tap the Camera button below." };
  if (/\b(settings|torch|flashlight|alarm|joke)\b/.test(t) || has(t, ["सेटिंग", "टॉर्च", "अलार्म", "चुटकुला", "tum kaun", "तुम कौन", "who are you", "your name"])) return server();
  if (/\b(what time|current time|time is it|tell me the time)\b/.test(t) || has(t, ["time batao", "samay", "समय", "कितने बजे"]))
    return { intent: "time", url: null, label: "", reply: `The current time is ${new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}.` };
  if (/\b(what is the date|today's date|what day is it|current date)\b/.test(t) || has(t, ["date batao", "तारीख"]))
    return { intent: "date", url: null, label: "", reply: `Today is ${new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}.` };
  if (/^(hello|hi|hey|namaste|good morning|good afternoon|good evening)\b/.test(t))
    return { intent: "greet", url: null, label: "", reply: "Hello. I am Sana, your free AI agent. Say “Open WhatsApp”, “Play a song”, or “Remind me in 5 minutes”." };
  if (/\b(thank you|thanks)\b/.test(t) || has(t, ["shukriya", "धन्यवाद"]))
    return { intent: "thanks", url: null, label: "", reply: "You are welcome. Let me know what you would like to do next." };

  // Call / message / WhatsApp a saved contact by name
  const contactVerb = /^(call|message|text|whatsapp)\s+(.+)$/.exec(t) || (has(t, ["ko call", "को कॉल", "ko whatsapp", "को व्हाट्सएप", "ko message", "को मैसेज"]) ? ["", "", ""] as unknown as RegExpExecArray : null);
  if (contactVerb) {
    const hit = contacts.find((c) => c.kind === "contact" && t.includes(c.label.toLowerCase()));
    const d = (hit?.value ?? "").replace(/[^0-9]/g, "");
    if (hit && d.length >= 10) {
      const intl = d.length === 10 ? "91" + d : d;
      if (has(t, ["whatsapp", "व्हाट्सएप"]) && !/^call\b/.test(t)) return { intent: "wa_contact", url: `https://wa.me/${intl}`, label: `${hit.label} on WhatsApp`, reply: `Opening your WhatsApp chat with ${hit.label}.` };
      if (/\b(message|text)\b/.test(t) || has(t, ["मैसेज"])) return { intent: "sms_contact", url: `sms:+${intl}`, label: `Message ${hit.label}`, reply: `Opening a message to ${hit.label}.` };
      return { intent: "call_contact", url: `tel:+${intl}`, label: `Call ${hit.label}`, reply: `Calling ${hit.label}.` };
    }
    if (digits.length < 10 && contactVerb[2] && !/^(the|a|an)\b/.test(contactVerb[2]))
      return { intent: "contact_missing", url: null, label: "", reply: "I could not find that contact in Memory. Save the name and number in the Memory tab, then say the name again — for example, “Call Mom”." };
  }

  // Directions
  if (/\b(directions to|navigate to|how do i get to|route to)\b/.test(t) || has(t, ["rasta", "रास्ता", "jana hai", "जाना है"])) {
    const q = text.replace(/directions to|navigate to|how do i get to|route to|ka rasta batao|ka rasta|रास्ता बताओ|jana hai|जाना है|mujhe|मुझे|batao/gi, "").trim().replace(/\?$/, "");
    return { intent: "directions", url: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q || text)}`, label: "Directions in Maps", reply: `Opening directions to ${q || "your destination"} in Maps.` };
  }
  // YouTube search / play on YouTube
  if (has(t, ["youtube", "यूट्यूब"]) && /\b(play|search|watch|on)\b/.test(t) || (has(t, ["youtube", "यूट्यूब"]) && has(t, ["par ", "पर", "chalao", "dhundo"]))) {
    const q = text.replace(/play|search for|search|watch|on youtube|youtube|यूट्यूब|par|पर|karo|करो|chalao|dhundo/gi, "").trim();
    if (q) return { intent: "yt_search", url: `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, label: "YouTube", reply: `Opening “${q}” on YouTube.` };
  }
  // Play a song
  if (/^play\b/.test(t) || has(t, ["gaana", "गाना"])) {
    const q = text.replace(/^play\s+/i, "").replace(/gaana|गाना|song|chalao|चलाओ|lagao|laga do/gi, "").trim();
    return { intent: "song", url: `https://www.youtube.com/results?search_query=${encodeURIComponent(q || "latest songs")}`, label: "YouTube Music", reply: `Playing “${q || "music"}” on YouTube.` };
  }
  // Shopping search
  if ((has(t, ["amazon", "अमेज़न", "flipkart", "फ्लिपकार्ट"])) && /\b(search|on|buy|find)\b/.test(t)) {
    const site = has(t, ["flipkart", "फ्लिपकार्ट"]) ? "https://www.flipkart.com/search?q=" : "https://www.amazon.in/s?k=";
    const q = text.replace(/search for|search|on amazon|on flipkart|amazon|flipkart|buy|find/gi, "").trim();
    if (q) return { intent: "shop_search", url: site + encodeURIComponent(q), label: "Shopping search", reply: `Searching for “${q}”.` };
  }
  if (has(t, ["whatsapp", "व्हाट्सएप"]) && digits.length >= 10)
    return { intent: "wa_chat", url: `https://wa.me/${digits.length === 10 ? "91" + digits : digits}`, label: "WhatsApp chat", reply: "Opening the WhatsApp chat. You can message, call or video call from there." };
  if (/\b(call|dial|phone)\b/.test(t) || has(t, ["कॉल करो", "कॉल कर"])) {
    if (digits.length >= 10) return { intent: "call", url: `tel:+${digits.length === 10 ? "91" + digits : digits}`, label: "Call", reply: `Calling ${digits}.` };
    return { intent: "call", url: "tel:", label: "Dialler", reply: "Opening the dialler. You can also say a number, for example “Call 9876543210”, or save a contact in Memory and call by name." };
  }
  if (/\b(send a message|send message|message|text|sms)\b/.test(t) && !has(t, ["whatsapp", "व्हाट्सएप"]))
    return { intent: "sms", url: digits.length >= 10 ? `sms:+${digits.length === 10 ? "91" + digits : digits}` : "sms:", label: "Messages", reply: "Opening the Messages app." };
  if (/\b(send an email|send email|email|mail)\b/.test(t) && /\b(send|write|compose)\b/.test(t))
    return { intent: "email", url: "mailto:", label: "Email", reply: "Opening your email app." };
  for (const app of APPS) {
    if (app.aliases.some((a) => t.includes(a)))
      return { intent: `open_${app.name.toLowerCase()}`, url: app.url, label: app.name, reply: `Opening ${app.name}.` };
  }
  if (/\b(search|look up|find)\b/.test(t) || has(t, ["dhundo", "khojo", "ढूंढो", "खोजो"])) {
    const q = text.replace(/search for|search|look up|find|on google|google par|dhundo|khojo|ढूंढो|खोजो|karo|करो/gi, "").trim();
    return { intent: "search", url: `https://www.google.com/search?q=${encodeURIComponent(q || text)}`, label: "Google Search", reply: `Searching Google for “${q || text}”.` };
  }
  return server();
}

export function App() {
  const qc = useQueryClient();
  const state = useQuery({ queryKey: ["state"], queryFn: () => api.listState({}) });
  const [tab, setTab] = useState<Tab>("control");
  const [cmd, setCmd] = useState("");
  const [cmdError, setCmdError] = useState("");
  const [formError, setFormError] = useState("");
  const [reply, setReply] = useState("Hello, I am Sana, your free AI agent. Tap the microphone and say “Open WhatsApp” — the app will open instantly, with no waiting.");
  const [target, setTarget] = useState("This device");
  const [listening, setListening] = useState(false);
  const [handsFree, setHandsFree] = useState(false);
  const [speakOn, setSpeakOn] = useState(true);
  const [micMsg, setMicMsg] = useState("");
  const [liveText, setLiveText] = useState("");
  const [micDiag, setMicDiag] = useState("");
  const [lastUrl, setLastUrl] = useState<string | null>(null);
  const [lastLabel, setLastLabel] = useState("");
  const [openBlocked, setOpenBlocked] = useState(false);
  const [info, setInfo] = useState<string[]>([]);
  const [dueBanner, setDueBanner] = useState<string | null>(null);
  const [timerMin, setTimerMin] = useState("5");
  const [timerLeft, setTimerLeft] = useState<number | null>(null);
  const [dial, setDial] = useState("");
  const [searchQ, setSearchQ] = useState("");
  const [devName, setDevName] = useState(""); const [devPlat, setDevPlat] = useState<PlatformId>("iphone"); const [devNote, setDevNote] = useState("");
  const [rName, setRName] = useState(""); const [rSteps, setRSteps] = useState(""); const [rTime, setRTime] = useState("");
  const [goal, setGoal] = useState("");
  const [memKind, setMemKind] = useState<"contact" | "preference" | "fact">("contact"); const [memLabel, setMemLabel] = useState(""); const [memValue, setMemValue] = useState("");
  const [noteText, setNoteText] = useState("");
  const [remText, setRemText] = useState(""); const [remMin, setRemMin] = useState("10");
  const recRef = useRef<any>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const heardRef = useRef(false);
  const stoppedRef = useRef(false);
  const handsFreeRef = useRef(false);
  const speakRef = useRef(true);
  const contactsRef = useRef<Contact[]>([]);
  const notifiedRef = useRef<Set<number>>(new Set());
  const autoRanRef = useRef<Set<string>>(new Set());

  const devices = state.data?.devices ?? [];
  const commands = state.data?.commands ?? [];
  const routines = state.data?.routines ?? [];
  const memories = state.data?.memories ?? [];
  const notes = state.data?.notes ?? [];
  const reminders = state.data?.reminders ?? [];
  const tasks = state.data?.tasks ?? [];
  contactsRef.current = memories;
  handsFreeRef.current = handsFree;
  speakRef.current = speakOn;

  useEffect(() => {
    const ua = navigator.userAgent;
    const plat = /iPhone|iPad/.test(ua) ? "iPhone / iPad" : /Android/.test(ua) ? "Android" : /Mac/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : "This device";
    const lines = [`Device: ${plat}`, `Screen: ${screen.width} × ${screen.height}`, `Internet: ${navigator.onLine ? "Online" : "Offline"}`, `Language: ${navigator.language}`];
    const nav = navigator as any;
    if (nav.getBattery) nav.getBattery().then((b: any) => setInfo([...lines, `Battery: ${Math.round(b.level * 100)}%${b.charging ? " (charging)" : ""}`])).catch(() => setInfo(lines));
    else setInfo(lines);
    refreshDiag();
    return () => { try { recRef.current?.abort(); } catch { /* already stopped */ } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function speakText(text: string) {
    if (!speakRef.current || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[^\p{L}\p{N}\s.,!?]/gu, ""));
    u.lang = "en-IN"; speechSynthesis.speak(u);
  }

  const invalidate = () => qc.invalidateQueries({ queryKey: ["state"] });
  const run = useMutation({
    mutationFn: (text: string) => api.runCommand({ text, deviceName: target }),
    onSuccess: (r, text) => {
      const local = parseLocal(text, contactsRef.current);
      if (local.waitServer) { setReply(r.reply); speakText(r.reply); if (r.url) { setLastUrl(r.url); setLastLabel("Open"); } }
    },
    onError: () => setReply("That command could not be saved. Please check your internet connection and try again."),
    onSettled: invalidate,
  });
  const addDev = useMutation({ mutationFn: () => api.addDevice({ name: devName.trim(), platform: devPlat, note: devNote }), onSuccess: () => { setDevName(""); setDevNote(""); }, onSettled: invalidate });
  const delDev = useMutation({ mutationFn: (id: number) => api.deleteDevice({ id }), onSettled: invalidate });
  const togDev = useMutation({ mutationFn: (v: { id: number; online: boolean }) => api.toggleDevice(v), onSettled: invalidate });
  const addR = useMutation({ mutationFn: () => api.addRoutine({ name: rName.trim(), steps: rSteps.trim(), triggerTime: rTime }), onSuccess: () => { setRName(""); setRSteps(""); setRTime(""); }, onSettled: invalidate });
  const delR = useMutation({ mutationFn: (id: number) => api.deleteRoutine({ id }), onSettled: invalidate });
  const clearH = useMutation({ mutationFn: () => api.clearHistory({}), onSettled: invalidate });
  const addTask = useMutation({ mutationFn: () => api.addTask({ title: goal.trim() }), onSuccess: (r) => { setGoal(""); setReply(`Your plan is ready with ${r.steps.length} steps. First step: ${r.steps[0] ?? ""}`); }, onSettled: invalidate });
  const togStep = useMutation({ mutationFn: (v: { id: number; step: number }) => api.toggleTaskStep(v), onSettled: invalidate });
  const delTask = useMutation({ mutationFn: (id: number) => api.deleteTask({ id }), onSettled: invalidate });
  const addMem = useMutation({ mutationFn: () => api.addMemory({ kind: memKind, label: memLabel.trim(), value: memValue.trim() }), onSuccess: () => { setMemLabel(""); setMemValue(""); }, onSettled: invalidate });
  const delMem = useMutation({ mutationFn: (id: number) => api.deleteMemory({ id }), onSettled: invalidate });
  const addNote = useMutation({ mutationFn: () => api.addNote({ text: noteText.trim() }), onSuccess: () => setNoteText(""), onSettled: invalidate });
  const delNote = useMutation({ mutationFn: (id: number) => api.deleteNote({ id }), onSettled: invalidate });
  const addRem = useMutation({ mutationFn: () => api.addReminder({ text: remText.trim(), minutes: Math.max(1, Number(remMin) || 10) }), onSuccess: () => setRemText(""), onSettled: invalidate });
  const togRem = useMutation({ mutationFn: (v: { id: number; done: boolean }) => api.toggleReminder(v), onSettled: invalidate });
  const delRem = useMutation({ mutationFn: (id: number) => api.deleteReminder({ id }), onSettled: invalidate });
  const [zipMsg, setZipMsg] = useState("");
  const downloadSource = useMutation({
    mutationFn: () => api.downloadSource({}),
    onSuccess: (r) => {
      const bin = atob(r.dataBase64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/zip" }));
      const a = document.createElement("a");
      a.href = url; a.download = r.filename; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setZipMsg(`Download complete: ${r.fileCount} files, ${r.sizeKb} KB. You can now upload the ZIP contents to a private GitHub repository.`);
    },
    onError: (e) => setZipMsg(`Download failed: ${e instanceof Error ? e.message : "please try again"}`),
  });

  // ── Opening apps reliably ─────────────────────────────────────────
  // The app is opened immediately in the browser when the command is
  // heard, rather than after a server reply, so the phone does not
  // block it as a pop-up. If it is blocked anyway, a large one-tap
  // button appears.
  function openUrl(url: string, label: string) {
    setLastUrl(url); setLastLabel(label);
    if (/^(tel:|sms:|mailto:)/.test(url)) { setOpenBlocked(false); window.location.href = url; return; }
    const w = window.open(url, "_blank");
    setOpenBlocked(!w);
    if (!w) setMicMsg(`Your phone blocked the automatic opening. Tap the large button below to open ${label}.`);
  }

  function execute(text: string) {
    const clean = text.trim();
    if (!clean) return;
    const local = parseLocal(clean, contactsRef.current);
    if (!local.waitServer) {
      setReply(local.reply);
      if (local.url) openUrl(local.url, local.label || "Open");
      else if (local.intent === "camera") cameraRef.current?.click();
      speakText(local.reply);
    } else {
      setReply(local.reply);
    }
    run.mutate(clean);
  }

  // Due reminders and scheduled automations (while the page is open)
  useEffect(() => {
    const iv = setInterval(() => {
      const now = Date.now();
      for (const r of reminders) {
        if (!r.done && new Date(r.dueAt).getTime() <= now && !notifiedRef.current.has(r.id)) {
          notifiedRef.current.add(r.id);
          setDueBanner(`Reminder: ${r.text}`);
          speakText(`Reminder. ${r.text}`);
        }
      }
      const d = new Date();
      const hhmm = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
      for (const r of routines) {
        const key = `${r.id}-${d.toDateString()}-${hhmm}`;
        if (r.triggerTime === hhmm && !autoRanRef.current.has(key)) {
          autoRanRef.current.add(key);
          setDueBanner(`Running automation “${r.name}”…`);
          const first = r.steps.split(",").map((s) => s.trim()).filter(Boolean)[0];
          if (first) execute(first);
        }
      }
    }, 15000);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reminders, routines]);

  // Timer countdown
  useEffect(() => {
    if (timerLeft === null) return;
    if (timerLeft <= 0) { speakText("Your timer has finished."); setDueBanner("Timer finished."); setTimerLeft(null); return; }
    const id = setTimeout(() => setTimerLeft((v) => (v === null ? null : v - 1)), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timerLeft]);

  async function refreshDiag() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    let perm = "unknown";
    try { const p = await (navigator as any).permissions?.query({ name: "microphone" }); if (p) perm = p.state === "granted" ? "granted" : p.state === "denied" ? "blocked" : "not requested yet"; } catch { /* some browsers do not report this */ }
    setMicDiag(`Voice recognition: ${SR ? "available" : "not available in this browser"} • Microphone permission: ${perm} • Internet: ${navigator.onLine ? "online" : "offline"}`);
  }
  function keyboardMic() {
    inputRef.current?.focus();
    setMicMsg("The command box is ready. Tap the microphone key on your keyboard, speak, then tap Send. This works on every phone.");
  }
  async function voice() {
    if (listening) { stoppedRef.current = true; setHandsFree(false); try { recRef.current?.stop(); } catch { /* already stopped */ } setListening(false); return; }
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    setMicMsg(""); setLiveText(""); heardRef.current = false; stoppedRef.current = false;
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setReply("This in-app browser does not include voice recognition, so the large microphone button cannot work here. The keyboard microphone will work, or open this page in Safari or Chrome to use voice commands.");
      keyboardMic(); refreshDiag(); return;
    }
    if (navigator.mediaDevices?.getUserMedia) {
      setMicMsg("Requesting microphone permission. If a prompt appears, tap Allow.");
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
      } catch (err: any) {
        const name = err?.name ?? "";
        if (name === "NotAllowedError" || name === "SecurityError") {
          setMicMsg("Microphone permission is blocked. On iPhone: Settings → Privacy & Security → Microphone → turn it on for this app or browser. On Android: Settings → Apps → Permissions → Microphone → Allow. Then tap the microphone again. In the meantime, use the keyboard microphone.");
          refreshDiag(); return;
        }
        if (name === "NotFoundError") { setMicMsg("No microphone was found. Close any other app using the microphone, or use the keyboard microphone."); refreshDiag(); return; }
      }
    }
    startRec(SR, "en-IN");
  }
  function startRec(SR: any, lang: string) {
    const rec = new SR(); rec.lang = lang; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 5; recRef.current = rec;
    rec.onstart = () => { setListening(true); setMicMsg("Listening… speak now, for example “Open WhatsApp”."); };
    rec.onresult = (e: any) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) {
          // Choose the alternative in which an app or command is clearest
          let best = r[0].transcript as string; let bestScore = -1;
          for (let a = 0; a < r.length; a++) {
            const cand = (r[a].transcript as string).toLowerCase();
            let score = 0;
            for (const app of APPS) if (app.aliases.some((al) => cand.includes(al))) score += 3;
            if (/\b(open|call|play|search|remind|note|plan|message)\b/.test(cand)) score += 2;
            if (score > bestScore) { bestScore = score; best = r[a].transcript; }
          }
          const heard = best.trim();
          if (heard) { heardRef.current = true; setLiveText(heard); setCmd(heard); setMicMsg(`Heard: “${heard}”`); execute(heard); }
        } else interim += r[0].transcript;
      }
      if (interim) setLiveText(interim);
    };
    rec.onerror = (e: any) => {
      setListening(false);
      const code = e?.error ?? "";
      if (code === "aborted" && stoppedRef.current) return;
      if ((code === "language-not-supported" || code === "service-not-allowed") && lang === "en-IN") { setMicMsg("That voice language is unavailable, so I am trying another English voice. Please speak again."); startRec(SR, "en-US"); return; }
      const msgs: Record<string, string> = {
        "not-allowed": "Microphone permission was not granted. On iPhone: Settings → Privacy & Security → Microphone → On. On Android: Settings → Apps → Permissions → Microphone → Allow. Or use the keyboard microphone.",
        "service-not-allowed": "The browser blocked the voice service. Open this page in Safari or Chrome, or use the keyboard microphone.",
        "no-speech": "Nothing was heard. Please speak clearly, close to the microphone, and try again.",
        "audio-capture": "The microphone is being used by another app. End the call or recording and try again.",
        "network": "Voice recognition needs an internet connection. Please check your connection and try again.",
        "language-not-supported": "This language is not available on the device. Please speak in English, for example “Open WhatsApp”.",
      };
      setMicMsg(msgs[code] ?? "The audio was not clear. Tap the microphone and speak close to it, or use the keyboard microphone.");
      refreshDiag();
    };
    rec.onend = () => {
      setListening(false);
      if (handsFreeRef.current && !stoppedRef.current) { heardRef.current = false; setTimeout(() => { if (handsFreeRef.current && !stoppedRef.current) startRec(SR, lang); }, 600); return; }
      if (!heardRef.current && !stoppedRef.current) setMicMsg((prev) => prev.startsWith("Microphone") || prev.startsWith("Nothing") || prev.startsWith("The ") ? prev : "Nothing was heard. Tap the microphone and try again, or use the keyboard microphone.");
      refreshDiag();
    };
    try { rec.start(); } catch { setListening(false); setMicMsg("The microphone could not start. Wait a moment and tap again, or use the keyboard microphone."); }
  }

  const onlineCount = devices.filter((d) => d.online).length;
  const pendingRem = reminders.filter((r) => !r.done).length;
  const inputCls = "w-full rounded-xl bg-white/10 px-4 py-3 placeholder:text-slate-400";
  const cardCls = "rounded-3xl bg-white/5 p-4";
  const dialDigits = dial.replace(/[^0-9]/g, "");
  const dialIntl = dialDigits.length === 10 ? "91" + dialDigits : dialDigits;

  return (
    <div className="min-h-screen text-slate-100" style={{ background: "radial-gradient(900px 480px at 50% -5%, #38bdf8 0%, #1e3a8a 38%, #050816 72%)" }}>
      <SafeAreaTopScrim backgroundColor="#050816" />
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" aria-label="Take a photo with the camera" onChange={() => setReply("Photo captured. The camera is working correctly.")} />
      <main className="mx-auto max-w-3xl px-4 pb-32 pt-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-black tracking-tight">AI Device Control</h1>
            <p className="text-sm text-cyan-100/90">Sana, your free AI agent. Speak a command and the app opens instantly — no paid API required.</p>
          </div>
          <button aria-label="Toggle spoken replies" onClick={() => setSpeakOn(!speakOn)} className="shrink-0 rounded-full border border-cyan-400/40 px-3 py-2 text-sm">{speakOn ? "🔊 Voice on" : "🔇 Voice off"}</button>
        </div>

        {state.data && !state.data.isOwner && (
          <p className="mt-4 rounded-3xl border border-cyan-400/30 bg-cyan-400/10 p-4 text-sm leading-relaxed">
            <b>Public version:</b> voice commands, the app launcher, search and the dialler are free for everyone.
            Personal data — contacts, notes, reminders, plans and devices — is private to the owner and is not shown here.
          </p>
        )}

        {dueBanner && (
          <div role="alert" className="mt-4 flex items-center justify-between gap-2 rounded-3xl border border-amber-300/50 bg-amber-400/20 p-4 font-semibold">
            <span>{dueBanner}</span>
            <button aria-label="Dismiss notification" onClick={() => setDueBanner(null)} className="rounded-full bg-white/15 px-3 py-1">✕</button>
          </div>
        )}

        {tab === "control" && <>
          <div className="mt-4 grid grid-cols-4 gap-2 text-center">
            {[[`${onlineCount}/${devices.length}`, "Devices online"], [`${commands.length}`, "Commands"], [`${pendingRem}`, "Reminders"], [`${tasks.length}`, "Agent plans"]].map(([v, l]) => (
              <div key={l} className="rounded-2xl bg-white/5 p-3"><p className="text-xl font-black text-cyan-300">{v}</p><p className="text-[11px] text-slate-300">{l}</p></div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Select target device">
            {["This device", ...devices.map((d) => d.name)].map((n) => (
              <button key={n} onClick={() => setTarget(n)} className={`rounded-full px-4 py-2 text-sm font-semibold ${target === n ? "bg-cyan-400 text-slate-950" : "bg-white/10"}`}>{n === "This device" ? "📱 This device" : n}</button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {PLATFORMS.map((p) => (
              <button key={p.id} aria-label={`View ${p.label} setup guide`} onClick={() => setTab("setup")} className="flex flex-col items-center rounded-2xl bg-white/10 p-3 text-center backdrop-blur">
                <PlatformLogo platform={p.id} className="h-12 w-12" />
                <span className="mt-1 block text-[11px] font-bold">{p.label}</span>
                <span className="text-[10px] text-amber-300">● View setup</span>
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-col items-center">
            <button aria-label="Tap and speak a command" onClick={voice} className={`flex h-36 w-36 items-center justify-center rounded-full text-6xl transition ${listening ? "animate-pulse bg-red-500 shadow-[0_0_70px_#ef4444]" : "bg-gradient-to-br from-cyan-400 to-violet-500 shadow-[0_0_60px_#22d3ee88]"}`}>🎙️</button>
            <p className="mt-3 text-center text-sm text-cyan-100">{listening ? "Listening… please speak now." : "Tap the microphone and say “Open WhatsApp” — the app opens instantly."}</p>
            {liveText && <p className="mt-2 rounded-full bg-white/10 px-4 py-2 text-base font-semibold" role="status">🎧 “{liveText}”</p>}
            {micMsg && <p className="mt-2 max-w-md text-center text-sm leading-relaxed text-amber-200" role="status">{micMsg}</p>}
            {micDiag && <p className="mt-2 text-center text-xs text-slate-400">{micDiag}</p>}
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <button onClick={keyboardMic} aria-label="Use the keyboard microphone" className="rounded-full border border-cyan-400/50 bg-cyan-400/10 px-5 py-2.5 text-sm font-bold text-cyan-200">⌨️ Keyboard microphone</button>
              <button onClick={() => { const v = !handsFree; setHandsFree(v); handsFreeRef.current = v; if (v && !listening) voice(); }} aria-label="Toggle continuous listening mode" className={`rounded-full px-5 py-2.5 text-sm font-bold ${handsFree ? "bg-lime-400 text-slate-950" : "border border-lime-400/50 bg-lime-400/10 text-lime-200"}`}>{handsFree ? "🟢 Listening continuously — tap to stop" : "🎧 Continuous listening"}</button>
              <button onClick={() => cameraRef.current?.click()} aria-label="Open camera" className="rounded-full border border-pink-400/50 bg-pink-400/10 px-5 py-2.5 text-sm font-bold text-pink-200">📸 Open camera</button>
            </div>
          </div>

          <div className="mt-5 rounded-3xl border border-cyan-400/25 bg-white/5 p-4" role="status">
            <p className="text-xs font-bold uppercase tracking-widest text-cyan-300">Sana {run.isPending ? "• working…" : ""}</p>
            <p className="mt-1 text-base leading-relaxed">{reply}</p>
            {lastUrl && (
              <a href={lastUrl} {...(/^(tel:|sms:|mailto:)/.test(lastUrl) ? {} : { target: "_blank", rel: "noreferrer" })} aria-label={`Open ${lastLabel}`}
                className={`mt-3 block rounded-2xl px-5 py-4 text-center text-lg font-black text-slate-950 ${openBlocked ? "animate-pulse bg-lime-400 shadow-[0_0_40px_#a3e635]" : "bg-cyan-400"}`}>
                {openBlocked ? `👆 Tap here to open ${lastLabel}` : `▶️ Open ${lastLabel}`}
              </a>
            )}
            {openBlocked && <p className="mt-2 text-center text-xs text-slate-300">For security, your phone blocks automatic opening, so this button is provided. One tap opens the app.</p>}
          </div>

          <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!cmd.trim()) { setCmdError("Please type a command, or tap the microphone and speak."); return; } setCmdError(""); execute(cmd.trim()); setCmd(""); }}>
            <input ref={inputRef} {...FIELDS.runCommand.text} aria-label="Type a command" value={cmd} onChange={(e) => setCmd(e.target.value)} placeholder="Type a command… for example: Open YouTube" className="min-w-0 flex-1 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 placeholder:text-slate-400" />
            <button className="rounded-2xl bg-cyan-400 px-5 font-bold text-slate-950">Send</button>
          </form>
          {cmdError && <p role="alert" className="mt-2 text-sm text-red-300">{cmdError}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {["Open WhatsApp", "Open YouTube", "Open Instagram", "Play Kesariya", "What time is it?", "What's the weather?", "Open Maps", "Call", "Remind me to drink water in 5 minutes", "Create a plan for a Goa trip"].map((q) => (
              <button key={q} onClick={() => execute(q)} className="rounded-full bg-white/10 px-3 py-2 text-sm">{q}</button>
            ))}
          </div>

          <h2 className="mt-8 text-lg font-bold">⏲️ Timer</h2>
          <div className={`${cardCls} mt-2 flex items-center gap-2`}>
            <input aria-label="Timer duration in minutes" type="number" min={1} max={600} value={timerMin} onChange={(e) => setTimerMin(e.target.value)} className="w-24 rounded-xl bg-white/10 px-3 py-3 text-center" />
            <span className="text-sm">minutes</span>
            {timerLeft === null
              ? <button aria-label="Start timer" onClick={() => setTimerLeft(Math.max(1, Number(timerMin) || 5) * 60)} className="flex-1 rounded-xl bg-violet-400 py-3 font-bold text-slate-950">▶️ Start timer</button>
              : <><span className="flex-1 text-center text-2xl font-black text-violet-300">{Math.floor(timerLeft / 60)}:{String(timerLeft % 60).padStart(2, "0")}</span>
                <button aria-label="Stop timer" onClick={() => setTimerLeft(null)} className="rounded-xl bg-red-500/30 px-4 py-3 font-bold">Stop</button></>}
          </div>

          <h2 className="mt-8 text-lg font-bold">📟 This device</h2>
          <div className={`${cardCls} mt-2 text-sm leading-7`}>{info.map((l) => <p key={l}>{l}</p>)}</div>
        </>}

        {tab === "agent" && <>
          <h2 className="mt-6 text-xl font-bold">🧠 Free AI Agent — Planner</h2>
          <p className="mt-1 text-sm text-slate-300">Enter a goal and Sana will break it into clear steps. Completely free — no API key and no cost. You can also say: “Create a plan for a Goa trip”.</p>
          <form className={`${cardCls} mt-4 flex gap-2`} onSubmit={(e) => { e.preventDefault(); if (!goal.trim()) { setFormError("Please enter a goal first."); return; } setFormError(""); addTask.mutate(); }}>
            <input {...FIELDS.addTask.title} aria-label="Enter a goal" value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Goal — for example: Goa trip, exam preparation, build a website" className="min-w-0 flex-1 rounded-xl bg-white/10 px-4 py-3 placeholder:text-slate-400" />
            <button className="rounded-xl bg-cyan-400 px-4 font-bold text-slate-950" disabled={addTask.isPending}>Create plan</button>
          </form>
          {formError && <p role="alert" className="mt-2 text-sm text-red-300">{formError}</p>}
          {tasks.length === 0 ? <p className="mt-4 text-sm text-slate-400">No plans yet. Enter a goal above to create your first plan.</p> :
            <ul className="mt-4 space-y-3">{tasks.map((tk) => (
              <li key={tk.id} className={cardCls}>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold">🎯 {tk.title}</p>
                  <button aria-label={`Delete plan ${tk.title}`} onClick={() => delTask.mutate(tk.id)} className="text-sm text-red-300">Delete</button>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-lime-400 transition-all" style={{ width: `${tk.steps.length ? (tk.doneSteps.length / tk.steps.length) * 100 : 0}%` }} /></div>
                <p className="mt-1 text-xs text-slate-400">{tk.doneSteps.length} of {tk.steps.length} steps completed</p>
                <ul className="mt-2 space-y-1">
                  {tk.steps.map((s, i) => (
                    <li key={i}>
                      <button aria-label={`Step ${i + 1}: ${s}. ${tk.doneSteps.includes(i) ? "Mark as not done" : "Mark as done"}`} onClick={() => togStep.mutate({ id: tk.id, step: i })} className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm ${tk.doneSteps.includes(i) ? "bg-lime-400/15 text-slate-400 line-through" : "bg-white/5"}`}>
                        <span>{tk.doneSteps.includes(i) ? "✅" : "⬜"}</span>{s}
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            ))}</ul>}

          <h2 className="mt-8 text-lg font-bold">📚 Command library — tap a command to run it</h2>
          {LIBRARY.map((g) => (
            <div key={g.title} className="mt-3">
              <p className="text-sm font-bold text-cyan-200">{g.title}</p>
              <div className="mt-2 flex flex-wrap gap-2">{g.cmds.map((c) => <button key={c} onClick={() => { execute(c); setTab("control"); }} className="rounded-full bg-white/10 px-3 py-2 text-sm">{c}</button>)}</div>
            </div>
          ))}

          <div className="mt-8 flex items-center justify-between">
            <h2 className="text-lg font-bold">📡 Agent activity log</h2>
            {commands.length > 0 && <button onClick={() => clearH.mutate()} className="text-sm text-red-300">Clear log</button>}
          </div>
          {commands.length === 0 ? <p className="mt-2 text-sm text-slate-400">No commands yet. Go to the Control tab and tap the microphone to give your first command.</p> :
            <ul className="mt-2 space-y-2">{commands.slice(0, 25).map((c) => (
              <li key={c.id} className="rounded-2xl bg-white/5 p-3 text-sm">
                <p className="font-semibold">“{c.text}” <span className="font-normal text-slate-400">→ {c.deviceName} • {c.intent}</span></p>
                <p className="text-slate-300">{c.reply}</p>
                <p className="text-xs text-slate-500">{new Date(c.createdAt).toLocaleString("en-IN")}</p>
              </li>
            ))}</ul>}
        </>}

        {tab === "apps" && <>
          <h2 className="mt-6 text-xl font-bold">⚡ App launcher</h2>
          <p className="mt-1 text-sm text-slate-300">Tap an app to open it. You can also open apps by voice — simply say the app name, for example “Open WhatsApp”.</p>
          <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-6">
            {APPS.map((a) => (
              <a key={a.name} href={a.url} {...(/^(tel:|sms:)/.test(a.url) ? {} : { target: "_blank", rel: "noreferrer" })} aria-label={`Open ${a.name}`} className="flex flex-col items-center gap-1 rounded-2xl bg-white/5 p-3 text-center hover:bg-white/10">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl text-2xl" style={{ background: a.color + "33", border: `1px solid ${a.color}66` }}>{a.icon}</span>
                <span className="text-[11px] font-semibold">{a.name}</span>
              </a>
            ))}
            <button onClick={() => cameraRef.current?.click()} aria-label="Open camera" className="flex flex-col items-center gap-1 rounded-2xl bg-white/5 p-3 text-center hover:bg-white/10">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-pink-400/40 bg-pink-400/20 text-2xl">📸</span>
              <span className="text-[11px] font-semibold">Camera</span>
            </button>
          </div>

          <h2 className="mt-8 text-lg font-bold">📞 Dialler — enter a number to call, WhatsApp or message</h2>
          <div className={`${cardCls} mt-2 space-y-2`}>
            <input aria-label="Phone number" inputMode="tel" value={dial} onChange={(e) => setDial(e.target.value)} placeholder="Phone number — for example 9876543210" className={inputCls} />
            <div className="grid grid-cols-3 gap-2">
              <a aria-label="Call this number" href={dialDigits.length >= 10 ? `tel:+${dialIntl}` : "tel:"} className="rounded-xl bg-cyan-400 py-3 text-center font-bold text-slate-950">📞 Call</a>
              <a aria-label="WhatsApp this number" href={`https://wa.me/${dialIntl}`} target="_blank" rel="noreferrer" className="rounded-xl bg-lime-400 py-3 text-center font-bold text-slate-950">💬 WhatsApp</a>
              <a aria-label="Message this number" href={dialDigits.length >= 10 ? `sms:+${dialIntl}` : "sms:"} className="rounded-xl bg-violet-400 py-3 text-center font-bold text-slate-950">💌 SMS</a>
            </div>
          </div>

          <h2 className="mt-8 text-lg font-bold">🔍 Search hub</h2>
          <div className={`${cardCls} mt-2 space-y-2`}>
            <input aria-label="Search query" value={searchQ} onChange={(e) => setSearchQ(e.target.value)} placeholder="What would you like to search for?" className={inputCls} />
            <div className="grid grid-cols-2 gap-2">
              {([["🔍 Google", `https://www.google.com/search?q=${encodeURIComponent(searchQ)}`], ["▶️ YouTube", `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQ)}`], ["🗺️ Maps", `https://www.google.com/maps/search/${encodeURIComponent(searchQ)}`], ["🛒 Amazon", `https://www.amazon.in/s?k=${encodeURIComponent(searchQ)}`]] as [string, string][]).map(([label, url]) => (
                <a key={label} aria-label={`Search on ${label.replace(/^\S+\s/, "")}`} href={url} target="_blank" rel="noreferrer" className="rounded-xl bg-white/10 py-3 text-center font-bold">{label}</a>
              ))}
            </div>
          </div>
        </>}

        {tab === "devices" && <>
          <h2 className="mt-6 text-xl font-bold">📱 Device dashboard</h2>
          <p className="mt-1 text-sm text-slate-300">Add all your devices here. When you give a command, select the target device — the app opens on the device where this page is open. For full voice control of each device, see the Setup tab.</p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {[[`${devices.length}`, "Total devices"], [`${onlineCount}`, "Online"], [`${devices.length - onlineCount}`, "Offline"]].map(([v, l]) => (
              <div key={l} className="rounded-2xl bg-white/5 p-3"><p className="text-xl font-black text-cyan-300">{v}</p><p className="text-[11px] text-slate-300">{l}</p></div>
            ))}
          </div>
          <form className={`${cardCls} mt-4 space-y-2`} onSubmit={(e) => { e.preventDefault(); if (!devName.trim()) { setFormError("Please enter a device name first."); return; } setFormError(""); addDev.mutate(); }}>
            <input {...FIELDS.addDevice.name} aria-label="Device name" value={devName} onChange={(e) => setDevName(e.target.value)} placeholder="Device name — for example: My iPhone" className={inputCls} />
            <div className="flex items-center gap-3 rounded-xl bg-slate-800 px-4 py-2">
              <PlatformLogo platform={devPlat} className="h-10 w-10 shrink-0" />
              <select aria-label="Select platform" value={devPlat} onChange={(e) => setDevPlat(e.target.value as PlatformId)} className="w-full bg-transparent py-2">
                <option value="iphone">iPhone / iPad</option><option value="android">Android</option><option value="mac">Mac</option><option value="windows">Windows</option><option value="other">Other</option>
              </select>
            </div>
            <input {...FIELDS.addDevice.note} aria-label="Note" value={devNote} onChange={(e) => setDevNote(e.target.value)} placeholder="Note (optional) — for example: home laptop" className={inputCls} />
            {formError && <p role="alert" className="text-sm text-red-300">{formError}</p>}
            <button className="w-full rounded-xl bg-cyan-400 py-3 font-bold text-slate-950" disabled={addDev.isPending}>➕ Add device</button>
          </form>
          {devices.length === 0 ? <p className="mt-4 text-sm text-slate-400">No devices added yet. Add your first device above.</p> :
            <ul className="mt-4 space-y-3">{devices.map((d) => (
              <li key={d.id} className="flex items-center gap-3 rounded-3xl bg-white/5 p-4">
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/10">
                  <PlatformLogo platform={d.platform} className="h-12 w-12" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{d.name}</p>
                  <p className="text-sm capitalize text-slate-400">{d.platform === "iphone" ? "iPhone / iPad" : d.platform}{d.note ? ` • ${d.note}` : ""}</p>
                  <p className="text-sm">{d.online ? "🟢 Online" : "⚪ Offline"}</p>
                </div>
                <button aria-label={`Control ${d.name}`} onClick={() => { setTarget(d.name); setTab("control"); }} className="rounded-full bg-cyan-400/20 px-3 py-2 text-sm font-bold text-cyan-200">Control</button>
                <button aria-label={`Mark ${d.name} ${d.online ? "offline" : "online"}`} onClick={() => togDev.mutate({ id: d.id, online: !d.online })} className="rounded-full bg-white/10 px-3 py-2 text-sm">{d.online ? "Offline" : "Online"}</button>
                <button aria-label={`Remove ${d.name}`} onClick={() => delDev.mutate(d.id)} className="rounded-full bg-red-500/20 px-3 py-2 text-sm">🗑️</button>
              </li>
            ))}</ul>}
        </>}

        {tab === "routines" && <>
          <h2 className="mt-6 text-xl font-bold">🔁 Routines and automations</h2>
          <p className="mt-1 text-sm text-slate-300">One name can run several commands. You can also set a daily time — the routine will run at that time each day while this page is open. For example, “Morning” at 07:00: Open WhatsApp, Open News.</p>
          <form className={`${cardCls} mt-4 space-y-2`} onSubmit={(e) => { e.preventDefault(); if (!rName.trim() || !rSteps.trim()) { setFormError("Please enter both a routine name and its commands."); return; } setFormError(""); addR.mutate(); }}>
            <input {...FIELDS.addRoutine.name} aria-label="Routine name" value={rName} onChange={(e) => setRName(e.target.value)} placeholder="Routine name — for example: Morning Mode" className={inputCls} />
            <input {...FIELDS.addRoutine.steps} aria-label="Commands separated by commas" value={rSteps} onChange={(e) => setRSteps(e.target.value)} placeholder="Commands, separated by commas — Open WhatsApp, Open News" className={inputCls} />
            <label className="block text-sm text-slate-300">Daily time (optional)
              <input aria-label="Automation time" type="time" value={rTime} onChange={(e) => setRTime(e.target.value)} className="mt-1 w-full rounded-xl bg-white/10 px-4 py-3 text-slate-100" />
            </label>
            {formError && <p role="alert" className="text-sm text-red-300">{formError}</p>}
            <button className="w-full rounded-xl bg-violet-400 py-3 font-bold text-slate-950">➕ Create routine</button>
          </form>
          {routines.length === 0 ? <p className="mt-4 text-sm text-slate-400">No routines yet.</p> :
            <ul className="mt-4 space-y-3">{routines.map((r) => (
              <li key={r.id} className={cardCls}>
                <div className="flex items-center justify-between"><p className="font-bold">🔁 {r.name}{r.triggerTime ? <span className="ml-2 rounded-full bg-amber-400/20 px-2 py-0.5 text-xs text-amber-200">⏰ Daily at {r.triggerTime}</span> : null}</p>
                  <button aria-label={`Delete routine ${r.name}`} onClick={() => delR.mutate(r.id)} className="text-sm text-red-300">Delete</button></div>
                <p className="mt-1 text-sm text-slate-300">{r.steps}</p>
                <button className="mt-3 rounded-xl bg-cyan-400 px-4 py-2 font-bold text-slate-950" onClick={() => { const steps = r.steps.split(",").map((s) => s.trim()).filter(Boolean); steps.forEach((s, i) => setTimeout(() => execute(s), i * 1500)); setTab("control"); }}>▶️ Run routine</button>
              </li>
            ))}</ul>}
        </>}

        {tab === "memory" && <>
          <h2 className="mt-6 text-xl font-bold">🧠 Agent memory</h2>
          <p className="mt-1 text-sm text-slate-300">Save a contact, then say “Call Mom” and the call will be placed directly. Sana also remembers preferences and facts — say “Remember that…” to save one by voice.</p>
          <form className={`${cardCls} mt-4 space-y-2`} onSubmit={(e) => { e.preventDefault(); if (!memLabel.trim()) { setFormError("Please enter a name or detail first."); return; } if (memKind === "contact" && memValue.replace(/[^0-9]/g, "").length < 10) { setFormError("Please enter a valid 10-digit phone number for the contact."); return; } setFormError(""); addMem.mutate(); }}>
            <select aria-label="Select memory type" value={memKind} onChange={(e) => setMemKind(e.target.value as typeof memKind)} className="w-full rounded-xl bg-slate-800 px-4 py-3">
              <option value="contact">📞 Contact (name and number)</option><option value="preference">❤️ Preference</option><option value="fact">📌 Fact</option>
            </select>
            <input {...FIELDS.addMemory.label} aria-label="Name or detail" value={memLabel} onChange={(e) => setMemLabel(e.target.value)} placeholder={memKind === "contact" ? "Name — for example: Mom" : "Detail — for example: Favourite food"} className={inputCls} />
            <input {...FIELDS.addMemory.value} aria-label="Number or value" value={memValue} onChange={(e) => setMemValue(e.target.value)} placeholder={memKind === "contact" ? "Phone number — 9876543210" : "Value — for example: Biryani"} className={inputCls} />
            {formError && <p role="alert" className="text-sm text-red-300">{formError}</p>}
            <button className="w-full rounded-xl bg-cyan-400 py-3 font-bold text-slate-950" disabled={addMem.isPending}>➕ Save to memory</button>
          </form>
          {memories.length === 0 ? <p className="mt-4 text-sm text-slate-400">Memory is empty. Add your first contact above.</p> :
            <ul className="mt-4 space-y-3">{memories.map((m) => {
              const d = m.value.replace(/[^0-9]/g, ""); const intl = d.length === 10 ? "91" + d : d;
              return (
                <li key={m.id} className="flex items-center gap-3 rounded-3xl bg-white/5 p-4">
                  <span className="text-3xl">{m.kind === "contact" ? "📞" : m.kind === "preference" ? "❤️" : "📌"}</span>
                  <div className="min-w-0 flex-1"><p className="font-bold">{m.label}</p><p className="truncate text-sm capitalize text-slate-400">{m.value || m.kind}</p></div>
                  {m.kind === "contact" && d.length >= 10 && <>
                    <a aria-label={`Call ${m.label}`} href={`tel:+${intl}`} className="rounded-full bg-cyan-400 px-3 py-2 text-sm font-bold text-slate-950">Call</a>
                    <a aria-label={`WhatsApp ${m.label}`} href={`https://wa.me/${intl}`} target="_blank" rel="noreferrer" className="rounded-full bg-lime-400 px-3 py-2 text-sm font-bold text-slate-950">WhatsApp</a>
                  </>}
                  <button aria-label={`Remove ${m.label} from memory`} onClick={() => delMem.mutate(m.id)} className="rounded-full bg-red-500/20 px-3 py-2 text-sm">🗑️</button>
                </li>
              );
            })}</ul>}
        </>}

        {tab === "notes" && <>
          <h2 className="mt-6 text-xl font-bold">📝 Notes and reminders</h2>
          <p className="mt-1 text-sm text-slate-300">You can also use your voice: “Note that I need to go to the market tomorrow” or “Remind me to take my medicine in 10 minutes”.</p>
          <form className={`${cardCls} mt-4 flex gap-2`} onSubmit={(e) => { e.preventDefault(); if (!noteText.trim()) { setFormError("Please write a note first."); return; } setFormError(""); addNote.mutate(); }}>
            <input {...FIELDS.addNote.text} aria-label="Write a note" value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Write a note…" className="min-w-0 flex-1 rounded-xl bg-white/10 px-4 py-3 placeholder:text-slate-400" />
            <button className="rounded-xl bg-cyan-400 px-4 font-bold text-slate-950">Save note</button>
          </form>
          <form className={`${cardCls} mt-3 space-y-2`} onSubmit={(e) => { e.preventDefault(); if (!remText.trim()) { setFormError("Please enter what the reminder is for."); return; } setFormError(""); addRem.mutate(); }}>
            <input {...FIELDS.addReminder.text} aria-label="Reminder text" value={remText} onChange={(e) => setRemText(e.target.value)} placeholder="Reminder — for example: Drink water" className={inputCls} />
            <div className="flex items-center gap-2">
              <input aria-label="Minutes from now" type="number" min={1} max={10080} value={remMin} onChange={(e) => setRemMin(e.target.value)} className="w-28 rounded-xl bg-white/10 px-3 py-3 text-center" />
              <span className="text-sm">minutes from now</span>
              <button className="flex-1 rounded-xl bg-amber-400 py-3 font-bold text-slate-950">⏰ Set reminder</button>
            </div>
          </form>
          {formError && <p role="alert" className="mt-2 text-sm text-red-300">{formError}</p>}

          <h3 className="mt-6 font-bold">⏰ Reminders</h3>
          {reminders.length === 0 ? <p className="mt-2 text-sm text-slate-400">No reminders yet.</p> :
            <ul className="mt-2 space-y-2">{reminders.map((r) => (
              <li key={r.id} className="flex items-center gap-3 rounded-2xl bg-white/5 p-3 text-sm">
                <button aria-label={`${r.done ? "Reopen" : "Complete"} reminder: ${r.text}`} onClick={() => togRem.mutate({ id: r.id, done: !r.done })} className="text-xl">{r.done ? "✅" : "⬜"}</button>
                <div className="min-w-0 flex-1"><p className={r.done ? "text-slate-400 line-through" : "font-semibold"}>{r.text}</p>
                  <p className="text-xs text-slate-400">{new Date(r.dueAt).toLocaleString("en-IN")}{!r.done && new Date(r.dueAt).getTime() <= Date.now() ? " • due now" : ""}</p></div>
                <button aria-label={`Delete reminder: ${r.text}`} onClick={() => delRem.mutate(r.id)} className="text-red-300">🗑️</button>
              </li>
            ))}</ul>}
          <h3 className="mt-6 font-bold">📝 Notes</h3>
          {notes.length === 0 ? <p className="mt-2 text-sm text-slate-400">No notes yet.</p> :
            <ul className="mt-2 space-y-2">{notes.map((n) => (
              <li key={n.id} className="flex items-start gap-3 rounded-2xl bg-white/5 p-3 text-sm">
                <span>📝</span>
                <div className="min-w-0 flex-1"><p>{n.text}</p><p className="text-xs text-slate-500">{new Date(n.createdAt).toLocaleString("en-IN")}</p></div>
                <button aria-label="Delete note" onClick={() => delNote.mutate(n.id)} className="text-red-300">🗑️</button>
              </li>
            ))}</ul>}
        </>}

        {tab === "setup" && <>
          <h2 className="mt-6 text-xl font-bold">🛠️ Full access setup</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-300">Please note: no website can fully control another phone directly — Apple and Google prevent this for security. However, each device has its own voice system, and with it <b>the whole phone can be operated by voice</b>. Set it up once, then simply speak and everything opens.</p>
          <div className="mt-4 rounded-3xl border border-cyan-400/30 bg-cyan-400/10 p-4 text-sm leading-relaxed">
            <b>Why did apps not open by voice before?</b> For two reasons: (1) the app was opened only after the server replied, by which time the phone blocked it as a pop-up; and (2) some spoken app names were not recognised. <b>Both issues are fixed</b> — the app now opens the moment your command is heard, and if the phone blocks it, a large button opens it with one tap.
          </div>
          <div className="mt-4 space-y-4">{PLATFORMS.map((p) => (
            <section key={p.id} className={cardCls}>
              <h3 className="flex items-center gap-3 text-lg font-bold">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10"><PlatformLogo platform={p.id} className="h-10 w-10" /></span>
                {p.label}
              </h3>
              <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-200">{p.setup.map((s) => <li key={s}>{s}</li>)}</ol>
            </section>
          ))}</div>
          <div className="mt-4 rounded-3xl border border-lime-400/30 bg-lime-400/10 p-4 text-sm leading-relaxed">
            <b>Pro tip:</b> Open this page on each device and add it to the Home Screen. It then becomes a single command centre everywhere — tap the microphone, speak, and the app opens. The agent is completely free and needs no API key.
          </div>

          <section className="mt-4 rounded-3xl border border-violet-400/40 bg-violet-400/10 p-4">
            <h3 className="text-lg font-bold">🐙 Source code for GitHub</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-200">
              Download the complete project source code as a ZIP, including the README.
              It contains <b>no personal data</b> (no contacts, notes, reminders or command history) and no secrets.
              To upload it yourself: go to github.com → New repository → set it to <b>Private</b> → unzip the file and upload its contents.
            </p>
            {state.data?.isOwner ? (
              <button
                aria-label="Download source code ZIP"
                onClick={() => { setZipMsg(""); downloadSource.mutate(); }}
                disabled={downloadSource.isPending}
                className="mt-3 w-full rounded-2xl bg-violet-400 py-4 text-lg font-black text-slate-950 disabled:opacity-60"
              >
                {downloadSource.isPending ? "Preparing ZIP…" : "⬇️ Download source code (ZIP)"}
              </button>
            ) : (
              <p className="mt-3 rounded-2xl bg-white/5 p-3 text-center text-sm text-slate-300">🔐 Only the owner can download the source code.</p>
            )}
            {zipMsg && <p role="status" className="mt-3 text-sm leading-relaxed text-lime-200">{zipMsg}</p>}
          </section>
        </>}
      </main>

      <nav className="fixed inset-x-0 bottom-0 border-t border-white/10 bg-[#050816]/95 pb-safe backdrop-blur" aria-label="Main navigation">
        <div className="mx-auto grid max-w-3xl grid-cols-8">
          {([["control", "🎙️", "Control"], ["agent", "🧠", "Agent"], ["apps", "⚡", "Apps"], ["devices", "📱", "Devices"], ["routines", "🔁", "Routines"], ["memory", "💾", "Memory"], ["notes", "📝", "Notes"], ["setup", "🛠️", "Setup"]] as [Tab, string, string][]).map(([id, icon, label]) => (
            <button key={id} onClick={() => setTab(id)} aria-label={label} className={`flex min-w-0 flex-col items-center py-2.5 text-[10px] font-semibold ${tab === id ? "text-cyan-300" : "text-slate-400"}`}><span className="text-lg leading-6">{icon}</span>{label}</button>
          ))}
        </div>
      </nav>
    </div>
  );
}
