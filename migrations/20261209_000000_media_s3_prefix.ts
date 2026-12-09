import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// 사진 저장소를 Neon Object Storage(S3 호환)로 바꾸면서 저장소 플러그인이 media 에 'prefix' 칸을 요구한다 (버킷 안 폴더 이름, 'media').
// IF NOT EXISTS — 혹시 이미 칸이 있어도 실패하지 않게.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "prefix" varchar DEFAULT 'media';`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" DROP COLUMN IF EXISTS "prefix";`)
}
