CREATE UNIQUE INDEX uq_time_entries_one_active_per_activity
ON time_entries(activity_id)
WHERE end_time IS NULL;