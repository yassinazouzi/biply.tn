create table public.catalog_products (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  category text not null check (category in ('menus', 'sandwiches', 'sides', 'drinks')),
  price_millimes integer not null check (price_millimes between 0 and 1000000),
  is_active boolean not null default true
);
create index catalog_products_establishment_idx on public.catalog_products (establishment_id, category, name);
alter table public.catalog_products enable row level security;

revoke all on public.catalog_products from public, anon, authenticated;
grant select on public.catalog_products to authenticated;
grant insert (establishment_id, name, category, price_millimes) on public.catalog_products to authenticated;
grant update (name, category, price_millimes, is_active) on public.catalog_products to authenticated;

create policy "team reads catalog" on public.catalog_products for select to authenticated
  using (public.can_access_establishment(establishment_id));
create policy "managers add catalog products" on public.catalog_products for insert to authenticated
  with check (public.can_access_establishment(establishment_id, array['owner','manager']::public.member_role[]));
create policy "managers edit catalog products" on public.catalog_products for update to authenticated
  using (public.can_access_establishment(establishment_id, array['owner','manager']::public.member_role[]))
  with check (public.can_access_establishment(establishment_id, array['owner','manager']::public.member_role[]));

alter table public.queue_entries add column line_items jsonb not null default '[]'::jsonb
  check (jsonb_typeof(line_items) = 'array' and jsonb_array_length(line_items) <= 30);
grant select (line_items) on public.queue_entries to authenticated;

create table private.cashier_counters (
  establishment_id uuid primary key references public.establishments(id) on delete cascade,
  last_number bigint not null check (last_number > 0)
);
alter table private.cashier_counters enable row level security;
revoke all on private.cashier_counters from public, anon, authenticated;

create function public.create_catalog_ticket(
  p_establishment_id uuid,
  p_ticket_key_hash text,
  p_customer_name text,
  p_items jsonb
)
returns table (queue_entry_id uuid, ticket_code text)
language plpgsql security definer set search_path = '' as $$
declare
  snapshot_lines jsonb;
  order_summary text;
  total_millimes bigint;
  matched integer;
  ticket_number bigint;
  new_ticket_id uuid;
  new_ticket_code text;
begin
  if (select auth.uid()) is null or not public.can_access_establishment(p_establishment_id)
    or not exists (select 1 from public.establishments where id = p_establishment_id and is_active) then
    raise exception 'Access denied' using errcode = '42501';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'Invalid basket' using errcode = '22023';
  end if;
  if jsonb_array_length(p_items) not between 1 and 30 then
    raise exception 'Invalid basket size' using errcode = '22023';
  end if;

  select jsonb_agg(jsonb_build_object(
      'productId', product.id, 'name', product.name,
      'quantity', requested.quantity, 'priceMillimes', product.price_millimes
    ) order by product.id),
    left(string_agg(requested.quantity || ' × ' || product.name, ', ' order by product.id), 180),
    sum(requested.quantity::bigint * product.price_millimes),
    count(distinct product.id)
  into snapshot_lines, order_summary, total_millimes, matched
  from jsonb_to_recordset(p_items) as requested("productId" uuid, quantity integer, "expectedPriceMillimes" integer)
  join public.catalog_products product on product.id = requested."productId"
  where product.establishment_id = p_establishment_id and product.is_active
    and requested.quantity between 1 and 99
    and product.price_millimes = requested."expectedPriceMillimes";

  if matched <> jsonb_array_length(p_items) or total_millimes > 1000000000 then
    raise exception 'Product unavailable or basket total too high' using errcode = '22023';
  end if;

  insert into private.cashier_counters as counter (establishment_id, last_number)
  values (p_establishment_id, 1)
  on conflict (establishment_id) do update set last_number = counter.last_number + 1
  returning last_number into ticket_number;

  new_ticket_code := 'C-' || lpad(ticket_number::text, greatest(3, length(ticket_number::text)), '0');
  insert into public.queue_entries (establishment_id, ticket_code, customer_name, order_summary, amount_tnd, created_by, line_items)
  values (p_establishment_id, new_ticket_code, coalesce(nullif(btrim(p_customer_name), ''), 'Comptoir'),
    order_summary, total_millimes / 1000.0, (select auth.uid()), snapshot_lines)
  returning id into new_ticket_id;

  insert into private.ticket_credentials (queue_entry_id, ticket_key_hash)
  values (new_ticket_id, p_ticket_key_hash);
  return query select new_ticket_id, new_ticket_code;
end;
$$;

revoke all on function public.create_catalog_ticket(uuid, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.create_catalog_ticket(uuid, text, text, jsonb) to authenticated;
