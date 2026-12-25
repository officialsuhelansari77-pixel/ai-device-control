import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
export const devices = sqliteTable("devices", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  platform: text("platform", { enum: ["iphone","android","mac","windows","other"] }).notNull(),
  note: text("note").notNull().default(""),
  online: integer("online").notNull().default(1),
  createdAt: integer("created_at",{mode:"timestamp_ms"}).notNull().$defaultFn(()=>new Date()),
});
export const commands = sqliteTable("commands", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  text: text("text").notNull(),
  deviceName: text("device_name").notNull().default("Ye device"),
  intent: text("intent").notNull().default(""),
  reply: text("reply").notNull().default(""),
  url: text("url"),
  createdAt: integer("created_at",{mode:"timestamp_ms"}).notNull().$defaultFn(()=>new Date()),
});
export const routines = sqliteTable("routines", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  steps: text("steps").notNull(),
  triggerTime: text("trigger_time").notNull().default(""),
  createdAt: integer("created_at",{mode:"timestamp_ms"}).notNull().$defaultFn(()=>new Date()),
});
export const memories = sqliteTable("memories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kind: text("kind", { enum: ["contact","preference","fact"] }).notNull().default("fact"),
  label: text("label").notNull(),
  value: text("value").notNull().default(""),
  createdAt: integer("created_at",{mode:"timestamp_ms"}).notNull().$defaultFn(()=>new Date()),
});
export const notes = sqliteTable("notes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  text: text("text").notNull(),
  createdAt: integer("created_at",{mode:"timestamp_ms"}).notNull().$defaultFn(()=>new Date()),
});
export const reminders = sqliteTable("reminders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  text: text("text").notNull(),
  dueAt: integer("due_at",{mode:"timestamp_ms"}).notNull(),
  done: integer("done").notNull().default(0),
  createdAt: integer("created_at",{mode:"timestamp_ms"}).notNull().$defaultFn(()=>new Date()),
});
export const agentTasks = sqliteTable("agent_tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  steps: text("steps").notNull().default("[]"),
  doneSteps: text("done_steps").notNull().default("[]"),
  createdAt: integer("created_at",{mode:"timestamp_ms"}).notNull().$defaultFn(()=>new Date()),
});
