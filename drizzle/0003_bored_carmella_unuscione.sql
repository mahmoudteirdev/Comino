ALTER TABLE "orgs" ADD COLUMN "registration_number" text;--> statement-breakpoint
ALTER TABLE "orgs" ADD COLUMN "registration_doc_url" text;--> statement-breakpoint
ALTER TABLE "orgs" ADD COLUMN "kyc_notes" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "referral_code" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "referred_by_code" text;--> statement-breakpoint
ALTER TABLE "join_requests" ADD COLUMN "passport_country" text;--> statement-breakpoint
ALTER TABLE "join_requests" ADD COLUMN "insurance_doc_url" text;--> statement-breakpoint
ALTER TABLE "join_requests" ADD COLUMN "referral_code" text;--> statement-breakpoint
CREATE UNIQUE INDEX "users_referral_code_key" ON "users" USING btree ("referral_code");