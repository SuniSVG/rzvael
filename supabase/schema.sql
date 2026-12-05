-- rzvael: chạy trong Supabase > SQL Editor (New query > Run).
-- Chạy lại nhiều lần vẫn an toàn. Dùng chung cho web và app desktop.

-- 1) Hồ sơ người dùng (tự tạo khi đăng ký)
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text not null default '',
  company     text not null default '',
  role        text not null default 'member' check (role in ('member', 'admin')),
  created_at  timestamptz not null default now()
);
alter table public.profiles add column if not exists job_title       text    not null default '';
alter table public.profiles add column if not exists headline        text    not null default '' check (char_length(headline) <= 160);
alter table public.profiles add column if not exists province        text    not null default '';
alter table public.profiles add column if not exists open_to_connect boolean not null default false; -- opt-in: chỉ hiển thị khi bật

-- 2) Lần nhập / lần quét
create table if not exists public.imports (
  id           text primary key,
  filename     text,
  source       text not null default 'upload',   -- 'upload' (web) | 'scan' (desktop)
  total_rows   integer not null default 0,
  new_rows     integer not null default 0,
  updated_rows integer not null default 0,
  created_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now()
);
alter table public.imports add column if not exists created_by uuid references auth.users(id) on delete set null;

-- 3) Doanh nghiệp
create table if not exists public.leads (
  id          text primary key,
  company     text not null,
  emails      text[] not null default '{}',
  phone       text,
  website     text,
  address     text,
  category    text,
  rating      text,
  link        text,
  created_at  timestamptz not null default now()
);
alter table public.leads add column if not exists raw         jsonb not null default '{}'::jsonb; -- toàn bộ cột gốc
alter table public.leads add column if not exists source      text  not null default 'upload';
alter table public.leads add column if not exists import_id   text references public.imports(id) on delete set null;
alter table public.leads add column if not exists run_id      text;
alter table public.leads add column if not exists first_seen  timestamptz;
alter table public.leads add column if not exists updated_at  timestamptz;

create index if not exists leads_company_idx on public.leads (company);
create index if not exists leads_updated_idx on public.leads (updated_at desc);
create index if not exists leads_import_idx  on public.leads (import_id);

-- 4) Hàm và trigger
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, company)
  values (new.id, new.email,
          coalesce(new.raw_user_meta_data->>'full_name', ''),
          coalesce(new.raw_user_meta_data->>'company', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Chỉ admin mới đổi được vai trò người khác (người dùng không tự nâng quyền được).
create or replace function public.set_user_role(target uuid, new_role text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'Chỉ quản trị viên được đổi vai trò' using errcode = '42501';
  end if;
  if new_role not in ('member', 'admin') then
    raise exception 'Vai trò không hợp lệ';
  end if;
  update public.profiles set role = new_role where id = target;
end $$;

-- Tạo hồ sơ cho các tài khoản đã có trước khi chạy schema này
insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;

-- 5) Bảo mật (RLS)
alter table public.profiles enable row level security;
alter table public.imports  enable row level security;
alter table public.leads    enable row level security;

-- Xóa các policy của phiên bản cũ (ghi cho mọi tài khoản đăng nhập)
drop policy if exists "rzvael read imports"   on public.imports;
drop policy if exists "rzvael insert imports" on public.imports;
drop policy if exists "rzvael update imports" on public.imports;
drop policy if exists "rzvael delete imports" on public.imports;
drop policy if exists "rzvael read leads"     on public.leads;
drop policy if exists "rzvael insert leads"   on public.leads;
drop policy if exists "rzvael update leads"   on public.leads;
drop policy if exists "rzvael delete leads"   on public.leads;

-- profiles: mỗi người thấy hồ sơ của chính mình; admin thấy tất cả
drop policy if exists "profiles select" on public.profiles;
create policy "profiles select" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
-- Chỉ cho sửa thông tin cá nhân và nghề nghiệp, không cho tự đổi role
revoke update on public.profiles from authenticated, anon;
grant update (full_name, company, job_title, headline, province, open_to_connect) on public.profiles to authenticated;

-- imports & leads: mọi tài khoản đăng nhập đều đọc được; chỉ admin ghi
drop policy if exists "members read imports" on public.imports;
create policy "members read imports" on public.imports for select to authenticated using (true);
drop policy if exists "admin insert imports" on public.imports;
create policy "admin insert imports" on public.imports for insert to authenticated with check (public.is_admin());
drop policy if exists "admin update imports" on public.imports;
create policy "admin update imports" on public.imports for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin delete imports" on public.imports;
create policy "admin delete imports" on public.imports for delete to authenticated using (public.is_admin());

drop policy if exists "members read leads" on public.leads;
create policy "members read leads" on public.leads for select to authenticated using (true);
drop policy if exists "admin insert leads" on public.leads;
create policy "admin insert leads" on public.leads for insert to authenticated with check (public.is_admin());
drop policy if exists "admin update leads" on public.leads;
create policy "admin update leads" on public.leads for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin delete leads" on public.leads;
create policy "admin delete leads" on public.leads for delete to authenticated using (public.is_admin());

-- 6) Tạo quản trị viên đầu tiên (chạy SAU khi đã đăng ký tài khoản đó):
-- update public.profiles set role = 'admin' where email = 'ban@email.com';

-- 7) Tin nhắn liên hệ từ trang công khai /contact
-- Ai cũng gửi được (kể cả chưa đăng nhập); chỉ admin đọc / xóa. Có giới hạn độ dài ở cấp cơ sở dữ liệu.
create table if not exists public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name)    between 1 and 120),
  email       text not null check (char_length(email)   between 3 and 200),
  company     text          check (char_length(company) <= 200),
  phone       text          check (char_length(phone)   <= 40),
  message     text not null check (char_length(message) between 10 and 4000),
  created_at  timestamptz not null default now()
);
alter table public.contact_messages enable row level security;

revoke all on public.contact_messages from anon, authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select, delete on public.contact_messages to authenticated;

drop policy if exists "anyone sends contact" on public.contact_messages;
create policy "anyone sends contact" on public.contact_messages for insert to anon, authenticated with check (true);
drop policy if exists "admin reads contact" on public.contact_messages;
create policy "admin reads contact" on public.contact_messages for select to authenticated using (public.is_admin());
drop policy if exists "admin deletes contact" on public.contact_messages;
create policy "admin deletes contact" on public.contact_messages for delete to authenticated using (public.is_admin());

-- 8) Chế độ công khai: khách (chưa đăng nhập) xem được danh bạ, bản đồ, lịch sử nhập.
-- Quyền được kiểm tra ở Postgres: khách chỉ đọc được các cột liệt kê dưới đây.
-- Cột raw (toàn bộ cột gốc), profiles và mọi thao tác ghi vẫn chỉ dành cho thành viên / admin.
-- Chạy lại an toàn.
revoke all on public.leads   from anon;
revoke all on public.imports from anon;
grant select on public.leads, public.imports to authenticated;

grant select (id, company, emails, phone, website, address, category, rating, link,
              source, import_id, run_id, first_seen, created_at, updated_at)
  on public.leads to anon;
grant select (id, filename, source, total_rows, new_rows, updated_rows, created_at)
  on public.imports to anon;

drop policy if exists "public read leads" on public.leads;
create policy "public read leads" on public.leads for select to anon using (true);
drop policy if exists "public read imports" on public.imports;
create policy "public read imports" on public.imports for select to anon using (true);

-- 9) Kết nối quản lý / nhân sự và đăng tin tuyển dụng
create table if not exists public.job_posts (
  id          uuid primary key default gen_random_uuid(),
  author_id   uuid not null references auth.users(id) on delete cascade,
  title       text not null check (char_length(title) between 3 and 160),
  company     text not null default '' check (char_length(company) <= 200),
  province    text not null default '' check (char_length(province) <= 80),
  description text not null default '' check (char_length(description) <= 4000),
  status      text not null default 'open' check (status in ('open', 'closed')),
  created_at  timestamptz not null default now()
);
create index if not exists job_posts_status_idx on public.job_posts (status, created_at desc);

create table if not exists public.connections (
  id           uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users(id) on delete cascade,
  addressee_id uuid not null references auth.users(id) on delete cascade,
  message      text not null default '' check (char_length(message) <= 500),
  status       text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at   timestamptz not null default now(),
  check (requester_id <> addressee_id),
  unique (requester_id, addressee_id)
);

alter table public.job_posts  enable row level security;
alter table public.connections enable row level security;

revoke all on public.job_posts, public.connections from anon, authenticated;
grant select (id, title, company, province, description, status, created_at) on public.job_posts to anon;
grant select, insert, delete on public.job_posts to authenticated;
grant update (title, company, province, description, status) on public.job_posts to authenticated;
grant select, insert, delete on public.connections to authenticated;
grant update (status) on public.connections to authenticated;

drop policy if exists "public read open jobs" on public.job_posts;
create policy "public read open jobs" on public.job_posts for select to anon
  using (status = 'open');
drop policy if exists "members read jobs" on public.job_posts;
create policy "members read jobs" on public.job_posts for select to authenticated
  using (status = 'open' or author_id = auth.uid());
drop policy if exists "author inserts job" on public.job_posts;
create policy "author inserts job" on public.job_posts for insert to authenticated
  with check (author_id = auth.uid());
drop policy if exists "author updates job" on public.job_posts;
create policy "author updates job" on public.job_posts for update to authenticated
  using (author_id = auth.uid()) with check (author_id = auth.uid());
drop policy if exists "author deletes job" on public.job_posts;
create policy "author deletes job" on public.job_posts for delete to authenticated
  using (author_id = auth.uid());

drop policy if exists "parties read connections" on public.connections;
create policy "parties read connections" on public.connections for select to authenticated
  using (requester_id = auth.uid() or addressee_id = auth.uid());
drop policy if exists "requester creates connection" on public.connections;
create policy "requester creates connection" on public.connections for insert to authenticated
  with check (requester_id = auth.uid());
drop policy if exists "addressee responds" on public.connections;
create policy "addressee responds" on public.connections for update to authenticated
  using (addressee_id = auth.uid()) with check (addressee_id = auth.uid());
drop policy if exists "parties remove connection" on public.connections;
create policy "parties remove connection" on public.connections for delete to authenticated
  using (requester_id = auth.uid() or addressee_id = auth.uid());

-- Danh sách người sẵn sàng kết nối: chỉ trả về cột an toàn (không email, không số điện thoại).
create or replace function public.list_talent(q text default '', lim int default 30, off int default 0)
returns table (id uuid, full_name text, company text, job_title text, headline text, province text)
language sql stable security definer set search_path = public as $$
  select p.id, p.full_name, p.company, p.job_title, p.headline, p.province
  from public.profiles p
  where auth.uid() is not null
    and p.open_to_connect
    and p.id <> auth.uid()
    and (
      nullif(btrim(replace(replace(q, '%', ''), '_', '')), '') is null
      or (p.full_name || ' ' || p.company || ' ' || p.job_title || ' ' || p.province || ' ' || p.headline)
         ilike '%' || replace(replace(btrim(q), '%', ''), '_', '') || '%'
    )
  order by p.full_name
  limit least(greatest(lim, 1), 50) offset greatest(off, 0);
$$;

-- Kết nối của chính người gọi, kèm tên đối phương (chỉ người trong kết nối mới thấy).
create or replace function public.my_connections()
returns table (id uuid, direction text, status text, message text, other_id uuid,
               other_name text, other_company text, other_title text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select c.id,
         case when c.addressee_id = auth.uid() then 'incoming' else 'outgoing' end,
         c.status, c.message,
         case when c.addressee_id = auth.uid() then c.requester_id else c.addressee_id end,
         p.full_name, p.company, p.job_title, c.created_at
  from public.connections c
  join public.profiles p
    on p.id = case when c.addressee_id = auth.uid() then c.requester_id else c.addressee_id end
  where auth.uid() is not null
    and (c.requester_id = auth.uid() or c.addressee_id = auth.uid())
  order by c.created_at desc;
$$;

revoke all on function public.list_talent(text, int, int) from public, anon;
grant execute on function public.list_talent(text, int, int) to authenticated;
revoke all on function public.my_connections() from public, anon;
grant execute on function public.my_connections() to authenticated;

-- 10) Khóa ngắn cho đường dẫn SEO (/doanh-nghiep/ten-doanh-nghiep-xxxxxxxx).
-- Trigger tự tính từ id nên cả web lẫn desktop đều ghi đúng; chạy lại an toàn.
alter table public.leads add column if not exists short_key text;

create or replace function public.set_lead_short_key()
returns trigger language plpgsql as $$
begin
  new.short_key := substr(md5(new.id), 1, 8);
  return new;
end $$;

drop trigger if exists leads_short_key on public.leads;
create trigger leads_short_key
  before insert or update of id on public.leads
  for each row execute function public.set_lead_short_key();

update public.leads set short_key = substr(md5(id), 1, 8) where short_key is null;
create index if not exists leads_short_key_idx on public.leads (short_key);
grant select (short_key) on public.leads to anon, authenticated;

-- 11) Danh sách theo dõi: thành viên lưu doanh nghiệp để xem lại
create table if not exists public.saved_leads (
  user_id    uuid not null references auth.users(id) on delete cascade,
  lead_id    text not null references public.leads(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, lead_id)
);
create index if not exists saved_leads_user_idx on public.saved_leads (user_id, created_at desc);
alter table public.saved_leads enable row level security;

revoke all on public.saved_leads from anon, public;
grant select, insert, delete on public.saved_leads to authenticated;

drop policy if exists "own saved select" on public.saved_leads;
create policy "own saved select" on public.saved_leads for select to authenticated
  using (user_id = auth.uid());
drop policy if exists "own saved insert" on public.saved_leads;
create policy "own saved insert" on public.saved_leads for insert to authenticated
  with check (user_id = auth.uid());
drop policy if exists "own saved delete" on public.saved_leads;
create policy "own saved delete" on public.saved_leads for delete to authenticated
  using (user_id = auth.uid());

-- ============================================================================
-- 12) THEO DÕI (v4.5): theo dõi công ty và cá nhân, hồ sơ liên hệ theo từng
--     công ty, nhật ký tương tác, lịch sử thay đổi của mọi trường dữ liệu.
--     Chạy lại an toàn. Lịch sử chỉ bắt đầu ghi từ lúc chạy schema này.
-- ============================================================================

-- 12.1) Hàm dùng chung: tự cập nhật updated_at
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- 12.2) Công ty đang theo dõi: giai đoạn làm việc và ghi chú riêng của từng người
create table if not exists public.company_follows (
  user_id     uuid not null references auth.users(id) on delete cascade,
  lead_id     text not null references public.leads(id) on delete cascade,
  stage       text not null default 'watching'
              check (stage in ('watching', 'contacted', 'interested', 'negotiating', 'won', 'lost')),
  note        text not null default '' check (char_length(note) <= 4000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (user_id, lead_id)
);
create index if not exists company_follows_lead_idx on public.company_follows (lead_id);
create index if not exists company_follows_user_idx on public.company_follows (user_id, updated_at desc);
drop trigger if exists company_follows_touch on public.company_follows;
create trigger company_follows_touch before update on public.company_follows
  for each row execute function public.touch_updated_at();

-- 12.3) Cá nhân đầu mối trong từng công ty (do người dùng tự ghi, chỉ họ thấy)
create table if not exists public.company_contacts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  lead_id     text not null references public.leads(id) on delete cascade,
  full_name   text not null check (char_length(full_name) between 1 and 160),
  job_title   text not null default '' check (char_length(job_title) <= 160),
  email       text not null default '' check (char_length(email) <= 200),
  phone       text not null default '' check (char_length(phone) <= 40),
  note        text not null default '' check (char_length(note) <= 2000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists company_contacts_idx on public.company_contacts (user_id, lead_id);
drop trigger if exists company_contacts_touch on public.company_contacts;
create trigger company_contacts_touch before update on public.company_contacts
  for each row execute function public.touch_updated_at();

-- 12.4) Nhật ký tương tác: cuộc gọi, email, gặp mặt... với công ty hoặc từng cá nhân
create table if not exists public.company_activities (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  lead_id     text not null references public.leads(id) on delete cascade,
  contact_id  uuid references public.company_contacts(id) on delete set null,
  kind        text not null default 'note'
              check (kind in ('note', 'call', 'email', 'meeting', 'message', 'task')),
  body        text not null default '' check (char_length(body) <= 4000),
  occurred_at timestamptz not null default now(),
  created_at  timestamptz not null default now()
);
create index if not exists company_activities_idx on public.company_activities (user_id, lead_id, occurred_at desc);

-- 12.5) Cá nhân đang theo dõi: chỉ người đã bật "Sẵn sàng kết nối" mới được theo dõi
create table if not exists public.person_follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  followee_id uuid not null references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (follower_id, followee_id),
  check (follower_id <> followee_id)
);
create index if not exists person_follows_followee_idx on public.person_follows (followee_id);

create or replace function public.can_follow_person(target uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = target and p.open_to_connect);
$$;

-- 12.6) Lịch sử thay đổi của từng doanh nghiệp (ghi tự động bằng trigger, không ghi tay)
create table if not exists public.lead_changes (
  id          bigint generated always as identity primary key,
  lead_id     text not null references public.leads(id) on delete cascade,
  change_type text not null default 'update' check (change_type in ('created', 'update')),
  field       text not null,
  old_value   text,
  new_value   text,
  import_id   text,
  changed_at  timestamptz not null default now()
);
create index if not exists lead_changes_lead_idx on public.lead_changes (lead_id, changed_at desc);
create index if not exists lead_changes_time_idx on public.lead_changes (changed_at desc);

-- Trigger: ghi một dòng cho mỗi trường thật sự đổi. Upload lại cùng dữ liệu không tạo bản ghi nhiễu.
create or replace function public.track_lead_changes()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into public.lead_changes (lead_id, change_type, field, old_value, new_value, import_id)
    values (new.id, 'created', 'company', null, new.company, new.import_id);
    return new;
  end if;

  insert into public.lead_changes (lead_id, change_type, field, old_value, new_value, import_id)
  select new.id, 'update', c.field, c.old_v, c.new_v, new.import_id
  from (values
    ('company',  old.company,                        new.company),
    ('emails',   array_to_string(old.emails, ', '),  array_to_string(new.emails, ', ')),
    ('phone',    old.phone,                          new.phone),
    ('website',  old.website,                        new.website),
    ('address',  old.address,                        new.address),
    ('category', old.category,                       new.category),
    ('rating',   old.rating,                         new.rating),
    ('link',     old.link,                           new.link)
  ) as c(field, old_v, new_v)
  where c.old_v is distinct from c.new_v;
  return new;
end $$;

drop trigger if exists leads_track_changes on public.leads;
create trigger leads_track_changes after insert or update on public.leads
  for each row execute function public.track_lead_changes();

-- 12.7) Hàm trả về cá nhân mình theo dõi, chỉ cột an toàn (không email, không số điện thoại)
create or replace function public.my_followed_people()
returns table (id uuid, full_name text, company text, job_title text, headline text,
               province text, followed_at timestamptz)
language sql stable security definer set search_path = public as $$
  select p.id, p.full_name, p.company, p.job_title, p.headline, p.province, f.created_at
  from public.person_follows f
  join public.profiles p on p.id = f.followee_id
  where f.follower_id = auth.uid() and p.open_to_connect
  order by f.created_at desc;
$$;

-- 12.8) Quyền truy cập: khách không đọc được gì trong nhóm này
alter table public.company_follows    enable row level security;
alter table public.company_contacts   enable row level security;
alter table public.company_activities enable row level security;
alter table public.person_follows     enable row level security;
alter table public.lead_changes       enable row level security;

revoke all on public.company_follows, public.company_contacts, public.company_activities,
              public.person_follows, public.lead_changes from anon, authenticated, public;
grant select, insert, delete on public.company_follows    to authenticated;
grant update (stage, note) on public.company_follows      to authenticated;
grant select, insert, delete on public.company_contacts   to authenticated;
grant update (full_name, job_title, email, phone, note)   on public.company_contacts to authenticated;
grant select, insert, delete on public.company_activities to authenticated;
grant update (contact_id, kind, body, occurred_at)        on public.company_activities to authenticated;
grant select, insert, delete on public.person_follows     to authenticated;
grant select on public.lead_changes                       to authenticated;

revoke all on function public.my_followed_people() from public, anon;
grant execute on function public.my_followed_people() to authenticated;
revoke all on function public.can_follow_person(uuid) from public, anon;
grant execute on function public.can_follow_person(uuid) to authenticated;

-- company_follows: chỉ xem / sửa / bỏ hàng của chính mình
drop policy if exists "own follows select" on public.company_follows;
create policy "own follows select" on public.company_follows for select to authenticated
  using (user_id = auth.uid());
drop policy if exists "own follows insert" on public.company_follows;
create policy "own follows insert" on public.company_follows for insert to authenticated
  with check (user_id = auth.uid());
drop policy if exists "own follows update" on public.company_follows;
create policy "own follows update" on public.company_follows for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "own follows delete" on public.company_follows;
create policy "own follows delete" on public.company_follows for delete to authenticated
  using (user_id = auth.uid());

-- company_contacts
drop policy if exists "own contacts select" on public.company_contacts;
create policy "own contacts select" on public.company_contacts for select to authenticated
  using (user_id = auth.uid());
drop policy if exists "own contacts insert" on public.company_contacts;
create policy "own contacts insert" on public.company_contacts for insert to authenticated
  with check (user_id = auth.uid());
drop policy if exists "own contacts update" on public.company_contacts;
create policy "own contacts update" on public.company_contacts for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "own contacts delete" on public.company_contacts;
create policy "own contacts delete" on public.company_contacts for delete to authenticated
  using (user_id = auth.uid());

-- company_activities: liên kết tới cá nhân phải là đầu mối của chính người ghi
drop policy if exists "own activities select" on public.company_activities;
create policy "own activities select" on public.company_activities for select to authenticated
  using (user_id = auth.uid());
drop policy if exists "own activities insert" on public.company_activities;
create policy "own activities insert" on public.company_activities for insert to authenticated
  with check (
    user_id = auth.uid()
    and (contact_id is null or exists (
      select 1 from public.company_contacts c where c.id = contact_id and c.user_id = auth.uid()))
  );
drop policy if exists "own activities update" on public.company_activities;
create policy "own activities update" on public.company_activities for update to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and (contact_id is null or exists (
      select 1 from public.company_contacts c where c.id = contact_id and c.user_id = auth.uid()))
  );
drop policy if exists "own activities delete" on public.company_activities;
create policy "own activities delete" on public.company_activities for delete to authenticated
  using (user_id = auth.uid());

-- person_follows: chỉ theo dõi người đã bật sẵn sàng kết nối
drop policy if exists "own person follows select" on public.person_follows;
create policy "own person follows select" on public.person_follows for select to authenticated
  using (follower_id = auth.uid());
drop policy if exists "own person follows insert" on public.person_follows;
create policy "own person follows insert" on public.person_follows for insert to authenticated
  with check (follower_id = auth.uid() and public.can_follow_person(followee_id));
drop policy if exists "own person follows delete" on public.person_follows;
create policy "own person follows delete" on public.person_follows for delete to authenticated
  using (follower_id = auth.uid());

-- lead_changes: thành viên xem lịch sử của công ty mình theo dõi; admin xem tất cả
drop policy if exists "followers read changes" on public.lead_changes;
create policy "followers read changes" on public.lead_changes for select to authenticated
  using (
    public.is_admin()
    or exists (select 1 from public.company_follows f
               where f.lead_id = lead_changes.lead_id and f.user_id = auth.uid())
  );
