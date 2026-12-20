begin;

-- Prior purchase-order membership is evidence only. It cannot supply a rate or change an order.
alter table public.ff_verified_order_inputs
  drop constraint ff_verified_order_inputs_kind_check,
  add constraint ff_verified_order_inputs_kind_check check (kind in
    ('past-broadcast','past-broadcast-placement','past-digital','digital-quote','broadcast-rate','buying-policy'));

commit;
