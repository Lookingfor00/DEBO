-- TB-024 / TB-025: alert filters v2 (tag list, experience range, sector ids).
-- Apply on instance ai-scrapper after 011. Schema jobboard only (S0, S4, S10).
-- Additive and idempotent: the legacy text column `keywords` is kept for compatibility.
-- Existing grants and forced RLS on jobboard.alert_filters (007) cover new columns.

alter table jobboard.alert_filters
  add column if not exists keywords_list text[] not null default '{}';

alter table jobboard.alert_filters
  add column if not exists experience_min int;

alter table jobboard.alert_filters
  add column if not exists experience_max int;

alter table jobboard.alert_filters
  add column if not exists sector_ids text[] not null default '{}';

alter table jobboard.alert_filters
  add column if not exists subsector_ids text[] not null default '{}';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'alert_filters_experience_range_check'
      and conrelid = 'jobboard.alert_filters'::regclass
  ) then
    alter table jobboard.alert_filters
      add constraint alert_filters_experience_range_check
      check (
        (experience_min is null or experience_min >= 0)
        and (experience_max is null or experience_max >= 0)
        and (
          experience_min is null
          or experience_max is null
          or experience_max >= experience_min
        )
      );
  end if;
end
$$;

-- Migrate legacy single-string keywords into the list (split on commas / whitespace).
update jobboard.alert_filters
set keywords_list = array(
  select token
  from unnest(regexp_split_to_array(trim(keywords), '[,\s]+')) as token
  where token <> ''
)
where cardinality(keywords_list) = 0
  and trim(keywords) <> '';
