CREATE TABLE "bookings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"package_id" text NOT NULL,
	"package_title" text NOT NULL,
	"destination" text NOT NULL,
	"price_display" text NOT NULL,
	"jump_date" date NOT NULL,
	"jumpers_count" integer NOT NULL,
	"customer_name" text NOT NULL,
	"customer_phone" text NOT NULL,
	"status" text NOT NULL,
	"confirmed_at" timestamp with time zone NOT NULL,
	"idempotency_key" text NOT NULL,
	CONSTRAINT "booking_status_check" CHECK ("bookings"."status" in ('confirmed','cancelled')),
	CONSTRAINT "booking_jumpers_check" CHECK ("bookings"."jumpers_count" > 0)
);
--> statement-breakpoint
CREATE TABLE "callback_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"customer_name" text NOT NULL,
	"customer_phone" text NOT NULL,
	"unanswered_question" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"idempotency_key" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "callback_status_check" CHECK ("callback_requests"."status" in ('pending','contacted','closed'))
);
--> statement-breakpoint
CREATE TABLE "chat_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"client_message_id" text NOT NULL,
	"role" text NOT NULL,
	"content" text,
	"parts" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "message_role_check" CHECK ("chat_messages"."role" in ('user','assistant','system','tool'))
);
--> statement-breakpoint
CREATE TABLE "chat_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_agent" text,
	"session_token_hash" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_active_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "destinations" (
	"slug" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"country" text,
	"country_code" text,
	"altitude_ft" integer,
	"starting_price_display" text,
	"hero_image_url" text NOT NULL,
	"source_url" text NOT NULL,
	"verified_at" date NOT NULL,
	"data" jsonb NOT NULL,
	"catalog_content" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "llm_usage_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"message_id" uuid,
	"model_id" text NOT NULL,
	"prompt_tokens" integer,
	"completion_tokens" integer,
	"cached_tokens" integer,
	"total_tokens" integer,
	"estimated_cost_usd" numeric(18, 10),
	"latency_ms" integer,
	"finish_reason" text,
	"tools_invoked" jsonb,
	"error_message" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "packages" (
	"id" text PRIMARY KEY NOT NULL,
	"destination_slug" text NOT NULL,
	"title" text NOT NULL,
	"category" text NOT NULL,
	"duration" text,
	"altitude_ft" integer,
	"freefall_seconds" integer,
	"price_amount" numeric(12, 2) NOT NULL,
	"currency" text NOT NULL,
	"price_display" text NOT NULL,
	"inclusions" jsonb NOT NULL,
	"image_url" text,
	"video_url" text,
	"is_first_timer_friendly" boolean,
	"source_url" text NOT NULL,
	"verified_at" date NOT NULL,
	"data" jsonb NOT NULL,
	CONSTRAINT "packages_category_check" CHECK ("packages"."category" in ('tandem','course')),
	CONSTRAINT "packages_price_check" CHECK ("packages"."price_amount" > 0),
	CONSTRAINT "packages_currency_check" CHECK ("packages"."currency" in ('THB','AED','INR','USD'))
);
--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_session_id_chat_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."chat_sessions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_package_id_packages_id_fk" FOREIGN KEY ("package_id") REFERENCES "public"."packages"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "callback_requests" ADD CONSTRAINT "callback_requests_session_id_chat_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."chat_sessions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_messages" ADD CONSTRAINT "chat_messages_session_id_chat_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."chat_sessions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "llm_usage_logs" ADD CONSTRAINT "llm_usage_logs_session_id_chat_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."chat_sessions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "llm_usage_logs" ADD CONSTRAINT "llm_usage_logs_message_id_chat_messages_id_fk" FOREIGN KEY ("message_id") REFERENCES "public"."chat_messages"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "packages" ADD CONSTRAINT "packages_destination_slug_destinations_slug_fk" FOREIGN KEY ("destination_slug") REFERENCES "public"."destinations"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "bookings_session_idx" ON "bookings" USING btree ("session_id");--> statement-breakpoint
CREATE UNIQUE INDEX "booking_confirmation_unique" ON "bookings" USING btree ("session_id","idempotency_key");--> statement-breakpoint
CREATE INDEX "callbacks_session_time_idx" ON "callback_requests" USING btree ("session_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "callback_submission_unique" ON "callback_requests" USING btree ("session_id","idempotency_key");--> statement-breakpoint
CREATE INDEX "messages_session_time_idx" ON "chat_messages" USING btree ("session_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "messages_session_client_unique" ON "chat_messages" USING btree ("session_id","client_message_id");--> statement-breakpoint
CREATE UNIQUE INDEX "session_token_unique" ON "chat_sessions" USING btree ("session_token_hash");--> statement-breakpoint
CREATE INDEX "usage_session_time_idx" ON "llm_usage_logs" USING btree ("session_id","created_at");--> statement-breakpoint
CREATE INDEX "packages_destination_idx" ON "packages" USING btree ("destination_slug");