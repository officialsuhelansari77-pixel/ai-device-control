import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { desc, eq } from "drizzle-orm";
import * as schema from "./schema";
import { SOURCE_FILES } from "./sourceSnapshot";

// ── FREE AI AGENT ENGINE ─────────────────────────────────────────────
// A fast, rule-based engine in professional English, with Hindi and
// Hinglish aliases so commands are understood in either language.
// No paid API and no API key, so replies are instant and free.

export const APP_ALIASES: { name: string; url: string; aliases: string[] }[] = [
  { name: "WhatsApp", url: "https://wa.me/", aliases: ["whatsapp", "whats app", "व्हाट्सएप", "वाट्सएप", "वॉट्सऐप", "वाट्सअप"] },
  { name: "YouTube", url: "https://www.youtube.com", aliases: ["youtube", "you tube", "यूट्यूब", "युट्यूब"] },
  { name: "Instagram", url: "https://www.instagram.com", aliases: ["instagram", "insta", "इंस्टाग्राम", "इन्स्टाग्राम"] },
  { name: "Gmail", url: "https://mail.google.com", aliases: ["gmail", "जीमेल"] },
  { name: "Google", url: "https://www.google.com", aliases: ["google", "गूगल"] },
  { name: "Maps", url: "https://maps.google.com", aliases: ["maps", "map", "मैप्स", "मैप", "नक्शा"] },
  { name: "Spotify", url: "https://open.spotify.com", aliases: ["spotify", "स्पॉटिफाई", "स्पोटिफाई"] },
  { name: "Telegram", url: "https://web.telegram.org", aliases: ["telegram", "टेलीग्राम"] },
  { name: "Facebook", url: "https://www.facebook.com", aliases: ["facebook", "face book", "फेसबुक", "fb"] },
  { name: "X (Twitter)", url: "https://x.com", aliases: ["twitter", "ट्विटर"] },
  { name: "LinkedIn", url: "https://www.linkedin.com", aliases: ["linkedin", "लिंक्डइन", "लिंकडिन"] },
  { name: "GitHub", url: "https://github.com", aliases: ["github", "गिटहब"] },
  { name: "Amazon", url: "https://www.amazon.in", aliases: ["amazon", "अमेज़न", "अमेजन"] },
  { name: "Flipkart", url: "https://www.flipkart.com", aliases: ["flipkart", "फ्लिपकार्ट"] },
  { name: "Netflix", url: "https://www.netflix.com", aliases: ["netflix", "नेटफ्लिक्स"] },
  { name: "ChatGPT", url: "https://chatgpt.com", aliases: ["chatgpt", "chat gpt", "चैटजीपीटी"] },
  { name: "Drive", url: "https://drive.google.com", aliases: ["drive", "ड्राइव"] },
  { name: "Photos", url: "https://photos.google.com", aliases: ["photos", "gallery", "फोटो", "गैलरी", "तस्वीर"] },
  { name: "Calendar", url: "https://calendar.google.com", aliases: ["calendar", "कैलेंडर"] },
  { name: "News", url: "https://news.google.com", aliases: ["news", "खबर", "ख़बर", "न्यूज़", "समाचार"] },
  { name: "Weather", url: "https://www.google.com/search?q=weather+today", aliases: ["weather", "मौसम"] },
  { name: "Zomato", url: "https://www.zomato.com", aliases: ["zomato", "ज़ोमैटो", "जोमैटो"] },
  { name: "Swiggy", url: "https://www.swiggy.com", aliases: ["swiggy", "स्विगी"] },
  { name: "Uber", url: "https://www.uber.com", aliases: ["uber", "उबर"] },
  { name: "Ola", url: "https://www.olacabs.com", aliases: ["ola", "ओला"] },
  { name: "Paytm", url: "https://paytm.com", aliases: ["paytm", "पेटीएम"] },
  { name: "PhonePe", url: "https://www.phonepe.com", aliases: ["phonepe", "phone pe", "फोनपे"] },
  { name: "Hotstar", url: "https://www.hotstar.com", aliases: ["hotstar", "हॉटस्टार"] },
];

const has = (t: string, words: string[]) => words.some((w) => t.includes(w));

export function planSteps(goal: string): string[] {
  const g = goal.toLowerCase();
  if (has(g, ["trip", "travel", "holiday", "vacation", "ghum", "yatra", "delhi", "mumbai", "goa", "यात्रा", "घूम"]))
    return ["Confirm the destination and dates", "Set a budget for travel, stay and food", "Book your tickets", "Book your hotel or stay", "Prepare a packing list", "Save the route and key places in Maps", "Check your ID and essential documents"];
  if (has(g, ["study", "exam", "padhai", "पढ़ाई", "परीक्षा", "course", "learn", "seekh", "preparation"]))
    return ["List the syllabus or topics to cover", "Fix a daily study time", "Start the first topic today", "Write notes in your own words", "Revise once a week", "Practise with mock tests"];
  if (has(g, ["business", "shop", "startup", "दुकान", "बिज़नेस"]))
    return ["Write the idea in one line: for whom, what, and at what price", "Speak to five people to check demand", "List the starting costs", "Build the first small version", "Find your first ten customers", "Start recording daily accounts"];
  if (has(g, ["website", "app", "project", "coding", "portfolio", "build"]))
    return ["List the features you want to build", "Sketch a rough design", "Build the first page or screen", "Add the remaining features one by one", "Test it on your phone", "Publish it and share the link"];
  if (has(g, ["birthday", "party", "janamdin", "जन्मदिन"]))
    return ["Confirm the date and venue", "Prepare the guest list", "Order the cake", "Plan the food and snacks", "Prepare a music playlist", "Send invitations to everyone"];
  if (has(g, ["fitness", "gym", "weight", "exercise", "health", "वजन"]))
    return ["Write the goal: how much, and by when", "Fix 30 minutes of walking or exercise daily", "Keep food simple: more protein, less sugar", "Sleep 7–8 hours a night", "Record your progress every week"];
  return ["Break the goal into small steps", "Complete the easiest step today", "Finish one step every day", "Write down anything that blocks you", "Review your progress at the end of the week", "Reward yourself when it is complete"];
}

function calc(text: string): number | null {
  const expr = text.toLowerCase()
    .replace(/plus|jod|जोड़/g, "+").replace(/minus|ghata|घटा/g, "-")
    .replace(/multiplied by|times|into|guna|multiply|गुणा/g, "*").replace(/divided by|divide|bhag|भाग/g, "/")
    .replace(/[^0-9+\-*/.() ]/g, " ").trim();
  if (!/\d/.test(expr) || !/[+\-*/]/.test(expr)) return null;
  if (!/^[0-9+\-*/.() ]+$/.test(expr)) return null;
  // Small safe parser (no eval): + - * / and brackets.
  const tokens = expr.match(/\d+(?:\.\d+)?|[+\-*/()]/g);
  if (!tokens) return null;
  const toks: string[] = tokens;
  let pos = 0;
  const peek = () => toks[pos];
  function parseExpr(): number {
    let v = parseTerm();
    while (peek() === "+" || peek() === "-") { const op = toks[pos++]; const r = parseTerm(); v = op === "+" ? v + r : v - r; }
    return v;
  }
  function parseTerm(): number {
    let v = parseFactor();
    while (peek() === "*" || peek() === "/") { const op = toks[pos++]; const r = parseFactor(); v = op === "*" ? v * r : v / r; }
    return v;
  }
  function parseFactor(): number {
    const tk = toks[pos++];
    if (tk === undefined) throw new Error("bad");
    if (tk === "(") { const v = parseExpr(); if (toks[pos++] !== ")") throw new Error("bad"); return v; }
    if (tk === "-") return -parseFactor();
    const n = Number(tk);
    if (Number.isNaN(n)) throw new Error("bad");
    return n;
  }
  try {
    const v = parseExpr();
    if (pos !== toks.length || !Number.isFinite(v)) return null;
    return Math.round(v * 1000) / 1000;
  } catch { return null; }
}

type Parsed = { intent: string; url: string | null; reply: string };

function parseBasic(text: string): Parsed {
  const t = text.toLowerCase();
  const digits = text.replace(/[^0-9]/g, "");

  if (has(t, ["camera", "कैमरा"])) return { intent: "camera", url: null, reply: "Tap the Camera button below to open the camera directly. You can also say “Hey Siri” or “Hey Google, open the camera”." };
  if (/\bsettings\b/.test(t) || has(t, ["सेटिंग"])) return { intent: "settings", url: null, reply: "Settings cannot be opened directly from a website, for security. On iPhone say “Hey Siri, open Settings”; on Android say “Hey Google, open Settings”. The Setup tab explains the full process." };
  if (/\b(torch|flashlight)\b/.test(t) || has(t, ["टॉर्च"])) return { intent: "torch", url: null, reply: "Say “Hey Siri” or “Hey Google, turn on the torch”. A website cannot switch the torch on, but your phone assistant can." };
  if (/\b(what time|current time|time is it|tell me the time)\b/.test(t) || has(t, ["time batao", "samay", "समय", "कितने बजे"]))
    return { intent: "time", url: null, reply: `The current time is ${new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" })} IST.` };
  if (/\b(what is the date|today's date|what day is it|current date)\b/.test(t) || has(t, ["date batao", "तारीख", "aaj kya din"]))
    return { intent: "date", url: null, reply: `Today is ${new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long", year: "numeric" })}.` };
  if (/\bjoke\b/.test(t) || has(t, ["चुटकुला", "hasao"])) return { intent: "joke", url: null, reply: "Why did the smartphone go to the doctor? Because it had too many apps and needed a little more space. If you would like another, just ask." };
  if (/\b(who are you|your name)\b/.test(t) || has(t, ["tum kaun", "तुम कौन"])) return { intent: "identity", url: null, reply: "I am Sana, your free AI agent. I run without any paid API. I can open apps, place calls, search, set reminders, save notes and create plans — simply tell me what you need." };
  if (/^(hello|hi|hey|namaste|good morning|good afternoon|good evening)\b/.test(t) || has(t, ["नमस्ते", "salam"]))
    return { intent: "greet", url: null, reply: "Hello. How may I help you? For example, say “Open WhatsApp”, “Play a song on YouTube”, or “Remind me in 5 minutes”." };
  if (/\b(thank you|thanks)\b/.test(t) || has(t, ["shukriya", "धन्यवाद", "shukran"])) return { intent: "thanks", url: null, reply: "You are welcome. Please let me know if there is anything else I can do." };
  if (/\b(calculate|what is|how much is)\b/.test(t) || has(t, ["kitna hota", "kitna hua", "hisab", "हिसाब"]) || /^\s*[\d]/.test(t)) {
    const v = calc(text);
    if (v !== null) return { intent: "calc", url: null, reply: `The answer is ${v}.` };
  }

  // Directions: "Directions to Delhi"
  if (/\b(directions to|navigate to|how do i get to|route to)\b/.test(t) || has(t, ["rasta", "रास्ता", "jana hai", "जाना है", "kaise jau", "कैसे जाऊ"])) {
    const q = text.replace(/directions to|navigate to|how do i get to|route to|ka rasta batao|ka rasta|रास्ता बताओ|jana hai|जाना है|mujhe|मुझे|kaise jau|कैसे जाऊं|batao/gi, "").trim().replace(/\?$/, "");
    return { intent: "directions", url: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q || text)}`, reply: `Opening directions to ${q || "your destination"} in Maps.` };
  }
  // YouTube search
  if (has(t, ["youtube", "यूट्यूब"]) && (/\b(play|search|watch|on)\b/.test(t) || has(t, ["par ", "पर", "dhundo", "ढूंढो", "chalao"]))) {
    const q = text.replace(/play|search for|search|watch|on youtube|youtube|यूट्यूब|par|पर|karo|करो|dhundo|ढूंढो|chalao/gi, "").trim();
    if (q) return { intent: "youtube_search", url: `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, reply: `Opening “${q}” on YouTube.` };
  }
  // Play a song
  if (/^play\b/.test(t) || has(t, ["gaana", "गाना", "song"])) {
    const q = text.replace(/^play\s+/i, "").replace(/gaana|गाना|song|chalao|चलाओ|laga do|lagao/gi, "").trim();
    return { intent: "song", url: `https://www.youtube.com/results?search_query=${encodeURIComponent(q || "latest songs")}`, reply: `Playing “${q || "music"}” on YouTube.` };
  }
  // Shopping search
  if (has(t, ["amazon", "अमेज़न", "flipkart", "फ्लिपकार्ट"]) && /\b(search|on|buy|find)\b/.test(t)) {
    const site = has(t, ["flipkart", "फ्लिपकार्ट"]) ? "https://www.flipkart.com/search?q=" : "https://www.amazon.in/s?k=";
    const q = text.replace(/search for|search|on amazon|on flipkart|amazon|flipkart|buy|find/gi, "").trim();
    if (q) return { intent: "shop_search", url: site + encodeURIComponent(q), reply: `Searching for “${q}”.` };
  }
  // WhatsApp chat by number
  if (has(t, ["whatsapp", "व्हाट्सएप"]) && digits.length >= 10)
    return { intent: "whatsapp_chat", url: `https://wa.me/${digits.length === 10 ? "91" + digits : digits}`, reply: "Opening the WhatsApp chat. You can message, call or video call from there." };
  // Call
  if (/\b(call|dial|phone)\b/.test(t) || has(t, ["कॉल करो", "कॉल कर", "call karo", "call lagao"])) {
    if (digits.length >= 10) return { intent: "call", url: `tel:+${digits.length === 10 ? "91" + digits : digits}`, reply: `Calling ${digits}.` };
    return { intent: "call", url: "tel:", reply: "Opening the dialler. You can also include a number — for example “Call 9876543210” — or save a contact in Memory and call by name." };
  }
  // SMS
  if (/\b(send a message|send message|sms|message|text)\b/.test(t) && !has(t, ["whatsapp", "व्हाट्सएप"])) {
    if (digits.length >= 10) return { intent: "sms", url: `sms:+${digits.length === 10 ? "91" + digits : digits}`, reply: "Opening the Messages app." };
    return { intent: "sms", url: "sms:", reply: "Opening the Messages app." };
  }
  if (/\b(send an email|send email|write an email|compose an email)\b/.test(t) || has(t, ["email bhejo", "ईमेल भेजो", "mail bhejo"]))
    return { intent: "email", url: "mailto:", reply: "Opening your email app." };
  if (/\balarm\b/.test(t) || has(t, ["अलार्म"])) return { intent: "alarm", url: null, reply: "Say “Hey Siri” or “Hey Google, set an alarm for 7 AM”. Alternatively, set a reminder here: “Remind me in 10 minutes”." };
  // Open an app
  for (const app of APP_ALIASES) {
    if (app.aliases.some((a) => t.includes(a)))
      return { intent: `open_${app.name.toLowerCase()}`, url: app.url, reply: `Opening ${app.name}.` };
  }
  // General search
  if (/\b(search|look up|find)\b/.test(t) || has(t, ["dhundo", "khojo", "ढूंढो", "खोजो", "kya hai"])) {
    const q = text.replace(/search for|search|look up|find|on google|google par|dhundo|khojo|ढूंढो|खोजो|karo|करो/gi, "").trim();
    return { intent: "search", url: `https://www.google.com/search?q=${encodeURIComponent(q || text)}`, reply: `Searching Google for “${q || text}”.` };
  }
  return { intent: "chat", url: null, reply: "Understood. I have noted your command. You can also try: “Open WhatsApp”, “Play a song on YouTube”, “Call Mom” (after saving the contact in Memory), “Remind me to drink water in 5 minutes”, “Note that I need to go to the market tomorrow”, or “Create a plan for a Goa trip”." };
}

const okResponse = z.object({ ok: z.boolean() });

// Personal data (contacts, notes, reminders, plans, devices, routines
// and command history) belongs to the owner only. The public version
// keeps the free voice commands, app launcher, search and dialler,
// which are stateless and store nothing.
function requireOwner(ctx: Ctx) {
  if (!ctx.viewer?.isOwner)
    throw new Error("This is available to the owner only. Voice commands, the app launcher, search and the dialler are free for everyone.");
}

// ── SOURCE CODE ZIP (owner only, for GitHub upload) ──────────────────
// Code and README only. Personal data (contacts, notes, reminders,
// command history), the database and secrets are never included.
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();
function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = (CRC_TABLE[(c ^ (bytes[i] ?? 0)) & 0xff] ?? 0) ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
export function buildSourceZip(): { dataBase64: string; fileCount: number; sizeBytes: number } {
  const enc = new TextEncoder();
  const files: Record<string, string> = { ...SOURCE_FILES };
  // Include the snapshot file itself so the downloaded project is complete
  files["server/src/sourceSnapshot.ts"] =
    "// Generated source snapshot for the owner-only Download source code (ZIP) feature.\n" +
    "// It contains project code only — no personal data and no secrets.\n" +
    `export const SOURCE_FILES: Record<string, string> = ${JSON.stringify(SOURCE_FILES)};\n`;
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  const push = (b: Uint8Array) => { chunks.push(b); offset += b.length; };
  for (const [name, content] of Object.entries(files)) {
    const nameBytes = enc.encode(name);
    const data = enc.encode(content);
    const crc = crc32(data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true); local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true); // UTF-8 file names
    local.setUint16(8, 0, true); // stored, without compression
    local.setUint16(10, 0, true); local.setUint16(12, 0x21, true); // 1980-01-01
    local.setUint32(14, crc, true);
    local.setUint32(18, data.length, true); local.setUint32(22, data.length, true);
    local.setUint16(26, nameBytes.length, true); local.setUint16(28, 0, true);
    const localOffset = offset;
    push(new Uint8Array(local.buffer)); push(nameBytes); push(data);
    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true); cen.setUint16(4, 20, true); cen.setUint16(6, 20, true);
    cen.setUint16(8, 0x0800, true); cen.setUint16(10, 0, true);
    cen.setUint16(12, 0, true); cen.setUint16(14, 0x21, true);
    cen.setUint32(16, crc, true);
    cen.setUint32(20, data.length, true); cen.setUint32(24, data.length, true);
    cen.setUint16(28, nameBytes.length, true);
    cen.setUint32(42, localOffset, true);
    central.push(new Uint8Array(cen.buffer), nameBytes);
  }
  const centralStart = offset;
  for (const b of central) push(b);
  const count = Object.keys(files).length;
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, count, true); end.setUint16(10, count, true);
  end.setUint32(12, offset - centralStart, true); end.setUint32(16, centralStart, true);
  push(new Uint8Array(end.buffer));
  const all = new Uint8Array(offset);
  let pos = 0;
  for (const b of chunks) { all.set(b, pos); pos += b.length; }
  let bin = "";
  for (let i = 0; i < all.length; i += 0x8000) bin += String.fromCharCode(...all.subarray(i, i + 0x8000));
  return { dataBase64: btoa(bin), fileCount: count, sizeBytes: all.length };
}

export const Actions = {
  listState: defineAction({
    description: "Lists devices, commands, routines, memories, notes, reminders and agent tasks.",
    request: z.object({}),
    response: z.object({
      isOwner: z.boolean(),
      devices: z.array(z.object({ id: z.number(), name: z.string(), platform: z.string(), note: z.string(), online: z.boolean() })),
      commands: z.array(z.object({ id: z.number(), text: z.string(), deviceName: z.string(), intent: z.string(), reply: z.string(), url: z.string().nullable(), createdAt: z.string() })),
      routines: z.array(z.object({ id: z.number(), name: z.string(), steps: z.string(), triggerTime: z.string() })),
      memories: z.array(z.object({ id: z.number(), kind: z.string(), label: z.string(), value: z.string() })),
      notes: z.array(z.object({ id: z.number(), text: z.string(), createdAt: z.string() })),
      reminders: z.array(z.object({ id: z.number(), text: z.string(), dueAt: z.string(), done: z.boolean() })),
      tasks: z.array(z.object({ id: z.number(), title: z.string(), steps: z.array(z.string()), doneSteps: z.array(z.number()), createdAt: z.string() })),
    }),
    async handler(ctx) {
      if (!ctx.viewer?.isOwner)
        return { isOwner: false, devices: [], commands: [], routines: [], memories: [], notes: [], reminders: [], tasks: [] };
      const db = ctx.db<typeof schema>();
      const [d, c, r, m, n, rem, tk] = await Promise.all([
        db.select().from(schema.devices).orderBy(desc(schema.devices.id)),
        db.select().from(schema.commands).orderBy(desc(schema.commands.id)).limit(60),
        db.select().from(schema.routines).orderBy(desc(schema.routines.id)),
        db.select().from(schema.memories).orderBy(desc(schema.memories.id)),
        db.select().from(schema.notes).orderBy(desc(schema.notes.id)).limit(100),
        db.select().from(schema.reminders).orderBy(desc(schema.reminders.id)).limit(100),
        db.select().from(schema.agentTasks).orderBy(desc(schema.agentTasks.id)).limit(50),
      ]);
      const arr = <T,>(s: string): T[] => { try { const v = JSON.parse(s) as unknown; return Array.isArray(v) ? (v as T[]) : []; } catch { return []; } };
      return {
        isOwner: ctx.viewer?.isOwner ?? false,
        devices: d.map((x) => ({ id: x.id, name: x.name, platform: x.platform, note: x.note, online: x.online === 1 })),
        commands: c.map((x) => ({ id: x.id, text: x.text, deviceName: x.deviceName, intent: x.intent, reply: x.reply, url: x.url, createdAt: x.createdAt.toISOString() })),
        routines: r.map((x) => ({ id: x.id, name: x.name, steps: x.steps, triggerTime: x.triggerTime })),
        memories: m.map((x) => ({ id: x.id, kind: x.kind, label: x.label, value: x.value })),
        notes: n.map((x) => ({ id: x.id, text: x.text, createdAt: x.createdAt.toISOString() })),
        reminders: rem.map((x) => ({ id: x.id, text: x.text, dueAt: x.dueAt.toISOString(), done: x.done === 1 })),
        tasks: tk.map((x) => ({ id: x.id, title: x.title, steps: arr<string>(x.steps), doneSteps: arr<number>(x.doneSteps), createdAt: x.createdAt.toISOString() })),
      };
    },
  }),
  addDevice: defineAction({
    description: "Adds a device (iPhone, Android, Mac or Windows) to the device dashboard.",
    request: z.object({ name: z.string().trim().min(1).max(60), platform: z.enum(["iphone", "android", "mac", "windows", "other"]), note: z.string().max(120).default("") }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) { requireOwner(ctx); const db = ctx.db<typeof schema>(); const [row] = await db.insert(schema.devices).values(args).returning(); ctx.invalidateQueries(); return { id: row?.id ?? 0 }; },
  }),
  deleteDevice: defineAction({
    description: "Removes a device.",
    request: z.object({ id: z.number() }), response: okResponse,
    async handler(ctx, args) { requireOwner(ctx); await ctx.db<typeof schema>().delete(schema.devices).where(eq(schema.devices.id, args.id)); ctx.invalidateQueries(); return { ok: true }; },
  }),
  toggleDevice: defineAction({
    description: "Toggles a device's online status.",
    request: z.object({ id: z.number(), online: z.boolean() }), response: okResponse,
    async handler(ctx, args) { requireOwner(ctx); await ctx.db<typeof schema>().update(schema.devices).set({ online: args.online ? 1 : 0 }).where(eq(schema.devices.id, args.id)); ctx.invalidateQueries(); return { ok: true }; },
  }),
  runCommand: defineAction({
    description: "Free rule-based AI agent: understands English (and common Hindi/Hinglish) voice or text commands, opens apps, calls contacts, and saves notes, reminders, plans and memories.",
    request: z.object({ text: z.string().trim().min(1).max(300), deviceName: z.string().max(60).default("This device") }),
    response: z.object({ reply: z.string(), intent: z.string(), url: z.string().nullable() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const t = args.text.toLowerCase();
      if (!ctx.viewer?.isOwner) {
        const personal =
          /\b(remind me|set a reminder|reminder)\b/.test(t) || has(t, ["yaad dilao", "याद दिलाओ"]) ||
          /^(note|take a note|save a note|write down|remember)\b/.test(t) || has(t, ["note karo", "yaad rakho"]) ||
          /\b(create|make|build|prepare)\b.*\bplan\b/.test(t) || /^plan\b/.test(t) || has(t, ["plan banao"]) ||
          (/^(call|message|text|whatsapp)\s+\S/.test(t) && args.text.replace(/[^0-9]/g, "").length < 10 && !/^(call|message|text|whatsapp)\s+(the|a|an)\b/.test(t));
        if (personal)
          return { intent: "owner_only", url: null, reply: "Reminders, notes, plans, memory and calling contacts by name are private to the owner. You can still open apps, play music, search, get directions and call a number — for example, “Open WhatsApp”." };
        return parseBasic(args.text);
      }
      let parsed: Parsed | null = null;

      // Reminder: "Remind me to drink water in 5 minutes"
      if (/\b(remind me|set a reminder|reminder)\b/.test(t) || has(t, ["yaad dilao", "याद दिलाओ", "रिमाइंडर"])) {
        const mMin = t.match(/(\d+)\s*(minutes?|mins?|मिनट)/);
        const mHour = t.match(/(\d+)\s*(hours?|hrs?|ghante|घंटे|घंटा)/);
        const mins = mHour?.[1] ? Number(mHour[1]) * 60 : mMin?.[1] ? Number(mMin[1]) : 10;
        const what = args.text
          .replace(/\b(in|after)\s+\d+\s*(minutes?|mins?|hours?|hrs?)\b/gi, "")
          .replace(/\d+\s*(minutes?|mins?|मिनट|hours?|hrs?|ghante|घंटे|घंटा)\s*(baad|बाद)?/gi, "")
          .replace(/\b(remind me to|remind me|set a reminder to|set a reminder for|set a reminder|reminder to|reminder)\b/gi, "")
          .replace(/yaad dilao|याद दिलाओ|रिमाइंडर/gi, "")
          .trim().replace(/^(to|for)\s+/i, "").trim() || "Reminder";
        const due = new Date(Date.now() + mins * 60000);
        await db.insert(schema.reminders).values({ text: what, dueAt: due });
        parsed = { intent: "reminder", url: null, reply: `Reminder set for ${mins} minute${mins === 1 ? "" : "s"} from now: “${what}”. Keep this page open and I will announce it when it is due.` };
      }
      // Note: "Note that I need to go to the market tomorrow"
      else if (/^(note|take a note|save a note|write down)\b/.test(t) || has(t, ["note karo", "नोट करो", "likh lo", "लिख लो", "note banao"])) {
        const what = args.text.replace(/^(take a note|save a note|write down|note)\b[:\s]*/i, "").replace(/^that\s+/i, "").replace(/note karo|नोट करो|likh lo|लिख लो|note banao/gi, "").trim();
        if (what) { await db.insert(schema.notes).values({ text: what }); parsed = { intent: "note", url: null, reply: `Note saved: “${what}”. You will find it in the Notes tab.` }; }
      }
      // Plan: "Create a plan for a Goa trip"
      else if (/\b(create|make|build|prepare)\b.*\bplan\b/.test(t) || /^plan\b/.test(t) || has(t, ["plan banao", "प्लान बनाओ", "planning karo", "plan kar"])) {
        const goal = args.text
          .replace(/\b(create|make|build|prepare)\s+(a\s+|an\s+|the\s+)?plan\s+(for\s+)?/gi, "")
          .replace(/^plan\s+(a\s+|an\s+|the\s+)?/i, "")
          .replace(/plan banao|प्लान बनाओ|planning karo|plan kar|ka plan|ke liye/gi, "")
          .trim().replace(/^(a|an|the)\s+/i, "").trim() || "My plan";
        const title = goal.charAt(0).toUpperCase() + goal.slice(1);
        const steps = planSteps(goal);
        await db.insert(schema.agentTasks).values({ title, steps: JSON.stringify(steps), doneSteps: "[]" });
        parsed = { intent: "plan", url: null, reply: `Your plan is ready: “${title}” with ${steps.length} steps in the Agent tab. First step: ${steps[0] ?? ""}` };
      }
      // Memory: "Remember that my favourite food is biryani"
      else if (/^remember\b/.test(t) || has(t, ["yaad rakho", "याद रखो"])) {
        const what = args.text.replace(/^remember\b[:\s]*/i, "").replace(/^that\s+/i, "").replace(/yaad rakho|याद रखो/gi, "").trim();
        if (what) { await db.insert(schema.memories).values({ kind: "fact", label: what, value: "" }); parsed = { intent: "memory", url: null, reply: `Saved to memory: “${what}”. You will find it in the Memory tab.` }; }
      }
      // Call / message / WhatsApp a saved contact by name: "Call Mom"
      else if (/^(call|message|text|whatsapp)\s+\S/.test(t) || has(t, ["ko call", "को कॉल", "ko whatsapp", "को व्हाट्सएप", "ko message", "को मैसेज"])) {
        const contacts = await db.select().from(schema.memories).where(eq(schema.memories.kind, "contact"));
        const hit = contacts.find((c) => t.includes(c.label.toLowerCase()));
        const digits = (hit?.value ?? "").replace(/[^0-9]/g, "");
        if (hit && digits.length >= 10) {
          const intl = digits.length === 10 ? "91" + digits : digits;
          if (has(t, ["whatsapp", "व्हाट्सएप"]) && !/^call\b/.test(t)) parsed = { intent: "whatsapp_contact", url: `https://wa.me/${intl}`, reply: `Opening your WhatsApp chat with ${hit.label}.` };
          else if (/\b(message|text)\b/.test(t) || has(t, ["मैसेज"])) parsed = { intent: "sms_contact", url: `sms:+${intl}`, reply: `Opening a message to ${hit.label}.` };
          else parsed = { intent: "call_contact", url: `tel:+${intl}`, reply: `Calling ${hit.label}.` };
        } else if (args.text.replace(/[^0-9]/g, "").length < 10 && !/^(call|message|text|whatsapp)\s+(the|a|an)\b/.test(t)) {
          parsed = { intent: "contact_missing", url: null, reply: "I could not find that contact in Memory. Save the name and number in the Memory tab, then say the name again — for example, “Call Mom”. Alternatively, include the number in your command." };
        }
      }

      if (!parsed) parsed = parseBasic(args.text);
      await db.insert(schema.commands).values({ text: args.text, deviceName: args.deviceName, intent: parsed.intent, reply: parsed.reply, url: parsed.url });
      ctx.invalidateQueries();
      return parsed;
    },
  }),
  clearHistory: defineAction({
    description: "Clears the agent activity log.",
    request: z.object({}), response: okResponse,
    async handler(ctx) { requireOwner(ctx); await ctx.db<typeof schema>().delete(schema.commands); ctx.invalidateQueries(); return { ok: true }; },
  }),
  addRoutine: defineAction({
    description: "Creates a routine or automation: a name, comma-separated commands, and an optional daily trigger time (HH:MM).",
    request: z.object({ name: z.string().trim().min(1).max(60), steps: z.string().trim().min(1).max(500), triggerTime: z.string().max(5).default("") }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) { requireOwner(ctx); const [row] = await ctx.db<typeof schema>().insert(schema.routines).values(args).returning(); ctx.invalidateQueries(); return { id: row?.id ?? 0 }; },
  }),
  deleteRoutine: defineAction({
    description: "Deletes a routine or automation.",
    request: z.object({ id: z.number() }), response: okResponse,
    async handler(ctx, args) { requireOwner(ctx); await ctx.db<typeof schema>().delete(schema.routines).where(eq(schema.routines.id, args.id)); ctx.invalidateQueries(); return { ok: true }; },
  }),
  addMemory: defineAction({
    description: "Saves a contact (name and phone number), a preference, or a fact to agent memory.",
    request: z.object({ kind: z.enum(["contact", "preference", "fact"]), label: z.string().trim().min(1).max(80), value: z.string().max(200).default("") }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) { requireOwner(ctx); const [row] = await ctx.db<typeof schema>().insert(schema.memories).values(args).returning(); ctx.invalidateQueries(); return { id: row?.id ?? 0 }; },
  }),
  deleteMemory: defineAction({
    description: "Deletes a memory or contact entry.",
    request: z.object({ id: z.number() }), response: okResponse,
    async handler(ctx, args) { requireOwner(ctx); await ctx.db<typeof schema>().delete(schema.memories).where(eq(schema.memories.id, args.id)); ctx.invalidateQueries(); return { ok: true }; },
  }),
  addNote: defineAction({
    description: "Saves a note.",
    request: z.object({ text: z.string().trim().min(1).max(500) }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) { requireOwner(ctx); const [row] = await ctx.db<typeof schema>().insert(schema.notes).values(args).returning(); ctx.invalidateQueries(); return { id: row?.id ?? 0 }; },
  }),
  deleteNote: defineAction({
    description: "Deletes a note.",
    request: z.object({ id: z.number() }), response: okResponse,
    async handler(ctx, args) { requireOwner(ctx); await ctx.db<typeof schema>().delete(schema.notes).where(eq(schema.notes.id, args.id)); ctx.invalidateQueries(); return { ok: true }; },
  }),
  addReminder: defineAction({
    description: "Creates a reminder due in the given number of minutes.",
    request: z.object({ text: z.string().trim().min(1).max(200), minutes: z.number().int().min(1).max(10080).default(10) }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) { requireOwner(ctx); const [row] = await ctx.db<typeof schema>().insert(schema.reminders).values({ text: args.text, dueAt: new Date(Date.now() + args.minutes * 60000) }).returning(); ctx.invalidateQueries(); return { id: row?.id ?? 0 }; },
  }),
  toggleReminder: defineAction({
    description: "Marks a reminder as done or not done.",
    request: z.object({ id: z.number(), done: z.boolean() }), response: okResponse,
    async handler(ctx, args) { requireOwner(ctx); await ctx.db<typeof schema>().update(schema.reminders).set({ done: args.done ? 1 : 0 }).where(eq(schema.reminders.id, args.id)); ctx.invalidateQueries(); return { ok: true }; },
  }),
  deleteReminder: defineAction({
    description: "Deletes a reminder.",
    request: z.object({ id: z.number() }), response: okResponse,
    async handler(ctx, args) { requireOwner(ctx); await ctx.db<typeof schema>().delete(schema.reminders).where(eq(schema.reminders.id, args.id)); ctx.invalidateQueries(); return { ok: true }; },
  }),
  addTask: defineAction({
    description: "Agent planner: turns a goal into a step-by-step checklist.",
    request: z.object({ title: z.string().trim().min(1).max(120) }),
    response: z.object({ id: z.number(), steps: z.array(z.string()) }),
    async handler(ctx, args) { requireOwner(ctx);
      const steps = planSteps(args.title);
      const [row] = await ctx.db<typeof schema>().insert(schema.agentTasks).values({ title: args.title, steps: JSON.stringify(steps), doneSteps: "[]" }).returning();
      ctx.invalidateQueries(); return { id: row?.id ?? 0, steps };
    },
  }),
  toggleTaskStep: defineAction({
    description: "Ticks or unticks one step of an agent plan.",
    request: z.object({ id: z.number(), step: z.number().int().min(0) }), response: okResponse,
    async handler(ctx, args) { requireOwner(ctx);
      const db = ctx.db<typeof schema>();
      const [row] = await db.select().from(schema.agentTasks).where(eq(schema.agentTasks.id, args.id));
      if (!row) return { ok: false };
      let done: number[] = [];
      try { const v = JSON.parse(row.doneSteps) as unknown; if (Array.isArray(v)) done = v.filter((x): x is number => typeof x === "number"); } catch { done = []; }
      done = done.includes(args.step) ? done.filter((x) => x !== args.step) : [...done, args.step];
      await db.update(schema.agentTasks).set({ doneSteps: JSON.stringify(done) }).where(eq(schema.agentTasks.id, args.id));
      ctx.invalidateQueries(); return { ok: true };
    },
  }),
  deleteTask: defineAction({
    description: "Deletes an agent plan.",
    request: z.object({ id: z.number() }), response: okResponse,
    async handler(ctx, args) { requireOwner(ctx); await ctx.db<typeof schema>().delete(schema.agentTasks).where(eq(schema.agentTasks.id, args.id)); ctx.invalidateQueries(); return { ok: true }; },
  }),
  downloadSource: defineAction({
    description: "Owner only: downloads the complete project source code as a ZIP (code and README only, with no personal data or secrets) for upload to GitHub.",
    request: z.object({}),
    response: z.object({ filename: z.string(), dataBase64: z.string(), fileCount: z.number(), sizeKb: z.number() }),
    async handler(ctx) {
      if (!ctx.viewer?.isOwner) throw new Error("Only the owner can download the source code.");
      const zip = buildSourceZip();
      return { filename: "ai-device-control-source.zip", dataBase64: zip.dataBase64, fileCount: zip.fileCount, sizeKb: Math.max(1, Math.round(zip.sizeBytes / 1024)) };
    },
  }),
} satisfies ActionsModule;
