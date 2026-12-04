-- Cashier app: replaces the Google Sheets / Apps Script backend.
--
-- Access model (no login): the browser uses the publishable key, i.e. the
-- `anon` role. It may read active cashier names and insert reports, and
-- nothing else. Reports are read in the Supabase dashboard (or with the
-- secret key server-side), which bypasses RLS.

-- ---------------------------------------------------------------------------
-- Cashier names (was the 'CASHIER NAME' sheet)
-- ---------------------------------------------------------------------------
create table public.cashiers (
  id bigint generated always as identity primary key,
  name text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint cashiers_name_not_blank check (length(btrim(name)) between 1 and 100),
  constraint cashiers_name_key unique (name)
);

comment on table public.cashiers is 'Cashier names offered in the report form. Set active = false to hide one.';

-- ---------------------------------------------------------------------------
-- End-of-day cash reports
-- ---------------------------------------------------------------------------
create table public.cash_reports (
  id bigint generated always as identity primary key,
  -- Generated in the browser when the report is saved. Unique, so retrying
  -- an upload that partly succeeded can't create duplicates.
  client_id uuid not null,
  report_date date not null,
  counter smallint not null,
  cashier_name text not null,

  first_deposit numeric(12, 2) not null default 0,
  second_deposit numeric(12, 2) not null default 0,
  third_deposit numeric(12, 2) not null default 0,
  coins numeric(12, 2) not null default 0,
  debit numeric(12, 2) not null default 0,
  visa numeric(12, 2) not null default 0,
  cheque numeric(12, 2) not null default 0,
  gift_cert numeric(12, 2) not null default 0,
  gcash numeric(12, 2) not null default 0,
  cod numeric(12, 2) not null default 0,
  senior numeric(12, 2) not null default 0,
  zreading numeric(12, 2) not null,

  -- Computed by the database so stored totals can't disagree with the amounts.
  total_inputs numeric(14, 2) generated always as (
    first_deposit + second_deposit + third_deposit + coins + debit + visa
    + cheque + gift_cert + gcash + cod + senior
  ) stored,
  difference numeric(14, 2) generated always as (
    zreading - (
      first_deposit + second_deposit + third_deposit + coins + debit + visa
      + cheque + gift_cert + gcash + cod + senior
    )
  ) stored,

  saved_at timestamptz not null,               -- when the cashier saved it locally
  uploaded_at timestamptz not null default now(),

  constraint cash_reports_client_id_key unique (client_id),
  constraint cash_reports_counter_range check (counter between 1 and 99),
  constraint cash_reports_cashier_not_blank check (length(btrim(cashier_name)) between 1 and 100)
);

comment on table public.cash_reports is 'End-of-day cash reports uploaded from the cashier app. Insert-only for the app.';

-- Typical lookups: a day's reports, and a cashier's history.
create index cash_reports_report_date_idx on public.cash_reports (report_date, counter);
create index cash_reports_cashier_date_idx on public.cash_reports (cashier_name, report_date);

-- ---------------------------------------------------------------------------
-- Privileges: start from nothing, then grant exactly what the app needs.
-- (New tables aren't exposed to the Data API by default any more, but older
-- projects may still have default grants, so revoke explicitly.)
-- ---------------------------------------------------------------------------
revoke all on table public.cashiers, public.cash_reports from anon, authenticated;

grant select (name, active) on table public.cashiers to anon;
grant insert (
  client_id, report_date, counter, cashier_name,
  first_deposit, second_deposit, third_deposit, coins, debit, visa,
  cheque, gift_cert, gcash, cod, senior, zreading, saved_at
) on table public.cash_reports to anon;
-- Deliberately no SELECT grant. (An upsert / ON CONFLICT would need one, plus
-- a SELECT policy, so the app instead treats a unique violation on client_id
-- as "already uploaded".)

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.cashiers enable row level security;
alter table public.cash_reports enable row level security;

create policy "Anyone can read active cashier names"
  on public.cashiers
  for select
  to anon
  using (active);

-- The app has no login, so any client may submit a report; the column
-- constraints above validate the values. There is deliberately no SELECT,
-- UPDATE or DELETE policy: submitted reports can't be read or changed
-- through the public API.
create policy "Anyone can submit a cash report"
  on public.cash_reports
  for insert
  to anon
  with check (
    saved_at <= now() + interval '1 day'
    and report_date between date '2000-01-01' and (current_date + 1)
  );
