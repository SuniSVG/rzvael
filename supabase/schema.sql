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

-- ============================================================================
-- 13) CÀO THÔNG TIN WEBSITE (v4.6): nội dung trang và nhân sự tìm được từ website
--     doanh nghiệp. Chỉ thành viên đã MỞ KHÓA (đã trả phí) mới đọc được; quản trị
--     viên đọc tất cả. Chỉ quản trị viên (máy chủ quét) ghi kết quả.
--     Chạy lại an toàn.
-- ============================================================================

-- 13.1) Doanh nghiệp đã mở khóa: thành viên trả phí để xem kết quả cào của công ty này
create table if not exists public.crawl_unlocks (
  user_id    uuid not null references auth.users(id) on delete cascade,
  lead_id    text not null references public.leads(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, lead_id)
);
alter table public.crawl_unlocks enable row level security;
revoke all on public.crawl_unlocks from anon, authenticated, public;
grant select on public.crawl_unlocks to authenticated;
drop policy if exists "own unlocks read" on public.crawl_unlocks;
create policy "own unlocks read" on public.crawl_unlocks for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- 13.2) Yêu cầu cào: mỗi lần thành viên gửi một danh sách doanh nghiệp
create table if not exists public.crawl_jobs (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  lead_ids      text[] not null,
  companies     integer not null check (companies > 0),
  units         integer not null check (units >= 0),
  charged_vnd   integer not null default 0 check (charged_vnd >= 0),
  status        text not null default 'queued' check (status in ('queued', 'running', 'done', 'failed')),
  error         text not null default '' check (char_length(error) <= 500),
  pages_found   integer not null default 0,
  staff_found   integer not null default 0,
  created_at    timestamptz not null default now(),
  started_at    timestamptz,
  finished_at   timestamptz
);
create index if not exists crawl_jobs_user_idx on public.crawl_jobs (user_id, created_at desc);
create index if not exists crawl_jobs_status_idx on public.crawl_jobs (status, created_at);
alter table public.crawl_jobs enable row level security;
revoke all on public.crawl_jobs from anon, authenticated, public;
grant select, update on public.crawl_jobs to authenticated;
drop policy if exists "own jobs read" on public.crawl_jobs;
create policy "own jobs read" on public.crawl_jobs for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
-- Chỉ máy chủ quét (đăng nhập bằng admin) cập nhật trạng thái job; thành viên không sửa được
drop policy if exists "admin updates jobs" on public.crawl_jobs;
create policy "admin updates jobs" on public.crawl_jobs for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 13.3) Kết quả cào: trang và nhân sự. Đọc theo mở khóa, ghi chỉ dành cho admin.
create table if not exists public.website_pages (
  lead_id     text not null references public.leads(id) on delete cascade,
  url         text not null,
  path        text not null default '/',
  title       text not null default '' check (char_length(title) <= 300),
  description text not null default '' check (char_length(description) <= 600),
  h1          text not null default '' check (char_length(h1) <= 300),
  content     text not null default '' check (char_length(content) <= 20000),
  status      integer,
  scanned_at  timestamptz not null default now(),
  primary key (lead_id, url)
);
create index if not exists website_pages_lead_idx on public.website_pages (lead_id);

create table if not exists public.company_staff (
  id          uuid primary key default gen_random_uuid(),
  lead_id     text not null references public.leads(id) on delete cascade,
  full_name   text not null check (char_length(full_name) between 2 and 120),
  job_title   text not null default '' check (char_length(job_title) <= 200),
  email       text not null default '' check (char_length(email) <= 200),
  phone       text not null default '' check (char_length(phone) <= 40),
  source_url  text not null default '',
  method      text not null default 'team-block' check (method in ('jsonld', 'team-block', 'manual')),
  confidence  text not null default 'medium' check (confidence in ('high', 'medium', 'low')),
  scanned_at  timestamptz not null default now()
);
create index if not exists company_staff_lead_idx on public.company_staff (lead_id);

-- Hàm kiểm tra quyền đọc một công ty: admin, hoặc thành viên đã mở khóa công ty đó
create or replace function public.can_read_lead(lid text)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (
    select 1 from public.crawl_unlocks u where u.user_id = auth.uid() and u.lead_id = lid);
$$;

alter table public.website_pages enable row level security;
alter table public.company_staff enable row level security;
revoke all on public.website_pages, public.company_staff from anon, authenticated, public;
grant select, insert, update, delete on public.website_pages, public.company_staff to authenticated;

drop policy if exists "members read pages" on public.website_pages;
drop policy if exists "unlocked read pages" on public.website_pages;
create policy "unlocked read pages" on public.website_pages for select to authenticated
  using (public.can_read_lead(lead_id));
drop policy if exists "admin write pages" on public.website_pages;
create policy "admin write pages" on public.website_pages for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "members read staff" on public.company_staff;
drop policy if exists "unlocked read staff" on public.company_staff;
create policy "unlocked read staff" on public.company_staff for select to authenticated
  using (public.can_read_lead(lead_id));
drop policy if exists "admin write staff" on public.company_staff;
create policy "admin write staff" on public.company_staff for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ============================================================================
-- 14) BẢNG GIÁ VÀ SỐ DƯ (v4.6)
--     Thành viên nạp tiền (chuyển khoản, quản trị viên xác nhận), rồi trả phí cào.
--     Giá mặc định: 5.000 đ cho mỗi 10 doanh nghiệp (làm tròn lên theo khối).
--     Quản trị viên được cào miễn phí. Sổ cái chỉ ghi qua hàm; không sửa, không xóa.
--     Chạy lại an toàn.
-- ============================================================================

-- 14.1) Bảng giá (một dòng 'crawl')
create table if not exists public.pricing (
  id          text primary key,
  price_vnd   integer not null check (price_vnd >= 0),
  block_size  integer not null check (block_size between 1 and 100),
  updated_at  timestamptz not null default now()
);
insert into public.pricing (id, price_vnd, block_size) values ('crawl', 5000, 10)
  on conflict (id) do nothing;
alter table public.pricing enable row level security;
revoke all on public.pricing from anon, authenticated, public;
grant select on public.pricing to authenticated;
drop policy if exists "members read pricing" on public.pricing;
create policy "members read pricing" on public.pricing for select to authenticated using (true);

-- 14.2) Sổ cái số dư: mọi biến động đều là một dòng (nạp +, cào -, điều chỉnh ±)
create table if not exists public.credit_ledger (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  amount_vnd  integer not null check (amount_vnd <> 0),
  kind        text not null check (kind in ('topup', 'crawl', 'adjust')),
  ref         text not null default '' check (char_length(ref) <= 100),
  note        text not null default '' check (char_length(note) <= 300),
  created_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists credit_ledger_user_idx on public.credit_ledger (user_id, created_at desc);
alter table public.credit_ledger enable row level security;
revoke all on public.credit_ledger from anon, authenticated, public;
grant select on public.credit_ledger to authenticated;
drop policy if exists "own ledger read" on public.credit_ledger;
create policy "own ledger read" on public.credit_ledger for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- 14.3) Yêu cầu nạp tiền: thành viên nhận mã, chuyển khoản kèm mã, admin xác nhận
create table if not exists public.topup_requests (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  amount_vnd   integer not null check (amount_vnd between 10000 and 50000000),
  code         text not null unique check (char_length(code) between 6 and 20),
  status       text not null default 'pending' check (status in ('pending', 'confirmed', 'rejected')),
  created_at   timestamptz not null default now(),
  resolved_at  timestamptz,
  resolved_by  uuid references auth.users(id) on delete set null
);
create index if not exists topup_status_idx on public.topup_requests (status, created_at);
alter table public.topup_requests enable row level security;
revoke all on public.topup_requests from anon, authenticated, public;
grant select on public.topup_requests to authenticated;
drop policy if exists "own topups read" on public.topup_requests;
create policy "own topups read" on public.topup_requests for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- 14.4) Hàm nghiệp vụ (chạy với quyền chủ sở hữu, luôn kiểm tra auth.uid())
create or replace function public.my_balance()
returns integer language sql stable security definer set search_path = public as $$
  select coalesce(sum(amount_vnd), 0)::integer from public.credit_ledger where user_id = auth.uid();
$$;

create or replace function public.request_topup(p_amount integer)
returns text language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v_code text;
begin
  if uid is null then raise exception 'Chưa đăng nhập' using errcode = '42501'; end if;
  if p_amount is null or p_amount < 10000 or p_amount > 50000000 then
    raise exception 'Số tiền nạp phải từ 10.000 đ đến 50.000.000 đ';
  end if;
  loop
    v_code := 'RZ' || upper(substr(md5(gen_random_uuid()::text), 1, 6));
    exit when not exists (select 1 from public.topup_requests where code = v_code);
  end loop;
  insert into public.topup_requests (user_id, amount_vnd, code) values (uid, p_amount, v_code);
  return v_code;
end $$;

create or replace function public.admin_resolve_topup(p_id uuid, p_ok boolean)
returns void language plpgsql security definer set search_path = public as $$
declare r public.topup_requests;
begin
  if not public.is_admin() then raise exception 'Chỉ quản trị viên' using errcode = '42501'; end if;
  select * into r from public.topup_requests where id = p_id for update;
  if not found then raise exception 'Không tìm thấy yêu cầu nạp'; end if;
  if r.status <> 'pending' then raise exception 'Yêu cầu này đã được xử lý'; end if;
  if p_ok then
    insert into public.credit_ledger (user_id, amount_vnd, kind, ref, note, created_by)
      values (r.user_id, r.amount_vnd, 'topup', r.code, 'Nạp tiền đã xác nhận', auth.uid());
    update public.topup_requests set status = 'confirmed', resolved_at = now(), resolved_by = auth.uid() where id = p_id;
  else
    update public.topup_requests set status = 'rejected', resolved_at = now(), resolved_by = auth.uid() where id = p_id;
  end if;
end $$;

create or replace function public.admin_adjust_credit(p_email text, p_amount integer, p_note text)
returns void language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  if not public.is_admin() then raise exception 'Chỉ quản trị viên' using errcode = '42501'; end if;
  if p_amount is null or p_amount = 0 then raise exception 'Số tiền điều chỉnh phải khác 0'; end if;
  select id into uid from public.profiles where lower(email) = lower(trim(p_email)) limit 1;
  if uid is null then raise exception 'Không tìm thấy tài khoản với email này'; end if;
  insert into public.credit_ledger (user_id, amount_vnd, kind, note, created_by)
    values (uid, p_amount, 'adjust', left(coalesce(p_note, ''), 300), auth.uid());
end $$;

create or replace function public.admin_set_pricing(p_price integer, p_block integer)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Chỉ quản trị viên' using errcode = '42501'; end if;
  if p_price < 0 or p_block < 1 or p_block > 100 then raise exception 'Giá hoặc số doanh nghiệp mỗi khối không hợp lệ'; end if;
  update public.pricing set price_vnd = p_price, block_size = p_block, updated_at = now() where id = 'crawl';
end $$;

-- Gửi yêu cầu cào: tính tiền theo khối, trừ số dư, mở khóa công ty, tạo job cho máy chủ quét.
-- Quản trị viên: miễn phí. Công ty đã mở khóa trước đó: không trừ tiền lần nữa.
create or replace function public.request_crawl(p_lead_ids text[])
returns uuid language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  v_admin boolean := public.is_admin();
  pr public.pricing;
  ids text[];
  n integer; units integer; cost integer; bal integer; jid uuid;
begin
  if uid is null then raise exception 'Chưa đăng nhập' using errcode = '42501'; end if;
  select * into pr from public.pricing where id = 'crawl';
  -- Khóa hồ sơ người dùng để hai yêu cầu cùng lúc không cùng tiêu một số dư
  perform 1 from public.profiles where id = uid for update;

  select coalesce(array_agg(distinct l.id order by l.id), '{}') into ids
  from public.leads l
  where l.id = any(p_lead_ids) and coalesce(l.website, '') <> ''
    and (v_admin or not exists (select 1 from public.crawl_unlocks u where u.user_id = uid and u.lead_id = l.id));
  n := coalesce(array_length(ids, 1), 0);
  if n = 0 then raise exception 'Không có doanh nghiệp nào cần cào (thiếu website hoặc đã mở khóa)'; end if;
  if n > 200 then raise exception 'Mỗi yêu cầu tối đa 200 doanh nghiệp'; end if;

  units := ceil(n::numeric / pr.block_size);
  cost := case when v_admin then 0 else units * pr.price_vnd end;
  if not v_admin then
    select coalesce(sum(amount_vnd), 0)::integer into bal from public.credit_ledger where user_id = uid;
    if bal < cost then
      raise exception 'Số dư không đủ: cần % đ cho % doanh nghiệp, hiện có % đ', cost, n, bal;
    end if;
  end if;

  insert into public.crawl_jobs (user_id, lead_ids, companies, units, charged_vnd)
    values (uid, ids, n, units, cost) returning id into jid;
  if cost > 0 then
    insert into public.credit_ledger (user_id, amount_vnd, kind, ref, note)
      values (uid, -cost, 'crawl', jid::text, format('Cào %s doanh nghiệp (%s khối)', n, units));
  end if;
  insert into public.crawl_unlocks (user_id, lead_id)
    select uid, x from unnest(ids) as x on conflict do nothing;
  return jid;
end $$;

-- Quyền thực thi: chỉ người đăng nhập
revoke execute on function public.my_balance(), public.request_topup(integer), public.admin_resolve_topup(uuid, boolean),
  public.admin_adjust_credit(text, integer, text), public.admin_set_pricing(integer, integer),
  public.request_crawl(text[]), public.can_read_lead(text) from public, anon;
grant execute on function public.my_balance(), public.request_topup(integer), public.admin_resolve_topup(uuid, boolean),
  public.admin_adjust_credit(text, integer, text), public.admin_set_pricing(integer, integer),
  public.request_crawl(text[]), public.can_read_lead(text) to authenticated;

-- Quản trị viên xem và xử lý nạp tiền, đọc mọi sổ cái (đã có qua policy ở trên)

-- 14.5) Kết thúc yêu cầu cào (máy chủ quét gọi bằng tài khoản admin).
--     Thành công: ghi số trang / nhân sự. Thất bại hoặc bị dừng: hoàn tiền và thu hồi quyền mở khóa
--     mà yêu cầu này đã cấp (trừ công ty đã có kết quả từ một yêu cầu thành công khác).
create or replace function public.admin_finish_crawl_job(p_id uuid, p_ok boolean, p_pages integer, p_staff integer, p_error text)
returns void language plpgsql security definer set search_path = public as $$
declare j public.crawl_jobs;
begin
  if not public.is_admin() then raise exception 'Chỉ quản trị viên' using errcode = '42501'; end if;
  select * into j from public.crawl_jobs where id = p_id for update;
  if not found then raise exception 'Không tìm thấy yêu cầu cào'; end if;
  if j.status not in ('queued', 'running') then raise exception 'Yêu cầu này đã kết thúc'; end if;
  if p_ok then
    update public.crawl_jobs set status = 'done', pages_found = coalesce(p_pages, 0),
      staff_found = coalesce(p_staff, 0), error = '', finished_at = now() where id = p_id;
  else
    update public.crawl_jobs set status = 'failed', error = left(coalesce(p_error, ''), 500), finished_at = now()
      where id = p_id;
    if j.charged_vnd > 0 then
      insert into public.credit_ledger (user_id, amount_vnd, kind, ref, note, created_by)
        values (j.user_id, j.charged_vnd, 'adjust', p_id::text, 'Hoàn tiền: yêu cầu cào không hoàn tất', auth.uid());
    end if;
    delete from public.crawl_unlocks u
      where u.user_id = j.user_id and u.lead_id = any(j.lead_ids)
        and not exists (select 1 from public.crawl_jobs o
          where o.user_id = j.user_id and o.id <> j.id and o.status = 'done' and u.lead_id = any(o.lead_ids));
  end if;
end $$;
revoke execute on function public.admin_finish_crawl_job(uuid, boolean, integer, integer, text) from public, anon;
grant execute on function public.admin_finish_crawl_job(uuid, boolean, integer, integer, text) to authenticated;

-- ============================================================================
-- 15) ĐĂNG NHẬP GOOGLE (v4.7): hồ sơ tự tạo từ tên trong tài khoản Google.
--     Google gửi họ tên trong metadata với khóa `full_name` hoặc `name`; đăng ký bằng email dùng `full_name`.
--     Chạy lại an toàn.
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, company)
  values (new.id, new.email,
          left(coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
                        nullif(trim(new.raw_user_meta_data->>'name'), ''), ''), 200),
          left(coalesce(new.raw_user_meta_data->>'company', ''), 200))
  on conflict (id) do nothing;
  return new;
end $$;
