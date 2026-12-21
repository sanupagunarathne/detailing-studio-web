#!/usr/bin/env bash
# Runs the booking database checks against a throwaway local Postgres database.
# Needs psql and a Postgres server you can create databases on:
#   PGHOST, PGPORT and PGUSER are used as usual (default: localhost, 5432, postgres).
set -euo pipefail
cd "$(dirname "$0")/.."
db="booking_test_$$"
psql -q -v ON_ERROR_STOP=1 -d postgres -c "create database $db"
trap 'psql -q -d postgres -c "drop database if exists $db" >/dev/null' EXIT
psql -q -v ON_ERROR_STOP=1 -d "$db" -f supabase/tests/roles.sql -f supabase/migrations/20261221000000_bookings.sql >/dev/null 2>&1
# Applying twice must also work
psql -q -v ON_ERROR_STOP=1 -d "$db" -f supabase/migrations/20261221000000_bookings.sql >/dev/null 2>&1
psql -q -v ON_ERROR_STOP=1 -d "$db" -f supabase/tests/bookings.test.sql 2>&1 | grep -E "passed|ERROR|wrong|should"
