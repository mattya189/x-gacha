CREATE TABLE streak (player TEXT NOT NULL, run INTEGER NOT NULL, wins INTEGER NOT NULL, gifts TEXT NOT NULL, PRIMARY KEY(player,run));
--> statement-breakpoint
CREATE TABLE summit (player TEXT PRIMARY KEY, wins INTEGER NOT NULL, reached INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX summit_order ON summit(wins DESC,reached);
