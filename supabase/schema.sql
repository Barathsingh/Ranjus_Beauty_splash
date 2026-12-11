-- Ranjus Beauty Splash: Supabase schema, RLS policies and seed data.
-- Run this whole file once in Supabase Dashboard > SQL Editor.

create extension if not exists pgcrypto;

-- ---------- Tables ----------
create table if not exists admins (
  email text primary key
);

create table if not exists packages (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('bridal','party','mehendi','combo')),
  name text not null,
  tagline text default '',
  description text default '',
  price numeric,
  price_note text default '',
  features text[] default '{}',
  includes text[] default '{}',
  image_url text,
  sort_order int default 0,
  is_active boolean default true
);

create table if not exists addons (
  id uuid primary key default gen_random_uuid(),
  grp text not null check (grp in ('additional','trial')),
  label text not null,
  price_label text not null,
  sort_order int default 0
);

create table if not exists gallery (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('bridal','mehendi','party')),
  title text default '',
  image_url text,
  created_at timestamptz default now()
);

create table if not exists mehendi_designs (
  id uuid primary key default gen_random_uuid(),
  style text not null check (style in ('bridal','arabic','simple','kids')),
  title text default '',
  image_url text,
  created_at timestamptz default now()
);

create table if not exists instagram_posts (
  id uuid primary key default gen_random_uuid(),
  post_url text not null,
  image_url text,
  caption text default '',
  is_reel boolean default false,
  created_at timestamptz default now()
);

create table if not exists site_images (
  key text primary key check (key in ('hero','about')),
  image_url text
);

create table if not exists blocked_dates (
  id uuid primary key default gen_random_uuid(),
  day date not null unique,
  reason text default ''
);

create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('booking','trial','consultation')),
  name text not null,
  phone text not null,
  email text default '',
  package_name text default '',
  event_date date not null,
  event_time text default '',
  venue_type text default 'home' check (venue_type in ('home','studio','destination')),
  location text default '',
  notes text default '',
  status text not null default 'pending' check (status in ('pending','confirmed','completed','cancelled')),
  reminder_sent boolean default false,
  created_at timestamptz default now()
);

create table if not exists enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text default '',
  message text not null,
  status text not null default 'new' check (status in ('new','replied','closed')),
  created_at timestamptz default now()
);

-- ---------- Helpers ----------
create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where email = (auth.jwt() ->> 'email'));
$$;

-- Public availability without exposing customer data.
create or replace function unavailable_dates() returns setof date
language sql stable security definer set search_path = public as $$
  select day from blocked_dates where day >= current_date
  union
  select event_date from bookings
   where type = 'booking' and status = 'confirmed' and event_date >= current_date;
$$;
grant execute on function unavailable_dates() to anon, authenticated;

-- ---------- Table privileges (RLS policies below still decide what each role can actually do) ----------
grant usage on schema public to anon, authenticated;
grant select on packages, addons, gallery, mehendi_designs, instagram_posts, site_images to anon, authenticated;
grant insert on bookings, enquiries to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on function is_admin() to anon, authenticated;

-- ---------- Row Level Security ----------
alter table admins enable row level security;
alter table packages enable row level security;
alter table addons enable row level security;
alter table gallery enable row level security;
alter table mehendi_designs enable row level security;
alter table instagram_posts enable row level security;
alter table blocked_dates enable row level security;
alter table site_images enable row level security;
alter table bookings enable row level security;
alter table enquiries enable row level security;

-- Public read for content tables
do $$
declare t text;
begin
  foreach t in array array['packages','addons','gallery','mehendi_designs','instagram_posts','site_images']
  loop
    execute format('drop policy if exists "public read" on %I', t);
    execute format('create policy "public read" on %I for select using (true)', t);
  end loop;
  foreach t in array array['packages','addons','gallery','mehendi_designs','instagram_posts','blocked_dates','site_images']
  loop
    execute format('drop policy if exists "admin write" on %I', t);
    execute format('create policy "admin write" on %I for all using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;

drop policy if exists "admin read" on blocked_dates;
create policy "admin read" on blocked_dates for select using (is_admin());

-- Visitors can only INSERT bookings/enquiries; only admins can read or modify them.
drop policy if exists "public insert" on bookings;
create policy "public insert" on bookings for insert with check (status = 'pending');
drop policy if exists "admin all" on bookings;
create policy "admin all" on bookings for all using (is_admin()) with check (is_admin());

drop policy if exists "public insert" on enquiries;
create policy "public insert" on enquiries for insert with check (status = 'new');
drop policy if exists "admin all" on enquiries;
create policy "admin all" on enquiries for all using (is_admin()) with check (is_admin());

drop policy if exists "admin read own" on admins;
create policy "admin read own" on admins for select using (email = (auth.jwt() ->> 'email'));

-- ---------- Abuse protection for the public forms ----------
alter table bookings drop constraint if exists bookings_limits;
alter table bookings add constraint bookings_limits check (
  char_length(name) between 2 and 80
  and char_length(phone) between 10 and 20
  and char_length(coalesce(email, '')) <= 120
  and char_length(coalesce(package_name, '')) <= 120
  and char_length(coalesce(event_time, '')) <= 20
  and char_length(coalesce(location, '')) <= 300
  and char_length(coalesce(notes, '')) <= 1000
) not valid;

alter table enquiries drop constraint if exists enquiries_limits;
alter table enquiries add constraint enquiries_limits check (
  char_length(name) between 2 and 80
  and char_length(phone) between 10 and 20
  and char_length(coalesce(email, '')) <= 120
  and char_length(message) between 5 and 2000
) not valid;

-- Server-side rate limits (visitors cannot read these tables, so the checks run as definer).
create or replace function guard_bookings() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.event_date < current_date or new.event_date > current_date + 730 then
    raise exception 'Please choose a valid date.';
  end if;
  if (select count(*) from bookings
       where right(regexp_replace(phone, '\D', '', 'g'), 10) = right(regexp_replace(new.phone, '\D', '', 'g'), 10)
         and created_at > now() - interval '1 day') >= 5 then
    raise exception 'Too many requests from this number today. Please message us on WhatsApp.';
  end if;
  if (select count(*) from bookings where created_at > now() - interval '1 hour') >= 60 then
    raise exception 'We are receiving a lot of requests right now. Please try again in a while.';
  end if;
  return new;
end $$;

create or replace function guard_enquiries() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from enquiries
       where right(regexp_replace(phone, '\D', '', 'g'), 10) = right(regexp_replace(new.phone, '\D', '', 'g'), 10)
         and created_at > now() - interval '1 day') >= 5 then
    raise exception 'Too many messages from this number today. Please message us on WhatsApp.';
  end if;
  if (select count(*) from enquiries where created_at > now() - interval '1 hour') >= 60 then
    raise exception 'We are receiving a lot of messages right now. Please try again in a while.';
  end if;
  return new;
end $$;

drop trigger if exists bookings_guard on bookings;
create trigger bookings_guard before insert on bookings for each row execute function guard_bookings();
drop trigger if exists enquiries_guard on enquiries;
create trigger enquiries_guard before insert on enquiries for each row execute function guard_enquiries();

-- ---------- Storage (image uploads from admin) ----------
-- Hard limits enforced by Supabase itself: 5 MB per file, images only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "media admin write" on storage.objects;
create policy "media admin write" on storage.objects for all
  using (bucket_id = 'media' and is_admin()) with check (bucket_id = 'media' and is_admin());

-- ---------- Seed data (dummy prices in INR - edit from the admin panel) ----------
insert into packages (category, name, tagline, description, price, price_note, features, includes, sort_order)
select * from (values
  ('bridal','Airbrush Bridal','Signature','A weightless, poreless finish with airbrush technology. Sweat-proof, water-resistant and picture-perfect for up to 10 hours.',25000,'Bridal package',array['Airbrush finish','Waterproof','Up to 10 hrs'],array['HD Matte / Dewy finish','Bridal hairstyling','Saree / Lehenga draping','Lashes, bindi & lenses'],1),
  ('bridal','HD Bridal','Classic','A soft, radiant finish on a lightweight HD base that enhances your natural beauty. Camera-ready and breathable.',20000,'Bridal package',array['Soft radiant finish','Lightweight base','Camera-ready'],array['HD Matte / Dewy finish','Bridal hairstyling','Saree / Lehenga draping','Lashes, bindi & lenses'],2),
  ('bridal','Muhurtham & Reception Glam','Two looks, one day','Traditional muhurtham look in the morning and a glamorous reception transformation in the evening.',35000,'Two-look package',array['Two complete looks','Hair change included','Jewellery setting'],array['Muhurtham makeup & hair','Reception makeup & hair','Saree / Lehenga draping'],3),
  ('party','Engagement / Sangeet Glam','Celebrate in style','A glowing, photo-ready look for your engagement, sangeet or pre-wedding events.',10000,'Per look',array['Long-wear finish','Hair styling','Draping'],array['Makeup','Hairstyle','Saree / Lehenga draping'],4),
  ('party','Party Makeup','Effortless glam','Elegant makeup and a quick hairdo for parties, receptions and special evenings.',4500,'Per person',array['Natural to glam','Lashes included'],array['Makeup','Simple hairdo'],5),
  ('party','Hairstyling','Beautiful hairdos','Bridal buns, braids, soft curls and traditional styles with fresh-flower or accessory setting.',2500,'Starting from',array['Bridal & party styles','Accessory setting'],array['Hairstyle','Hair accessories setting'],6),
  ('mehendi','Bridal Mehendi','Intricate & traditional','Rich, detailed bridal designs covering full hands and feet with a deep, lasting stain.',6000,'Full hands & feet',array['Detailed motifs','Natural dark stain','Customised designs'],array['Full hands & feet','Name / story motifs','Aftercare guidance'],7),
  ('mehendi','Arabic Mehendi','Bold & elegant','Flowing Arabic patterns, perfect for engagements and festive occasions.',2500,'Both hands',array['Flowing patterns','Quick application'],array['Both hands (front & back)'],8),
  ('mehendi','Guest / Family Mehendi','For everyone','Simple, pretty designs for family and guests at your celebration.',300,'Per hand',array['Simple designs','Group friendly'],array['Per hand design'],9),
  ('combo','Makeup & Mehendi Combo','Best value','HD bridal makeup, hairstyling and full bridal mehendi in one convenient package.',28000,'Bridal combo',array['Save over ₹3,000','One team, one schedule'],array['HD Bridal makeup','Bridal hairstyling','Bridal mehendi','Saree draping'],10),
  ('combo','Airbrush & Mehendi Combo','Complete luxury','Airbrush bridal makeup with hairstyling and full bridal mehendi for the perfect bridal day.',32000,'Bridal combo',array['Premium airbrush','Full bridal mehendi'],array['Airbrush Bridal makeup','Bridal hairstyling','Bridal mehendi','Saree draping'],11)
) as v(category,name,tagline,description,price,price_note,features,includes,sort_order)
where not exists (select 1 from packages);

insert into addons (grp, label, price_label, sort_order)
select * from (values
  ('additional','Extra saree drape','₹1,000 / ₹500',1),
  ('additional','Extra lehenga drape','₹500',2),
  ('additional','Madisar drape','₹1,000',3),
  ('additional','Waiting between outfit changes','₹1,500',4),
  ('additional','Extra hair extension / sowri','₹500 / ₹300',5),
  ('additional','Kunjalam / Andal kondai','₹2,000',6),
  ('trial','Trial makeup (at studio)','₹3,500',1),
  ('trial','Trial hair (at studio)','₹2,500',2),
  ('trial','Trial mehendi (one hand)','₹800',3)
) as v(grp,label,price_label,sort_order)
where not exists (select 1 from addons);

insert into gallery (category, title)
select * from (values
  ('bridal','Muhurtham bride'),('bridal','Airbrush bride'),('bridal','Reception glam'),('bridal','Christian bride'),
  ('mehendi','Bridal mehendi'),('mehendi','Arabic mehendi'),('party','Sangeet look'),('party','Engagement look')
) as v(category,title)
where not exists (select 1 from gallery);

insert into mehendi_designs (style, title)
select * from (values
  ('bridal','Full bridal hands'),('bridal','Bride & groom motif'),('bridal','Traditional feet design'),
  ('arabic','Floral Arabic'),('arabic','Vine pattern'),('arabic','Bold Arabic'),
  ('simple','Minimal finger design'),('simple','Single-hand motif'),
  ('kids','Little flower'),('kids','Cute palm design')
) as v(style,title)
where not exists (select 1 from mehendi_designs);

insert into instagram_posts (post_url, caption, is_reel)
select * from (values
  ('https://www.instagram.com/ranjus_beautysplash/','Bridal transformation',true),
  ('https://www.instagram.com/ranjus_beautysplash/','Mehendi love',false),
  ('https://www.instagram.com/ranjus_beautysplash/','Reception glam',true),
  ('https://www.instagram.com/ranjus_beautysplash/','Hairstyling details',false)
) as v(post_url,caption,is_reel)
where not exists (select 1 from instagram_posts);

-- After creating your admin login in Authentication > Users, authorise it:
-- insert into admins (email) values ('you@example.com');
