import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "site_photos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"portrait_id" integer,
  	"not_found_photo_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "site_photos_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  ALTER TABLE "site_photos" ADD CONSTRAINT "site_photos_portrait_id_media_id_fk" FOREIGN KEY ("portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_photos" ADD CONSTRAINT "site_photos_not_found_photo_id_media_id_fk" FOREIGN KEY ("not_found_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_photos_rels" ADD CONSTRAINT "site_photos_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."site_photos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_photos_rels" ADD CONSTRAINT "site_photos_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_photos_portrait_idx" ON "site_photos" USING btree ("portrait_id");
  CREATE INDEX "site_photos_not_found_photo_idx" ON "site_photos" USING btree ("not_found_photo_id");
  CREATE INDEX "site_photos_rels_order_idx" ON "site_photos_rels" USING btree ("order");
  CREATE INDEX "site_photos_rels_parent_idx" ON "site_photos_rels" USING btree ("parent_id");
  CREATE INDEX "site_photos_rels_path_idx" ON "site_photos_rels" USING btree ("path");
  CREATE INDEX "site_photos_rels_media_id_idx" ON "site_photos_rels" USING btree ("media_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "site_photos" CASCADE;
  DROP TABLE "site_photos_rels" CASCADE;`)
}
