CREATE TABLE arena (
 season INTEGER NOT NULL,
 league INTEGER NOT NULL,
 player TEXT NOT NULL,
 team TEXT NOT NULL,
 rating INTEGER NOT NULL DEFAULT 1000,
 wins INTEGER NOT NULL DEFAULT 0,
 games INTEGER NOT NULL DEFAULT 0,
 last INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(season,league,player)
);
--> statement-breakpoint
CREATE INDEX board ON arena(season, league, rating);
