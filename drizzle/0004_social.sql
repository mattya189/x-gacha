CREATE TABLE xwallet (owner TEXT PRIMARY KEY, edge INTEGER NOT NULL, coins INTEGER NOT NULL, history TEXT NOT NULL DEFAULT '[]', rev INTEGER NOT NULL DEFAULT 0, lastop TEXT, story INTEGER DEFAULT 0, shards INTEGER DEFAULT 0);
--> statement-breakpoint
CREATE TABLE xreceipt (owner TEXT, op TEXT, at INTEGER NOT NULL, payload TEXT NOT NULL, PRIMARY KEY(owner,op));
--> statement-breakpoint
CREATE TABLE xcard (cid TEXT PRIMARY KEY, owner TEXT NOT NULL, wk INTEGER, handle TEXT, stats TEXT, lvl INTEGER DEFAULT 0, deleted INTEGER DEFAULT 0, moves TEXT DEFAULT '[]', rolls INTEGER DEFAULT 0);
--> statement-breakpoint
CREATE INDEX xowns ON xcard(owner,wk);
--> statement-breakpoint
CREATE TABLE xboard (mode TEXT, epoch INTEGER, owner TEXT, score INTEGER DEFAULT 0, played INTEGER DEFAULT 0, squad TEXT, stamp INTEGER, PRIMARY KEY(mode,epoch,owner));
--> statement-breakpoint
CREATE INDEX xrank ON xboard(mode,epoch,score DESC,stamp);
--> statement-breakpoint
CREATE TABLE xentry (id TEXT PRIMARY KEY, kind TEXT, owner TEXT, stamp INTEGER, payload TEXT, hidden INTEGER DEFAULT 0);
--> statement-breakpoint
CREATE INDEX xfeed ON xentry(kind,hidden,stamp);
--> statement-breakpoint
CREATE TABLE xmatch (id TEXT PRIMARY KEY, mode TEXT, epoch INTEGER, host TEXT, guest TEXT, stamp INTEGER, result INTEGER, payload TEXT);
--> statement-breakpoint
CREATE INDEX xhome ON xmatch(host,stamp);
--> statement-breakpoint
CREATE INDEX xaway ON xmatch(guest,stamp);
--> statement-breakpoint
CREATE TABLE xvote (id TEXT, owner TEXT, kind TEXT, stamp INTEGER, PRIMARY KEY(id,owner,kind));
--> statement-breakpoint
CREATE TABLE xmember (room TEXT, handle TEXT, owner TEXT, state INTEGER, PRIMARY KEY(room,handle), UNIQUE(room,owner));
--> statement-breakpoint
CREATE TABLE xhide (handle TEXT PRIMARY KEY, stamp INTEGER);
--> statement-breakpoint
CREATE TABLE xloot (id TEXT PRIMARY KEY, owner TEXT, source TEXT, slot INTEGER, move INTEGER, used INTEGER DEFAULT 0);
--> statement-breakpoint
CREATE TABLE xbackup41 (source TEXT, rid INTEGER, payload TEXT, PRIMARY KEY(source,rid));
--> statement-breakpoint
CREATE TABLE xtrade (owner TEXT, stage INTEGER, kind INTEGER, used INTEGER DEFAULT 0, PRIMARY KEY(owner,stage));
