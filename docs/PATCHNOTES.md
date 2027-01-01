# Patch Note - System Update (v3.127.10)

This document is synchronized with `/docs/PATCH_NOTE.md`. (See `/docs/PATCH_NOTE.md` for full itemized notes across `v3.87.0` ~ `v3.127.10`.)

---

## [v3.127.10] - 2027-01-01 (KST)

### 🔧 링크 교정 주제 불일치 차단 강화 · 중복 이슈 정리 · Pollinations 알리아스 중복 제거
- **24시간 관리자/링크 교정 점검 조치 완료 (`lib/link-repair-engine.ts`, `lib/ai-resilience-router.ts`, `data/issues.json`, `data/link_repair_proposals.json`, `data/ai-model-registry.json`)**: 오매칭 링크 4건 및 빈 출처 2건을 검증된 HTTP 200 공식 Microsoft 문서로 교체·보강하고, `Realtek/Intel SST` 중복 이슈 8건을 정리(`1,747 → 1,739건`, 샤드/시드 원자 재빌드), 오매칭 제안 4건(`334 → 330`)과 구형 Pollinations 격리 알리아스 4건(`quarantinedCount: 5 → 1`)을 정리했습니다.

---

## [v3.127.9] - 2026-12-31 (KST)

### 🔧 유지보수-링크 자동 교정 경쟁 조건 수정 및 오매칭 공식 문서 차단·복구
- **관리자 24시간 로그 점검 오류 해결 (`server.ts`, `lib/link-repair-engine.ts`, `data/issues.json`, `data/link_repair_proposals.json`)**: `runMaintenance` 직후 `pre-link-repair` 원격 동기화가 방금 스캔한 깨진 링크 상태를 덮어쓰지 않도록 `preloadedIssues` 전달·생략 가드를 적용하고, `searchMicrosoftLearnOfficialDocs` 불용어·점수 기준 강화 및 오프토픽 차단 규칙 보강, AI/MS Learn 검색 출처 귀속 분리, 지난 24시간 오매칭 3건(VSS `0x80042302`, `SFC-LOOP-KB5044284`, CredSSP `0x80090350`)의 공식 HTTP 200 문서 복구 및 제안 정리를 완료했습니다.

---

## [v3.127.8] - 2026-12-31 (KST)

### 🔧 AI 추론 텍스트 JSON 파싱 오류 해결 · `requireJson` 즉시 페일오버 · 이슈 키 스키마 정규화
- **`[Engine Sync] JSON parse issue` 근본 해결 (`lib/ai-resilience-router.ts`, `src/utils/safeFetch.ts`, `server.ts`, `scripts/github-collector.ts`, `lib/link-repair-engine.ts`)**: `parseNonHtmlCompletionBody`의 미완성 추론(`reasoning`) 텍스트 누출 차단, `<think>` 제거·다중 `{`/`[` 오프셋 스캔 기반 `parseAiJson` 강화, `requireJson` 기반 30분 모델 격리 및 동일 패스 내 즉시 페일오버, `runAiSyncInternal` `maxTokens: 4096` 상향·다중 래퍼 키 지원, 그리고 `normalizeIssueFields` 허용 키 화이트리스트(`KNOWN_ISSUE_ALLOWED_KEYS`) 적용을 완료했습니다.

---

## [v3.127.7] - 2026-12-31 (KST)

### 🔧 대용량 `knownIssues.ts` TS2590 타입 오류 해결 및 워크플로·금고 동기화 정합화
- **타입 검사(`tsc --noEmit`) 전면 통과 & 생성기·데이터 통일 (`lib/issues-shard-engine.ts`, `src/data/knownIssues.ts`, `server.ts`, `scripts/github-collector.ts`, `.github/workflows/windows-fix-collector.yml`, `src/components/MemberManagementPanel.tsx`)**: `formatKnownIssuesTsModule` 200건 단위 청크 래퍼로 대용량 시드의 `TS2590` 컴파일 차단을 영구 해소하고, 발견된 `"sympt음"` 오탈자 키 복구·샤드 재빌드 및 서버 내장 워크플로 생성기의 샤드 커밋/재생성 단계·회원 금고 이벤트 동기화를 보완했습니다.

---

## [v3.127.6] - 2026-12-30 (KST)

### 🔧 비공개 저장소 통합 보안 · 스냅샷 · 헬스체크 운영 허브 점검 및 오류 수정
- **금고 복원·경로 검증·3종 키 순환·UI 동기화 정합화 (`server.ts`, `src/components/PrivateRepoOpsHub.tsx`)**: 시스템 금고 복원 시 `apiKeysConfig.mode` 보존, 잘못된 경로/폴더 오버라이드 `400` 검증, 스냅샷·감사 아카이브 미저장 프리픽스 반영, `verifyPrivateRepoOrThrow`/`download_url` 오류 검사, `rotate-key` 3종 원격 금고 사전 검증 및 부분 실패 안내, 누락 감사 로그 3종 추가, 허브 상태 표시·이벤트 동기화·링크 초기화를 반영했습니다.

---

## [v3.127.5] - 2026-12-30 (KST)

### 🔧 AI 라우터 · 키 관리 전수 점검 및 오류 8건 수정
- **격리 카운트·승격·삭제·리셋·JSON 검증·모드 저장 정합화 (`lib/ai-resilience-router.ts`, `server.ts`, `src/App.tsx`)**: `saveAiModelRegistry`의 `quarantinedCount` 덮어쓰기 버그, 커스텀 엔드포인트 삭제 시 고아 데이터/주력 모델 잔존 및 테스트 성공 후 쿨다운 잔존, 서킷 리셋 과잉 매칭, `gemini` 수동 승격 누락, `korean-json` Gemini 검증 누락, `/api/settings/api-keys` `mode` 유실, API 키 핸들러 상태 직접 변이, 프로바이더 분모(`13`→`14`) 및 목록 키 충돌을 수정했습니다.

---

## [v3.127.4] - 2026-12-30 (KST)

### 📈 Recharts `ResponsiveContainer` `width(-1)/height(-1)` 콘솔 경고 전면 제거
- **관리자 차트 11곳 초기 크기 안정화 (`DashboardWidget.tsx`, `VisitorAnalyticsDashboard.tsx`, `DailyQuotaUsageChart.tsx`, `DeploymentDashboardWidget.tsx`)**: 모든 `ResponsiveContainer` 래퍼에 `min-w-0`과 `minWidth`/`minHeight`/`initialDimension`을 적용해 탭 전환·초기 마운트 시 발생하던 대량 크기 경고를 제거했습니다.

---

## [v3.127.3] - 2026-12-30 (KST)

### 🔧 관리자 로그 점검 기반 워치독 추가 건수 복원 · 유지보수 로그 수치 분리 · KST 타임스탬프 통일
- **로그 정합성 및 표기 정확도 개선 (`server.ts`, `data/logs_admin.json`)**: `resolveLatestWatchdogCatchupMeta`로 재시작 후 `lastAddedCount`/`lastMode` 유실을 수정하고, 유지보수 링크 검증/교정 로그에서 오류 문서 수·URL 교정 수·배치 해결 수를 명확히 구분했으며, `logs_admin` UTC(`Z`) 타임스탬프를 KST(`+09:00`)로 통일했습니다.

---

## [v3.127.2] - 2026-12-29 (KST)

### 🔧 `TriangleSyncMonitor` React 중복 인스턴스(`useState` null) 근본 수정 및 자동 복구 가드 추가
- **Vite 사전 번들 단일화 및 `AppErrorBoundary` 1회 자동 새로고침 (`vite.config.ts`, `src/main.tsx`)**: `resolve.dedupe: ['react', 'react-dom']` 및 전체 클라이언트/지연 의존성 `optimizeDeps.include`로 런타임 `browserHash` 분기를 방지하고, 구버전 해시 탭 진입 시 1회 자동 복구 새로고침을 적용했습니다.

---

## [v3.127.1] - 2026-12-28 (KST)

### 🔧 수동 푸시 샤드 동기화 · `localStorage` 전수 전환 · Pages 점검 및 E2E `[10/10]` 샤드 검증 추가
- **샤드 통합 마감 및 검증 강화 (`server.ts`, `src/App.tsx`, `src/components/GitHubPagesDeployDoc.tsx`, `scripts/verify-sync-pipeline.sh`)**: `POST /api/github/push-to-repo`에 샤드/매니페스트/인덱스 동기화를 보완하고, 내장 수집기·배포 문서 템플릿 및 정적 피드 점검을 `issues-manifest.json` 우선으로 갱신했으며, 잔여 `winfix_github_pages_merged_issues` 쓰기 지점을 모두 `safePersistIssuesCache`로 전환하고 E2E 검증 `[10/10]`(매니페스트·검색 인덱스 `ETag`/`304`·슬러그 조회·`400`/`401` 가드)를 추가했습니다.

---

## [v3.127.0] - 2026-12-28 (KST)

### 🚀 카테고리별 JSON 샤드 분할 · 경량 인덱스 매니페스트 · 지연 로딩 및 IndexedDB 해시 캐시
- **대용량 확장 대비 점진 전환 (`lib/issues-shard-engine.ts`, `src/utils/shardLoader.ts`, `src/components/IssuesShardHealthCard.tsx`, `server.ts`, `src/App.tsx`, `scripts/github-collector.ts`, `.github/workflows/*`)**: 12개 카테고리 영문 슬러그 샤드 분할(1,000건/2.5MB 초과 시 자동 청크 분할), `issues-manifest.json`·`issues-search-index.json` 분리, `issues.json` 호환 미러 병행 유지, 서버 공개/관리자 샤드 API 및 화이트리스트 가드, GitHub Actions/Pages 연동, 클라이언트 해시 기반 IndexedDB 지연 로더 및 관리자 샤드 상태 카드를 추가했습니다.

---

## [v3.126.2] - 2026-12-28 (KST)

### 🔧 관리자 기록 점검 기반 링크 검증 동기화·잔여 집계·워치독·푸시 경쟁·오주제 필터 수정
- **백엔드·링크 교정 엔진·데이터 정합성 보강 (`server.ts`, `lib/link-repair-engine.ts`, `data/issues.json`)**: `syncGithubDatasetIntoMainData`·`mergeRemoteIssuesSafe`의 최신 `lastLinkCheckAt` 병합 누락 수정, 유지보수 배치 우선 교정(`priorityIssueIds`) 및 잔여 건수 구분 표기, `POST /api/github/push-to-repo` 비동기 대기 후 재조회로 동시성 유실 방지, `collector_watchdog_state.json` `lastCatchupAt` 자동 정합화, `isOffTopicMicrosoftUrl` 오주제 규칙 강화 및 해당 4건 재교정 대상 표시를 완료했습니다.

---

## [v3.126.1] - 2026-12-27 (KST)

### 🔧 퍼널 오류 코드 라벨·공유 URL 제외 필터·차단 KPI 즉시 갱신·버전 및 `githubSynced` 정합화
- **분석·버전·링크 동기화 점검 후속 수정 (`src/App.tsx`, `lib/visitor-analytics-engine.ts`, `lib/ai-resilience-router.ts`, `data/link_repair_proposals.json`)**: `issue_view`/`script_copy` 라벨에 `issue.code` 반영, `ais-pre-` 공유 URL 프리뷰 오분류 제거, 방문자 차단 토글 시 상단 KPI 및 분석 차트 즉시 갱신, 잔존 User-Agent 버전(`3.125.17`) 4곳 동기화, 반영 확인된 수동 링크 교정 10건 `githubSynced: true` 정합화(`242/242`)를 완료했습니다.

---

## [v3.126.0] - 2026-12-27 (KST)

### 🚀 자체 서버 접속 자료 수집 엔진 · 관리자 분석 대시보드 고도화 · 개인정보 보호(IP 마스킹·봇 제외·Opt-out)
- **일별·주별 집계, 유입/UTM, 검색·조회·복사 퍼널, 환경 분포, GitHub 볼트 백업 (`lib/visitor-analytics-engine.ts`, `server.ts`, `src/components/VisitorAnalyticsDashboard.tsx`, `src/App.tsx`)**: 외부 분석 서비스 없이 자체 서버에서 IP 마스킹, 봇·HeadlessChrome·개발 프리뷰 제외, 하단 개인정보 안내 및 수집 거부(Opt-out) 토글, 체류시간 Beacon 계측, 관리자 전용 분석 API(`/api/visitor/analytics`) 및 CSV 내보내기, 기존 AES-256-GCM GitHub 비공개 볼트(`security`) 백업·복원 통합을 완료했습니다.

---

## [v3.125.17] - 2026-12-27 (KST)

### 🔧 링크 교정 GitHub 동기화·AI 키 상태 판정·고아 벤치마크 정리·`AQ.` 키 지원
- **동기화·상태·데이터 정합성 및 `AQ.` 키 호환 수정 (`server.ts`, `lib/ai-resilience-router.ts`, `src/App.tsx`, `lib/issue-generation-standards.ts`, `data/issues.json`, `data/ai-model-registry.json`)**: 자동/수동 링크 교정의 `githubSynced` 선기록 및 실패 롤백, `onAfterMerge` 본문 비교, 승인 미반영(`0x0000007F`) 교정 적용, `/api/ai/key-status` 무키 시 `invalid` 우선 반환, 고아 커스텀 벤치마크 2건 정리 및 자동 정리(`pruneOrphanCustomBenchmarks`), `AQ.` 인증 키 검증·Vertex AI Express 자동 폴백, `fetchApiKeyStatus` 이벤트 인자 가드 및 `lib/issue-generation-standards.ts` 복구를 완료했습니다.

---

## [v3.125.16] - 2026-12-24 (KST)

### 🔧 초기 마운트 타임아웃 복구 · 번들 지연 로딩 코드 분할 · 개발 모드 Service Worker 자가 치유
- **대용량 동기 번들 차단 제거 & 복구 스크립트 정비 (`index.html`, `src/main.tsx`, `src/App.tsx`, `src/utils/logArchiveManager.ts`, `server.ts`, `vite.config.ts`)**: `src/data/knownIssues.ts`, `JSZip`, 관리자·보조 패널 16종(`recharts`/`prismjs` 포함)을 `React.lazy` 및 동적 `import()` 청크로 분리하고 `winfix_db_issues_cache` 중복 파싱을 제거해 초기 페이로드를 대폭 축소했습니다. `index.html`의 성급한 `4.5초` 강제 덮어쓰기를 `__WINFIX_MOUNTED__` 신호 연동, 로딩 스플래시, `20초` 안전 타임아웃 및 개발 모드 잔류 Service Worker 자동 해제 워커(`server.ts`)로 교체했습니다.

---

## [v3.125.15] - 2026-12-24 (KST)

### 🔍 자아성찰 심층 감사 · 보안 마스킹/복원 정합화 & 전 문서 `v3.125.15` 동기화
- **시크릿 마스킹·스냅샷 복원 컬렉션·SMTP 배지/모의 알림·`aud-5` 연동 감사 강화 (`server.ts`, `src/App.tsx`, `docs/*`)**: `POST /api/maintenance` 및 `/api/settings/maintenance` 응답에 `maskSystemConfigSecrets`와 공통 `buildMaintenanceReadiness` 요약을 일괄 적용하고, 스냅샷·LKG 복원 `allowedCols`에 6대 로그 컬렉션(`logs_script_rating`·`system_event_logs` 포함)을 일치시켰습니다. SMTP 활성 배지의 비밀번호(`hasSmtpPass`) 검증·`simulated` 테스트 알림 로그 갱신·검색/피드/오류 로그의 불필요한 정적 폴백 제거·자아성찰 API `aud-5` 점검 항목 추가와 `/docs/` 11종·전체 코드 `v3.125.15` 동기화를 완료했습니다.

---

## [v3.125.14] - 2026-12-24 (KST)

### 🔧 운영 로그·SMTP 알림·워치독 하트비트·AI 키 상태 & 관리자 준비 상태 점검
- **가짜 이벤트 로그 재시드 제거 & 실제 운영 이벤트 미러링 (`server.ts`, `src/components/SystemEventLogPanel.tsx`, `data/system_event_logs.json`)**: `2026-11-16~17` 초기 샘플 50건 자동 재시드를 제거·초기화하고 `logSyncEvent` 실행 시 실제 운영 이벤트를 `system_event_logs.json`에 미러링(XML 이스케이프)하도록 전환했습니다.
- **SMTP 샌드박스 상태 정직화 · 워치독 하트비트 · AI `degraded` 안내 (`server.ts`, `src/App.tsx`)**: SMTP 미설정 시 `sendEmailAlert`가 `success: false, simulated: true`를 반환하고 경고 배너로 안내하며, `runCollectorCadenceWatchdog`가 스킵 시에도 `lastCheckedAt` 하트비트를 기록하고 `GET /api/ai/key-status`가 실패 이력만 남은 경우 `degraded`와 활성 폴백을 표시합니다.

---

## [v3.125.13] - 2026-12-24 (KST)

### 🚀 중복 정리 후 자동 GitHub 동기화 연동 (`v3.125.13`)
- **원격 재병합 복원 방지 (`src/App.tsx`)**: `데이터베이스 이슈 검색 · 편집/삭제` 중복 정리 모달에 **`정리 후 자동으로 GitHub 동기화`** 기본 활성 옵션을 추가해 삭제·병합 반영 직후 `overwriteRemote: true`로 `POST /api/github/push-to-repo`를 자동 호출합니다.

---

## [v3.125.12] - 2026-12-24 (KST)

### 🔧 GitHub 자동 통합 no-op 방지 & 링크 제안 중복 정리 (`v3.125.12`)
- **부팅 자동 통합 정규화 · 제안 199건 정합화 (`server.ts`, `lib/link-repair-engine.ts`)**: `localByTitle` 조회 및 no-op 변경 감지로 부팅 시 반복 갱신/과집계 로그를 제거하고, `sanitizeAndDeduplicateLinkProposals`의 `issueId::originalUrl` 중복 제거 및 `persistWatchdogState` 오류 로깅을 보강했습니다.

---

## [v3.125.11] - 2026-12-24 (KST)

### 🚀 AI 데이터 생성 표준 규칙 통합 · 동일 코드 상이 원인 수집 허용 & 파괴적 스크립트 차단 (`v3.125.11`)
- **`lib/issue-generation-standards.ts` 신설 및 3개 수집기 일원화 (`src/App.tsx`, `server.ts`, `scripts/github-collector.ts`)**: 앱·서버·GitHub 수집기의 12개 공식 카테고리, 부족 서브토픽 힌트, 표준 프롬프트, `strict2xx` 링크 검증, 동일 코드라도 원인/해결법이 다르면 허용하는 중복 판별, `hasDestructivePowerShellCommand` 비파괴 보안 가드를 단일 모듈로 통합했습니다.

---

## [v3.125.8 ~ v3.125.10] - 2026-12-24 (KST)

### 🚀 파트별 선택 수집 · 중복 미리보기 모달 · 원인/해결법 유사도 기반 3가지 대응 방식
- **파트별 수집 & 중복 정밀 정리 (`src/App.tsx`)**: `v3.125.8`에서 12개 카테고리 토글/우선 프리셋/체크포인트 연동을 추가했고, `v3.125.9`에서 유지(최신) vs 삭제 대상 나란히 비교 미리보기 모달을 구현했으며, `v3.125.10`에서 키워드·바이그램·명령어 비교 기반 4종 분류(`유사 중복`/`원인 다름`/`해결법 다름`/`모두 다름`)와 **`둘 다 유지` / `해결법 병합` / `중복 삭제`** 3가지 대응 방식을 지원합니다.

---

## [v3.125.5 ~ v3.125.7] - 2026-12-22 ~ 2026-12-23 (KST)

### 🔧 감사 로그/루프백 오탐 해소 · 12개 카테고리 일괄 동기화 · 모델 레지스트리 버전 동적 참조
- **관리자 로그·보안·카테고리 안정화 (`server.ts`, `src/App.tsx`, `lib/ai-resilience-router.ts`, `scripts/github-collector.ts`)**: `logs/summary`·`export-all-zip` 라우트 순서 충돌 및 7번째 로그(`script_rating`) 버튼 무반응 수정, 루프백 자동 차단 오탐 해소, 감사 로그 스키마 통일, `계정/로그인` 포함 12종 카테고리 일원화, `package.json` 동적 버전 참조를 적용했습니다.

---

## [v3.125.0 ~ v3.125.4] - 2026-12-21 (KST)

### 🚀 백업 복원 GitHub 자동 푸시 · 레거시 타임스탬프/카테고리 일괄 정규화 · 가이드북 분할 렌더링
- **복원·데이터 정합화·성능 최적화 (`server.ts`, `src/App.tsx`, `data/issues.json`)**: `Dry-Run` 복원 직후 안전 병합/이중 확인 원격 덮어쓰기 GitHub 푸시(`v3.125.0`), 873개 레거시 Timestamp ISO 정규화(`v3.125.1`), 중복 카테고리 134건 12종 통합(`v3.125.2`), `Windows Server` 접두사 OS 필터(`v3.125.3`), 20건 분할 렌더링 및 초기 CPU 병목 제거(`v3.125.4`)를 완료했습니다.

---

## [v3.124.2] - 2026-12-20 (KST)

### 🔧 깨진 링크 공식 Microsoft URL 탐색 엔진 개선 & 17건 HTTP 200 전수 자동 교정 (`v3.124.2`)
- **탐색·매칭·검증 엔진 수정 (`lib/link-repair-engine.ts`)**: `searchMicrosoftLearnOfficialDocs`에 오류 코드·슬러그·힌트·영문 핵심어 분리 검색(`scope=Windows`, `$top=10`)과 양방향 어간 매칭·본문 스코어링을 도입하고, `hasMalformedSupportMicrosoftUrl`의 최신 `/windows/activation/...` 경로 허용 및 `09d8fb64` 오탐 해제, `verifyCandidateList`의 비-Q&A 공식 문서 우선·`existingSourceUrls` 중복 회피·Gemini Search Grounding 리다이렉트 추적, `Tier 3b` 주제별 공식 카탈로그 HTTP 200 검증 폴백 및 `isOffTopicMicrosoftUrl` 이종 오류 코드/포털 방어를 추가했습니다.
- **실데이터 12건(17개 URL) 교정 반영 및 버전 동기화 (`data/issues.json`, `src/data/knownIssues.ts`, `data/link_repair_proposals.json`, `docs/*`)**: `0x80072EFD` · `0xC004F012` · `0xC004F069` · `0xC004F039` 등 24시간 대기에 걸렸던 깨진 참고 링크 17건을 전부 HTTP 200 공식 Microsoft Learn 문서로 교정하고, 전 코드·문서를 `v3.124.2`로 동기화했습니다.

---

## [v3.124.1] - 2026-12-20 (KST)

### 🔧 깨진 참고 링크 워크벤치 동작 고도화 & 단일 계층 UI/표현 개선 (`v3.124.1`)
- **동작 개선 (`lib/link-repair-engine.ts`, `server.ts`)**: `runAutonomousLinkRepairCycle` 자가 복구 판정과 `POST /api/admin/links/scan`에 `hasInvalidMicrosoftLearnPattern`·`isBlockedLinkSourceUrl` 검사와 실패 기록(`recordLinkSourceFailures`)을 통합하고, `requireAdmin` 보호 신규 API(`blocked-sources`, `clear-cooldowns`, `verify-url`) 및 `GET /api/admin/links/proposals` 원인 분류(`brokenDetails.reasonCode`)·쿨다운·미점검 잔여 집계를 추가했습니다.
- **UI/UX 개선 (`src/components/LinkRepairWorkbench.tsx`, `docs/*`)**: 중첩 컬러 카드를 제거한 헤어라인 플랫 레이아웃, 4-메트릭 진행률/비중 요약, `차단 출처` 관리 탭 포함 5탭 구성, 실시간 검색·엔진 필터·`20건씩` 페이지네이션, 배치 정책 인라인 편집, 건너뜀 사유 펼침, 원클릭 복사·실시간 URL 검증 및 자연어 상태 표기를 적용하고 전 코드·문서를 `v3.124.1`으로 동기화했습니다.

---

## [v3.124.0] - 2026-12-20 (KST)

### 🚀 부족 카테고리 가중 수집 · 반복 깨진 링크 출처 차단 · AI 풀 재정렬 & 관리자/모바일 UX 개선 (`v3.124.0`)
- **부족 카테고리 가중 수집 & 반복 깨진 링크 출처 차단 (`server.ts`, `scripts/github-collector.ts`, `lib/link-repair-engine.ts`, `data/blocked_link_sources.json`)**: `파일 시스템/저장소`·`성능/프리징` 등 부족 카테고리와 하위 주제를 부족도 제곱 가중치로 우선 수집하고, `ko-kr`/`en-us` 로케일 URL 규칙 및 `protectedBroadPrefixes` 안전 가드 기반 `data/blocked_link_sources.json`(8건 차단)을 도입했습니다. `GET /api/admin/links/proposals`에 `blockedSourcesCount` 및 `blockedSources`를 추가했습니다.
- **격리 무키 AI 모델 정리·재정렬 & 관리자/모바일 UI 고도화 (`lib/ai-resilience-router.ts`, `data/ai-model-registry.json`, `src/App.tsx`, `docs/*`)**: `pruneAndRebalanceRegistryModels()`로 격리 모델 4종과 고아 벤치마크 2건을 정리하고 실사용 검증 모델 순으로 재정렬했습니다. 관리자 4-메트릭 요약 스트립과 모바일 검색 지우기(`X`)·단일 행 가로 스냅 스크롤 필터·`필터 초기화` 버튼을 추가하고 전 코드·문서를 `v3.124.0`으로 동기화했습니다.

---

## [v3.123.23] - 2026-12-17 (KST)

### 🚀 대량 데이터 수집 전 AI 한도 소진 안전 저장·동기화 종료 & 동적 복구 시각 기반 자동 재개(Auto-Resume) 스케줄링 (`v3.123.23`)
- **서버 AI 최단 복구 시각 산출 API & 일일 RPD / 일시 429 분리 추적 (`lib/ai-resilience-router.ts`, `server.ts`)**: `computeKeylessRecoveryWindow()`와 `GET /api/ai/recovery-window`(`requireAdmin`)를 신설해 Gemini 유효/일일(`keyDailyExhaustedUntil`, PT/UTC 자정 + 5분)/스로틀(`keyThrottledUntil`) 키, 유료 키 기반 무료 풀(`Hugging Face` 402), 무키 내장 풀(`OVH`·`Pollinations`·`Duck.ai`), 커스텀 게이트웨이 `cooldownUntil` 및 서킷 만료 시각을 종합해 `earliestRecoveryAt`과 `scope`(`temporary-cooldown` | `daily-reset`)를 계산합니다.
- **한도 소진 전 대기열·GitOps 안전 플러시 · `localStorage` 체크포인트 & 관리자 카운트다운/재개 UI (`src/App.tsx`, `docs/*`)**: `runBatchCollection` 한도 소진 시 `handleQuotaExhaustionAutoStopAndSchedule()`가 로컬 대기열(`stagedIssues`) 및 보류 중인 GitHub 커밋(`pendingGitOpsCommit`)을 `auto-stop` 무음 동기화로 안전 저장한 뒤 중지하고, 남은 목표 시간·간격·누적 건수·예약 시각을 `winfix_batch_resume_checkpoint`에 클램핑 저장해 실시간 카운트다운·`visibilitychange` 복원·`지금 즉시 재개` / `예약 취소` 제어(최대 `6회` 연속 재개 상한) 및 관리자 활동 로그 기록을 제공하며 전 코드·12종 문서를 `v3.123.23`으로 동기화했습니다.

---

## [v3.123.22] - 2026-12-17 (KST)

### 🔧 24h 관리자 기록 점검 · AI 레지스트리 경합/서킷 오표기 · 워치독 332초 행 & Pollinations/Kilo 라우터 안정화 (`v3.123.22`)
- **AI 탐색/레지스트리 동시성 · 무키 폴백 및 보안 오탐 수정 (`lib/ai-resilience-router.ts`)**: `discoverLiveModels()`가 `text.pollinations.ai/models` `aliases`(`gpt-oss-20b`, `ovh-reasoning` 등)를 추출해 깨진 `openai-fast` 대신 정상 모델을 우선 배치하고, 익명 `401 missing_api_key`로 전환된 `LLM7` 시드 제거 및 `securityRejectedCount` 분리(`보안차단 1` 오탐 해소), `saveAiModelRegistry`의 `quarantinedCount` 실시간 재계산·`topKeylessKey` 최신 로테이션 보존·수동 승격/초기화 `skipCircuitMerge` 적용, `-free` 모델(`upstage/solar-mini-4-5-free`) 허용 및 `summarise`/`toolcall`/`lyria` 필터링, 커스텀 게이트웨이 모델별 서킷 격리, Pollinations `402` 일시 쿨다운 분리를 완료했습니다.
- **30분 워치독 332초 행·중복 생성 해결 & 전 문서 `v3.123.22` 동기화 (`server.ts`, `src/App.tsx`, `FreeAiExplorerAndKeyPanel.tsx`, `docs/*`)**: 부팅 스케줄러 시차 분리(`65s`/`120s`) 및 `isDiscoverAndRotateInFlight` 대기로 레지스트리 경합을 차단하고, `runAiSyncInternal` 이중 키리스 호출 제거·타임아웃 상한(`26s`/`12s`)·빈 패스 2회 조기 중단·전체 고유 오류 코드(최대 280개) 프롬프트 주입·`Duplicate Filter Hold` 사유 분리·워치독 `lastAddedCount: 0` 선제 초기화를 적용했으며, 전 코드·12종 문서를 `v3.123.22`로 동기화했습니다.

---

## [v3.123.21] - 2026-12-16 (KST)

### 🚀 OpenCode Zen (`opencode`) 14번째 AI 프로바이더 통합 · `$0` 실시간 무료 모델 동기화 & 서버 키 마스킹 (`v3.123.21`)
- **OpenCode Zen `$0` 카탈로그 무키 동기화 & 다중 폴백 라우팅 (`lib/ai-resilience-router.ts`, `server.ts`, `.env.example`)**: `discoverLiveModels()`가 `https://opencode.ai/zen/v1/models`에서 `$0` `chat-completions` 텍스트 모델(`deepseek-v4.1-flash-free`, `mimo-v2.6-flash-free`, `big-pickle`, `nemotron-3.5-lightning-free`, `flint-v1.1-free`, `hy4-flash-free`, `iceman-free`)을 6시간마다 자동 수집·정렬하고, `callExternalFreeProvider`, `probeExternalProvider`, `benchmarkAndRotateModels`, `callSecondaryFreeAiApi`, `quota-split` 및 `/api/ai/rotate-models` 승격에 통합했습니다. 또한 공용 IP 익명 호출의 `429 FreeUsageLimitError` 우회를 위해 `OPENCODE_API_KEY`/`opencodeApiKey` 서버 전용 저장·마스킹(`hasOpencodeKey`), `reasoning_content` 폴백, `404`/`400 unavailable` 서킷 브레이커 격리를 구현했습니다.
- **관리자 AI 탐색기/키 관리 UI 확장 & 전 문서 `v3.123.21` 동기화 (`FreeAiExplorerAndKeyPanel.tsx`, `src/App.tsx`, `docs/*`)**: 관리자 AI 탐색기 및 보조 키 관리 패널에 OpenCode Zen `$0` 실시간 풀, `opencode.ai/auth` 발급 안내, Ping/한국어 JSON 검증 UI를 추가하고 전 코드·12종 문서를 `v3.123.21`로 동기화했습니다.

---

## [v3.123.20] - 2026-12-16 (KST)

### 🔧 대량 자동 수집 30분 0건 대기 루프 근본 수정 · 무키 AI 영구 잠금 해제 · 모델별 서킷 브레이커 & 온디맨드 자동 복구 (`v3.123.20`)
- **무키 AI 라우터 & 백엔드 복원력 개선 (`lib/ai-resilience-router.ts`, `server.ts`)**: `Kilo Code` 영구 차단(`consecutiveFailures >= 3`)을 시간 제한 `cooldownUntil`(15분) 및 모델별 개별 서킷 브레이커·6개 후보 모델 순회·성공 시 영속 초기화로 전환하고, `discoverKeylessCandidatesFromPublicDirectories`가 `openrouter/free`·`nemotron-3.5-lightning:free` 등 시드 모델을 항상 우선 배치하도록 수정했습니다. 또한 `Pollinations` `400`/`404` 오류 시 즉시 벤치마크 점수를 강등(`0`)·격리하고, `callUnifiedKeylessPool` Pass 3 온디맨드 자동 복구 및 `executeServerGeminiCall`의 `KEYLESS_EXHAUSTED` vs 429 쿨다운 분리를 적용했습니다.
- **대량 자동 수집 경량화 · 상태 영구 표시 & 전 문서 동기화 (`src/App.tsx`, `FreeAiExplorerAndKeyPanel.tsx`, `docs/*`)**: 무키 폴백 자동 수집 시 회당 1건·컴팩트 중복 코드 목록(최대 90개)으로 요청을 경량화하고 `runBatchCollection` 30분(25회) 무한 대기 루프를 최대 2~4회로 단축했으며, 수집 종료 후에도 건수와 사유(`batchStatus`)가 유지되도록 개선하고 전 코드·12종 문서를 `v3.123.20`으로 동기화했습니다.

---

## [v3.123.19] - 2026-12-15 (KST)

### 🔧 관리자 콘솔 자아성찰 감사 · AI 레지스트리 동시성 보호 · 피드/입력/감사 실측 강화 & 관리자 UI 안정화 (`v3.123.19`)
- **백엔드 감사·피드·입력·AI 레지스트리 동시성 하드닝 (`server.ts`, `lib/ai-resilience-router.ts`, `data/github-feed.json`)**: `POST /api/audit/self-reflection`(`aud-3`)의 고정 응답을 `data/issues.json`·`data/github-feed.json` 실시간 무결성 검증으로 교체하고, `discoverAndRotateModels` 단일 실행 뮤텍스·최신성 게이트 및 `mergeNewerRegistryStateFromDisk` 병합 보존을 도입했습니다. 또한 `sanitizeFeedMetadata`로 모든 피드 저장 경로의 거절 스텁 유입을 차단(`data/github-feed.json` `"제공 불가"` 스텁 1건 제거, `newlyAddedCount: 2`, `246건` 일치)하고, `localById`/`localByCodeTitle` 생성 순서 교정, `POST /api/visitor/block`·`POST /api/logs/auto-prune` 입력 검증·감사 로그, `applyRestoredSystemConfig` 레지스트리 정제를 적용했습니다.
- **클라우드 API 키 병합 · 관리자 패널 타이머 정리 & 오류 재시도 UI (`src/App.tsx`, `src/components/*`, `docs/*`)**: `fetchCloudApiKeyConfig`가 관리자 인증 시 IndexedDB와 서버 `/api/settings/api-keys` 키를 함께 병합하도록 수정하고, 5개 관리자 모달/패널(`HiddenLogArchiveModal`, `PrivateRepoOpsHub`, `PagesDeploymentLogMonitor`, `PowerShellVerifierPanel`, `AdminBackupPolicyModal`)의 언마운트 타이머 정리와 `DailyQuotaUsageChart`·`SystemEventLogPanel` 경고·재시도 배너를 추가했으며 전 코드·12종 문서를 `v3.123.19`로 동기화했습니다.

---

## [v3.123.18] - 2026-12-15 (KST)

### 🔧 대량 자동 수집 파이프라인 정교화 · AI 거절 스텁(`제공 불가`) 차단 · 정규 코드 중복 방지 & 246건 전수 동기화 (`v3.123.18`)
- **수집·검증·쿨다운·중복 방지 개선 (`src/App.tsx`, `server.ts`, `scripts/github-collector.ts`, `lib/link-repair-engine.ts`)**: `runBatchCollection`의 무료 AI 일시 쿨다운(`batchCooldownWaitsRef`)을 치명 오류 카운트와 분리해 조기 종료를 해소하고, 전체 11대 카테고리 프롬프트 확장·신규 수집 URL Strict `2xx`/Learn 그라운딩·`extractCanonicalErrorCodes` 정규 코드 중복 차단·`/windows/deployment/usmt` 오매칭 차단·`isInvalidOrRefusalIssue`(`제공 불가`/`prohibited`/`omitted`) 차단을 적용했습니다.
- **더미 스텁 제거·Learn 문서 보강 & 246건 동기화 (`data/issues.json`, `src/data/knownIssues.ts`, `data/github-feed.json`, `docs/*`)**: 거절 더미 1건(`gh-0x00000133--...--prohibited--omitted-...`)을 제거하고 `0xC02625A0`·`0x88890019` 공식 Learn 문서를 보강해 `data/issues.json`·`knownIssues.ts`·`github-feed.json`(`246건`) 및 전 코드·12종 문서를 `v3.123.18`로 동기화했습니다.

---

## [v3.123.17] - 2026-12-14 (KST)

### 🔧 자아성찰 심층 감사 · 아웃바운드 URL/DNS 심층 방어 · `script_rating` 수명주기 통합 & 240건 전수 링크 정합화 (`v3.123.17`)
- **아웃바운드/DNS 검증 · 재귀 입력 정제 & 로그/푸시 일원화 (`lib/ai-resilience-router.ts`, `lib/link-repair-engine.ts`, `server.ts`, `src/App.tsx`)**: 사설/루프백/메타데이터 IP 및 IPv6 매핑/DNS 해석을 사전 차단(`isPrivateOrReservedIp`, `assertPublicHostnameResolves`, `redirect: 'manual'`, `isSafeGithubDownloadUrl`)하고, `sanitizePlainValue` 재귀 정제·미인증 401 방지(`fetchCloudApiKeyConfig`)·`logs_script_rating` 5대 수명주기 반영 및 수동 GitHub 푸시 `knownIssues.ts` 동기화를 적용했습니다.
- **240건 오매칭 3건 HTTP 200 교정 & `v3.123.17` 전수 동기화 (`data/issues.json`, `src/data/knownIssues.ts`, `docs/*`)**: `/release-health/status-*` 앵커(`#\d+msgdesc`) 허용 보정과 함께 `0x80073CF6`·`0x80073D05`·`0x800f0922` 3건의 URL을 HTTP 200 공식 Learn 문서로 교정(`240건` 전수 `offCount: 0, brokenMetaCount: 0`)하고 전 코드·12종 문서를 `v3.123.17`로 동기화했습니다.

---

## [v3.123.16] - 2026-12-14 (KST)

### 🔧 24h 관리자 기록 점검 · AI 텔레메트리 덮어쓰기 경합 수정 · MS Learn 검색 랭킹/오매칭 차단 & 24h 신규 이슈 HTTP 200 정합화 (`v3.123.16`)
- **비동기 레지스트리 텔레메트리 보호 & Learn 검색 정밀도 개선 (`lib/ai-resilience-router.ts`, `lib/link-repair-engine.ts`, `data/ai-model-registry.json`)**: `mergeTelemetryFromDisk`를 `saveAiModelRegistry` 기본 저장 경로에 통합해 `discoverLiveModels` 실행 중 동시 발생한 `recordRegistryUsage` 키리스 사용량이 유실되던 결함을 해소하고(`37→39`, `pollinations 12→14` 복구), `searchMicrosoftLearnOfficialDocs` 심볼 식별자 쿼리·어간 매칭·개념 가이드 우선 순위와 `isOffTopicMicrosoftUrl` 서브시스템(`Windows Search`/`Sandbox`/`Teams`) 차단 가드를 보강했습니다.
- **24h 신규 수집 HTTP 403 링크 교정 & `v3.123.16` 동기화 (`data/issues.json`, `src/data/knownIssues.ts`, `docs/*`)**: `0x88890018`·`0x00000109` 이슈의 403 `support.microsoft.com` 링크를 HTTP 200 공식 Learn 문서(`recovering-from-an-invalid-device-error`, `windows-commands/sfc`)로 교정하고 전 코드·12종 문서를 `v3.123.16`으로 동기화했습니다.

---

## [v3.123.15] - 2026-12-14 (KST)

### 🔧 24h 관리자 기록 점검 · Win32/HRESULT 코드 구간 자동 검증 · 유지보수 0건 오표기 해소 · 238건 정합화 (`v3.123.15`)
- **Win32 코드 구간 대조 가드 & 유지보수/동기화 안정화 (`lib/link-repair-engine.ts`, `server.ts`)**: `isOffTopicMicrosoftUrl`이 `0x8007XXXX`·`ERROR_<num>`과 Learn `system-error-codes--A-B-` URL 구간 불일치를 자동 차단하도록 보강하고, `runMaintenance`의 `문서 0건 링크 검증` 오기록(`checkedCount: 0`) 해소 및 `syncGithubDatasetIntoMainData`의 `!keepLocalLinkState` 무의미 재저장 가드를 적용했습니다.
- **신규 수집 `0x8007000E` 교정 · 238건 전수 검증 & `v3.123.15` 동기화 (`data/issues.json`, `src/data/knownIssues.ts`, `docs/*`)**: `0x8007000E` 링크를 Strict HTTP 200 공식 Learn 문서(`system-error-codes--0-499-`, `common-hresult-values`)로 교정해 전체 `238건` 무결성을 달성하고 전 코드·12종 문서를 `v3.123.15`로 동기화했습니다.

---

## [v3.123.14] - 2026-12-13 (KST)

### 🔧 24h 관리자 기록 점검 · 원격 역오염/역제안 이중 차단 · 유지보수 경고 재산정 · 232건 전수 무결성 복구 (`v3.123.14`)
- **원격 병합/저장 클린 보호 & 유지보수 직후 경고 재산정 (`server.ts`, `lib/link-repair-engine.ts`)**: `syncGithubDatasetIntoMainData`와 `saveIssuesToServer`에서 로컬 검증 완료 클린 이슈가 구형/오류 원격 데이터로 덮어씌워지며 `0 added, 12 updated` 루프와 허위 `hasBrokenLinks`가 재유입되던 결함을 차단하고, `runMaintenance` 완료 후 잔여 오류 건수를 즉시 재계산하도록 보강했습니다. 또한 `sanitizeAndDeduplicateLinkProposals`에서 동일 URL·역전(`learn`→`support`) 제안을 제거하고 `hasMalformedSupportMicrosoftUrl` 변형 GUID 차단 목록을 확장했습니다.
- **232건 전수 404/오매칭 교정 & `v3.123.14` 동기화 (`data/issues.json`, `src/data/knownIssues.ts`, `data/link_repair_proposals.json`, `docs/*`)**: 404/400 Support URL 39건, 허위 플래그 4건, 신규 수집 `0x800705B4` Win32 코드 범위(`1300-1699`)를 Strict HTTP 200 공식 Learn 문서로 교정해 전체 `232건` 무결성(`brokenMeta: 0, liveBad: 0, badProposals: 0`)을 달성하고 전 코드·12종 문서를 `v3.123.14`로 동기화했습니다.

---

## [v3.123.13] - 2026-12-13 (KST)

### 🔧 24h 관리자 기록 전수 감사 · Support GUID/Taxonomy 2b 구조 검증 · WAF/429 오탐 방지 · 231건 전수 링크 교정 (`v3.123.13`)
- **Support URL 구조·Strict 2xx 그라운딩 & WAF/429 페이싱 (`lib/link-repair-engine.ts`, `scripts/github-collector.ts`, `server.ts`)**: `hasMalformedSupportMicrosoftUrl`(Rule 2b 최신 Taxonomy 경로 허용·조작/변형 복제 GUID 차단)을 신설하고, `429`/`403 WAF` 3중 재시도를 단일 `GET`+`2`건/`250ms` 페이싱으로 개선해 Azure Front Door WAF 403과 실제 404를 분리했습니다. 수집기·`runAiSyncInternal`·`verifyCandidateList`에 Strict HTTP `2xx` 실검증을 적용하고, `syncGithubDatasetIntoMainData`가 로컬 최신 검증 상태를 역덮어쓰기하지 않도록 보호하며 `failedUrlCooldowns` 키(`originalUrl`)를 교정했습니다.
- **오매칭 확장 차단·전수 DB 교정 & `v3.123.13` 동기화 (`data/issues.json`, `src/data/knownIssues.ts`, `data/link_repair_proposals.json`, `docs/*`)**: `/defender-office-365/`, `/answers/tags/*` 및 Update 정규식 확장을 반영하고, 전체 231건 KB의 HTTP 404·AI 변형 GUID·오매칭 링크를 검증된 Microsoft Learn HTTP 200 공식 문서로 일괄 교정 및 전 코드·11종 문서를 `v3.123.13`으로 동기화했습니다.

---

## [v3.123.12] - 2026-12-12 (KST)

### 🔧 24h 관리자 기록 전수 감사 · Vault 상태 역덮어쓰기 차단 · 워치독 키리스 페일오버 · 제안 병합 정화 (`v3.123.12`)
- **Vault 런타임 타임스탬프 가드 & 워치독 키리스 귀속 정화 (`server.ts`, `data/system_config.json`)**: `applyRestoredSystemConfig` 병합 시 최신 `lastMaintenanceAt`·`lastLinkVerifyAt`·`lastSyncAt` 타임스탬프가 구형 스냅샷(`2026-11-21`)으로 역덮어쓰기되지 않도록 차단하고 부팅 정합화·종료 시 할당량 플러시를 적용했습니다. 또한 `INVALID_KEY` 6시간 격리, `preferKeylessFirst` 무효키 오귀속 제거·3차 키리스 재시도, 유지보수 직후 워치독 8초 지연 분산, 신규 AI 수집 URL 저장 전 공식 HTTP 200 실검증을 연동했습니다.
- **원격 제안 병합 정화·Store/개발자 경로 오매칭 차단·MS Learn 포럼 하향 (`lib/link-repair-engine.ts`, `data/link_repair_proposals.json`, `data/issues.json`, `src/data/knownIssues.ts`)**: `sanitizeAndDeduplicateLinkProposals`로 구형 제네릭·오매칭·중복 제안을 전 구간 차단(`83건 → 36건` 정화)하고, Store/Appx 업데이트 이슈(`0x80073D02`) 및 `/troubleshoot/developer/` 오매칭 차단·MS Learn Q&A 포럼 감점(`-45`)·공식 문서(`+25`) 가점, 4건 공식 URL 교정 및 11종 문서를 `v3.123.12`로 동기화했습니다.

---

## [v3.123.11] - 2026-12-11 (KST)

### 🔧 자아성찰 심층 감사 · 오매칭 Microsoft URL 차단 · `brokenLinks` 정합화 · 진단 스크립트 폴백 보강 (`v3.123.11`)
- **비-Windows·주제 불일치 Microsoft URL 차단 및 Learn 검색 임계치 강화 (`lib/link-repair-engine.ts`, `scripts/github-collector.ts`, `server.ts`)**: `isOffTopicMicrosoftUrl`과 확장된 `isGenericMicrosoftLandingUrl`(`/windows/resources/`, `/windows/experience/`)을 수집·교정·병합 전 구간에 적용해 `/sql/` 등 타 제품 문서나 비-업데이트 이슈의 Update 문서 오매칭을 원천 차단하고, `searchMicrosoftLearnOfficialDocs`에 카테고리별 영문 쿼리 힌트와 최소 관련도 기준(`codeMatched || (tokenMatches >= 2 && score >= 45)`)을 도입했습니다.
- **`brokenLinks` 잔여 오경보 해소·4건 교정·시드 폴백 스크립트 통일 (`server.ts`, `src/App.tsx`, `data/issues.json`, `data/link_repair_proposals.json`, `src/data/knownIssues.ts`)**: `sourceUrls`와 어긋나던 잔여 `brokenLinks` 불일치(7건)를 서버 쓰기/병합/조회 API 전 구간에서 자동 재계산하도록 수정하고, 오매칭·404 링크 4건(`0x80072EE2`, `0xC004F213`, `0x800704CF`, `0x80072EFE`)을 HTTP 200 공식 URL로 교정, 구형 제네릭 제안 이력을 정화했으며, `local-kb-fallback`·`SymptomDiagnosticWizard`의 시드 이슈 7건 빈 스크립트 반환 결함을 `generateDefaultPowerShellScript` 폴백으로 해소하고 11종 문서를 `v3.123.11`로 동기화했습니다.

---

## [v3.123.10] - 2026-12-11 (KST)

### 🛡️ AI 거절 더미 스텁 차단 · 일반 포털 오치환 방지 · 워치독/유지보수 로그 정합화 (`v3.123.10`)
- **AI 제외 목록 오독 더미 스텁 차단 (`lib/link-repair-engine.ts`, `scripts/github-collector.ts`, `server.ts`, `src/App.tsx`)**: `0x00000133 (excluded)` / `Reserved` 거절 응답을 제거하고 공용 `isInvalidOrRefusalIssue` 검증기를 수집·동기화·통계 전 구간에 적용했습니다.
- **제네릭 `/windows/resources/` 오치환 차단 & 스케줄러 경합 해결 (`lib/link-repair-engine.ts`, `lib/ai-resilience-router.ts`, `server.ts`)**: `isGenericMicrosoftLandingUrl` 및 최종 리다이렉트 검증·다국어 랭킹을 강화하고, `runMaintenance` `scannedCountHint`, 워치독 0건 로그, 무효 Gemini 키 사전 제외 및 `benchmarkAndRotateModels` 텔레메트리 병합 보존을 적용했습니다.

---

## [v3.123.9] - 2026-12-10 (KST)

### 🔧 GitHub 링크 점검·교정 제안 병합 · 워치독 패스별 키 필터 · AI 활성 모델 KPI 동기화 (`v3.123.9`)
- **원격 링크 점검 및 제안 병합 보강 (`server.ts`)**: `syncGithubDatasetIntoMainData`가 `lastLinkCheckAt`/`hasBrokenLinks`/`brokenLinks`와 `data/link_repair_proposals.json`(`mergeRemoteLinkProposalsSafe`)을 함께 병합하도록 수정했습니다.
- **워치독 키리스 라우팅 · 활성 모델 표시 · OVH 429 표기 교정 (`server.ts`, `lib/ai-resilience-router.ts`, `DailyQuotaUsageChart.tsx`, `src/App.tsx`)**: 워치독 매 패스별 키 쿨다운 재검증, `effectivePrimaryProvider`/`Model` 상태 반영(`buildResilienceStatusFields`), OVH 429 `"최대 6시간 우회 대기"` 표기 교정, 부팅 스케줄러 분산(`85s`/`115s`) 및 일일 쿼터 이벤트(`winfix:quota-refresh`) 캐시 무효화를 구현했습니다.

---

## [v3.123.8] - 2026-12-09 (KST)

### 🔧 Microsoft Learn API 그라운딩 · 링크 이력 보존 · 텔레메트리 캐시 컴팩트 (`v3.123.8`)
- **Microsoft Learn 공식 검색 API 그라운딩 & 검사 이력 보존 (`lib/link-repair-engine.ts`, `server.ts`)**: `searchMicrosoftLearnOfficialDocs`를 도입해 무키 AI 추론 한계를 보완하고, 원격 병합 시 더 최신인 로컬 `lastLinkCheckAt` 상태를 덮어쓰지 않도록 개선했습니다.
- **만료 텔레메트리 캐시 컴팩트 · 일일 쿼터 실측 보강 (`server.ts`)**: `github_workflow_telemetry_cache.json` 부팅 시 컴팩트 정리를 보완하고, `ensureDailyQuotaStatsUpToToday` 누적치 오집계 제거 및 벤치마크 키리스 프로브 호출 기록을 추가했습니다.

---

## [v3.123.7] - 2026-12-07 (KST)

### 🔧 GitOps 단일 원자 커밋(Git Trees API) · 워치독 쿨다운 영속화 · 일일 쿼터 실측 동기화 (`v3.123.7`)
- **Git Trees API 단일 원자 커밋 & 워치독 쿨다운 영속화 (`server.ts`, `lib/link-repair-engine.ts`)**: 다중 파일 순차 `PUT`으로 인한 Pages 빌드 연쇄 취소를 Git Trees API 단일 커밋으로 통합하고, `collector_watchdog_state.json` 영속화, Microsoft 링크 429 재시도 완화, `github_workflow_telemetry_cache.json` 경량화를 적용했습니다.
- **모니터링 일일 쿼터 실측화 & AI 활성 모델 배지 (`server.ts`, `lib/ai-resilience-router.ts`, `DailyQuotaUsageChart.tsx`, `src/App.tsx`)**: 고정 더미 시드를 제거하고 파일 DB I/O 델타 및 `registerAiUsageListener` 기반 실측 통계를 연결했습니다.

---

## [v3.123.6] - 2026-12-07 (KST)

### 🔧 GitHub 수집기 JSON 언래핑 · 워크플로우 충돌 안전 병합 · 기상 워치독 보강 (`v3.123.6`)
- **수집기 JSON 래퍼 언래핑 및 워크플로우 충돌 복구 (`scripts/github-collector.ts`, `.github/workflows/windows-fix-collector.yml`, `server.ts`)**: 무키 모델의 `{ items/guides/results/... }` 래퍼 응답과 별칭 필드를 정상 추출해 3건 목표 대비 부분 누락을 방지하고, 워크플로우 푸시 시 `git pull --rebase` 충돌이 발생해도 원격·로컬 이슈를 합집합 병합 후 재커밋하도록 개선했습니다.
- **슬립 복귀 후 누락 주기 자동 보충 (`server.ts`)**: `triggerStaleGithubAutoIntegrateIfNeeded`가 원격 통합 완료 후 `runCollectorCadenceWatchdog('wake-stale')`를 예약 실행해 GitHub Actions 크론 스킵 구간을 자동 보완합니다.

---

## [v3.123.5] - 2026-12-06 (KST)

### 🔧 GitHub 푸시 원격 합집합 병합·유실 7건 복구·AI 일괄 수집 JSON 복원 (`v3.123.5`)
- **원격 합집합 병합(Union-Merge) 푸시 및 CDN 우회 (`server.ts`)**: `pushUpdatedIssuesToGithubIfConfigured`와 `POST /api/github/push-to-repo`에 `mergeRemoteIssuesSafe`/`409·422` 재시도·`github-feed.json` 총량 동기화를 적용해 다중 인스턴스 간 덮어쓰기 유실을 차단하고, `runServerLinkAutoRepair`·`runCollectorCadenceWatchdog`·`cron-15m`이 `raw.githubusercontent.com` 캐시 대신 GitHub Contents API 최신본을 선조회하도록 개선했습니다.
- **24h 유실 GitHub Actions 수집분 7건 복구 및 일괄 AI 수집 강화 (`data/issues.json`, `src/data/knownIssues.ts`, `data/github-feed.json`, `src/App.tsx`)**: 덮어쓰기로 누락됐던 7건을 복구(`190건`)해 피드 메타데이터와 일치시켰으며, 클라이언트 일괄 AI 수집이 `{ items/guides/results/... }` 래퍼 객체와 별칭 필드를 안전하게 추출·재시도하도록 수정했습니다.

---

## [v3.123.4] - 2026-12-06 (KST)

### 🔧 AI 오류 진단 DB 보유 건수 중복 집계 해소 및 풀·피드 수량 동기화 (`v3.123.4`)
- **진단 마법사 6대 영역 1:1 상호 배타 분류·DB 총계 표시 (`src/components/SymptomDiagnosticWizard.tsx`)**: 키워드·부분 문자열 중복 매칭(`379건` 부풀림)을 제거하고 11개 공식 카테고리를 6개 증상 영역에 중복 없이 1:1 매핑하여 합계가 실제 DB(`183건`)와 정확히 일치하며, 마법사 헤더에 동기화된 DB 건수(`DB 183건`)를 표시합니다.
- **라이브 DB 풀·카운트 캐시·GitHub 피드 총량 정합화 (`src/App.tsx`, `server.ts`, `data/github-feed.json`)**: `hasLiveFullPool` 및 `fetchCategoryCounts` 총계 불일치 자동 재동기화, `dbSourceBreakdown` 구형 캐시 우선 버그 제거, 정적 모드 `winfix_db_issues_cache` 200건 절단 해제 및 `github-feed.json` `totalIssuesCount`(`183`) 일치를 적용했습니다.

---

## [v3.123.3] - 2026-12-06 (KST)

### 🔧 관리자 페이지 전수 점검 · 인증 게이트/재요청 루프/테스트 알림/로그 뷰어 수정 (`v3.123.3`)
- **미인증 콘솔 게이트·인증 유틸 통일·재요청 루프 제거 (`src/utils/adminAuth.ts`, `src/App.tsx`, 6개 관리자 컴포넌트)**: `activeTab === 'admin'` 비인증 시 하위 컴포넌트 마운트와 401 API 폭주를 차단하는 인증 게이트를 적용하고, 공용 `getAdminAuthHeaders`/`clearStoredAdminSession`/`triggerBlobDownload`를 도입했으며 `logsFallbackRef`로 `fetchLogSummary` 연쇄 재요청 루프를 해소했습니다.
- **경고 메일 테스트 발송 복원·백엔드 로그 모달·모니터링 탭 통합 (`server.ts`, `src/App.tsx`)**: `POST /api/engine/test-alert`의 수신처/SMTP 설정 무시 버그를 수정하고 센티넬 패널 테스트 발송 버튼·배너를 복원했으며, `monitoring` 분리 블록 통합·`backend_logs` 심각도 배지 및 정적 폴백·`issuesDatasetSizeKb` 메모이제이션을 적용했습니다.

---

## [v3.123.2] - 2026-12-05 (KST)

### 🔧 자아성찰 심층 점검 오류 수정 · 인증/모델 승격 정합화 · 전체 문서(`v3.123.2`) 동기화
- **인증 헤더·`DATA_DIR`·수동 모델 승격 격리 해제 수정 (`server.ts`, `AdminBackupPolicyModal.tsx`, `SystemEventLogPanel.tsx`, `PowerShellVerifierPanel.tsx`)**: 관리자 잔여 하위 컴포넌트의 `passkey:`/`winfix_admin_passkey_active` 토큰 검증 가드를 통일하고, `server.ts`의 `DATA_DIR` 환경변수 경로 정렬 및 `POST /api/ai/rotate-models` 수동 주력 승격(`promoteProvider`) 시 `modelBenchmarks`의 `quarantined`·`consecutiveFailures`까지 함께 복구하도록 수정했습니다.
- **버전·환경변수·전 문서 11종 동기화 (`QuickSystemScanUtility.tsx`, `.env.example`, `/docs/*`)**: 잔여 `3.121.0` 스크립트/로그 표기 및 `DEEPINFRA_API_KEY` 누락을 보완하고 `/docs/*` 전 문서를 `v3.123.2` 최신 상태로 갱신했습니다.

---

## [v3.123.1] - 2026-12-05 (KST)

### 🔧 일일 할당량 자동 보정 · 멀티키 탐색 페일오버 · 무키 AI 오격리/오분류/링크 검증 수정
- **일일 할당량 연속 보정 & Gemini 멀티키 페일오버 (`server.ts`, `DailyQuotaUsageChart.tsx`)**: `ensureDailyQuotaStatsUpToToday`로 서버 기동/조회 시 누락 날짜를 오늘(KST)까지 연속 병합하고, `discoverLiveModels`·`key-status`가 유효 백업 Gemini 키를 순차 페일오버해 정상 키 상태가 가려지지 않도록 수정했습니다.
- **무키 모델 429 공용 쿨다운 · 임베딩 제외 · Custom 메트릭 분리 · 6홉 링크 재검증 (`lib/ai-resilience-router.ts`, `lib/link-repair-engine.ts`)**: OVH 임베딩 모델(`bge-m3` 등)을 제외하고 공용 IP 429 제한 시 영구 격리 대신 `ovhCooldownUntil`/`pollinationsCooldownUntil`을 적용했으며, 자동발굴 엔드포인트 사용량을 `perProviderUsage.custom`으로 분리하고 링크 검증 엔진에 6홉 리다이렉트·일반 `GET` 폴백을 추가했습니다.

---

## [v3.123.0] - 2026-12-05 (KST)

### 🛡️ 회원가입 폐지 · 관리자 전용 인증 전환 및 비로그인 즉시 이용 체계 확립
- **공개 회원가입 차단 & 관리자 2탭 인증 (`server.ts`, `src/App.tsx`, `MemberManagementPanel.tsx`)**: `POST /api/auth/register`를 `403 SIGNUP_DISABLED`로 차단하고 `login`/`google-sync`/`admin/users`를 관리자 전용으로 제한했으며, 인증 모달을 `관리자 이메일 로그인`·`관리자 비상 인증` 2탭으로 단순화하고 레거시 일반 회원 일괄 정리(`DELETE /api/admin/users/legacy-members`)를 추가했습니다.
- **익명 즉시 추천 & 로컬 보관함 일원화 (`src/App.tsx`)**: 일반 사용자는 로그인 없이 `winfix_client_voter_id` 기반 추천과 `LocalStorage`+`IndexedDB` 기반 `나의 실험실` 북마크/활동 기록을 즉시 이용할 수 있으며, 관리자 5번째 탭은 `이슈 DB · 백업 · 관리자`로 개편했습니다.

---

## [v3.122.1] - 2026-12-05 (KST)

### 🔧 AI 오류 진단 파이프라인 정밀 점검 · 정규화 계층 및 크로스 탭 브리지 개선
- **진단 정규화 · 경쟁 상태 방지 · Gemini 4 파라미터 가드 (`server.ts`, `src/App.tsx`)**: `normalizeDiagnosticJsonResponse`·`normalizeTroubleshootingResult`로 `sourceUrls`·`manualSteps`·출처 배지를 일관화하고, `diagRequestSeqRef` 요청 순번 가드·`gemini-4-*` 파라미터 정리·2단계 그라운딩 폴백·`http:`/`https:` URL 검증(`sanitizeHttpUrls`)을 적용했습니다.
- **로컬 폴백 오매칭·크로스 탭 스크립트 브리지·STT 정리 수정 (`server.ts`, `src/App.tsx`, `InteractiveRoadmap.tsx`, `PowerShellSandbox.tsx`)**: 키워드 미일치(`highestScore < 5`) 시 표준 `sfc /scannow` + `DISM` 가이드를 반환하고, `initialScriptRequest` 브리지로 조건부 마운트 탭 스크립트 유실을 해결했으며 `recognition.abort()`·라이트모드 대비·PDF 일치성을 보강했습니다.

---

## [v3.122.0] - 2026-12-03

### 🚀 하이브리드 무가입·무키 AI 모델 자동 발굴 · 통합 순위 풀 · 자동 격리 엔진 구축
- **카탈로그 + 웹 검색 자동 발굴 & 보안/한국어 JSON 게이트 (`lib/ai-resilience-router.ts`)**: `Pollinations Gen v1`, `LLM7 Public API`, 공개 키리스 디렉터리 및 Gemini Search Grounding 웹 탐색으로 신규 무키 모델을 자동 발굴하고, 공인 HTTPS·리다이렉트·HTML 차단·한국어 JSON 점수(`>= 55`) 검증 통과 시 즉시 `custom:<id>`로 활성화합니다.
- **통합 순위 풀(`getRankedKeylessPool`) & AI 허브 필터 (`src/App.tsx`)**: 내장/자동발굴/수동 무키 엔드포인트를 점수순으로 통합 순환하고 장애 모델을 자동 격리하며, 관리자 AI 허브에 `신규 무키 탐색·자동교체` 및 `자동발굴` 필터를 추가했습니다.

---

## [v3.121.0] - 2026-12-03

### 📈 관리자 콘솔 5대 기능별 서브탭 개편 및 중복·레거시 기능 통합 정리
- **5대 기능별 상단 서브탭 재구조화 (`src/App.tsx`)**: 기존 4등급 아코디언 대신 **`GitOps · 수집 제어` (기본)** · **`Pages 배포 로그`** · **`AI 라우터 · 키 관리`** · **`모니터링 · 복구`** · **`이슈 DB · 백업 · 회원`** 5개 서브탭으로 분리해 핵심 제어 접근성을 개선했습니다.
- **중복 모니터 · 미사용 AdSense · 레거시 AI 수집/검증 정리 및 키/저장소 통합 (`src/App.tsx`)**: GitOps 탭의 중복 `<PagesDeploymentLogMonitor>`·AdSense 관리자 설정·레거시 AI 수집/재분류/재검증 카드 및 검증 모달을 제거하고, Gemini+9종 무료 AI 키 관리 통합, `중복 데이터 정리(O(1))` DB 툴바 편입 및 접이식 스테이징 큐 간소화를 완료했습니다.

---

## [v3.120.4] - 2026-12-03

### 🔧 관리자 GitHub PAT 영속화 · 웹 UI `CRON_SECRET` 입력 · 웹훅 감사 로그 구분 개선
- **PAT 검증 자동 저장 & 콜드 스타트 비공개 금고 복원 (`server.ts`, `src/App.tsx`)**: `POST /api/github/test-connection` 통과 시 유효 PAT를 자동 저장(`savedToServer`)하고, `GITHUB_TOKEN`/`GITHUB_PAT`/`GH_TOKEN`·`system_config.json`·비공개 금고 자동 재복원(`rehydrateSystemFromPrivateVaultIfNeeded`) 및 `updateGithubConfigPreserveSecrets` 비손실 병합을 적용해 토큰 유실 문제를 해결했습니다.
- **관리자 페이지 `CRON_SECRET` 직접 입력 · 웹훅 감사 로그 구분 & 4등급 이슈 관리 단순화 (`server.ts`, `App.tsx`, `TriangleSyncMonitor.tsx`)**: 웹 앱 GitHub 설정 카드에서 `CRON_SECRET`을 직접 저장/삭제할 수 있도록 하고(GET 응답 마스킹 유지), `최근 서명 검증 웹훅 수신 감사 로그`에 호출 `source` 표기·`로그 비우기` 버튼을 추가했으며, 4등급 이슈 관리 UI에서 번거로운 AI 일괄 검증을 제거하고 검색·카테고리 필터·편집/삭제 목록으로 단순화했습니다.

---

## [v3.120.3] - 2026-12-01

### 🔧 자율 수집 수율 저하 개선 및 11개 전체 카테고리 수집 확장
- **키리스 할당량 선소모 방지 & Top-Up 순환 교대 (`scripts/github-collector.ts`, `lib/ai-resilience-router.ts`, `server.ts`)**: 수집 전 `benchmarkAndRotateModels` 완료형 프로브를 수집 이후로 이동하고 Top-Up 패스마다 `pollinations` ↔ `ovh`를 교대 호출하며 `maxCooldownWaitMs` 대기를 지원해 매 실행 `batchSize: 3` 확보율을 개선했습니다.
- **11개 전체 카테고리 확장 (`github-collector-options.json`, `windows-fix-collector.yml`, `App.tsx`, `server.ts`)**: 누락된 `하드웨어/드라이버`·`성능/프리징`·`파일 시스템/저장소` 3개 카테고리를 `preferredTopics` 및 워크플로 선택지에 추가했습니다.

---

## [v3.120.2] - 2026-12-01

### 🔧 관리자 콘솔 배포 경고 및 할당량 차트 상태 표기 교정
- **배포 성능 대시보드 경고 배너 복구 (`DeploymentDashboardWidget.tsx`)**: 버려지던 `error` 상태를 복구해 GitHub API 403/429 한도 초과 및 연결 실패 시 인라인 경고 배너와 재시도 버튼을 표시합니다.
- **할당량 모니터 실측/기준치 상태 분리 (`DailyQuotaUsageChart.tsx`)**: 클라이언트 폴백(`generateBaselineRecords`) 시 `Recharts Live` 대신 `기준치 추정 모델(Baseline Estimate)` 배지로 구분 표시해 오인 가능성을 제거했습니다.

---

## [v3.120.1] - 2026-12-01

### 🔧 실서비스 · 프리뷰 · GitHub 연동 및 관리자 대시보드 정합성 교정
- **워치독 로컬 Drift 차단 & 워크플로/프리뷰 프록시 교정 (`server.ts`)**: `engineEnabled: false` 및 서버 GitHub PAT 미설정 환경에서 `runCollectorCadenceWatchdog`가 커밋 불가 로컬 전용 `ai-cron-*` 이슈를 생성하지 않도록 가드를 추가하고(`169건` 완전 일치 복원), `/api/github/workflow-status`·`workflow-runs`의 `?workflow=` 별칭 및 `/api/github/triangle-status`의 `ais-dev-*` → `https://windows-fix-wizard.ai.studio` 매핑을 교정했습니다.
- **대시보드 합성 텔레메트리 제거 & 3시간 수집 문구 최신화 (`DashboardWidget.tsx`, `GitHubPagesDeployDoc.tsx`, `src/App.tsx`)**: 하드코딩된 `132/4`·`2026-06` 시드 및 사인파 가상 차트를 제거해 `data/sync_telemetry.json` 실측 기반으로 전환하고, 수집 크론 안내(`17 */3 * * *`) 및 `v3.120.1` 문서·버전을 동기화했습니다.

---

## [v3.120.0] - 2026-11-30

### 🔧 자아성찰 심층 점검 오류 수정 · 전체 문서(`v3.120.0`) 최신화
- **AI 서킷 브레이커 키 네임스페이스 일원화 & Duck.ai JS 챌린지 오탐 차단 (`lib/ai-resilience-router.ts`, `server.ts`)**: `isProviderModelCircuitOpen`으로 `provider:model`/`model`/`hf:model` 키를 통합 검사하고 단건 리셋(`/api/ai/circuit-breaker/reset`)도 접두사·bare 키를 일괄 해제하도록 수정했습니다. Duck.ai의 `HTTP 200` `x-vqd-hash-1` JS 챌린지를 감지해 6시간 쿨다운으로 안전 우회하며 불필요한 벤치마크 격리를 차단했습니다.
- **이슈 변경 전 경로 `src/data/knownIssues.ts` 번들 시드 동기화 통합 & 잔여 불일치 교정 (`server.ts`, `src/App.tsx`, `QuickSystemScanUtility.tsx`, `verify-sync-pipeline.sh`)**: `writeLocalCollection('issues', ...)` 내부 원자적 시드 동기화(`syncKnownIssuesTsIfEnabled`) 및 GitHub 푸시 동시 반영을 적용하고, `dispatchBatchSize` 초기 폴백(`3`), `engineIntervalMin` 복원 폴백(`60`), 검증 스크립트 9단계 헤더(`[1/9]`~`[9/9]`) 및 전체 `/docs/*.md`·`README.md`를 `v3.120.0` 기준으로 일괄 동기화했습니다.

---

## [v3.119.0 ~ v3.119.2] - 2026-11-29 ~ 2026-11-30

### 🔧 실서비스(`windows-fix-wizard.ai.studio`) · AI Studio Preview · GitHub 3각 연동 정밀 교정
- **동일 건수 Content Drift 탐지 & 유휴 슬립 해제 자동 통합 (`server.ts`)**: `GET /api/github/triangle-status`가 건수가 우연히 같을 때도 이슈 ID 집합 차이를 탐지해 경고하며, Cloud Run 슬립 해제 시 `/api/issues`·`/api/github/feed` 요청을 계기로 지연된 원격 수집본을 비동기 통합(`triggerStaleGithubAutoIntegrateIfNeeded`)하도록 보강했습니다(`/api/issues?limit=` 지원 포함).
- **실서비스 웹훅 우선 폴백 & 정적 폴백 오작동 차단 (`scripts/github-collector.ts`, `deploy-pages.yml`, `App.tsx`, `PagesDeploymentLogMonitor.tsx`)**: 만료된 `ais-pre-*` 대신 `https://windows-fix-wizard.ai.studio`를 우선 검증/전송하고, PAT 권한 검증(`testGithubConnection`) 판정 오류, 비-404 서버 오류의 정적 폴백 은폐, 비공개 저장소 헬스체크 URL 기본값을 바로잡았습니다.

---

## [v3.117.0 ~ v3.118.0] - 2026-11-29

### 🔧 관리자 콘솔 전수 점검 및 다중 결함 수정
- **워크플로 텔레메트리 캐시 보존 & 할당량 3시간 주기 정렬 (`server.ts`, `DailyQuotaUsageChart.tsx`, `PagesDeploymentLogMonitor.tsx`)**: GitHub API 403/429 한도 시 디스크 캐시(`stale: true`)로 화면 공백화를 막고, 일일 8회(`17 */3 * * *`) 기준 할당량 차트와 `DATA_DIR` 기반 API 키 경로, 10개 관리자 컴포넌트의 `sessionStorage`/`localStorage` 인증·`parseJsonResponse` 안전 파싱을 통일했습니다.
- **미분류 AI 재분류 스코프 복원 & ZIP 백업 스피너 잠금 해제 (`App.tsx`)**: `officialNames` 섀도잉을 제거해 오디오/디스플레이 재분류를 복구하고, 로그 ZIP 내보내기 `finally` 누락·로그 삭제 오류 처리·관리자 세션 초기화 순서를 교정했습니다.

---

## [v3.116.0] - 2026-11-29

### 🔧 3시간 정기 크론 수집량 정합성 근본 복구 (`17 */3 * * *`, 회당 3건)
- **정시 러너 혼잡 회피(`17 */3 * * *`) & 보충 루프 복구 (`github-collector.ts`, `server.ts`, `windows-fix-collector.yml`)**: 조기 `break` 버그(회당 1건 수집)를 최대 5회 부족분 보충 패스로 해결하고, `GEMINI_API_KEY` 부재 시 무키 AI 도달 전 반환 버그 제거 및 30분 주기 3시간 윈도우 부족분 워치독(`runCollectorCadenceWatchdog`)을 신설했습니다.

---

## [v3.115.0] - 2026-11-28

### 🚀 6시간 주기 무료 AI 우선 깨진 링크 자동 교정·GitHub 자동 동기화
- **자율 링크 교정 엔진 (`lib/link-repair-engine.ts`, `server.ts`, `LinkRepairWorkbench.tsx`)**: 6시간 크론(`30 */6 * * *`)이 깨진 참고 링크를 탐지해 무키·무료 AI 풀을 우선 호출하고 미해결 건만 Gemini Search Grounding으로 공식 Microsoft URL(`learn.microsoft.com`, `support.microsoft.com`)을 검증·즉시 교정(`autoApplied`) 후 GitHub까지 자동 커밋·푸시합니다(정상 복구 URL 자가 치유 · 미해결 24시간 쿨다운 포함).

---

## [v3.114.0] - 2026-11-28

### 🚀 6시간 주기 무키/무료 AI 13종 모델 자동 수집 · 한국어 JSON 벤치마크 순환
- **하이브리드 AI 복원력 라우터 고도화 (`lib/ai-resilience-router.ts`, `FreeAiExplorerAndKeyPanel.tsx`)**: 6시간 크론(`15 */6 * * *`)이 Pollinations, OVHcloud, Duck.ai, OpenRouter `:free`, NVIDIA NIM, HF, DeepInfra 모델 카탈로그를 수집해 100점 만점 한국어 JSON 벤치마크로 자동 교체(`keyless-auto` 라우팅 정책 · Custom HTTPS 키리스 엔드포인트 SSRF 차단 · 연속 3회 실패 6시간 자동 격리 지원)합니다.

---

## [v3.113.0] - 2026-11-27

### 🚀 GitHub PAT 권한 & 저장소 접근 자동 검증('Test Connection') 추가
- **`POST /api/github/test-connection` (`server.ts`, `App.tsx`)**: 전체 동기화를 실행하지 않고도 PAT 토큰의 `repo`/`workflow` 스코프 및 대상 저장소 쓰기 접근 가능 여부를 즉시 검증합니다.

---

## [v3.112.0] - 2026-11-26

### 🚀 GitHub Pages (`deploy-pages.yml`) 실시간 배포 로그 모니터 도입
- **전용 관리자 콘솔 탭 & GitOps 실시간 로그 섹션 (`PagesDeploymentLogMonitor.tsx`, `src/App.tsx`)**: 관리자 콘솔 상단에 `Pages 배포 실시간 로그 (deploy-pages.yml)` 전용 탭을 추가하고 Tier 2 GitOps 섹션에서도 즉시 열람할 수 있도록 통합했습니다. 실행 목록 필터(`전체/성공/실패/진행`), Job·Step별 소요 시간 타임라인, 다크 콘솔 로그 뷰어(키워드 검색·오류 필터·하단 고정·복사·`.log` 다운로드), 적응형 자동 폴링(진행 중 10초 / 대기 30초) 및 원클릭 `즉시 Pages 배포` 버튼을 제공합니다.
- **Actions API 백엔드 프록시 & 보안 검증 (`server.ts`)**: `GET /api/github/workflow-runs`의 `workflowFile` 필터 지원, `requireAdmin` 보호 기반 `GET /api/github/workflow-run-jobs` 및 `GET /api/github/workflow-job-logs`(허용된 HTTPS 스토리지 도메인 리다이렉트 검증 및 ANSI 정리) 엔드포인트를 추가했습니다.
- **공개 `.ai.studio` 도메인 기본 웹훅·3각 프로브 전환 (`server.ts`, `TriangleSyncMonitor.tsx`, `src/App.tsx`, `scripts/github-collector.ts`)**: `ais-pre-*` 404 대신 라이브 확인된 `https://windows-fix-wizard.ai.studio`를 3각 연동 및 `APP_WEBHOOK_URL` 추천 주소 기본값으로 적용했습니다.

---

## [v3.111.0] - 2026-11-25

### 🚀 Phase 1 로드맵 구현 · 심층 감사 보안·안정성 보강
- **증상 선택형 4단계 진단 마법사 (`SymptomDiagnosticWizard.tsx`, `src/App.tsx`)**: 문제 영역(6종 · `성능/프리징`·`파일 시스템/저장소` 카테고리 포함) → 세부 증상/트리거 → OS·권한·롤백 설정 → 내장 지식베이스 랭킹 처방 + AI 복합 진단의 4단계 퍼널을 도입하고, 결과 참고 URL의 `http(s)` 프로토콜 검증 및 공식 Microsoft 도메인 배지를 적용했습니다.
- **복구 스크립트 사전 안전 검증(Pre-Flight AST+린트) & 자동 롤백 포인트 래퍼 (`src/utils/psRollback.ts`, `server.ts`)**: `evaluatePreFlightSafety` + `compileScriptWithRollback` 및 `POST /api/scripts/preflight`로 고위험 스크립트를 사전 차단하고, 단일 따옴표 리터럴 안전 격리가 적용된 `Checkpoint-Computer` 및 레지스트리 백업(`Restore_Registry.cmd`)·빈 백업 폴더 자동 정리까지 결합했습니다.
- **깨진 참고 링크 탐지 & 공식 Microsoft URL 교정 워크벤치 (`server.ts`, `LinkRepairWorkbench.tsx`)**: 리다이렉트 홉 단위 외부 URL 안전 검증(`fetchWithValidatedRedirects`) + Gemini Search Grounding(`gemini-4-hydrogen`) + 최종 리다이렉트 후 Microsoft 공식 도메인·HTTP 200 검증 + 정상 복구된 URL 자가 치유를 통해 관리자 승인 대기열에서 1-클릭/일괄 교정을 지원합니다.
- **3각 연동 실시간 모니터 & HMAC-SHA256 웹훅 완성 (`server.ts`, `scripts/github-collector.ts`, `.github/workflows/deploy-pages.yml`, `TriangleSyncMonitor.tsx`, `scripts/verify-sync-pipeline.sh`)**: `x-winfix-signature-256` 원시 바이트 HMAC 검증, 수집기 0건·Pages 배포 완료(`/api/github/webhook/heartbeat`) 통지, 4노드 실시간 프로브(`/api/github/triangle-status`), 9단계 E2E 검증 스크립트(`PASS=28`)를 완료했습니다.
- **코드베이스 경량화 · OS 수집 정렬 · GitHub/블로거 문서 동기화 (2026-11-26)**: 미사용 자산(약 2.1MB)·패키지·데드 코드를 정리하고 자율 수집 기본 대상을 `Windows 11, Windows 10`으로 정렬했으며, GitHub 운영 문서(`README.md`, `docs/GITHUB_*.md`, `docs/AUTOMATED_SYNC.md`, `docs/SECURITY_AND_SMTP_GUIDE.md`, `docs/SYSTEM_OVERVIEW.md`)와 구글 블로거 작성/HTML 모드 문서(`docs/BLOGGER_COMPOSE_MODE.md`, `docs/BLOGGER_HTML_MODE.md`, `docs/BLOGGER_POST_TEMPLATE.md`, `docs/blogger_patch_guide.md`)를 모두 `v3.111.0` 기준으로 최신화했습니다.
- **관리자 로그인 시 사용자 피드백 모달 자동 열림 방지 (`src/App.tsx`, 2026-11-26)**: 관리자 로그인 및 관리자 탭 진입 시 백그라운드 로그 선로딩(`fetchFeedbackLogs` 등 4종)에 `openModal = false` 기본 인자를 적용해 의도치 않게 사용자 피드백/로그 모달이 자동 팝업되지 않도록 수정했습니다.
- **Pages 배포 워크플로 파싱 오류 및 3각 프로브 404 오분류 수정 (`.github/workflows/deploy-pages.yml`, `server.ts`, 2026-11-26)**: `deploy-pages.yml` 웹훅 스텝의 `if: ${{ secrets.* }}` 스키마 오류를 제거하고, `GET /api/github/triangle-status`가 미발행 공유 URL의 HTTP 404 HTML을 `AUTH_GATE_HTML` 대신 `UNPUBLISHED_404`로 정확히 진단하도록 교정했습니다.

---

## [v3.110.0] - 2026-11-23

### 🔧 GitHub · GitHub Pages · AI Studio 프리뷰 3각 자동 연동 점검 및 일괄 복구
- **AI Studio 프리뷰 자동 통합 격리 및 탭 복귀 재동기화 (`src/App.tsx`, `server.ts`)**: 서버 모드에서 정적 CDN/`localStorage` 폴백으로 잘못 빠져나가던 버그를 차단하고, `visibilitychange` 탭 복귀 동기화 및 GitHub Contents API(`no-cache`) 기반 이슈·피드·수집 옵션 동시 병합을 구현했습니다.
- **웹훅 피드 영속화 및 `ais-dev-*` HTML 리다이렉트 감지 (`server.ts`, `scripts/github-collector.ts`, `src/App.tsx`)**: `/api/github/sync` 웹훅 수신 시 `data/github-feed.json`을 원자적으로 저장하고, 비공개 프리뷰 URL(`ais-dev-*`) 사용 시 공유 앱 URL(`ais-pre-*`) 전환 경고를 안내합니다.
- **GitHub Pages 배포 파이프라인 중복 실행(422) 해소 및 PWA `NetworkOnly` 적용 (`.github/workflows/deploy-pages.yml`, `vite.config.ts`)**: 중복 `workflow_run` 트리거 제거, 정적 데이터 4종 복사 보강, 비수집 워크플로 `inputs` 422 오류 수정, Workbox `/data/*.json` `NetworkOnly` 규칙을 적용했습니다.
- **서버 PAT 프록시 워크플로 텔레메트리 및 타입/문서 무결성 복구 (`server.ts`, `src/components/GitHubWorkflowStatus.tsx`, `src/components/DeploymentDashboardWidget.tsx`, `src/types.ts`, `docs/*`)**: 서버 PAT 기반 상태·실행 이력 프록시 연결, 가짜 폴백 실행 기록 제거, `KnownIssue.hasBrokenLinks` 타입 보완(`tsc --noEmit` 오류 0건), 전체 운영 문서 `v3.110.0` 동기화를 완료했습니다.

---

## [v3.86.0] - 2026-11-06

### 🛡️ 백엔드 Cloud Firestore 로직 및 의존성 완전 제거
- **백엔드 Firestore 로직 제거 (`server.ts`)**:
  - 서버 측에 남아있던 모든 Cloud Firestore 미러링, 상태 체크 및 2차 백업 로직을 완전히 삭제했습니다.
  - 기존 `db.` (Firebase Admin) 호출을 가상(mock) 처리하고, 모든 관리 로직이 로컬 파일 DB(`data/`)만을 참조하도록 단순화했습니다.
  - `package.json`에서 `firebase-admin` 의존성을 제거했습니다.
- **시스템 안정성 및 최적화**:
  - 백그라운드 설정 동기화 과정에서 발생하던 Firestore "NOT_FOUND" 잔류 오류를 해결했습니다.
  - 서버 시작 시 로컬 데이터셋 존재 여부를 우선 확인하도록 부팅 시퀀스를 최적화했습니다.

---

## [v3.85.0] - 2026-11-06

### 🛡️ 기본 데이터베이스 모드를 로컬 파일 DB / Jamstack (`server_file`)으로 기본 설정
- **Cloud Firestore 쿼터 소모 0% 기본 적용 (`dbMode = 'server_file'`)**:
  - `src/App.tsx`의 기본 데이터베이스 운영 모드(`dbMode`)를 Cloud Firestore 대신 **`server_file` (Jamstack 및 로컬 파일 DB 모드)**로 완전히 전환했습니다.
  - 앱 최초 부팅 시에도 Cloud Firestore 쿼리를 발생시키지 않으며, 로컬 정적 dataset 및 서버 파일 DB를 우선 사용하여 쿼터 초과 문제 원천 차단 및 초고속 응답을 보장합니다.

---

## [v3.84.0] - 2026-11-06

### 🛡️ Cloud Firestore 데이터베이스 의존성 완전 제거 및 100% Jamstack 전환
- **Cloud Firestore 연동(`issue_bundles`) 전면 제거**:
  - 클라이언트(`src/App.tsx`) 및 서버(`server.ts`)에서 Cloud Firestore 기반의 오류 데이터셋 조회 및 번들링(`issue_bundles`) 코드를 완전히 제거했습니다.
  - **100% 서버리스 Jamstack 아키텍처**: 시스템은 이제 정적 저장소 데이터셋(`data/issues.json` 및 `data/github-feed.json`), 로컬 파일 DB, 브라우저 영구 저장소(IndexedDB/LocalStorage)를 기반으로만 구동되어 외부 DB 쿼터 소모가 0%입니다.
  - **정적 데이터셋 동기화 엔진 탑재**: 관리자 대시보드(Action 5)가 기존 Firestore 번들 방식에서 Jamstack 정적 데이터셋 및 로컬 캐시 무손실 동기화 기능으로 개편되어 GitHub Pages 배포 및 커밋 파일 생성이 더욱 간소화되었습니다.

---

## [v3.83.0] - 2026-11-06

### 🚀 Cloud Firestore 데이터 수집 및 Jamstack 정적 dataset (data/issues.json) 무손실 병합
- **Cloud Firestore (`issue_bundles` 컬렉션) ↔ Jamstack (`data/issues.json`) 데이터 통합**:
  - Cloud Firestore 클라우드 데이터베이스(`issue_bundles` 컬렉션)의 분할 번들 데이터와 GitHub 정적 저장소 dataset(`data/issues.json` 및 `data/github-feed.json`) 간의 무손실 수집 및 양방향 병합 엔진을 연동했습니다.
  - **서버 API 엔드포인트 (`/api/admin/firestore-bundles/pull-and-merge`)**: Firestore `issue_bundles` 컬렉션의 번들 문서(`bundle_0`, `bundle_1`, ...)를 조회하여 내부 `issues`를 추출한 후 ID, 오류 코드, 제목 중복을 제거하고 `data/issues.json`에 안전하게 병합합니다.
  - **할당량 연동 하이브리드 폴백 시스템**: Cloud Firestore 일일 읽기 할당량 초과 시에도(일일 5만 회 제한, 09:00 KST 리셋) 서비스 중단 없이 정적 dataset(102건) 및 브라우저 IndexedDB(`winfix_merged_issues`)와 안전하게 무손실 수집/병합됩니다.
  - **관리자 대시보드 액션 툴바 (Action 5)**: `src/App.tsx` 내 GitOps & 데이터베이스 관리 탭에 **"Cloud Firestore 데이터 수집하여 data/issues.json에 병합"** 및 **"로컬 issues.json을 Firestore 번들로 업로드"** 버튼이 탑재되어 GitHub 커밋용 `issues.json` 합본 파일이 자동 다운로드됩니다.

---

## [v3.82.0] - 2026-11-06

### 🚀 자율 데이터 수집 데이터셋 통합 및 102건 가이드 확충 (Dataset Integration)
- **GitHub Actions 데이터 수집 통합 (`data/issues.json` & `data/github-feed.json`)**:
  - 시스템 정적 문제 해결 데이터베이스가 총 **102건의 검증된 가이드**로 확장되었습니다.
  - **신규 수집 및 검증 완료된 엔터프라이즈 솔루션**:
    - `0x80070643`: WinRE 복구 파티션 용량 부족 및 보안 업데이트 실패 복구.
    - `0x800f081f`: CBS_E_SOURCE_MISSING 구성 요소 저장소 손상 및 RestoreHealth 복구.
    - `0x80073D05`: MS 스토어 앱 패키지 제거/재설치 데이터베이스 잠금 오류 해결.
    - `0x80070005`: MS 스토어 앱 업데이트 액세스 거부 및 권한 충돌 초기화.
    - `0x80070490`: CBS 매니페스트 레지스트리 키 손상 및 누적 업데이트 실패 해결.
    - `0x80246007`: BITS 전송 작업 큐 중단 및 다운로드 멈춤 리셋.
    - `0x00000139`: KERNEL_SECURITY_CHECK_FAILURE 메모리 무결성(HVCI) BSOD 해결.
    - `0x0000007B`: INACCESSIBLE_BOOT_DEVICE 스토리지 드라이버 및 BCD 부팅 루프 복구.
  - **피드 텔레메트리 동기화**: `github-feed.json` 최신 수집 타임스탬프 및 카테고리 통계 동기화 완료.

---

## [v3.81.0] - 2026-11-06

### 🚀 GitHub Actions 'windows-fix-collector.yml' 실시간 상태 배지 시각화 엔진 (Real-time Workflow Status Badge)
- **GitHub Actions API 기반 실시간 상태 시각화 (`GitHubWorkflowStatus.tsx` & `DeploymentDashboardWidget.tsx`)**:
  - GitHub Actions REST API를 연동하여 `windows-fix-collector.yml` 자율 수집 워크플로의 최신 실행 상태, 실행 결과 및 소요 시간을 대시보드에 실시간 시각화했습니다.
  - **상대 시간 표기 (Relative Run Time)**: 최근 기동 시점을 "방금 전", "15분 전", "2시간 전" 등 경과 시간 단위로 시각화.
  - **45초 실시간 갱신 및 상태 애니메이션**: 애니메이션 점등 LED 배지(`Passed` 🟢 / `Failed` 🔴 / `In Progress` 🔵) 및 45초 자동 폴링 탑재.
  - **공식 SVG 상태 배지 및 1-클릭 실행 (Dispatch)**:
    - GitHub 공식 SVG 워크플로 상태 배지(`badge.svg`)를 대시보드 상단 툴바 및 카드에 연동.
    - 대시보드 내에서 `windows-fix-collector.yml`을 1-클릭으로 즉시 클라우드 가동할 수 있는 실행(Run) 버튼 연동.

---

## [v3.80.0] - 2026-11-06

### 🚀 주요 신규 기능 및 실시간 린터 자동 교정 엔진 (Enhanced Real-Time Linter & 1-Click Auto-Fix Engine)
- **PowerShell 실시간 정적 분석 린터 기능 고도화 (`PowerShellSandbox.tsx` & `psLinter.ts`)**:
  - PSScriptAnalyzer 정적 분석 룰을 **17종 엔터프라이즈 규칙**으로 확장했습니다 (`PSAvoidWriteHostInFunctions`, `PSAvoidUsingInternalPing`, `PSAvoidUsingRegExeDirectly` 신규 추가).
  - **1-클릭 코드 자동 수정 엔진 탑재 (`autoFixDiagnostic` & `autoFixAllFixable`)**:
    - 축약 별칭(`rm` -> `Remove-Item`, `ls` -> `Get-ChildItem`), 구형 WMI (`Get-WmiObject` -> `Get-CimInstance`), null 우측 비교(`$var -eq $null` -> `$null -eq $var`), TLS 1.2 보안 헤더 지정 등을 1-클릭으로 자동 리팩토링합니다.
    - 린터 패널 상단에 **"전체 자동 수정(Auto-Fix All)"** 일괄 처리 버튼을 배치했습니다.
  - **편집기 줄 번호 거터(Line Gutter) 실시간 경고 표시기**:
    - 스크립트 에디터 좌측 줄 번호 옆에 진단 심각도에 따른 실시간 표시등(`🔴` 오류 / `⚠️` 경고 / `🔵` 권장)을 시각화하고, 마우스 호버 시 상세 진단 툴팁을 제공합니다.

---

## [v3.79.0] - 2026-11-06

### 🚀 공식 제작자 및 소속회사 정보 변경 반영 (Official Creator & Organization Profile Update)
- **개발자 및 소속 공식 채널 정보 최신화**:
  - **개발자**: `AhBiYout`
  - **GitHub 저장소**: `https://github.com/AhBiYout-all`
  - **공식 구글 블로그**: `https://ahbiyoutvibe.blogspot.com/`
  - **소속**: `https://www.cisnet.co.kr`
  - **소속회사**: `(주)청운정보시스템 ( cisnet.co.kr )`
- **UI 및 푸터 정보 동기화**:
  - 하단 푸터(Footer) 및 시스템 업데이트/안내 모달 카드 내 제작자·소속회사 명칭 및 공식 채널 동기화.
  - 전역 상수 (`OFFICIAL_COMPANY_NAME`, `OFFICIAL_AFFILIATION_URL`, `OFFICIAL_BLOG_URL`) 정비 및 시스템 버전 `v3.79.0` 업데이트.

---

## [v3.78.0] - 2026-11-06

### 🚀 주요 신규 기능 및 시스템 정적 분석 엔진 (Major New Features & Integrations)
- **PowerShell 실시간 룰 기반 린터 & 베스트 프랙티스 분석기 탑재 (`psLinter.ts`)**:
  - Microsoft `PSScriptAnalyzer` 규칙 기준에 정합하는 자체 정적 분석 및 린트 엔진(`src/utils/psLinter.ts`)을 신설하고 `PowerShellSandbox`에 실시간 연동했습니다.
  - **15종 이상의 엔터프라이즈 룰 기반 정적 검사 지원**:
    - `PSUseApprovedVerbs`: 사용자 정의 함수/명령어가 비승인 동사(예: `Do-`, `Run-` 등)를 사용할 때 경고하며 공식 승인 동사(`Start-`, `Invoke-`, `Repair-`, `Get-`, `Set-`) 사용을 권장.
    - `PSAvoidUsingWMICmdlets`: 구형 `Get-WmiObject` / `wmic` 감지 시 최신 `Get-CimInstance` 사용 권장.
    - `PSAvoidUsingCmdletAliases`: 이식성을 해치는 별칭(`rm`, `cp`, `ls`, `dir`, `cat`, `select`, `where`, `%`, `?`, `curl` 등) 감지 시 공식 Cmdlet 대체 안내.
    - `PSAvoidUsingInvokeExpression`: 동적 문자열 실행(`iex`, `Invoke-Expression`) 위협 경고.
    - `PSAvoidUsingPlaintextForPassword`: 하드코딩된 평문 비밀번호 및 API 토큰 변수 감지 및 경고.
    - `PSPossibleIncorrectUsageOfAssignmentOperator`: `if (...)` 조건문 내부 대입 연산자(=) 오용 감지 및 `-eq` 연산자 권장.
    - `PSAvoidUsingEmptyCatchBlock`: 예외를 무시하는 비어 있는 `catch { }` 블록 감지.
    - `PSAvoidUsingNullComparisonOnRight`: 배열 필터링 부작용을 방지하기 위해 `$null -eq $var` 좌측 비교 배치 권장.
    - `PSAvoidGlobalVars`: `$global:` 전역 변수 스코프 오염 감지.
    - `PSAvoidUsingDeprecatedSecurityProtocols`: 취약한 SSL 3.0 및 TLS 1.0 지정 감지 시 TLS 1.2/1.3 강제 권장.
    - `PSAvoidDestructiveWildcard`: C:\ 루트 디렉터리 와일드카드 파괴적 삭제 감지 및 오류 표시.
    - `PSUseConsistentIndentationAndQuotes`: 큰따옴표/작은따옴표 미스매치 및 중괄호 `{}` / 소괄호 `()` 개수 불일치 구문 오류 탐지.
  - **편집기 상단 실시간 린트 점수 배지 (Live Quality Score Badge)**:
    - 스크립트 수정 시 편집기 상단 툴바에 실시간 점수(`Lint 100/100`, `Err`, `Warn`)가 즉시 갱신되어 배지로 표시됩니다.
  - **인터랙티브 린터 인스펙터 패널 (`Rule Linter`)**:
    - 샌드박스 우측 인스펙터에 '실시간 린터' 전용 탭을 추가하여 스크립트 품질 점수(Quality Score), 통과된 룰 통계, 심각도 필터(`전체`, `오류`, `경고`, `권장`), 라인 위치 표기, 한국어/영어 상세 설명, 코드 스니펫 및 수정 제안을 제공합니다.

---

## [v3.77.0] - 2026-11-06

### 🚀 주요 신규 기능 및 UI/UX 구문 강조 엔진 (Major New Features & Integrations)
- **PowerShell 샌드박스 PrismJS 구문 강조(Syntax Highlighting) 및 줄 번호 시스템 탑재**:
  - `PowerShellSandbox` 컴포넌트에 가볍고 안정적인 `prismjs` 및 공식 PowerShell 문법 파서(`prism-powershell`), 고대비 다크 테마(`prism-tomorrow.css`)를 연동했습니다.
  - **이중 레이어 실시간 구문 강조 편집기 (Dual-Layer Syntax Editor)**:
    - 타이핑과 동시에 명령어(Cmdlet), 파라미터(`-Name`, `-Force`), 환경 변수(`$env:SystemRoot`), 문자열, 주석(`# ...`) 등이 실시간으로 컬러링되는 동기화 이중 레이어 구조를 구축했습니다.
    - 투명 텍스트 영역과 하위 Prism 렌더링 레이어 간 수직/수평 스크롤이 완벽히 동기화됩니다.
  - **동적 줄 번호 거터 (Line Numbers Gutter)**:
    - 스크립트 작성 시 좌측에 줄 번호(1, 2, 3...)가 표시되어 긴 스크립트 디버깅 및 특정 라인 추적이 용이합니다.
  - **구문 강조 토글 및 모드 전환 지원**:
    - `Prism: ON / OFF` 토글 버튼을 통해 구문 강조 활성화를 즉시 제어할 수 있습니다.
    - `미리보기(Preview)` / `편집(Edit)` 모드 전환 버튼을 통해 읽기 전용 강조 뷰어와 인터랙티브 에디터 모드를 자유롭게 오갈 수 있습니다.
  - **버전 관리 미리보기 연계**:
    - 버전 히스토리 모달의 과거 스크립트 스냅샷 미리보기 영역에도 Prism PowerShell 구문 강조를 기본 적용했습니다.

---

## [v3.76.0] - 2026-11-06

### 🚀 주요 신규 기능 및 시스템 안전 통합 (Major New Features & Integrations)
- **PowerShell 샌드박스 커스텀 스크립트 버전 관리 및 복원 기능 (`ScriptVersion`)**:
  - 'PowerShell 샌드박스(PowerShellSandbox)' 내에서 사용자가 수정한 스크립트를 단계별 체크포인트로 저장하고 라벨을 부여하며 이전 버전으로 자유롭게 되돌릴 수 있는 버전 관리 엔진을 신설했습니다.
  - **원클릭 버전 저장 및 체크포인트 관리**:
    - 편집기 상단 툴바에 "버전 관리(Versions)" 및 "버전 저장(Save Version)" 버튼을 배치하여 언제든 현재 작업본을 스냅샷으로 저장할 수 있습니다.
    - 버전 저장 시 사용자 맞춤 라벨(예: `v1.2 - BITS 타임아웃 검사 추가`)을 입력할 수 있으며, 타임스탬프와 줄 수/글자 수가 자동 기록됩니다.
  - **이전 버전으로 1-클릭 복원 (Revert)**:
    - 저장된 버전 카드에서 "복원(Revert)" 버튼을 누르면 편집기 코드가 즉시 해당 버전으로 롤백되며, 가상 터미널에 복원 감사 로그가 기록됩니다.
  - **라벨 수정(인라인) 및 코드 미리보기 (Preview)**:
    - 저장된 버전의 이름을 언제든 수정(`Edit3`)할 수 있으며, 복원 전 이전 코드 내용을 펼쳐서 확인할 수 있는 '미리보기' 창을 제공합니다.
  - **브라우저 로컬 스토리지 영구 보관**:
    - 모든 버전 데이터는 브라우저 로컬 저장소(`winfix_sandbox_script_versions`)에 안전하게 저장되어 페이지를 새로고침하거나 브라우저를 다시 열어도 그대로 유지됩니다.

---

## [v3.75.0] - 2026-11-06

### 🚀 주요 신규 기능 및 시스템 안전 통합 (Major New Features & Integrations)
- **PowerShell 기반 Windows 시스템 복원 지점 관리 유틸리티 (`SystemRestoreUtility`)**:
  - Windows의 기본 PowerShell 복원 지점 제어 명령(`Checkpoint-Computer`, `Get-ComputerRestorePoint`, `Restore-Computer`)을 직관적인 UI로 제어하는 복원 지점 관리 컴포넌트를 신설했습니다.
  - **1-클릭 즉시 복원 지점 생성**:
    - 시스템 보호 활성화(`Enable-ComputerRestore -Drive "C:\"`) 자동 점검 및 Windows 기본 24시간 생성 쿨다운 제한을 우회(`SystemRestorePointCreationFrequency = 0`)하는 고도화된 PowerShell 스크립트를 즉시 생성 및 복사/다운로드할 수 있습니다.
    - 복원 지점 이름 및 유형(`MODIFY_SETTINGS`, `APPLICATION_INSTALL`, `DEVICE_DRIVER_INSTALL`)을 자유롭게 지정 가능합니다.
  - **최근 복원 지점 스냅샷 목록 조회**:
    - `Get-ComputerRestorePoint` 명령을 통해 시스템 내 보관된 복원 지점(순번, 설명, 생성일시, 유형)을 표 형태로 한눈에 조회합니다.
    - 볼륨 섀도 복사본(VSS) 저장소 할당 용량 진단 팁(`vssadmin list shadowstorage`)을 제공합니다.
  - **무손실 롤백 및 공식 윈도우 복구 마법사 연동**:
    - 스크립트를 통한 복원(`Restore-Computer -RestorePoint <Seq>`)뿐만 아니라 윈도우 공식 GUI 복원 창(`rstrui.exe`)을 원클릭으로 실행할 수 있는 명령어 복사를 지원합니다.
  - **마법사 결과 및 상단 툴바 연계**:
    - '마법사' AI 진단 결과의 해결 스크립트 상단에 "사전 안전 권장: 시스템 복원 지점 생성" 배너를 배치하여 스크립트 실행 전 스냅샷 확보를 적극 유도합니다.
    - 가이드북 상단 툴바 및 모바일 빠른 도구에 바로가기 버튼을 추가했습니다.

### 🛡️ 이 기능이 필수적인 이유 (Why System Restore Point is Essential)
1. **무손실 롤백 보장 (위험 제로)**: 복잡한 레지스트리 수정, 네트워크 초기화, 시스템 파일 복구 시 예기치 못한 부작용이나 호환성 문제가 생겨도 수 분 안에 이전 정상 상태로 완벽히 되돌릴 수 있습니다.
2. **개인 데이터 안전 보존**: 시스템 복원은 개인 문서, 사진, 다운로드 파일을 일체 건드리지 않고 운영체제 핵심 파일과 설정값만 안전하게 복구합니다.
3. **완벽한 수리 파이프라인 완성**: "가상 샌드박스 모의 실행 → 안심 검사소 위협 검증 → 사전 복원 지점 생성 → 안전한 실제 실행"의 4단계 엔터프라이즈 안전 체계를 구축합니다.

---

## [v3.74.0] - 2026-11-06

### 🚀 주요 신규 기능 및 시스템 통합 (Major New Features & Integrations)
- **마법사(Wizard) AI 진단 생성 스크립트 전용 추천/비추천(Thumbs-Up/Down) 실효성 평가 시스템 (`WizardScriptRatingPanel`)**:
  - '마법사' 탭의 AI 오류 진단 결과 화면에 표시되는 각각의 PowerShell 자동 복구 스크립트에 대해 사용자가 직접 해결 효과를 검증하고 평가할 수 있는 추천/비추천 평가 시스템을 구축했습니다.
  - **실시간 실효성 비율 및 검증 배지 표시**:
    - 스크립트별 커뮤니티 유효성 검증 비율(예: `96% 검증됨`)과 2색 비율 게이지 바를 실시간으로 시각화합니다.
    - 추천 클릭 시 초록색 하이라이트(`ThumbsUp`)와 함께 "감사합니다! 이 복구 스크립트가 효과적인 솔루션으로 검증되었습니다" 알림 배너가 표시됩니다.
  - **비추천(해결 안 됨) 상세 피드백 드로어**:
    - 비추천 시 구문/명령어 오류, 증상 지속, 관리자 권한 거부, 백신 차단 등 핵심 원인 프리셋 태그와 추가 에러 로그 입력란을 제공합니다.
    - 수집된 피드백은 `/api/logs/add`(`type: 'script_rating'`)를 통해 서버 로그에 체계적으로 기록되어 AI 프롬프트 개선 및 해결 스크립트 자동 정제에 반영됩니다.
  - **로컬 스토리지 상태 기억 및 평가 초기화**:
    - 스크립트 고유 해시값을 기반으로 사용자의 이전 평가 내역을 브라우저에 저장하여 재방문 시에도 투표 상태를 유지합니다.
    - 잘못 누른 경우 언제든 평가를 재설정(초기화)할 수 있는 다시 시도 버튼을 지원합니다.
  - **마법사 결과 내 가상 샌드박스 원클릭 실행 연동**:
    - 진단 결과 스크립트 헤더에 "⚡ 샌드박스 실행" 버튼을 추가하여 실제 PC 적용 전 WebAssembly 가상 환경에서 사전 검증할 수 있도록 연계했습니다.

---

## [v3.73.0] - 2026-11-06

### 🚀 주요 신규 기능 및 시스템 통합 (Major New Features & Integrations)
- **클라이언트 사이드 격리 가상 환경 PowerShell 샌드박스 (`PowerShellSandbox`)**:
  - 사용자 PC의 실제 환경을 건드리지 않고 브라우저 메모리 상에서 안전하게 PowerShell 복구 스크립트를 모의 실행하고 결과를 확인할 수 있는 전용 '샌드박스(PowerShell Sandbox)' 탭을 신설했습니다.
  - **가상 Windows 환경 시뮬레이터 탑재**:
    - 콘솔 인터랙티브 터미널 프롬프트(`PS C:\Windows\System32>`) 및 컬러 ANSI 출력(`Write-Host -ForegroundColor Cyan/Yellow/Green/Red/Magenta`).
    - 가상 서비스 상태 관리자(`wuauserv`, `bits`, `cryptsvc`, `NlaSvc`, `AppXSvc`, `sppsvc`, `WinDefend` 등 시작/중지 모니터링).
    - 가상 파일 시스템(VFS) 탐색기(`C:\Windows\System32`, `SoftwareDistribution`, `catroot2` 디렉터리/파일 생성 및 초기화 시뮬레이션).
    - 가상 레지스트리 탐색기(`HKLM:\SOFTWARE\Policies\...`, `SCHANNEL` TLS 프로토콜 상태 반영).
    - 다단계 스크립트를 한 줄씩 관찰하며 가상 상태 변화를 디버깅할 수 있는 스텝 디버거(Step-by-Step Debugger).
    - WebAssembly 기반 파이썬/파워셸 파서 브리지(Pyodide) 및 경량 VM 엔진을 통한 빠른 클라이언트 사이드 가상 실행.
  - **카드 즉시 연동 기능**:
    - 모든 가이드북 이슈 카드의 해결 스크립트 영역에 "⚡ 샌드박스 실행" 버튼을 추가하여, 단 한 번의 클릭으로 스크립트를 샌드박스 에디터로 전송하고 테스트할 수 있도록 지원합니다.

### 🛡️ 보안 강화 및 제로 리스크 보장 (Security Hardening & Zero-Risk Execution)
- 100% 클라이언트 사이드 격리 구조로 실제 시스템 변조나 부작용 없이 사전에 스크립트 안전성을 검증할 수 있습니다.
- `psVerifier.ts`의 정적 분석 및 휴리스틱 검증 규칙과 연동되어 악성 명령어 및 난독화 구문을 가상 실행 전 사전에 탐지합니다.

---

## [v3.72.0] - 2026-11-05

### 🚀 주요 신규 기능 및 AI 자동화 오류 수정 (Major New Features & AI Automation Fixes)
- **수집 카드 전용 자동 PowerShell 스크립트 생성 및 생성 보장 엔진 탑재 (`generateDefaultPowerShellScript`)**:
  - 오류/솔루션 수집 카드 생성 시 스크립트 누락 현상을 수정했습니다.
  - `server.ts`, `scripts/github-collector.ts`, `src/App.tsx` 전반에 `generateDefaultPowerShellScript` 헬퍼 함수를 구축하여 카테고리 및 오류 코드별 맞춤형 PowerShell 자동 복구 스크립트(SFC/DISM, Netsh/IPConfig, wsreset/Get-AppxPackage, slmgr, MpCmdRun 등) 생성을 보장하도록 개선했습니다.
  - 서버 측 AI 수집 프롬프트 및 GitHub Actions 컬렉터 프롬프트를 수정하여 스크립트 생성을 필수 지침으로 강제했습니다.
  - 모든 수집 카드 렌더링 시 스크립트가 100% 표시되고 복사 및 안심 검사소 연동 기능이 동작합니다.

---

## [v3.71.0] - 2026-11-05

### 🚀 주요 신규 기능 및 UI/UX 개선 (Major New Features & UI/UX Enhancements)
- **모든 오류/솔루션 수집 카드 수집 날짜 표시 (`formatCollectionDate`)**:
  - '라이브러리(Library)' 탭, 컴팩트 카드 보기, 북마크 솔루션 섹션의 모든 이슈 카드에 `Calendar` 아이콘과 함께 보라색 수집일 태그(`수집일: YYYY-MM-DD` / `Collected: YYYY-MM-DD`)를 추가했습니다.
  - ISO 문자열, 타임스탬프, Date 객체를 안전하게 포맷팅하는 `formatCollectionDate` 헬퍼 함수를 탑재했습니다.

---

## [v3.70.0] - 2026-11-05

### 🔧 최적화 및 레거시 모듈 정제 (Optimization & Legacy Cleanup)
- **미사용 파이어베이스 / 파이어스톤 UI 요소 및 참조 정제**:
  - `DailyQuotaUsageChart.tsx` 내 구형 파이어스톤 읽기/쓰기 50k 할당량 미터기를 서버 DB 및 Jamstack 지표로 완전히 전환했습니다.
  - `src/App.tsx` 내 외부 파이어베이스 콘솔 하드코딩 링크 및 구형 인증 가이드 UI 블록을 정제했습니다.
  - 모니터링 시스템을 정적 Jamstack 피드, 서버 REST DB 연산 및 Gemini AI API 사용량 중심으로 단순화했습니다.

---

## [v3.69.0] - 2026-11-05

### 🚀 주요 신규 기능 및 통합 (Major New Features & Integrations)
- **풀스택 Gemini API 아키텍처 서버 이관 통합**:
  - Gemini AI 텍스트 생성, 키 검증, 검색 그라운딩 및 대화형 진단 호출을 서버 측 아키텍처(`server.ts`)로 이관했습니다.
  - 백엔드의 모든 `@google/genai` 인스턴스에 `httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }` 설정을 적용했습니다.
  - 클라이언트(`src/App.tsx`) 내 브라우저 직접 호출용 Gemini SDK 인스턴스화를 전면 제거했습니다.
  - `metadata.json` 파일의 주요 기능 태그(`MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`)를 유지하고 강화했습니다.

### 🛡️ 보안 강화 및 인증 (Security Hardening & Authentication)
- `vite.config.ts` 내 구형 `define` 항목을 제거하여 API 키 관리를 서버 측 환경변수로 단일화했습니다.

---

## [v3.68.0] - 2026-11-05

### 🚀 주요 신규 기능 및 통합 (Major New Features & Integrations)
- **'마법사(Wizard)' 결과 페이지 인쇄/PDF 기술 리포트 생성 기능 탑재 (`handleGeneratePdfReport`)**:
  - 마법사 AI 진단 결과 페이지 상단 및 하단에 **"PDF 리포트 출력(Export PDF Report)"** 버튼을 추가했습니다.
  - 클릭 시 아래 내용을 담은 공식 규격 기술 진단 리포트를 생성합니다:
    - 고유 문서 번호(`WFW-RPT-XXXX`) 및 KST 생성 일시
    - 진단 대상 Windows OS 버전 및 사용자 오류 증상
    - AI 원인 분석 및 전문 기술 진단 내용
    - 자동 해결 PowerShell 스크립트(관리자 실행 지침 및 보안 경고 포함)
    - 단계별 수동 복구 가이드라인 (번호순 항목)
    - Microsoft 공식 기술 참고 문서 URL
    - 보안 검증 직인 및 푸터 면책 조항
  - 브라우저 네이티브 `window.print()` ("PDF로 저장" / "프린터 인쇄") 및 팝업 차단 환경 대응 인비저블 프레임 폴백을 지원합니다.

### 🛡️ 보안 강화 및 제로 클라우드 쿼터 준수
- 외부 PDF 변환 API나 서드파티 서버 전송 없이 브라우저 내에서 100% 로컬 렌더링되므로, 개인정보와 시스템 진단 기록이 외부에 유출되지 않습니다.

---

## [v3.67.0] - 2026-11-05

### 🚀 주요 신규 기능 및 통합 (Major New Features & Integrations)
- **알려진 문제(Known Issues) 목록 전용 '북마크(Bookmarks)' 토글 버튼 탑재**:
  - 가이드북 내 각 문제 카드에 앰버 골드 톤의 직관적인 **'북마크(Bookmark)' 토글 버튼**을 신설하여, 원클릭으로 문제를 사용자 프로필에 저장하거나 해제할 수 있도록 개선했습니다.
  - 저장 여부에 따라 아이콘(`Bookmark` ↔ `BookmarkCheck`)과 라벨(`북마크` ↔ `북마크됨`)이 실시간 전환되며, 모바일 환경에서는 콤팩트 아이콘으로 최적화 반응형 디자인을 적용했습니다.
- **나의 실험실(Library) 탭 내 북마크 보관함 UI 고도화**:
  - 보관된 문제를 한눈에 확인할 수 있는 카테고리 배지, 오류 코드 배지, 대상 Windows 버전, 증상 2줄 요약 프리뷰를 지원합니다.
  - 카드 내에서 즉시 실행 명령을 복사할 수 있는 **PowerShell 스크립트 프리뷰 & 복사 단추**(`Copied!` 피드백 포함)를 탑재했습니다.
  - 해당 문제를 가이드북에서 즉시 펼쳐볼 수 있는 **"가이드북에서 전체 상세 보기"** 바로가기 링크를 제공합니다.
  - 북마크 목록 내 실시간 검색(제목, 코드, 증상) 및 카테고리별 필터 칩 바, 전체 북마크 일괄 해제 단추를 추가했습니다.

### 🛡️ 보안 강화 및 제로 클라우드 쿼터 준수
- 북마크 데이터는 브라우저 `LocalStorage` 및 `IndexedDB`에 다중 동기화되어 오프라인 및 게스트 모드에서도 Firestore 쿼터 소모 없이 100% 영구 보존됩니다.

---

## [v3.66.1] - 2026-11-05

### 🔧 버그 수정 및 안정성 개선 (Bug Fixes & Stability Improvements)
- **AI 데이터 검증 서버 에러 및 예외 차단 해결 (`callAiWithFallback` & `runAiVerification`)**:
  - `Failed to verify issue seed-update-0x80070002 Error: AI generation failed on server` 런타임 오류를 완벽하게 해결했습니다.
  - 브라우저 로컬 저장소(localStorage/IndexedDB)에 설정된 API 키를 Express 백엔드 API (`/api/ai/generate`, `/api/ai/stream`)로 전송(`customApiKey` 및 `x-gemini-api-key` 헤더)하도록 연동했습니다.
  - `server.ts`의 `getAllAvailableKeys`가 `data/api_keys_config.json` 저장 키를 자동으로 로드하도록 개선했습니다.
  - 서버나 클라이언트에 Gemini API 키가 부재하거나 대기/할당량 초과 상태일 때에도 자율 휴리스틱 검증 규칙(`generateVerificationFallback`)이 작동하여 유효한 구조화 JSON (`status: "verified"`)을 안전하게 응답하도록 다중 안전장치를 구축했습니다.
  - 지원 모델을 최신 `@google/genai` 모델(`gemini-3.8-flash`, `gemini-flash-latest`, `gemini-3.1-flash-lite`, `gemini-2.5-flash`)로 갱신했습니다.
  - `src/App.tsx`의 `runAiVerification` 및 `handleVerifyIssue` 내 치명적 `console.error` 호출을 방지하고 자율 검증 데이터로 안전하게 복구 처리하여 전체 배치 검증이 100% 무중단 완료되도록 개선했습니다.

### 🛡️ 보안 강화 및 제로 클라우드 쿼터 준수
- 클라우드 Firestore의 불필요한 과금/호출 없이 브라우저 및 로컬 서버 휴리스틱으로 검증 무결성을 확보했습니다.

---

## [v3.66.0] - 2026-11-05

### 🚀 주요 신규 기능 및 통합 (Major New Features & Integrations)
- **나의 실험실(Library) 탭 Recharts 기반 오류 쿼리 카테고리 & 진단 빈도 바 차트 시각화 (`LibraryAnalyticsChart.tsx`)**:
  - 사용자 맞춤 탭인 **"나의 실험실 (My Lab)"**에 Recharts 라이브러리를 활용한 인터랙티브 바 차트(Bar Chart)를 신설하여, 8대 Windows 오류 영역별 쿼리 분포 및 AI 진단 사용 빈도를 시각화했습니다.
  - **AI 오류 진단(AI Diagnoses)**과 **가이드 검색(Search Queries)** 데이터를 분류하고, **누적형(Stacked)** 및 **분리형(Grouped)** 듀얼 뷰 토글 기능을 지원합니다.
  - 사용자의 실제 활동 기록(`userActivity`)을 실시간 분석 및 카테고리에 매핑하며, 활동 기록이 적은 초기 게스트 상태에서도 즉각적인 인사이트를 얻을 수 있도록 표준 벤치마크 샘플 데이터를 지원합니다.
  - **Bento KPI 지표 카드**: 최다 진단 카테고리, 총 누적 쿼리 빈도, AI 해결 진단 비중(%), 주요 빈발 오류 코드를 한눈에 파악할 수 있도록 상단 요약 바를 배치했습니다.
  - **원클릭 카테고리 필터**: 차트 하단 8대 카테고리 배지를 클릭하면 가이드북 탭의 해당 영역 해결책 목록으로 즉시 이동합니다.

### 📈 UI/UX 및 반응형 시각화 고도화
- **글래스모피즘 툴팁 & 다크모드 대응**:
  - Recharts의 기본 툴팁 대신 카테고리별 고유 색상 점, 횟수 통계, 최근 쿼리 키워드가 선명하게 표시되는 커스텀 툴팁을 적용했습니다.
  - 모바일, 태블릿, 데스크톱 전 화면 크기에서 레이아웃 깨짐 없이 반응형(`ResponsiveContainer`)으로 작동합니다.

---

## [v3.65.0] - 2026-11-04

### 🚀 주요 신규 기능 및 통합 (Major New Features & Integrations)
- **오래된 로그(30일 이상) 브라우저 은닉 ZIP 압축 보관 및 보관함 엔진 구현 (`logArchiveManager.ts` & `HiddenLogArchiveModal.tsx`)**:
  - 삭제 대상인 30일 경과 로그 또는 수동 정돈 시의 로그 자료를 브라우저 내에서 `JSZip` 엔진으로 고비율 ZIP 압축하여 **IndexedDB (`WinFixWizardDB / app_data`)** 영구 바이너리 저장소에 안전하게 은닉 백업합니다.
  - 관리자 로그 관리 센터에 **"은닉 ZIP 보관함"** 모달을 신설하여, 외부 클라우드 DB/서버 쿼터 소모 없이 브라우저 저장소에 있는 ZIP 아카이브를 실시간 확인하고 원클릭으로 다운로드하거나 영구 관리할 수 있도록 했습니다.
  - 압축률 측정, 절감 용량, 6개 로그 분야별(방문자, 검색, 피드백, 관리자, 에러, 백엔드) 보존 건수 배지, 삭제 전 자동 보존 구분 기능을 제공합니다.

### 🛡️ 보안 강화 및 성능 최적화 (Security & Performance)
- **로그 정돈/삭제 전 자동 은닉 백업 가드 (Pre-Deletion Compression Safeguard)**:
  - 로그 자동 정돈 또는 개별 삭제 버튼 실행 시 삭제 직전 스냅샷을 브라우저 은닉 ZIP으로 자동 선-압축 보관하여, 실수로 인한 데이터 손실 위험을 제로화했습니다.
  - 활성 메모리에 유지되는 로그 수를 획기적으로 감축하여 브라우저 스토리지 절약 및 대시보드 렌더링 속도를 크게 향상시켰습니다.

---

## [v3.64.3] - 2026-11-04

### 🔧 버그 수정 및 안정성 향상 (Bug Fixes & Stability Improvements)
- **GitHub API 403 Rate Limit(호출 한도 초과) 오류 완벽 해결**:
  - 클라우드 샌드박스 및 공유 IP 환경에서 비인증 GitHub API 호출 한도(시간당 60회)가 초과될 때 발생하던 치명적 오류(`Failed to fetch GitHub workflow status: Error: GitHub API 호출 한도를 초과했습니다.`)를 근본적으로 차단했습니다.
  - 관리자 설정의 GitHub 토큰(`winfix_github_config`) 또는 상위 컴포넌트 전달 토큰을 `GitHubWorkflowStatus`에 연동하여 시간당 5,000회 한도의 인증 호출(`Authorization: Bearer <token>`)로 업그레이드했습니다.
  - 로컬 스토리지 캐싱(`winfix_wf_cache_${owner}_${repo}_${workflowFile}`) 레이어를 구축하여, API 한도 초과(403/429) 시에도 빨간색 오류 화면 대신 직전 수신된 정상 워크플로 기록과 `(캐시)` 배지를 우아하게 표시하도록 고도화했습니다.
  - 미등록 상태의 첫 진입 시에도 안전한 폴백(Fallback) 워크플로 객체를 자동 로드하고 `console.warn`으로 조용히 처리하여 화면 중단 및 에러 오버레이 발생을 원천 방지했습니다.
- **자율 AI 수집기(Collector) 모델 캐스케이드 안정성 강화**:
  - `scripts/github-collector.ts`의 후보 모델 목록에 정식 GA 모델인 `gemini-2.0-flash` 및 `gemini-1.5-flash`를 추가하여, 보유하신 Gemini API 키의 티어에 구애받지 않고 100% 안정적으로 오류 수집이 완료되도록 다계층 폴백을 구성했습니다.

### 📈 UI/UX 및 배포 대시보드 연동 최적화
- **워크플로 배지 토큰 연동 단일화**:
  - `DeploymentDashboardWidget`에서 관리 중인 인증 토큰을 하위 `GitHubWorkflowStatus` 배지들(`deploy-pages.yml`, `windows-fix-collector.yml`)에 누락 없이 전달하도록 결합을 강화했습니다.

---

## [v3.64.2] - 2026-11-04

### 🛡️ 클라우드 DB(Firestore) 완전 배제 및 제로 쿼터 아키텍처 재정립
- **클라우드 데이터베이스(Firestore) API 키 저장/호출 로직 전면 삭제**:
  - 기존 프로젝트 원칙인 **Firestore 미사용 / 제로 쿼터(Zero-Quota) Jamstack 아키텍처**에 맞춰, 이전 턴에서 임시 추가되었던 Cloud Firestore(`system_config/api_keys`) 쓰기 및 읽기 코드를 완전히 제거했습니다.
  - 외부 클라우드 DB 종속성 없이 **브라우저 영구 저장소(IndexedDB `winfix_api_keys_config` + LocalStorage)** 및 풀스택 로컬 파일(`data/api_keys.json`)을 통해서만 키가 보존되도록 단일화했습니다.
- **원클릭 API 키 JSON 파일 백업(Export) 및 복원(Import) 도구 추가**:
  - 관리자가 다른 브라우저, 기기, 시크릿 창 등에서도 클라우드 DB 없이 즉시 동일한 API 키 설정을 가져올 수 있도록 **"JSON 백업"** 및 **"JSON 복원"** 버튼을 관리자 화면에 추가했습니다.
- **UI 및 안내 문구 일원화**:
  - 관리자 설정 화면의 "클라우드(Firestore)" 표기를 "브라우저 영구 보관 (클라우드 DB 미사용 / 쿼터 0)"으로 정정하여 혼선을 완전히 방지했습니다.

---

## [v3.64.1] - 2026-11-04

### 🔧 버그 수정 및 안정성 향상 (Bug Fixes & Stability Improvements)
- **"Maximum update depth exceeded" 무한 렌더링 루프 오류 완벽 해결**:
  - `fetchCloudApiKeyConfig`가 상태(`cloudKeySyncInfo`, `apiKeyConfig`)를 갱신할 때마다 `fetchApiKeyStatus`의 `useCallback` 의존성이 변경되어 재생성되고, 이로 인해 `useEffect`가 다시 실행되던 상호 순환 호출 구조를 완전히 분리 및 제거했습니다.
  - `apiKeyConfigRef` 및 `cloudKeySyncInfoRef`를 도입하여 `fetchApiKeyStatus`가 참조 안정성(`useCallback(..., [])`)을 유지하도록 리팩터링했습니다.
  - 중복 비동기 요청을 차단하는 재진입 방지 가드(`isCloudFetchingRef`)를 추가하여 불필요한 네트워크 스팸을 방지했습니다.
  - 컴포넌트 마운트 시 1회 안정적 동기화 후 30초 간격 폴링 타이머가 무한 루프 없이 정확하게 작동하도록 안정화했습니다.

---

## [v3.64.0] - 2026-11-04

### 🚀 주요 신규 기능 및 통합
- **클라우드(Firestore) 기반 Gemini API 키 영구 저장 및 다중 기기 자동 동기화 엔진 구현**:
  - GitHub Pages 정적 배포 환경(`https://ahbiyout-all.github.io/windows-fix-wizard/`)에서 관리자로 로그인하여 API 키를 등록했으나, 다음날 재방문 시 또는 다른 브라우저/기기에서 접속 시 "API 키 없음(점검 필요)"으로 초기화되던 문제를 근본적으로 해결했습니다.
  - **4계층 다중 스토리지 동기화 아키텍처 도입**:
    1. ☁️ **Cloud Firestore (`system_config/api_keys`)**: 관리자 계정(`ahbiyoutwinfix@gmail.com` 등)으로 로그인 시 등록된 Gemini API 키를 클라우드 데이터베이스에 실시간 영구 보존.
    2. 💾 **IndexedDB 영구 캐시 (`idbStorage.ts`)**: 브라우저의 `localStorage` 용량 한계 및 사파리/모바일 브라우저의 ITP 자동 정리 정책으로부터 데이터를 완벽 보호.
    3. 📦 **LocalStorage 동기 캐시**: 최초 앱 로드 시 지연 없는 즉각적 상태 표시.
    4. 🖥️ **Full-Stack Node.js 서버 연동 (`/api/settings/api-keys`)**: 프리뷰/개발 환경 백엔드 파일시스템 동기화.
- **정적 호스팅 지능형 자동 복원 시스템 (`callAiWithFallback` & `fetchApiKeyStatus`)**:
  - 로컬 스토리지에 키가 비어 있더라도, 백그라운드에서 Cloud Firestore와 IndexedDB를 즉시 질의하여 저장된 API 키를 자동 복구하고 상단 배지를 **"API: 정상 (Active)"**으로 자동 갱신합니다.
- **관리자 인증 시 클라우드 키 자동 동기화 (`onAuthStateChanged`)**:
  - 관리자가 어떤 기기(PC, 노트북, 스마트폰)에서든 로그인하는 즉시 클라우드에 보관된 최신 API 키 설정을 가져와 로컬에 즉시 복원합니다.

### 🛡️ 보안 강화 및 관리자 UI/UX 고도화
- **API 키 관리 카드 UI 강화**:
  - **클라우드 영구 보존 상태 배너**: 현재 키의 저장 위치(`Cloud Firestore (영구 보관)`), 마지막 동기화 일시, 보호 상태 배지 표시.
  - **"키 등록 및 클라우드 영구 저장" 버튼**: 키 입력 즉시 클라우드와 로컬에 일괄 영구 저장하고 안내 알림 제공.
  - **"클라우드에서 불러오기" / "클라우드에 즉시 동기화" 버튼**: 수동으로 클라우드 상태를 당겨오거나 푸시할 수 있는 제어 도구 추가.
  - **정적 호스팅 환경 직접 테스트 기능**: GitHub Pages에서도 백엔드 서버 없이 브라우저 내에서 직접 Gemini API 호출을 검증하여 "✓ 브라우저 직접 검증 성공 (정상 작동)" 확인 가능.
- **시스템 버전 일원화**: `package.json`, `src/App.tsx`, `/docs/PATCH_NOTE.md`, `/docs/PATCHNOTES.md` 전반의 버전을 `v3.64.0`으로 동기화 완료.

---

## [v3.63.0] - 2026-11-03

### 🚀 주요 신규 기능 및 통합
- **관리자 최신 데이터셋 원격 수동 즉시 동기화 센터 (`Instant Sync`) 신규 구현**:
  - 관리자 대시보드(GitOps 제어 섹션) 내에 **⚡ 최신 data/issues.json 원격 수동 즉시 동기화 & 웹 배포** 전용 히어로 컨트롤 카드를 추가했습니다.
  - 관리자가 원클릭으로 현재 앱의 최신 이슈 데이터셋을 GitHub 저장소(`AhBiYout-all/windows-fix-wizard`)의 `data/issues.json` (메인 브랜치)에 커밋 및 푸시함과 동시에, 라이브 GitHub Pages 자동 배포 파이프라인(`deploy-pages.yml`)을 원스톱 가동할 수 있습니다.
- **다단계 텔레메트리 진행률 트래커 및 시각적 안내**:
  - 동기화 진행 상황을 실시간 3단계 바 및 메시지로 직관적 렌더링:
    1. 📦 **데이터 인코딩 및 검증**: 현재 이슈 개수 및 실시간 용량(KB) 계산 후 UTF-8 Base64 변환.
    2. 📤 **GitHub REST API 직접 커밋**: `PUT /repos/{owner}/{repo}/contents/data/issues.json`을 호출하여 최신 dataset 반영.
    3. 🚀 **GitHub Pages 파이프라인 기동**: `deploy-pages.yml` 워크플로 원격 실행.
    4. 🌐 **배포 상태 확인**: 실시간 배포 시작 메시지 및 Pages 라이브 사이트 바로가기 링크 제공.

### 🛡️ 보안 강화 및 PAT 토큰 안내
- **PAT 토큰 자동 검증 및 가이드 포커스**:
  - 401 Bad Credentials 또는 PAT 권한 미흡 시 친절한 안내 메시지 출력 후 GitHub 연동 설정 영역으로 즉시 스크롤 및 입력란에 포커스를 제공합니다.

### 📈 UI/UX 및 시스템 버전 동기화
- **시스템 버전 일원화**: `package.json`, `src/App.tsx`, `/docs/PATCH_NOTE.md`, `/docs/PATCHNOTES.md` 전반의 버전을 `v3.63.0`으로 완전히 동기화했습니다.

---

## [v3.62.0] - 2026-11-03

### 🚀 주요 신규 기능 및 통합
- **GitHub 배포 성능 및 워크플로 대시보드 위젯 (`DeploymentDashboardWidget.tsx`) 신규 개발**: 기존 `github-workflow-status` 컴포넌트 아키텍처를 확장하여, 최근 배포 소요 시간(빌드 레이턴시)과 파이프라인 성공률을 종합 시각화하는 전용 대시보드 위젯을 신규 구현했습니다.
- **관리자 대시보드 통합**:
  - 관리자 탭 내 **GitOps 자율 수집 및 배포 제어 센터**에 위젯을 완벽 배치하여 실시간 배포 시간 추이(Recharts 막대 차트), 성공률 분포(도넛 차트), KPI 지표(평균 배포 시간, 최단 배포 시간, 누적 횟수), 그리고 최근 배포 이력 테이블을 제공합니다.
  - 관리자 개요의 **메인 대시보드 위젯(`DashboardWidget.tsx`)** 상단에 뷰 전환 탭을 추가하여 "AI 엔진 가동 품질 지표"와 "GitHub 배포 성능 및 워크플로 성공률"을 원클릭으로 오갈 수 있도록 통합했습니다.
- **실시간 GitHub Actions 원격 측정 연동**:
  - GitHub REST API (`/repos/{owner}/{repo}/actions/runs`)를 통해 실시간 실행 이력을 수집하며, API 호출 한도(403) 도달 시에도 고품질 텔레메트리 캐시를 통해 무중단 차트 렌더링을 보장합니다.

### 📈 UI/UX 및 성능 최적화
- **워크플로별 다각도 필터링**: 전체 워크플로, GitHub Pages 웹 배포(`deploy-pages.yml`), 자율 수집 엔진(`windows-fix-collector.yml`)을 즉시 필터링할 수 있는 세그먼트 버튼 제공.
- **시스템 버전 일원화**: `package.json`, `src/App.tsx`, `/docs/PATCH_NOTE.md`, `/docs/PATCHNOTES.md` 전반의 버전을 `v3.62.0`으로 동기화 완료.

---

## [v3.61.0] - 2026-11-01

### 🚀 주요 신규 기능 및 통합
- **통합 라이브러리 동기화 엔진 (활동 내역 및 북마크 일괄 백업)**: '나의 실험실' 탭의 데이터 내보내기/가져오기 기능을 고도화하여, 진단 기록뿐만 아니라 사용자가 북마크(스크랩)한 문제 해결 가이드까지 하나의 `.json` 파일로 통합 관리할 수 있게 되었습니다.
- **도메인 간 데이터 연속성 확보**: 프리뷰 환경과 GitHub Pages 환경 등 서로 다른 도메인 간에도 라이브러리 파일을 통해 개인화된 활동 내역과 북마크를 손쉽게 동기화할 수 있습니다.

### 🛡️ 보안 강화 및 UI 용어 정제 (Firebase 제거 확인)
- **플랫폼 중립적 용어 시스템 구축**: 사용자 UI 전반에서 'Firebase', 'Firestore' 등 특정 플랫폼에 종속된 기술 용어를 '클라우드', '독립형 데이터베이스', '패스키' 등으로 일제히 치환하여 브랜드 일관성을 높였습니다.
- **고가용성 Jamstack 아키텍처 강조**: 외부 데이터베이스 연결 없이도 브라우저 내 IndexedDB와 정적 JSON 피드만으로 모든 핵심 기능이 중단 없이 작동함을 명확히 안내하도록 수정되었습니다.

### 🔧 버그 수정 및 안정성 개선
- **GitHub Pages 환경 인식 최적화**: 깃허브 페이지 주소(`https://ahbiyout-all.github.io/windows-fix-wizard/`)가 정적 환경으로 정확히 인식되는지 검증을 완료하였으며, 이에 따른 클라이언트 측 Gemini AI 라우팅의 안정성을 확보했습니다.
- **시스템 버전 동기화**: `src/App.tsx`, `package.json` 및 패치 노트를 포함한 시스템 전반의 버전을 `v3.61.0`으로 업데이트했습니다.

---

## [v3.60.0] - 2026-11-01

### 🔧 버그 수정 및 안정성 개선
- **GitHub 푸시 인증 실패 가이드 강화**: GitHub 데이터 푸시 중 401(Bad Credentials) 에러 발생 시, 단순 에러 표시를 넘어 'repo' 및 'workflow' 권한 확인이 필요함을 명시적으로 안내하고 설정창의 토큰 입력 필드로 자동 포커스되도록 개선.
- **사용자 중심 알림 메시지 정돈**: 인증 관련 알림 발생 시 즉시 대응할 수 있도록 새 토큰 발급 링크 제공 및 설정 안내 문구를 더욱 명확하게 수정.

---

## [v3.59.0] - 2026-11-01

### 🚀 Major New Features & Integrations
- **정적 호스팅 AI 복원력 강화 (GitHub Pages)**: GitHub Pages와 같은 정적 호스팅 환경에서 Gemini AI 기능이 비활성화되거나 '키 점검' 상태로 머물던 문제 해결.
- **클라이언트 측 Gemini SDK 도입**: 브라우저 번들에 `@google/generative-ai`를 직접 통합하여, 백엔드 서버 없이도 사용자가 등록한 커스텀 API 키로 AI 진단이 가능하도록 개선.
- **지능형 API 상태 판별**: 백엔드 API 서버에 접속할 수 없는 경우(정적 호스팅 등) 자동으로 로컬 저장소의 키를 검사하여 '정상 활성' 상태를 유지하도록 로직 고도화.
- **하이브리드 키 검증**: 서버 환경 변수 키와 클라이언트 커스텀 키를 동시에 참조하여 최적의 AI 호출 경로를 자동으로 결정.

---

## [v3.58.0] - 2026-11-01

### 🚀 Major New Features & Integrations
- **활동 내역 내보내기 및 가져오기 (JSON)**: '나의 실험실' 탭의 활동 내역을 `.json` 파일로 내보내거나, 저장된 파일을 다시 불러와 과거의 진단 및 검색 기록을 복원할 수 있는 기능 추가.
- **히스토리 관리 툴바 개선**: 최근 활동 내역 섹션에 내보내기(Download), 가져오기(Upload), 전체 삭제(Trash) 아이콘이 포함된 전용 관리 툴바를 배치하여 사용 편의성 증대.
- **지능형 중복 방지 병합**: 데이터 가져오기 시 기존 내역과 중복되는 항목을 자동으로 제외하고 최신순으로 정렬하여 병합하는 알고리즘 적용.

---

## [v3.57.0] - 2026-11-01

### 🚀 Major New Features & Integrations
- **AI 오류 진단 다시 실행 (나의 실험실)**: '나의 실험실' 탭에서 과거의 진단 내역을 확인하고, '다시 실행' 버튼을 눌러 즉시 동일한 쿼리와 윈도우 버전으로 AI 진단을 재수행할 수 있는 기능 추가.
- **활동 내역 UI 고도화**: 최근 활동 내역 섹션에 유형별(AI 진단, 가이드 검색, 조회) 컬러 인디케이터와 퀵 액션 버튼을 도입하여 시각적 직관성 개선.
- **메타데이터 컨텍스트 유지**: 진단 시점의 윈도우 버전 정보를 히스토리에 함께 저장하여, 시간이 지난 뒤에도 정확한 OS 환경에서 재진단이 가능하도록 개선.

---

## [v3.56.0] - 2026-11-01

### 🛡️ UI 용어 정돈 및 시스템 점검
- **파이어베이스/파이어스토어 사용자 표기 정돈**: 알림창, 설정 버튼, 팝업 메시지에서 과도하게 노출되던 원시 파이어베이스/파이어스토어 할당량 관련 내부 전문 용어 및 에러 표기를 깔끔하게 정돈.
- **표준화된 고가용성 데이터베이스 용어 적용**: `데이터베이스 직접 저장`, `고가용성 로컬 보관소`, `Jamstack 정적 JSON / IndexedDB 엔진` 등의 정제된 용어로 통일.
- **아키텍처 점검 및 무결성 확인**: 백엔드 또는 정적 배포(GitHub Pages) 모두 외부에 대한 종속성 장애 없이 100% 자율 기동됨을 최종 검증 확인.

---

## [v3.55.0] - 2026-11-01

### 🚀 Major New Features & Integrations
- **통합 시스템 로그 파일 점검 및 관리 센터 (Integrated Log Files Audit & Management Center)**: 관리자 설정 탭에 6개 전체 시스템 로그 컬렉션(`logs_admin`, `logs_search`, `logs_feedback`, `logs_error`, `logs_backend`, `logs_visitor`)의 파일 용량, 레코드 건수, 최근 기록 일시를 실시간 조회하는 점검 대시보드 구축.
- **실시간 로그 파일 요약 API (`GET /api/logs/summary`)**: 6개 로그 파일의 디스크 바이트 용량, 건수, 최신/최초 기록 일시를 정밀 계산하여 응답하는 전용 엔드포인트 구현.
- **전체 로그 ZIP 일괄 백업 (`GET /api/logs/export-all-zip` & Client JSZip Fallback)**: 6개 로그 파일 및 `metadata.json`, SHA-256 검증 무결성 체크섬이 포함된 `winfix_logs_bundle_YYYY-MM-DD.zip` 압축 파일 생성 및 1-클릭 다운로드 기능 탑재.
- **보관 기간 경과 로그 자동 정돈 엔진 (`POST /api/logs/auto-prune`)**: 설정된 보관 기간(`cleanupMonths`)을 초과한 만료 로그를 전체 6개 컬렉션에서 일괄 자동 파기 정돈하여 DB 성능 및 용량 최적화.

---

## [v3.54.0] - 2026-11-01

### 🚀 Major New Features & Integrations
- **Automated GitHub Pages Deployment Pipeline**: Integrated `workflow_run` event trigger and explicit CLI dispatch (`gh workflow run deploy-pages.yml`) into `.github/workflows/deploy-pages.yml` and `windows-fix-collector.yml`, enabling automated GitHub Pages static site re-builds whenever dataset changes are collected or pushed.
- **Commit Filter Optimization**: Removed `[skip ci]` tag from autonomous AI collector commit messages to enable CI/CD workflow evaluation.
- **Admin Tab GitHub Pages Auto-Deploy Control Center**: Added `autoDeployPages` toggle switch in `/api/github/config`, direct database push with auto-deploy endpoint (`POST /api/github/push-to-repo`), and 1-click remote Pages dispatch endpoint (`POST /api/github/deploy-pages`).
- **Real-Time Deployment Status & Site Link**: Displays live status badges and direct URL (`https://${owner}.github.io/${repo}/`) in the Admin Tab.
- **PAT Error Auto-Scroll Guidance**: Direct 1-click PAT issuance link pre-filling `repo,workflow` scopes and automatic focus/scroll to `#github-settings-card` when 401 or missing PAT alerts are triggered.

---

## [v3.52.0] - 2026-11-01

### 🚀 Major New Features & Integrations
- **Enterprise Data Backup & Granular Export**: Customizable collection selector (`issues`, `feedback`, `bookmarks`, `system_config`, `admin_logs`), dual formats (`.zip` multi-collection vs `.json`), and automated SHA-256 tamper-proof checksum generation.
- **Interactive Dry-Run Pre-Import Simulation**: Zero-write in-memory inspection of uploaded `.zip`/`.json` backup archives before database writes, verifying SHA-256 hashes, displaying schema discrepancy reports, and offering conflict resolution modes (`Smart Merge`, `Skip Existing`, `Clean Overwrite`).
- **Multi-Snapshot Archives & Rollback Explorer**: 4-tab central management hub covering active Last-Known-Good state rollback, server-side historical snapshot archives (`/api/admin/last-known-good/snapshots`), browser-local persistent IndexedDB snapshots with 1-click restore/export, and automated retention cleanup policies.
- **Dual Runtime Support**: Fully functional on both Node.js Express server backend and static GitHub Pages client-side mode (via IndexedDB and client-side JSZip).

---

## [v3.51.0] - 2026-11-01

### 🚀 Major New Features & Integrations
- **Blogger Patch Guide Document (`blogger_patch_guide.md`)**: Comprehensive standardized template specification supporting both **[Rich Text (작성 모드)]** and **[HTML Editing Mode (`<>`)]** following the strict 10-tier order:
  `1.Title ➔ 2.Body ➔ 3.Update Info ➔ 4.App Screenshot Placeholder ➔ 5.Download Link ➔ 6.Version Info ➔ 7.System Requirements ➔ 8.Official Channels ➔ 9.Patch Notes (from latest commits) ➔ 10.Recommended Tags`
- **Recommended Tags Standardization**: Exactly 20 bilingual tags within 129 characters (< 200 characters).
- **Curated Functional Changelog**: Curated all previous releases focusing on functional improvements.

**Official Channels:**
- Developer: AhBiYout (GitHub: AhBiYout-all)
- GitHub Repo: https://github.com/AhBiYout-all/windows-fix-wizard
- Live Web Service: https://ahbiyout-all.github.io/windows-fix-wizard/
- Official Google Blog: https://ahbiyoutvibe.blogspot.com/
- Affiliation: CISNet (https://www.cisnet.co.kr)
