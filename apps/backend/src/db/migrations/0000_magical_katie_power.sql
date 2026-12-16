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
	"spotlightedTimestamp" timestamp,
	CONSTRAINT "snippets_id_unique" UNIQUE("id")
);
--> statement-breakpoint
ALTER TABLE "snippets" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "songs" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(100),
	"artistId" uuid,
	"genre" integer,
	CONSTRAINT "songs_id_unique" UNIQUE("id")
);
--> statement-breakpoint
ALTER TABLE "songs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "user_likes" (
	"likee" uuid,
	"liker" uuid,
	"snippetId" integer,
	CONSTRAINT "user_likes_likee_snippetId_pk" PRIMARY KEY("likee","snippetId")
);
--> statement-breakpoint
ALTER TABLE "user_likes" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "user_preferences" (
	"userId" uuid,
	"genrePreference" integer,
	CONSTRAINT "user_preferences_userId_genrePreference_pk" PRIMARY KEY("userId","genrePreference")
);
--> statement-breakpoint
ALTER TABLE "user_preferences" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "user_saves" (
	"saverId" uuid,
	"snippetId" integer,
	CONSTRAINT "user_saves_saverId_snippetId_pk" PRIMARY KEY("saverId","snippetId")
);
--> statement-breakpoint
ALTER TABLE "user_saves" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "user_support" (
	"supporter" uuid,
	"supportee" uuid
);
--> statement-breakpoint
ALTER TABLE "user_support" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"phoneNumber" varchar(15),
	"username" varchar(30),
	"city" varchar(30),
	"bio" varchar(100),
	"profilePictureLink" varchar(255),
	CONSTRAINT "users_phoneNumber_unique" UNIQUE("phoneNumber"),
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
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
ALTER TABLE "user_support" ADD CONSTRAINT "user_support_supportee_users_id_fk" FOREIGN KEY ("supportee") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_id_users_id_fk" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE POLICY "Users can post their own snippets" ON "snippets" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK ((select auth.uid()) = "snippets"."artistId");--> statement-breakpoint
CREATE POLICY "Users can delete their own snippets" ON "snippets" AS PERMISSIVE FOR DELETE TO "authenticated" USING ((select auth.uid()) = "snippets"."artistId");--> statement-breakpoint
CREATE POLICY "Users can create their own songs" ON "songs" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK ((select auth.uid()) = "songs"."artistId");--> statement-breakpoint
CREATE POLICY "Users can delete their own songs" ON "songs" AS PERMISSIVE FOR DELETE TO "authenticated" USING ((select auth.uid()) = "songs"."artistId");--> statement-breakpoint
CREATE POLICY "Users can like other users snippets" ON "user_likes" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK ((select auth.uid()) = "user_likes"."liker");--> statement-breakpoint
CREATE POLICY "Users can unlike snippets that they have liked" ON "user_likes" AS PERMISSIVE FOR DELETE TO "authenticated" USING ((select auth.uid()) = "user_likes"."liker");--> statement-breakpoint
CREATE POLICY "Likee must be the owner of the snippet" ON "user_likes" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK ("user_likes"."likee" = (SELECT "artistId" FROM "snippets" WHERE "artistId" = "user_likes"."likee"));--> statement-breakpoint
CREATE POLICY "Users can only view their own preferences" ON "user_preferences" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((select auth.uid()) = "user_preferences"."userId");--> statement-breakpoint
CREATE POLICY "Users can only edit their own preferences" ON "user_preferences" AS PERMISSIVE FOR UPDATE TO "authenticated" USING ((select auth.uid()) = "user_preferences"."userId") WITH CHECK ((select auth.uid()) = "user_preferences"."userId");--> statement-breakpoint
CREATE POLICY "Users can save other snippets" ON "user_saves" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (((select auth.uid()) = "user_saves"."saverId" and not (select auth.uid()) = (SELECT "artistId" FROM "snippets" WHERE "artistId" = "user_saves"."saverId")));--> statement-breakpoint
CREATE POLICY "Users can un-save their saved snippets" ON "user_saves" AS PERMISSIVE FOR DELETE TO "authenticated" USING ((select auth.uid()) = "user_saves"."saverId");--> statement-breakpoint
CREATE POLICY "Users can support other users" ON "user_support" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK ((select auth.uid()) = "user_support"."supporter");--> statement-breakpoint
CREATE POLICY "Users can unsupport other users" ON "user_support" AS PERMISSIVE FOR DELETE TO "authenticated" USING ((select auth.uid()) = "user_support"."supporter");--> statement-breakpoint
CREATE POLICY "Users can view other users profiles" ON "users" AS PERMISSIVE FOR SELECT TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "Users can only edit their own profile" ON "users" AS PERMISSIVE FOR UPDATE TO "authenticated" USING ((select auth.uid()) = "users"."id") WITH CHECK ((select auth.uid()) = "users"."id");--> statement-breakpoint
CREATE POLICY "Auth Admin can create user rows" ON "users" AS PERMISSIVE FOR INSERT TO "supabase_auth_admin" WITH CHECK (true);-- copy this when starting fresh / doing migrations

--> statement breakpoint
CREATE OR REPLACE FUNCTION create_user_row_on_phone_verification()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.phone_confirmed_at IS NULL AND NEW.phone_confirmed_at IS NOT NULL THEN
        INSERT INTO public.users (id, "phoneNumber")
        VALUES (NEW.id, NEW.phone);
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

--> statement breakpoint
CREATE TRIGGER after_phone_verification
AFTER UPDATE ON auth.users
FOR EACH ROW
EXECUTE FUNCTION create_user_row_on_phone_verification();
 
--> statement breakpoint
GRANT INSERT ON public.users TO "supabase_auth_admin";