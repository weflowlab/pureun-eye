// Payload CMS 설정. 홈페이지와 블로그가 하나의 관리자(/admin)·REST API(/api)를 쓴다.
// 관리자 메뉴: 홈페이지(상담 문의·공지사항·자주묻는질문·팝업) / 웹블로그(글·카테고리·의료진·블로그 메인·병원 정보) / 설정(관리자 계정) / 통계(유입 관리)
// 이미지 보관함은 메뉴에서 뺐다 (collections/Media.ts). 관리자 화면 문구·글쓰기 화면은 웹블로그 기본형(webblog-base)에서 가져왔다 (2026-12-04)
// DB: 개발은 로컬 SQLite 파일, 운영은 DATABASE_URI 로 Postgres(Neon) 등에 연결.
import path from "path";
import { fileURLToPath } from "url";
import { buildConfig } from "payload";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import { s3Storage } from "@payloadcms/storage-s3";
import { STORAGE_BUCKET, fileUrl, s3ClientConfig, storageEnabled } from "./lib/objectStorage";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { ko } from "@payloadcms/translations/languages/ko";
import sharp from "sharp";

import { Users } from "./collections/Users";
import { Media } from "./collections/Media";
import { Categories } from "./collections/Categories";
import { Doctors } from "./collections/Doctors";
import { Posts } from "./collections/Posts";
import { PageViews } from "./collections/PageViews";
import { Inquiries } from "./collections/Inquiries";
import { Popups } from "./collections/Popups";
import { Notices } from "./collections/Notices";
import { Faqs } from "./collections/Faqs";
import { Clinic } from "./globals/Clinic";
import { HomePage } from "./globals/HomePage";
import { migrations } from "./migrations";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const ADMIN_TITLE = "푸른안과 관리자페이지";

export default buildConfig({
  // 관리자 UI
  admin: {
    user: Users.slug,
    theme: "light", // 기기 다크 모드와 무관하게 항상 흰 화면 (계정 메뉴의 테마 선택도 사라진다)
    // 날짜 표기: 기본값은 "11월 24일 2026, 4:01 오후"처럼 어순이 어색해서 "2026.11.24 16:01" 로 통일한다
    dateFormat: "yyyy.MM.dd HH:mm",
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      // 탭 제목은 "화면 이름 | 푸른안과 관리자페이지" (title 까지 넣으면 로그인 화면에서 같은 문구가 두 번 붙는다)
      titleSuffix: `| ${ADMIN_TITLE}`,
      description: `${ADMIN_TITLE}입니다.`,
      icons: [{ rel: "icon", type: "image/x-icon", url: "/favicon.ico" }],
      openGraph: {
        title: ADMIN_TITLE,
        description: `${ADMIN_TITLE}입니다.`,
        siteName: "푸른안과",
        images: [{ url: `${process.env.NEXT_PUBLIC_SERVER_URL || ""}/og.png`, width: 1200, height: 630, alt: "푸른안과" }],
      },
    },
    // 로그인 화면 로고 / 왼쪽 메뉴 로고를 병원 로고로 교체 (스타일은 app/(payload)/custom.scss)
    components: {
      // 번역 설정으로 못 바꾸는 영어 알림 문구를 한국어로 바꿔 끼운다 (components/blog/admin/AdminTextFixes.tsx)
      providers: ["@/components/blog/admin/AdminTextFixes#AdminTextFixes"],
      graphics: {
        Logo: "@/components/blog/admin/Logo#Logo",
        Icon: "@/components/blog/admin/Icon#Icon",
      },
      // 유입 관리: 왼쪽 메뉴 링크 + /admin/traffic 화면 (방문 기록 집계)
      afterNavLinks: ["@/components/blog/admin/TrafficNavLink#TrafficNavLink"],
      // 처음 화면 맨 위: 홈페이지(새 상담 문의) / 웹블로그("새 글 쓰기" + 최근에 손댄 글) 두 상자
      beforeDashboard: ["@/components/blog/admin/DashboardWrite#DashboardWrite"],
      afterDashboard: ["@/components/blog/admin/DashboardTrafficLink#DashboardTrafficLink"], // "통계 > 유입 관리" 카드
      views: {
        traffic: {
          Component: "@/components/blog/admin/TrafficView#TrafficView",
          path: "/traffic",
          exact: true,
          meta: { title: "유입 관리", description: "푸른안과 홈페이지·블로그 방문 통계", openGraph: { title: "유입 관리" } },
        },
      },
    },
    // 미리보기 창 기기 크기 (글 작성 중 미리보기)
    livePreview: {
      breakpoints: [
        { label: "모바일", name: "mobile", width: 390, height: 844 },
        { label: "태블릿", name: "tablet", width: 820, height: 1180 },
        { label: "데스크톱", name: "desktop", width: 1440, height: 900 },
      ],
    },
  },
  // 관리자 UI 한국어. 기본 번역에서 조사가 어색한 문구("글를")는 조사가 필요 없는 형태로 바꾼다
  i18n: {
    supportedLanguages: { ko },
    fallbackLanguage: "ko",
    translations: {
      // 기본 한국어 번역 중 어색하거나 조사가 틀리는 문구를 쉬운 말로 바꾼다.
      // 원칙: "게시/초안/버전" 대신 "발행/임시 저장/수정 기록", 조사가 붙는 자리("{{label}}를")는 조사가 필요 없는 문장으로.
      ko: {
        general: {
          aboutToDelete: "{{label}} <1>{{title}}</1> 항목을 삭제하려고 합니다. 계속하시겠습니까?",
          aboutToDeleteCount_one: "{{label}} {{count}}개를 삭제하려고 합니다.",
          aboutToDeleteCount_many: "{{label}} {{count}}개를 삭제하려고 합니다.",
          aboutToDeleteCount_other: "{{label}} {{count}}개를 삭제하려고 합니다.",
          deletedCountSuccessfully: "{{label}} {{count}}개를 삭제했습니다.",
          // 체크박스 값 표시 (목록 칸·필터). 기본 번역 "참/거짓" 은 어색하다
          true: "켜짐",
          false: "꺼짐",
          createNew: "새로 만들기",
          createNewLabel: "{{label}} 새로 만들기",
          creating: "만드는 중",
          creatingNewLabel: "새 {{label}} 만들기", // 기본은 "이미지 생성 중" — 무언가 진행 중인 것처럼 읽힌다
          untitled: "이름 없음",
          selectedCount: "{{count}}개 선택", // 목록에서 글을 골랐을 때 — 기본은 "1개의  선택됨"
          selectAll: "{{count}}개 모두 선택",
          updatedAt: "수정한 날짜", // 목록의 칸 이름 — 기본은 "업데이트 일시"
          createdAt: "만든 날짜",
          of: "/", // "1 의 6" → "1 / 6"
          applyChanges: "적용",
          newLabel: "새 {{label}}",
          updatedSuccessfully: "저장했습니다.",
          successfullyCreated: "{{label}} 항목을 만들었습니다.",
          successfullyDuplicated: "{{label}} 항목을 복제했습니다.",
          livePreview: "미리보기",
          unsavedChanges: "저장하지 않은 내용이 있습니다. 나가기 전에 저장해 주세요.",
          leaveAnyway: "저장하지 않고 나가기",
          stayOnThisPage: "계속 작성하기",
          noResults: "{{label}} 항목이 없습니다. 아직 만들지 않았거나, 고른 조건에 맞는 항목이 없습니다.",
          searchBy: "{{label}} 검색",
          dashboard: "대시보드",
          backToDashboard: "대시보드로",
          payloadSettings: "화면 설정",
          lastModified: "마지막 수정",
          created: "만든 날짜",
          noLabel: "({{label}} 없음)",
        },
        validation: {
          // 기본 번역은 "이 입력란운 최소한 2 단계이 필요합니다." 처럼 오타와 틀린 조사가 섞여 있다
          requiresAtLeast: "{{label}} {{count}}개 이상이 필요합니다.", // 이름표가 "항목" 인 칸도 있어 문장에 "항목" 을 따로 넣지 않는다 ("항목 항목이 …" 방지)
          requiresNoMoreThan: "{{label}} {{count}}개까지 넣을 수 있습니다.",
          limitReached: "{{max}}개까지만 넣을 수 있습니다.",
          shorterThanMax: "{{maxLength}}자까지 쓸 수 있습니다.",
          longerThanMin: "{{minLength}}자 이상 써 주세요.",
          emailAddress: "이메일 주소를 다시 확인해 주세요.",
          enterNumber: "숫자를 입력해 주세요.",
          invalidInput: "입력한 내용을 다시 확인해 주세요.",
          invalidSelection: "고른 항목을 다시 확인해 주세요.",
        },
        version: {
          draft: "임시 저장",
          published: "발행됨",
          changed: "수정됨",
          publish: "발행",
          publishing: "발행 중...",
          publishChanges: "발행하기", // 새 글에도 같은 버튼이 쓰여서 "수정한 내용 발행"이면 어색하다
          saveDraft: "임시 저장",
          draftSavedSuccessfully: "임시 저장했습니다.",
          unpublish: "발행 내리기",
          unpublishing: "발행 내리는 중...",
          confirmUnpublish: "발행 내리기",
          aboutToUnpublish: "이 글의 발행을 내리려고 합니다. 사이트에서 보이지 않게 됩니다. 계속하시겠습니까?",
          lastSavedAgo: "{{distance}} 전에 저장됨",
          versions: "수정 기록",
          version: "수정 기록",
          viewingVersions: "{{entityLabel}} {{documentTitle}} 수정 기록",
          showingVersionsFor: "수정 기록 보기:",
          noFurtherVersionsFound: "더 이상 수정 기록이 없습니다.",
          restoreThisVersion: "이 기록으로 되돌리기",
          revertToPublished: "발행된 내용으로 되돌리기",
          currentDraft: "지금 임시 저장본",
          currentPublishedVersion: "지금 발행된 글",
          previouslyPublished: "이전에 발행됨",
          previouslyDraft: "이전 임시 저장본",
        },
        authentication: {
          forceUnlock: "비밀번호 오류 잠금 풀기", // 기본은 "강제 잠금 해제" — 비밀번호를 여러 번 틀려 잠긴 계정을 다른 관리자가 풀어 주는 단추
          successfullyUnlocked: "잠금을 풀었습니다. 이제 다시 로그인할 수 있습니다.",
          beginCreateFirstUser: "먼저 관리자 계정을 만들어 주세요.",
          createFirstUser: "첫 관리자 계정 만들기",
          newPassword: "새 비밀번호",
        },
        fields: {
          addNewLabel: "{{label}} 새로 추가",
          uploadNewLabel: "{{label}} 새로 올리기",
          swapUpload: "다른 파일로 바꾸기",
        },
        upload: {
          dragAndDrop: "파일을 여기에 끌어다 놓으세요",
          // 이미지 보관함의 올리기 단추는 이것 하나만 둔다 (한 장이든 여러 장이든 같은 창에서 올린다). 한 장씩 올리는 "새로 만들기" 단추는 custom.scss 에서 숨긴다
          bulkUpload: "사진 올리기",
          addFile: "사진 올리기", // 올리는 창의 제목과 창 안의 추가 단추 — 모두 "사진 올리기" 로 맞춘다
          addFiles: "사진 올리기",
          filesToUpload: "장을 올립니다", // 앞에 개수가 붙는다 → "6 장을 올립니다"
          fileToUpload: "장을 올립니다",
          editImage: "사진 자르기", // 초점 기능은 숨겨서 이 창에서 하는 일은 자르기뿐이다
          crop: "자르기",
          cropToolDescription: "점선 모서리를 끌어서 남길 부분을 정하세요.",
        },
      },
    },
  },
  // 왼쪽 메뉴는 묶음(group)이 처음 나오는 순서대로, 묶음 안은 컬렉션 → 글로벌 순서로 보인다:
  // 홈페이지(상담 문의·공지사항·자주묻는질문·팝업) → 웹블로그(글·카테고리·의료진·블로그 메인·병원 정보) → 설정(관리자) → 통계
  collections: [Inquiries, Notices, Faqs, Popups, Posts, Categories, Doctors, Media, Users, PageViews],
  globals: [HomePage, Clinic],
  editor: lexicalEditor(),
  // 이메일 발송은 쓰지 않는다 (비밀번호 변경은 관리자 계정 메뉴에서, 분실 시 개발자가 재설정).
  // 어댑터를 비워 두면 매 요청마다 경고가 찍히므로 아무것도 보내지 않는 어댑터를 둔다.
  email: () => ({
    name: "none",
    defaultFromAddress: "noreply@pureun-eye.kr",
    defaultFromName: "푸른안과",
    sendEmail: async () => undefined,
  }),
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  // DB: DATABASE_URI 가 Postgres 주소(Neon)면 Postgres, 없으면 로컬 SQLite 파일(payload.db).
  db: process.env.DATABASE_URI?.startsWith("postgres")
    ? postgresAdapter({
        pool: { connectionString: process.env.DATABASE_URI },
        // 운영(production)에서는 개발처럼 스키마를 자동으로 밀어 넣지 않는다. migrations/ 의 마이그레이션을 기동 때(onInit, 아래) 실행해 테이블을 만든다.
        // 스키마(collections/globals)를 바꾸면: 개발 서버를 Postgres 로 띄운 뒤 `npm run payload:migrate-create` 로 새 마이그레이션을 만들어 함께 커밋한다 (README 참고).
        // (prodMigrations 옵션 대신 onInit 에서 직접 돌린다: Next 빌드가 워커 여러 개로 Payload 를 동시에 띄우면 같은 마이그레이션이 동시에 실행돼 한쪽이 실패하므로 Postgres 잠금으로 줄 세운다)
        migrationDir: path.resolve(dirname, "migrations"),
      })
    : sqliteAdapter({
        client: { url: process.env.DATABASE_URI || "file:./payload.db", authToken: process.env.DATABASE_AUTH_TOKEN },
        // SQLite 는 쓰기 잠금이 하나뿐이라, 요청 하나가 트랜잭션 안에서 실패하면 잠금이 풀리지 않고 서버 전체가 멈추는 일이 있었다.
        transactionOptions: false,
        // 로컬에서 자동 저장(쓰기)과 미리보기·처음 화면(읽기)이 겹치면 "SQLITE_BUSY" 로 조회가 실패하던 것을 줄인다 (운영 Postgres 와는 무관):
        // busyTimeout — 잠겨 있으면 바로 실패하지 않고 5초까지 기다린다. wal — 쓰는 동안에도 읽을 수 있는 기록 방식
        busyTimeout: 5000,
        wal: true,
      }),
  // 이미지 저장소 (lib/objectStorage.ts 참고)
  //  1) Neon Object Storage 접속 정보가 있으면 버킷 'pureun-media' 의 media/ 아래 — 고객 계정 이관 때 함께 넘어간다
  //  2) 없고 BLOB_READ_WRITE_TOKEN 이 있으면 예전 Vercel Blob (옮기는 동안의 대비)
  //  3) 둘 다 없으면 public/media (로컬 개발용)
  // 1) 의 사진 주소는 사이트 도메인 /files/media/<파일명> — next.config rewrites 가 버킷으로 넘기고 Vercel CDN 이 캐시한다.
  // 저장소 플러그인이 media 에 'prefix' 칸을 쓴다 → migrations/20261209_000000_media_s3_prefix (kpsc 는 이걸 빠뜨려 배포 직후 블로그가 500 이었다)
  plugins: storageEnabled
    ? [
        s3Storage({
          collections: {
            media: {
              prefix: "media",
              disablePayloadAccessControl: true,
              generateFileURL: ({ filename, prefix }) => fileUrl(`${prefix ? `${prefix}/` : ""}${filename}`),
            },
          },
          bucket: STORAGE_BUCKET,
          config: s3ClientConfig,
        }),
      ]
    : process.env.BLOB_READ_WRITE_TOKEN
      ? [
          vercelBlobStorage({
            collections: { media: { disablePayloadAccessControl: true } },
            token: process.env.BLOB_READ_WRITE_TOKEN,
          }),
        ]
      : [],
  sharp,
  // 운영 마이그레이션: Postgres 조언 잠금(advisory lock)으로 한 번에 한 프로세스만 실행. 이미 적용된 것은 Payload 가 건너뛴다.
  // 잠금은 반드시 직접 연결로 잡는다 (2026-12-04 배포 실패로 확인):
  //   운영 DATABASE_URI 는 Neon 연결 공유(pooler, PgBouncer 트랜잭션 방식) 주소라 쿼리마다 실제 연결이 바뀌어 세션 잠금이 유지되지 않는다.
  //   그래서 빌드 워커 3개가 같은 마이그레이션을 동시에 돌렸고, 먼저 끝낸 1개 말고는 "이미 있음" 오류로 빌드가 멈췄다.
  //   잠금만 주소에서 "-pooler" 를 뺀 직접 연결로 잡는다. 마이그레이션 자체는 Payload 연결(pooler)로 돈다 — 한 마이그레이션은 트랜잭션 하나라 상관없다.
  // Payload 는 마이그레이션이 실패하면 프로세스를 바로 끝낸다(process.exit) — 여기서 다시 시도할 수 없으니 잠금이 확실해야 한다.
  onInit: async (payload) => {
    const uri = process.env.DATABASE_URI;
    if (process.env.NODE_ENV !== "production" || !uri?.startsWith("postgres")) return;

    // 적용할 마이그레이션이 없으면 잠금 없이 끝낸다 (서버가 새로 뜰 때마다 직접 연결을 열지 않게). 표가 아직 없으면(빈 DB) 아래로 간다
    try {
      const { docs } = await payload.find({ collection: "payload-migrations", limit: 0, depth: 0, pagination: false });
      const done = new Set(docs.map((d) => (d as { name?: string }).name));
      if (migrations.every((m) => done.has(m.name))) return;
    } catch {
      /* 마이그레이션 기록 표가 없다 — 처음 배포 */
    }

    type PgClient = { connect: () => Promise<unknown>; query: (q: string) => Promise<unknown>; end: () => Promise<void> };
    const { pg } = payload.db as unknown as { pg: { Client: new (o: { connectionString: string }) => PgClient } };
    const lock = new pg.Client({ connectionString: uri.replace(/-pooler\./, ".") });
    await lock.connect();
    try {
      await lock.query("select pg_advisory_lock(727001)"); // 다른 워커가 돌리는 중이면 끝날 때까지 기다린다
      await payload.db.migrate({ migrations: migrations as never }); // 기다렸다 들어오면 이미 적용된 것은 건너뛴다
    } finally {
      await lock.query("select pg_advisory_unlock(727001)").catch(() => undefined);
      await lock.end().catch(() => undefined);
    }
  },
  // 프론트/미리보기에서 쓰는 공개 URL
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3000",
});
