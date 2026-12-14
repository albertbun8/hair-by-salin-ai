-- No two confirmed bookings may overlap (PLAN.md steps 32 and 35). Drizzle's
-- schema cannot express an EXCLUDE constraint, so it lives here. Ranges are
-- half-open ([start, end)), so a booking may start when the previous one ends.
-- Cancelled bookings are left out, so their slot can be booked again.
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_no_overlap" EXCLUDE USING gist (tstzrange("starts_at", "ends_at", '[)') WITH &&) WHERE ("status" = 'confirmed');
