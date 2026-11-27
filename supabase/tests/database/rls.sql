begin;
create extension if not exists pgtap with schema extensions;
select plan(10);

insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, is_sso_user, is_anonymous)
values
('00000000-0000-0000-0000-000000000000','33333333-3333-4333-8333-333333333331','authenticated','authenticated','rls-a@biply.test','',now(),'{}','{"business_name":"Tenant A"}',now(),now(),false,false),
('00000000-0000-0000-0000-000000000000','33333333-3333-4333-8333-333333333332','authenticated','authenticated','rls-b@biply.test','',now(),'{}','{"business_name":"Tenant B"}',now(),now(),false,false)
on conflict (id) do nothing;

insert into public.queue_entries (establishment_id, ticket_code, customer_name, order_summary, created_by)
select e.id, 'TEST-A', 'Tenant A customer', 'Private order', '33333333-3333-4333-8333-333333333331'
from public.establishments e join public.organizations o on o.id=e.organization_id where o.slug like 'tenant-a-%';
insert into private.ticket_credentials (queue_entry_id, ticket_key_hash)
select id, repeat('a',64) from public.queue_entries where ticket_code='TEST-A';

select set_config('biply.test_establishment', e.id::text, true)
from public.establishments e join public.organizations o on o.id=e.organization_id where o.slug like 'tenant-a-%';
insert into public.catalog_products (id, establishment_id, name, category, price_millimes)
values ('44444444-4444-4444-8444-444444444444', current_setting('biply.test_establishment')::uuid, 'Café', 'drinks', 2500);

set local role authenticated;
select set_config('request.jwt.claim.sub','33333333-3333-4333-8333-333333333332',true);
select is((select count(*)::int from public.queue_entries where ticket_code='TEST-A'), 0, 'other tenant cannot read queue entries');
select is(has_schema_privilege('authenticated','private','USAGE'), false, 'tenant staff cannot access private ticket credentials');
select is(has_column_privilege('authenticated','public.profiles','is_platform_admin','UPDATE'), false, 'users cannot grant themselves platform admin');
select is((select count(*)::int from public.catalog_products where id='44444444-4444-4444-8444-444444444444'), 0, 'other tenant cannot read catalog products');
select throws_ok(
  $query$select * from public.create_catalog_ticket(
    current_setting('biply.test_establishment')::uuid, repeat('b',64), '',
    '[{"productId":"44444444-4444-4444-8444-444444444444","quantity":2,"expectedPriceMillimes":2500}]'
  )$query$,
  '42501', 'Access denied', 'other tenant cannot create a catalog ticket'
);

select set_config('request.jwt.claim.sub','33333333-3333-4333-8333-333333333331',true);
select throws_ok(
  $query$select * from public.create_catalog_ticket(
    current_setting('biply.test_establishment')::uuid, repeat('b',64), '',
    '[{"productId":"44444444-4444-4444-8444-444444444444","quantity":2,"expectedPriceMillimes":1}]'
  )$query$,
  '22023', 'Product unavailable or basket total too high', 'cashier rejects a stale or manipulated unit price'
);
select results_eq(
  $query$select ticket_code from public.create_catalog_ticket(
    current_setting('biply.test_establishment')::uuid, repeat('b',64), '',
    '[{"productId":"44444444-4444-4444-8444-444444444444","quantity":2,"expectedPriceMillimes":2500}]'
  )$query$,
  $query$values ('C-001'::text)$query$, 'first cashier ticket uses the establishment counter'
);
select results_eq(
  $query$select amount_tnd, line_items -> 0 ->> 'name' from public.queue_entries
    where ticket_code = 'C-001' and establishment_id = current_setting('biply.test_establishment')::uuid$query$,
  $query$values (5.000::numeric, 'Café'::text)$query$, 'catalog ticket stores canonical totals and item details'
);
reset role;

set local role anon;
select is((select count(*)::int from public.get_public_ticket_status('TEST-A','wrong-random-key')), 0, 'wrong ticket key returns no status');
select is((select count(*)::int from public.get_public_ticket_status('TEST-A','')), 0, 'empty ticket key returns no status');
reset role;
select * from finish();
rollback;
