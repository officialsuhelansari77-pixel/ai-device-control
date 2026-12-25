DROP TABLE entries;
--> statement-breakpoint
DROP TABLE entry_details;
--> statement-breakpoint
CREATE TABLE devices (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, platform TEXT NOT NULL, note TEXT NOT NULL DEFAULT '', online INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE commands (id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT NOT NULL, device_name TEXT NOT NULL DEFAULT 'Ye device', intent TEXT NOT NULL DEFAULT '', reply TEXT NOT NULL DEFAULT '', url TEXT, created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE routines (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, steps TEXT NOT NULL, created_at INTEGER NOT NULL);
