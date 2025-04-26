ALTER TABLE "genre_lookup" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "profilePictureLink";--> statement-breakpoint
CREATE POLICY "Every authenticated user can view the supported genres." ON "genre_lookup" AS PERMISSIVE FOR SELECT TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "Users can delete their preferences (before inserting to update)" ON "user_preferences" AS PERMISSIVE FOR DELETE TO "authenticated" USING ((select auth.uid()) = "user_preferences"."userId");--> statement-breakpoint
CREATE POLICY "Users can view who supports them" ON "user_support" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((select auth.uid()) = "user_support"."supportee");--> statement-breakpoint
CREATE POLICY "Users can view who they support" ON "user_support" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((select auth.uid()) = "user_support"."supporter");