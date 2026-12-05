-- The admin page (signed in with ADMIN_PASSWORD, on the site's server) can edit and remove sign-ups.
-- The public keys still have no access at all.
grant update, delete on public.newsletter_subscribers to service_role;
