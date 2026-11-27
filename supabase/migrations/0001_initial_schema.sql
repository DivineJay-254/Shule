-- Shule initial schema. Review with a security professional before production.
create extension if not exists pgcrypto;

create type public.user_role as enum ('student','teacher','school_admin','guardian','sponsor','content_reviewer','admin');
create type public.curriculum_pathway as enum ('CBC','8-4-4');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  role public.user_role not null default 'student',
  curriculum public.curriculum_pathway,
  learner_level text,
  grade_label text,
  school_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location_label text,
  created_at timestamptz not null default now()
);
alter table public.profiles add constraint profiles_school_fk foreign key (school_id) references public.schools(id) on delete set null;

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  curriculum public.curriculum_pathway not null,
  grade_label text not null,
  active boolean not null default false
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text not null default '',
  subject_id uuid references public.subjects(id) on delete set null,
  content_markdown text not null default '',
  content_version integer not null default 1,
  source_reference text,
  reviewed_by uuid references public.profiles(id),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete set null,
  score numeric(5,2) not null check (score >= 0 and score <= 100),
  answers jsonb not null default '[]'::jsonb,
  completed_at timestamptz not null default now()
);

create table public.learning_progress (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  status text not null default 'started' check (status in ('started','completed')),
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  last_activity_at timestamptz not null default now(),
  unique(learner_id, lesson_id)
);

create table public.lab_reports (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references public.profiles(id) on delete cascade,
  experiment_key text not null,
  observations text not null default '',
  results jsonb not null default '{}'::jsonb,
  is_simulated boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  school_id uuid references public.schools(id) on delete cascade,
  teacher_id uuid not null references public.profiles(id),
  name text not null,
  created_at timestamptz not null default now()
);

create table public.class_members (
  class_id uuid not null references public.classes(id) on delete cascade,
  learner_id uuid not null references public.profiles(id) on delete cascade,
  primary key(class_id, learner_id)
);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  teacher_id uuid not null references public.profiles(id),
  lesson_id uuid references public.lessons(id) on delete set null,
  title text not null,
  instructions text not null default '',
  due_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  action text not null,
  target_type text not null,
  target_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.current_user_role()
returns public.user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

alter table public.profiles enable row level security;
alter table public.schools enable row level security;
alter table public.subjects enable row level security;
alter table public.lessons enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.learning_progress enable row level security;
alter table public.lab_reports enable row level security;
alter table public.classes enable row level security;
alter table public.class_members enable row level security;
alter table public.assignments enable row level security;
alter table public.audit_logs enable row level security;

create policy "profile read self" on public.profiles for select using (id = auth.uid());
-- No client-side profile update policy is granted here. Add narrowly scoped updates
-- for editable profile fields through a secure RPC; never allow users to change their role.
create policy "published lessons readable" on public.lessons for select using (published = true or public.current_user_role() in ('admin','content_reviewer'));
create policy "active subjects readable" on public.subjects for select using (active = true or public.current_user_role() in ('admin','content_reviewer'));
create policy "learner owns attempts" on public.quiz_attempts for all using (learner_id = auth.uid()) with check (learner_id = auth.uid());
create policy "learner owns progress" on public.learning_progress for all using (learner_id = auth.uid()) with check (learner_id = auth.uid());
create policy "learner owns lab reports" on public.lab_reports for all using (learner_id = auth.uid()) with check (learner_id = auth.uid());
create policy "class teacher manages" on public.classes for all using (teacher_id = auth.uid() or public.current_user_role() in ('admin','school_admin')) with check (teacher_id = auth.uid() or public.current_user_role() in ('admin','school_admin'));
create policy "class members visible to learner or teacher" on public.class_members for select using (
  learner_id = auth.uid() or exists(select 1 from public.classes c where c.id = class_id and c.teacher_id = auth.uid())
);
create policy "assignments visible to class teacher or members" on public.assignments for select using (
  teacher_id = auth.uid() or exists(select 1 from public.class_members cm where cm.class_id = assignments.class_id and cm.learner_id = auth.uid())
);
create policy "assignments teacher insert" on public.assignments for insert with check (teacher_id = auth.uid());
create policy "audit admin only" on public.audit_logs for select using (public.current_user_role() = 'admin');

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles(id, display_name, role)
  values(new.id, coalesce(new.raw_user_meta_data->>'display_name',''), 'student');
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Important: role elevation must happen only through a trusted administrative process.
-- Never let a client update its own role. Add a dedicated trigger/function or split
-- profile fields and role grants before enabling general profile updates in production.
