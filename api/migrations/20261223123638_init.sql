CREATE TABLE people(
    id uuid primary key default gen_random_uuid(),
    name text not null,
    share_token text unique,
    archived_at timestamptz
);

create table entries(
    id uuid primary key default gen_random_uuid(),
    person_id uuid not null references people(id),
    direction text not null check (direction in ('lent', 'borrowed')),
    type text not null check (type in ('money', 'item')),
    amount_centavos bigint check (amount_centavos > 0),
    note text not null,
    entry_date date not null default current_date,
    due_date date,
    returned_at timestamptz,
    check ((type = 'money') = (amount_centavos is not null))
);

create table payments(
    id uuid primary key default gen_random_uuid(),
    entry_id uuid not null references entries(id),
    amount_centavos bigint not null check (amount_centavos <> 0),
    note text,
    created_at timestamptz not null default now()
);
