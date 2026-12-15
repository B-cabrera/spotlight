-- copy this when starting fresh / doing migrations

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