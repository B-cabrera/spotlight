CREATE TABLE "genre_lookup" (
	"id" serial PRIMARY KEY NOT NULL,
	"genre" varchar(30),
	CONSTRAINT "genre_lookup_id_unique" UNIQUE("id"),
	CONSTRAINT "genre_lookup_genre_unique" UNIQUE("genre")
);
--> statement-breakpoint
CREATE TABLE "snippets" (
	"id" serial PRIMARY KEY NOT NULL,
	"songId" integer,
	"artistId" uuid,
	"genre" integer,
	"submittedForSpotlight" boolean,
	"submittedTimestamp" timestamp DEFAULT now(),
	"spotlightedTimestamp" timestamp DEFAULT null,
	CONSTRAINT "snippets_id_unique" UNIQUE("id")
);
--> statement-breakpoint
CREATE TABLE "songs" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(100),
	"artistId" uuid,
	"genre" integer,
	CONSTRAINT "songs_id_unique" UNIQUE("id")
);
--> statement-breakpoint
CREATE TABLE "user_likes" (
	"likee" uuid,
	"liker" uuid,
	"snippetId" integer
);
--> statement-breakpoint
CREATE TABLE "user_preferences" (
	"userId" uuid,
	"genrePreference" integer
);
--> statement-breakpoint
CREATE TABLE "user_saves" (
	"saverId" uuid,
	"snippetId" integer
);
--> statement-breakpoint
CREATE TABLE "user_support" (
	"supporter" uuid,
	"supportee" uuid
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" varchar(30),
	"city" varchar(30),
	"bio" varchar(100),
	"profilePictureLink" varchar(255),
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
ALTER TABLE "snippets" ADD CONSTRAINT "snippets_songId_songs_id_fk" FOREIGN KEY ("songId") REFERENCES "public"."songs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "snippets" ADD CONSTRAINT "snippets_artistId_users_id_fk" FOREIGN KEY ("artistId") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "snippets" ADD CONSTRAINT "snippets_genre_genre_lookup_id_fk" FOREIGN KEY ("genre") REFERENCES "public"."genre_lookup"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "songs" ADD CONSTRAINT "songs_artistId_users_id_fk" FOREIGN KEY ("artistId") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "songs" ADD CONSTRAINT "songs_genre_genre_lookup_id_fk" FOREIGN KEY ("genre") REFERENCES "public"."genre_lookup"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_likes" ADD CONSTRAINT "user_likes_likee_users_id_fk" FOREIGN KEY ("likee") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_likes" ADD CONSTRAINT "user_likes_liker_users_id_fk" FOREIGN KEY ("liker") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_likes" ADD CONSTRAINT "user_likes_snippetId_snippets_id_fk" FOREIGN KEY ("snippetId") REFERENCES "public"."snippets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_genrePreference_genre_lookup_id_fk" FOREIGN KEY ("genrePreference") REFERENCES "public"."genre_lookup"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_saves" ADD CONSTRAINT "user_saves_saverId_users_id_fk" FOREIGN KEY ("saverId") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_saves" ADD CONSTRAINT "user_saves_snippetId_snippets_id_fk" FOREIGN KEY ("snippetId") REFERENCES "public"."snippets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_support" ADD CONSTRAINT "user_support_supporter_users_id_fk" FOREIGN KEY ("supporter") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_support" ADD CONSTRAINT "user_support_supportee_users_id_fk" FOREIGN KEY ("supportee") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;