CREATE TABLE xtitle_job (cid TEXT PRIMARY KEY, due INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE INDEX xtitle_due ON xtitle_job(due);
--> statement-breakpoint
CREATE TABLE xtitle_cache (author TEXT PRIMARY KEY, expires INTEGER NOT NULL, choices TEXT NOT NULL);
--> statement-breakpoint
CREATE INDEX xtitle_expiry ON xtitle_cache(expires);
