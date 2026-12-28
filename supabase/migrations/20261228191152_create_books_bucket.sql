-- The PDF book. Private: no policies, so only the site's server (secret key) can make download links.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('books', 'books', false, 20971520, array['application/pdf'])
on conflict (id) do nothing;
