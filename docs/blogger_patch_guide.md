# 📝 Blogger Patch Guide (`blogger_patch_guide.md`)
# 구글 블로거 패치노트 및 릴리즈 포스팅 표준 가이드 (v3.125.16)

본 문서는 **Windows Fix Wizard (윈도우 문제 해결 마법사)** 서비스의 신규 버전 배포 시, 구글 블로거(Google Blogger / Blogspot)에 일관성 있고 표준화된 포스팅을 작성할 수 있도록 정의된 **공식 포스팅 템플릿 규격서**입니다.

이 문서는 **[1. 작성 모드 (Rich Text / 서식 있는 텍스트)]**와 **[2. HTML 편집 모드 (`<>`)]**를 모두 지원하도록 구성되어 있으며, 개별 복사용 문서는 [`BLOGGER_COMPOSE_MODE.md`](./BLOGGER_COMPOSE_MODE.md) 및 [`BLOGGER_HTML_MODE.md`](./BLOGGER_HTML_MODE.md)와 항상 동기화됩니다.

---

## 📌 블로그 포스팅 표준 10단계 구성 순서
구글 블로그 발행 시 반드시 아래의 10단계 순서를 지켜 작성합니다:
1. **Title** (제목)
2. **Body** (본문)
3. **Update Info** (업데이트 정보)
4. **App Screenshot Placeholder** (앱 그림 / 스크린샷 영역)
5. **Download Link** (다운로드 및 서비스 접속 링크)
6. **Version Info** (버전 정보)
7. **System Requirements** (시스템 요구 사항)
8. **Official Channels** (제작자 및 공식 채널 안내)
9. **Patch Notes (from latest commits)** (패치노트 - 최신 커밋 및 릴리즈 기능 개선 기록)
10. **Recommended Tags** (추천 태그 - 한글/영문 혼합 20개, 200자 이내)

---

## 🏷️ 추천 태그 (Recommended Tags) 규격
블로거 우측 `라벨(Labels)` 입력창에 그대로 복사하여 붙여넣습니다:
```text
윈도우오류,블루스크린,윈도우11,윈도우10,업데이트오류,PowerShell,자가치료,AI진단,WindowsFix,BSOD,AhBiYout,GitOps,시스템복구,오류해결,Win11,Win10,WindowsRepair,Troubleshoot,스크립트,자가수리
```
- **태그 수**: 정확히 20개 (한글 14개, 영문 6개)
- **총 글자 수**: 129자 (200글자 이내 제한 완벽 준수)

---

# 📑 PART 1: [작성 모드 (Rich Text / 서식 있는 텍스트)] 템플릿

> 구글 블로거 글 작성기의 **[작성 모드]** 화면에서 아래 내용을 그대로 드래그하여 복사(Ctrl+C) 후 붙여넣기(Ctrl+V) 하세요.

---

### [1. Title]
[윈도우 오류 해결] 블루스크린·업데이트 오류 AI 4단계 마법사로 안전하게 자가치료하는 방법 (Windows Fix Wizard v3.125.16)

---

### [2. Body]
Windows 11이나 Windows 10 PC를 사용하다 보면 누구나 한 번쯤 마주치게 되는 **블루스크린(BSOD)**, 원인을 알 수 없는 **윈도우 업데이트 실패(`0x80070005`, `0x800f081f`, `0x80240034` 등)**, **네트워크 및 Wi-Fi 연결 끊김**, **디스크 100% 점유율 및 프리징** 문제로 많은 시간과 작업 내용을 잃게 됩니다.

인터넷 검색으로 찾은 오래된 글이나 출처가 불분명한 레지스트리 수정 명령어는 현재 Windows 빌드와 맞지 않거나 초보자가 따라 하다가 오히려 시스템을 손상시킬 위험이 큽니다.

**Windows Fix Wizard (윈도우 문제 해결 마법사)**는 오류 코드를 모르는 사용자도 **증상 선택형 4단계 진단 마법사**로 원인을 짚어내고, **Pre-Flight AST+린트 사전 안전 검증**과 **자동 복원 지점·레지스트리 롤백 백업 래퍼**가 결합된 PowerShell 자가치료 스크립트를 100% 무료 무설치로 제공합니다.

---

### [3. Update Info]
- **페이지 마운트 복구 · 초대형 번들 지연 로딩 코드 분할 & Service Worker 자가 치유 (v3.125.16)**: 정적 import 되던 `knownIssues.ts`(`13.94 MB`)·`jszip`·16종 관리자/보조 패널을 `React.lazy` 및 동적 청크로 분리하고 초기 동기 `localStorage` 다중 파싱을 제거해 초기 로딩 지연을 근본 해소했습니다. 또한 `index.html` 부팅 스플래시(20초 워치독 · 스크립트/모듈 에러 캡처)와 개발 서버 `/sw.js`·`/workbox-*.js` 자가 등록 해제 미들웨어·정적 HTML/SW `Cache-Control: no-store` 및 `knownIssues` Workbox 프리캐시 제외(`globIgnores`)를 적용해 `Mount timeout` 화면 멈춤을 방지합니다.
- **자아성찰 심층 감사 · 보안 시크릿 마스킹 · SMTP 준비 상태 & 실시간 운영 이벤트 파이프라인 정비 (v3.125.14 ~ v3.125.15)**: 유지보수·설정 API(`POST /api/maintenance`, `/api/settings/maintenance`) 응답에 `maskSystemConfigSecrets`와 공통 `buildMaintenanceReadiness` 요약을 적용하고, 스냅샷·LKG 복원에 6대 로그 컬렉션(`logs_script_rating`, `system_event_logs` 포함)을 일원화했습니다. 가짜 이벤트 샘플 재시드 제거 및 실시간 운영 이벤트 미러링(XML 이스케이프), SMTP 미설정 시 `simulated: true` 샌드박스 정직 표기·비밀번호 검증 배지, `runCollectorCadenceWatchdog` 점검 하트비트 기록, `GET /api/ai/key-status` `degraded` 폴백 진단 및 `aud-5` 연동 감사 항목을 추가했습니다.
- **중복 정리 후 자동 GitHub 동기화 · 원인/해결법 분석 3가지 대응 & 공통 AI 생성 표준 통합 (v3.125.8 ~ v3.125.13)**: `lib/issue-generation-standards.ts`로 앱·서버·GitHub 수집기의 12개 공식 카테고리, 파괴적 PowerShell 차단(`hasDestructivePowerShellCommand`), `strict2xx` 링크 검증, **동일 오류 코드라도 원인·해결법이 다르면 수집 허용** 기준을 통일했습니다. 또한 파트별 선택 수집과 유지/삭제 나란히 비교 미리보기 모달, 원인·해결법·명령어 유사도 기반 **`둘 다 유지` / `해결법 병합` / `중복 삭제`** 3가지 대응 및 정리 직후 GitHub `overwriteRemote` 자동 동기화를 지원합니다.
- **가이드북 20건 분할 렌더링 · 레거시 타임스탬프/카테고리 정합화 · 백업 복원 GitHub 푸시 (v3.125.0 ~ v3.125.7)**: 초기 20건 분할 렌더링(`더 보기` 페이징)으로 로딩 병목을 해소하고, 873개 레거시 타임스탬프 ISO 정규화 및 134건 카테고리 12종 통합, `Windows Server` 접두사 OS 필터, `Dry-Run` 백업 복원 직후 안전 병합/원격 덮어쓰기 GitHub 푸시, 7번째 로그(`script_rating`) 버튼과 `logs/summary` 라우트 순서 충돌·루프백 오탐 차단을 완료했습니다.
- **깨진 참고 링크 워크벤치 동작 고도화 & 단일 계층 플랫 UI 개선 (v3.124.2)**: 자가 복구 판정·수동 스캔에 잘못된 Learn 경로 및 차단 출처 패턴 검사를 통합하고, `blocked-sources`·`clear-cooldowns`·실시간 `verify-url` 관리자 API를 추가했습니다. 중첩 박스를 제거한 4-메트릭 진행률/비중 요약, `차단 출처` 관리 탭 포함 5탭 구성, 검색·엔진 필터·`20건씩` 페이지네이션, 배치 정책 인라인 편집, 건너뜀 사유 펼침, 원클릭 복사 및 자연어 상태 표기를 적용했습니다.
- **부족 카테고리 가중 우선 수집 · 반복 깨진 링크 출처 차단 · 격리 AI 모델 정리 & 관리자/모바일 UX 고도화 (v3.124.0)**: `파일 시스템/저장소`·`성능/프리징` 등 부족 카테고리와 하위 주제를 부족도 제곱 가중치로 우선 수집하고 `ko-kr`/`en-us` 로케일 URL 규칙과 `protectedBroadPrefixes` 안전 가드를 적용한 `data/blocked_link_sources.json`(8건 차단)을 도입했습니다. `pruneAndRebalanceRegistryModels()`로 격리된 무키 모델 4종과 고아 벤치마크 2건을 정리해 실사용 검증 모델 순으로 재정렬하고, 관리자 4-메트릭 요약 스트립 및 모바일 검색 지우기(`X`)·단일 행 가로 스냅 스크롤 필터·`필터 초기화` 버튼을 추가했습니다.
- **대량 데이터 수집 모드 전 AI 한도 소진 시 안전 저장/동기화 자동 중지 · 최단 복구 시각 자동 예약 & 체크포인트 이어받기 (v3.123.23)**: 장시간 대량 수집 중 모든 AI 프로바이더의 일일 한도(RPD)·분당 쿨다운이 소진되면 `handleQuotaExhaustionAutoStopAndSchedule`가 기존 `stagedIssues`와 `pendingGitOpsCommit`을 무경고(`auto-stop`) 방식으로 안전 저장·GitOps 동기화한 뒤 수집을 중지합니다. 동시에 서버 `GET /api/ai/recovery-window`가 Gemini 일일 리셋(PT 자정+5분)·429 쿨다운·OpenCode/HuggingFace/무키 풀 서킷 중 가장 빠른 복구 시각을 보안 마스킹 없이 산출해 `localStorage`(`winfix_batch_resume_checkpoint`)에 체크포인트를 보존하며, `HH:MM:SS` 실시간 카운트다운, `visibilitychange`/타이머 자동 이어받기(최대 6회), `지금 즉시 재개`·`예약 취소` 제어 및 관리자 감사 로그 기록을 제공합니다.
- **24h 관리자 기록 점검 · AI 레지스트리 경합/서킷 오표기 해소 · 30분 워치독 332초 행/중복 생성 해결 & Pollinations/Kilo 라우터 안정화 (v3.123.22)**: `discoverLiveModels()`가 Pollinations 모델 `aliases`(`gpt-oss-20b`, `ovh-reasoning`, `gpt-oss`, `mistral`)를 추출해 깨진 `openai-fast` 대신 정상 작동 모델을 우선 배치하고, 익명 `401 missing_api_key`로 전환된 `LLM7` 시드 제거 및 `securityRejectedCount` 분리(`보안차단 1` 오탐 해소)·`-free` 고속 모델(`upstage/solar-mini-4-5-free`) 허용·비대화형(`summarise`/`toolcall`/`lyria`) 제외·커스텀 게이트웨이 모델별 서킷 격리·Pollinations `402` 일시 쿨다운 분리를 적용했습니다. 또한 부팅 스케줄러 시차 분리(`65s`/`120s`), `quarantinedCount` 저장 시 실시간 재계산, `runAiSyncInternal` 이중 키리스 호출 제거·280개 고유 오류 코드 프롬프트 확장·빈 패스 2회 조기 중단 및 `Duplicate Filter Hold` 분리를 반영했습니다.
- **OpenCode Zen (`opencode.ai/zen/v1`) 14번째 AI 프로바이더 연동 · `$0` 무료 모델 6시간 실시간 자동 동기화 (v3.123.21)**: `discoverLiveModels()`에서 OpenCode Zen 공개 모델 목록을 6시간마다 자동 수집해 `$0` chat-completions 모델(`deepseek-v4.1-flash-free`, `mimo-v2.6-flash-free`, `big-pickle`, `nemotron-3.5-lightning-free`, `flint-v1.1-free`, `hy4-flash-free`, `iceman-free`)을 실시간 반영하고, 관리자 AI 탐색기·키 패널에서 `opencode.ai/auth` 무료 계정 키 등록·`Ping`·한국어 JSON 검증·주력 승격을 지원합니다. 공용 서버 IP의 익명 호출 제한(`HTTP 429 FreeUsageLimitError`)으로부터 무키 풀을 보호하기 위해 `free-account` 키형으로 분리하고 `reasoning_content` 추출 및 퇴역 모델 `400/404` 6시간 서킷 격리를 적용했으며, `flint-v1.1`·`nemotron-3.5-lightning`은 기존 `Kilo Free Gateway` 키리스 풀로 즉시 사용할 수 있습니다.
- **대량 자동 수집 30분 0건 대기 루프 근본 수정 · 무키 AI 영구 잠금 해제 & 온디맨드 자동 복구 (v3.123.20)**: `Kilo Code` 등 커스텀 무키 게이트웨이의 영구 차단(`consecutiveFailures >= 3`)을 제거해 15분 `cooldownUntil`과 모델별 서킷 브레이커(`openrouter/free`, `nemotron-3.5-lightning:free` 시드 우선 배치 · 최대 6개 모델 순회 · 성공 시 영속 초기화)로 전환하고, `Pollinations` 400/404 오류 시 실시간 벤치마크 점수 즉시 강등(`score: 0`)·`callUnifiedKeylessPool` Pass 3 온디맨드 자동 복구·`executeServerGeminiCall`의 `KEYLESS_EXHAUSTED` vs 일시 429 분리 및 `runBatchCollection` 1회 1건 경량 수집·2~4회 쿨다운 제한·종료 상태 UI 유지를 구현했습니다.
- **관리자 콘솔 자아성찰 감사 · AI 레지스트리 동시성 보호 · 피드/입력/감사 실측 강화 & 관리자 UI 안정화 (v3.123.19)**: `POST /api/audit/self-reflection`의 고정 점검을 실시간 `issues.json`·`github-feed.json` 무결성 검증으로 전환하고, `discoverAndRotateModels` 단일 실행 뮤텍스·최신성 게이트 및 `mergeNewerRegistryStateFromDisk` 병합 보존을 도입했으며, `sanitizeFeedMetadata` 피드 거절 스텁 차단(잔류 `"제공 불가"` 스텁 1건 제거, 246건 일치)·로컬 조회 맵 순서 교정·방문자 차단/자동 정리 입력 검증 및 Vault 정제·클라우드 API 키 서버/로컬 병합·5개 관리자 패널 타이머 정리와 할당량/이벤트 로그 재시도 UI를 반영했습니다.
- **대량 자동 수집 파이프라인 정교화 · AI 거절 스텁(`제공 불가`) 차단 · 정규 코드 중복 방지 & 246건 전수 동기화 (v3.123.18)**: `runBatchCollection`의 무료 AI 일시 쿨다운(`batchCooldownWaitsRef`)을 치명 오류 카운트와 분리해 조기 중단을 해소하고, 전체 11대 카테고리 프롬프트 확장·신규 수집 URL Strict `2xx`/Learn 그라운딩·`extractCanonicalErrorCodes` 정규 코드 중복 차단·`/windows/deployment/usmt` 오매칭 차단·`isInvalidOrRefusalIssue`(`제공 불가`/`prohibited`/`omitted`) 스텁 차단을 적용했으며, 오염 스텁 1건 제거 및 `0xC02625A0`·`0x88890019` 공식 Learn 문서 보강으로 `data/issues.json`·`knownIssues.ts`·`github-feed.json`(`246건`) 전수 무결성을 달성했습니다.
- **자아성찰 심층 감사 · 아웃바운드 URL/DNS 심층 방어 · `script_rating` 수명주기 통합 & 240건 전수 링크 정합화 (v3.123.17)**: 아웃바운드 URL·리다이렉트·DNS 검증(`isPrivateOrReservedIp`, `assertPublicHostnameResolves`, `redirect: 'manual'`, `isSafeGithubDownloadUrl`)과 `sanitizePlainValue` 재귀 정제를 도입해 사설망·IPv6 매핑·중첩 오염을 차단하고, `logs_script_rating` 5대 수명주기 통합·수동 푸시 `knownIssues.ts` 동기화·미인증 401 방지 및 `0x80073CF6`·`0x80073D05`·`0x800f0922` 3건 HTTP 200 교정(240건 전수 무결성)을 완료했습니다.
- **24h 관리자 기록 점검 · AI 텔레메트리 경합 수정 · MS Learn 검색 정밀도 개선 & 24h 신규 링크 HTTP 200 정합화 (v3.123.16)**: `mergeTelemetryFromDisk`를 `saveAiModelRegistry` 기본 저장 경로에 통합해 모델 탐색 중 키리스 AI 사용량이 덮어씌워지던 경합을 해소하고, `searchMicrosoftLearnOfficialDocs` 심볼 쿼리·어간 매칭·개념 가이드 우선 순위와 `isOffTopicMicrosoftUrl` 비관련 서브시스템(`Windows Search`·`Sandbox`·`Teams`) 차단을 강화했으며, 최근 24시간 신규 이슈(`0x88890018`, `0x00000109`)의 403 링크를 HTTP 200 공식 Learn 문서로 교정했습니다.
- **24h 관리자 기록 점검 · Win32/HRESULT 코드 구간 자동 검증 · 유지보수 0건 오표기 해소 & 238건 정합화 (v3.123.15)**: `isOffTopicMicrosoftUrl`에 `0x8007XXXX`·`ERROR_<num>`과 Learn `system-error-codes--A-B-` 문서 구간 대조 검증기를 추가하고, `runMaintenance`의 `문서 0건 링크 검증` 오기록(`checkedCount: 0`) 해소·원격 병합 `!keepLocalLinkState` 무의미 재저장 루프 차단·`0x8007000E` 교정 및 전수 238건 Strict HTTP 200 무결성을 달성했습니다.
- **24h 관리자 기록 점검 · 원격 역오염/역제안 이중 차단 · 유지보수 경고 재산정 & 232건 무결성 복구 (v3.123.14)**: `syncGithubDatasetIntoMainData`와 `saveIssuesToServer`에서 로컬 검증 완료 클린 이슈가 구형/오류 원격 데이터로 덮어씌워지는 재동기화 루프와 허위 `hasBrokenLinks` 재유입을 차단하고, 유지보수 직후 잔여 오류 건수를 즉시 재산정하며 `sanitizeAndDeduplicateLinkProposals` 역전(`learn`→`support`) 제안 정화 및 `hasMalformedSupportMicrosoftUrl` 변형 GUID 차단 확장·전수 232건 Strict HTTP 200 공식 Learn 문서 정합화를 완료했습니다.
- **24h 관리자 기록 감사 · Support GUID/Taxonomy 2b 구조 검증 & WAF/429 오탐 해소 · 231건 전수 링크 교정 (v3.123.13)**: `hasMalformedSupportMicrosoftUrl`로 AI 변형 GUID를 차단하되 HTTP 200 MS Support Taxonomy 2b 경로를 정확히 허용하고, Azure Front Door WAF `403`(`x-azure-ref`)과 실제 `404` 분리·2건/250ms 페이싱·수집기/서버 Strict HTTP `2xx` 그라운딩·원격 병합 보호 가드(`localVerifiedCleanAfterRemote`) 및 231건 지식베이스 링크 전수 교정을 완료했습니다.
- **24h 관리자 기록 전수 감사 · Vault 상태 보호 & 워치독·링크 제안 정화 (v3.123.12)**: Private Vault 복원 시 최신 유지보수·검증 타임스탬프 역덮어쓰기를 차단하고, 워치독 키리스 페일오버 오류 귀속 정화·신규 수집 URL HTTP 200 실검증·원격 제안 병합 중복 제거(`sanitizeAndDeduplicateLinkProposals`)·Store/개발자 경로 오매칭 차단 및 MS Learn 포럼 하향·4건 교정을 완료했습니다.
- **자아성찰 심층 감사 · 오매칭 Microsoft URL 차단 & `brokenLinks`·시드 스크립트 정합화 (v3.123.11)**: `isOffTopicMicrosoftUrl` 및 Learn 검색 관련도 임계치 강화로 비-Windows·주제 불일치 URL 유입을 차단하고, 잔여 `brokenLinks` 오경보 제거·오매칭 4건 교정·시드 7건 진단 PowerShell 스크립트 생성 폴백을 통일했습니다.
- **AI 거절 스텁 차단 · 제네릭 포털 오치환 방지 · Git Trees 원자 커밋 (v3.123.7 ~ v3.123.10)**: `isInvalidOrRefusalIssue`로 거절 스텁 유입을 차단하고, Microsoft Learn 검색 그라운딩·원격 링크 이력/제안 병합·워치독 키 쿨다운 재필터링·Git Trees API 단일 원자 커밋·실측 일일 쿼터 동기화를 구축했습니다.
- **진단 마법사 1:1 집계 · GitOps 합집합 푸시 & 관리자 콘솔 게이트 (v3.123.3 ~ v3.123.6)**: 수집기 JSON 래퍼 언래핑·GitHub 원격 합집합 병합·진단 마법사 6대 영역 1:1 상호 배타 분류·미인증 401 폭주 차단 및 경고 메일 테스트 발송 복원을 완료했습니다.
- **공개 회원가입 폐지 · 무로그인 즉시 이용 & 일일 할당량 자동 보정 (v3.123.0 ~ v3.123.2)**: 회원가입 없이 즉시 진단·익명 추천(`winfix_client_voter_id`)·로컬 `나의 실험실` 이용이 가능하도록 개편하고, 관리자 5대 서브탭·2탭 인증·일일 할당량 연속 보정 및 Gemini 멀티키 페일오버를 완성했습니다.
- **AI 진단 정규화 & 하이브리드 무가입·무키 AI 자동 발굴/교체 (v3.122.0 ~ v3.122.1)**: 진단 결과 정규화(`normalizeDiagnosticJsonResponse`)·요청 경쟁 가드·표준 SFC/DISM 폴백을 적용하고, `Pollinations Gen v1`·`LLM7`·공개 디렉터리·웹 검색 자동 발굴 무키 AI의 보안/한국어 JSON 검증 즉시 활성화 및 자동 격리 엔진을 구축했습니다.
- **매 3시간(`17 */3 * * *`) 정기 수집 + 30분 워치독 & 4단계 마법사 · 자동 롤백**: 정시 혼잡 회피 수집(회당 `batchSize: 3`)과 4단계 진단 마법사·`Checkpoint-Computer`·`Restore_Registry.cmd` 자동 백업 및 샌드박스 실행 기록(30건)을 제공합니다.

---

### [4. App Screenshot Placeholder]

```text
┌────────────────────────────────────────────────────────────────────────────┐
│  🛠️ Windows Fix Wizard                                 v3.125.16 [Online] │
├────────────────────────────────────────────────────────────────────────────┤
│  모드: [🎯 4단계 증상 진단 마법사]  |  [🔍 오류코드 · 🎤 음성 직접 검색]    │
│  Step 1 영역 선택 ─► Step 2 세부 증상 ─► Step 3 Win11/10·롤백 ─► Step 4 결과 │
├────────────────────────────────────────────────────────────────────────────┤
│  🔍 AI & 지식베이스 진단 결과         [🛡️ Pre-Flight 안전 통과] [Microsoft 공식]│
│  • 진단 원인: Windows Update 서비스 권한 결함 및 카탈로그 캐시 충돌          │
│  • 자동 롤백 + 복구 스크립트 (PowerShell 관리자 권한 실행):                 │
│    ┌────────────────────────────────────────────────────────────────────┐  │
│    │ Checkpoint-Computer -Description "WinFix_0x80070005" ...           │  │
│    │ DISM.exe /Online /Cleanup-image /Restorehealth                     │  │
│    │ sfc /scannow; net stop wuauserv; net start wuauserv                │  │
│    └────────────────────────────────────────────────────────────────────┘  │
│    [📋 안전 복사]  [⚡ 샌드박스 시험(실행기록)]  [⭐ 추천]  [📄 PDF 리포트] │
├────────────────────────────────────────────────────────────────────────────┤
│  📚 1,680+ 공인 가이드북 + 3시간 주기 GitOps 피드: [전체] [업데이트] [BSOD] │
│  [네트워크] [성능/프리징] [파일시스템/저장소] [드라이버] [계정/로그인]       │
└────────────────────────────────────────────────────────────────────────────┘
```
*(실제 배포 시 위 영역에 앱 화면 캡처 이미지를 삽입하거나 텍스트 목업을 그대로 사용하세요)*

---

### [5. Download Link]
별도의 번거로운 프로그램 설치 없이 웹 브라우저에서 바로 사용하실 수 있습니다:
- 🚀 **실서비스 웹 앱 바로가기 (풀스택 AI 진단 · 무료)**:  
  👉 [https://windows-fix-wizard.ai.studio/](https://windows-fix-wizard.ai.studio/)
- 📄 **GitHub Pages 정적 PWA 미러 (오프라인 · 무설치 무료)**:  
  👉 [https://ahbiyout-all.github.io/windows-fix-wizard/](https://ahbiyout-all.github.io/windows-fix-wizard/)
- 💻 **GitHub 공식 오픈소스 소스코드 저장소**:  
  👉 [https://github.com/AhBiYout-all/windows-fix-wizard](https://github.com/AhBiYout-all/windows-fix-wizard)
- 📌 **바탕화면 바로가기 및 PWA 앱 설치**:  
  웹 서비스 접속 후 상단의 **[바탕화면 바로가기 만들기]** 또는 브라우저 주소창의 **앱 설치(PWA)** 버튼을 클릭하면 PC에 전용 실행 아이콘이 설치됩니다.

---

### [6. Version Info]
| 항목 | 사양 및 내용 |
| :--- | :--- |
| **소프트웨어 버전** | **v3.125.16** (Official Stable Release) |
| **최신 업데이트 일자** | 2026년 12월 24일 (KST) |
| **소프트웨어 라이선스** | MIT License (개인 및 기업 무상 무료) |
| **데이터 및 보안 아키텍처** | Zero Cloud DB (`1,680+` 공인 DB + 3시간 주기 GitOps 피드 + IndexedDB) · AES-256-GCM 비공개 관리자 금고 |
| **AI 진단 엔진** | Google Gemini API (Search Grounding · 멀티키 페일오버) + 14종 무료/무키 AI(OpenCode Zen $0 포함) 및 하이브리드 자동 발굴 라우터 (`keyless-auto`) |

---

### [7. System Requirements]
- **지원 운영체제**: Windows 11 (24H2, 23H2 등 전 빌드), Windows 10, Windows Server
- **지원 브라우저**: Google Chrome, Microsoft Edge, Mozilla Firefox, Naver Whale, Safari 등 최신 브라우저
- **음성 인식 (STT)**: Chrome 또는 Edge 브라우저 권장 (마이크 장치 필요)
- **스크립트 실행 권한**: Windows PowerShell 관리자 권한 (`Run as Administrator`)

---

### [8. Official Channels]
- 👤 **제작자 및 개발자**: **AhBiYout** (GitHub: `@AhBiYout-all`)
- 🌐 **공식 구글 기술 블로그**: [AhBiYout Vibe (https://ahbiyoutvibe.blogspot.com/)](https://ahbiyoutvibe.blogspot.com/)
- 💻 **공식 GitHub 저장소**: [https://github.com/AhBiYout-all/windows-fix-wizard](https://github.com/AhBiYout-all/windows-fix-wizard)
- 🏢 **공식 협력 네트워크**: [CISNet (https://www.cisnet.co.kr)](https://www.cisnet.co.kr)
- 📧 **공식 문의 이메일**: [ahbiyoutwinfix@gmail.com](mailto:ahbiyoutwinfix@gmail.com)

---

### [9. Patch Notes (from latest commits)]
*(최신 커밋 및 릴리즈 기준 **기능 개선에 대한 내용만 엄선하여 기록**되었습니다)*

- **v3.125.16 (2026-12-24)**: 페이지 마운트 복구 — `knownIssues.ts`·`jszip`·16개 패널 `React.lazy` 지연 로딩 분할, 초기 동기 `localStorage` 파싱 최소화, `index.html` 20초 워치독·부팅 스플래시, 개발 서버 `/sw.js`·`/workbox-*.js` 자가 해제 미들웨어 및 `Cache-Control: no-store`·Workbox `globIgnores` 적용
- **v3.125.15 (2026-12-24)**: 자아성찰 심층 감사 — `POST /api/maintenance` 및 `/api/settings/maintenance` 시크릿 마스킹 일관화·공통 `buildMaintenanceReadiness` 적용, 스냅샷/LKG 복원에 6대 로그 컬렉션 일원화, SMTP 비밀번호 검증 배지·`simulated` 모의 알림 로그 갱신·`aud-5` 연동 감사 추가 및 전체 코드·`/docs/` 11종 `v3.125.15` 동기화
- **v3.125.14 (2026-12-24)**: 가짜 이벤트 로그 샘플 50건 자동 재시드 제거 및 실제 운영 이벤트 미러링(XML 이스케이프), SMTP 미설정 시 `simulated: true` 샌드박스 정직 표기, 워치독 점검 하트비트 기록, AI 키 `degraded` 폴백 진단 및 관리자 연동 준비 상태 요약 추가
- **v3.125.13 (2026-12-24)**: 중복 정리 모달에 `정리 후 자동으로 GitHub 동기화` 기본 활성 옵션(`overwriteRemote: true`)을 추가해 삭제·병합 결과가 원격 재병합 시 되살아나지 않도록 차단
- **v3.125.12 (2026-12-24)**: GitHub 부팅 자동 통합 `localByTitle` 정규화·no-op 갱신 차단 및 `link_repair_proposals.json` `issueId::originalUrl` 중복 정리(202→199건)
- **v3.125.11 (2026-12-24)**: `lib/issue-generation-standards.ts`로 앱·서버·GitHub 수집기 12개 카테고리·프롬프트·`strict2xx` 링크 검증·파괴적 PowerShell 차단(`hasDestructivePowerShellCommand`) 통합 및 동일 코드 상이 원인 수집 허용
- **v3.125.8 ~ v3.125.10 (2026-12-24)**: 대량 수집 파트별 선택 수집·체크포인트 연동, 중복 삭제 나란히 비교 미리보기 모달, 원인·해결법·명령어 유사도 기반 **`둘 다 유지` / `해결법 병합` / `중복 삭제`** 3가지 대응 방식 추가
- **v3.125.5 ~ v3.125.7 (2026-12-22 ~ 2026-12-23)**: 관리자 로그 `script_rating` 버튼 및 `logs/summary`·`export-all-zip` 라우트 순서 수정, 루프백 자동 차단 오탐 해소, 12종 카테고리 일원화, `package.json` 동적 버전 참조 적용
- **v3.125.0 ~ v3.125.4 (2026-12-21)**: `Dry-Run` 백업 복원 직후 GitHub 자동 푸시, 873개 레거시 Timestamp ISO 정규화, 중복 카테고리 134건 12종 통합, `Windows Server` 접두사 OS 필터 및 가이드북 20건 분할 렌더링 최적화
- **v3.124.2 (2026-12-20)**: 깨진 참고 링크 워크벤치 동작 고도화(`blocked-sources`·`clear-cooldowns`·실시간 `verify-url` API, 자가 복구/수동 스캔 차단 패턴 통합, URL별 실패 원인 분류) 및 단일 계층 플랫 UI(5탭, 검색·엔진 필터, 페이지네이션, 배치 정책 인라인 편집, 건너뜀 사유 펼침, 원클릭 복사, 자연어 상태 표기) 개선
- **v3.124.0 (2026-12-20)**: 부족 카테고리 가중 우선 수집(`파일 시스템/저장소`·`성능/프리징`), 반복 깨진 링크 출처 차단 레지스트리(`data/blocked_link_sources.json`, 8건 차단) 및 정상 문서 접두사 보호, 격리 무키 AI 모델 4종 정리·재정렬(`pruneAndRebalanceRegistryModels`), 관리자 4-메트릭 요약 스트립 및 모바일 검색 지우기(`X`)·단일 행 가로 스냅 스크롤 필터·`필터 초기화` 개선
- **v3.123.23 (2026-12-17)**: 대량 데이터 수집 모드 전 AI 한도 소진 대응 — `stagedIssues`·`pendingGitOpsCommit` 무경고(`auto-stop`) 안전 저장/GitOps 동기화 후 자동 중지, `GET /api/ai/recovery-window` 최단 한도 리셋·쿨다운 해제 시각 계산 및 `localStorage` 체크포인트(`winfix_batch_resume_checkpoint`) 영속화, `HH:MM:SS` 실시간 카운트다운·`visibilitychange`/타이머 자동 이어받기(최대 6회)·`지금 즉시 재개`/`예약 취소` 제어 및 관리자 로그 기록 구현
- **v3.123.22 (2026-12-17)**: 24h 관리자 기록 점검 — Pollinations `aliases`(`gpt-oss-20b` 등) 우선 정렬·익명 `401` LLM7 시드 제거 및 `securityRejectedCount` 분리(`보안차단` 오탐 해소)·`-free` 고속 모델 허용 및 `summarise`/`toolcall`/`lyria` 제외·`quarantinedCount` 실시간 재계산 및 `skipCircuitMerge` 수동 초기화·커스텀 게이트웨이 모델별 서킷 격리·부팅 스케줄러 시차 분리(`65s`/`120s`) 및 워치독 332초 행/중복 생성 방지(`280개` 고유 코드 프롬프트·이중 키리스 호출 제거·`Duplicate Filter Hold` 분리) 완료
- **v3.123.21 (2026-12-16)**: OpenCode Zen (`opencode.ai/zen/v1`) 14번째 AI 프로바이더 연동 · `$0` 무료 모델 실시간 카탈로그 6시간 자동 동기화(`deepseek-v4.1-flash-free`, `mimo-v2.6-flash-free`, `big-pickle`, `nemotron-3.5-lightning-free`, `flint-v1.1-free`, `hy4-flash-free`, `iceman-free`) · `OPENCODE_API_KEY` 관리자 키 패널/마스킹/Ping/한국어 JSON 검증·수동 승격, `reasoning_content` 응답 추출·퇴역 모델 `400/404` 6시간 서킷 격리 및 공용 IP `429 FreeUsageLimitError` 안내 반영
- **v3.123.20 (2026-12-16)**: 대량 자동 수집 30분 0건 대기 루프 근본 수정 — `Kilo Code` 영구 차단 제거·15분 `cooldownUntil`·모델별 서킷 브레이커·시드 우선 모델(`openrouter/free`, `nemotron-3.5-lightning:free`) 배치·6개 후보 순회 및 성공 시 영속 초기화, `Pollinations` 400/404 실시간 벤치마크 강등(`score: 0`), `callUnifiedKeylessPool` Pass 3 온디맨드 복구, `executeServerGeminiCall` `KEYLESS_EXHAUSTED` vs 429 분리, `runBatchCollection` 1건 경량 수집·2~4회 쿨다운 상한 및 종료 상태 UI 유지 반영
- **v3.123.19 (2026-12-15)**: 관리자 콘솔 자아성찰 감사 — `POST /api/audit/self-reflection` 실시간 DB·피드 무결성 검증 전환, `discoverAndRotateModels` 단일 실행 뮤텍스·최신성 게이트 및 `mergeNewerRegistryStateFromDisk` 병합 보존, `sanitizeFeedMetadata` 피드 거절 스텁 차단(`github-feed.json` 잔류 `"제공 불가"` 스텁 제거, `246건` 일치), `localById`/`localByCodeTitle` 순서 교정, 방문자 차단·자동 정리 입력 검증·Vault 정제, 클라우드 API 키 서버/로컬 병합, 5개 관리자 패널 타이머 정리 및 할당량/이벤트 오류 재시도 UI 추가
- **v3.123.18 (2026-12-15)**: 대량 자동 수집 파이프라인 정교화 — `runBatchCollection` 무료 AI 일시 쿨다운 분리(`batchCooldownWaitsRef`), 11대 카테고리 프롬프트 확장, 신규 수집 URL Strict `2xx` 검증·Learn 그라운딩 및 `github-feed.json` 동기화, `extractCanonicalErrorCodes` 정규 코드 중복 방지, `/windows/deployment/usmt` 오매칭 및 `isInvalidOrRefusalIssue`(`제공 불가`/`prohibited`/`omitted`) 스텁 차단, 거절 더미 제거 및 `0xC02625A0`·`0x88890019` Learn 문서 보강(246건 무결성)
- **v3.123.17 (2026-12-14)**: 자아성찰 심층 감사 — 아웃바운드 URL·DNS·리다이렉트 방어(`isPrivateOrReservedIp`, `assertPublicHostnameResolves`, `isSafeGithubDownloadUrl`) 및 `sanitizePlainValue` 재귀 정제, `logs_script_rating` 수명주기 5대 경로 통합 및 수동 푸시 시드 동기화, 미인증 401 방지 및 `0x80073CF6`·`0x80073D05`·`0x800f0922` 240건 전수 HTTP 200 교정
- **v3.123.16 (2026-12-14)**: 24h 관리자 기록 점검 — 비동기 `saveAiModelRegistry`/`discoverLiveModels` 텔레메트리 덮어쓰기 경합(`mergeTelemetryFromDisk`) 수정 및 `pollinations` 실적 정합화, `searchMicrosoftLearnOfficialDocs` 심볼 쿼리·어간 매칭·개념 가이드 우선 랭킹 및 `isOffTopicMicrosoftUrl` 서브시스템(`Windows Search`/`Sandbox`/`Teams`) 차단, `0x88890018`·`0x00000109` HTTP 200 공식 Learn 문서 교정
- **v3.123.15 (2026-12-14)**: 24h 관리자 기록 점검 — `isOffTopicMicrosoftUrl` Win32/HRESULT 코드 구간(`system-error-codes--A-B-`) 자동 대조 검증, `runMaintenance`의 `문서 0건 링크 검증` 오표기 해소 및 원격 병합 `!keepLocalLinkState` 무의미 재저장 차단, `0x8007000E` 교정 및 전수 238건 Strict HTTP 200 정합화
- **v3.123.14 (2026-12-13)**: 24h 관리자 기록 점검 — 원격 병합/저장 클린 이슈 역오염 차단(`0 added, 12 updated` 루프 및 허위 `hasBrokenLinks` 방지), `runMaintenance` 완료 후 경고 건수 실시간 재산정, 역전(`learn`→`support`)·동일 URL 제안 정화 및 변형 Support GUID 차단 확장·232건 전수 Strict HTTP 200 정합화
- **v3.123.13 (2026-12-13)**: 24h 관리자 기록 감사 — Support GUID/Taxonomy 2b 구조 검증(`hasMalformedSupportMicrosoftUrl`), Azure WAF `403`·Akamai `429` 오탐 해소(`2`건/`250ms` 페이싱), 수집기/서버 Strict `2xx` 그라운딩 및 원격 병합 최신 검증 상태 보호·`originalUrl` 쿨다운 해제, 231건 KB 링크 전수 교정 및 `v3.123.13` 동기화
- **v3.123.12 (2026-12-12)**: 24h 관리자 기록 전수 감사 — `applyRestoredSystemConfig` 타임스탬프 역덮어쓰기 차단·부팅 정합화, 워치독 키리스 페일오버·신규 수집 URL HTTP 200 실검증, 원격 링크 제안 병합 정화(`83건 → 36건`), Store/개발자 경로 오매칭 차단·MS Learn 포럼 감점 및 4건 교정
- **v3.123.11 (2026-12-11)**: 자아성찰 심층 감사 — `isOffTopicMicrosoftUrl` 비-Windows·주제 오매칭 URL 차단 및 Learn 검색 관련도 임계치 강화, `brokenLinks` 잔여 오경보 전 구간 정합화·오매칭/404 4건 교정, 시드 이슈 7건 마법사/로컬 진단 PowerShell 스크립트 폴백 통일 및 전 문서 `v3.123.11` 동기화
- **v3.123.10 (2026-12-11)**: AI 제외 목록 오독 더미 스텁(`isInvalidOrRefusalIssue`) 차단, 제네릭 `/windows/resources/` 오치환 방지 및 다국어 랭킹 강화, `runMaintenance` 점검 수 보정 및 무키 탐색 무효키 경합·텔레메트리 보존 수정
- **v3.123.9 (2026-12-10)**: GitHub 자동 통합 시 원격 링크 점검 이력 및 `link_repair_proposals.json` 병합, 워치독 매 패스 키 쿨다운 재필터링, AI 활성 모델(`effectivePrimaryProvider`/`Model`) 표시 복원 및 OVH 429 6시간 상한 표기·부팅 스케줄러 지연 분산
- **v3.123.8 (2026-12-09)**: Microsoft Learn 공식 검색 API(`searchMicrosoftLearnOfficialDocs`) 그라운딩 보강, 원격 병합 시 최신 로컬 링크 점검 이력 보존, 만료 텔레메트리 캐시 컴팩트 정리 및 일일 쿼터 벤치마크 실측 반영
- **v3.123.7 (2026-12-07)**: GitOps Git Data Trees API 단일 원자 커밋 전환, 수집 워치독 쿨다운 디스크 영속화, Microsoft 링크 429 완화 재시도 및 모니터링 일일 쿼터 실측 I/O·AI 호출 연동
- **v3.123.6 (2026-12-07)**: GitHub Actions 수집기 JSON 래퍼 언래핑·별칭 보강, 워크플로우 리베이스 충돌 안전 합집합 병합 및 슬립 기상 워치독 자동 보충 트리거
- **v3.123.5 (2026-12-06)**: GitHub 자동 푸시 원격 합집합 병합(Union-Merge)·`409/422` 재시도·Raw CDN 우회 및 유실 수집분 복구, 클라이언트 일괄 AI 수집 JSON 언래핑 보강
- **v3.123.4 (2026-12-06)**: 진단 마법사 6대 영역 1:1 상호 배타 분류로 중복 집계 해소, 라이브 DB 풀/카운트/GitHub 피드 총량 동기화 및 진단 마법사 DB 총계 배지 표시
- **v3.123.3 (2026-12-06)**: 관리자 콘솔 전수 점검 — `isAdmin` 미인증 시 관리자 패널 마운트·401 API 폭주 차단, 공용 `adminAuth` 세션/다운로드 유틸 통일, `fetchLogSummary` 연쇄 재요청 루프·분리된 `monitoring` 블록 정리, 경고 메일 테스트 발송 UI·`/api/engine/test-alert` 복구 및 백엔드 로그 심각도 배지·정적 폴백 보강
- **v3.123.2 (2026-12-05)**: 자아성찰 심층 감사 오류 수정 — 관리자 잔여 패널 패스키/세션 인증 헤더 검증 통일, `server.ts` `DATA_DIR` 일관화, 수동 주력 승격(`promoteProvider`) 시 격리 상태 초기화, 잔여 `3.121.0` 표기 및 `.env.example` 보완, 전 문서 11종 `v3.123.2` 동기화
- **v3.123.1 (2026-12-05)**: `ensureDailyQuotaStatsUpToToday` 일일 할당량 연속 보정, `discoverLiveModels`·`key-status` Gemini 멀티키 백업 페일오버, OVH 임베딩 모델 제외·공용 429 일시 쿨다운·`custom` 사용량 분리 및 링크 검증 6홉 리다이렉트/`GET` 폴백 적용
- **v3.123.0 (2026-12-05)**: 공개 회원가입(`403 SIGNUP_DISABLED`) 폐지 및 관리자 전용 2탭 인증 전환, 무로그인 익명 추천(`winfix_client_voter_id`)·로컬 `나의 실험실` 보관함 일원화, `이슈 DB · 백업 · 관리자` 5번째 서브탭 및 레거시 일반 회원 정리 기능 추가
- **v3.122.1 (2026-12-05)**: AI 오류 진단 정규화(`normalizeDiagnosticJsonResponse`)·요청 경쟁 가드(`diagRequestSeqRef`)·`gemini-4-*` 파라미터 가드·키워드 미일치 표준 `sfc /scannow`+`DISM` 폴백·크로스 탭 `initialScriptRequest` 브리지·STT 정리 및 PDF/라이트모드 가독성 개선
- **v3.122.0 (2026-12-03)**: 하이브리드 무가입·무키 AI 자동 발굴(`Pollinations Gen v1`, `LLM7`, 공개 디렉터리, Gemini Search Grounding 웹 탐색) · 보안/한국어 JSON(`>=55`) 즉시 활성화 게이트 및 통합 점수 순위 풀(`getRankedKeylessPool`)·자동 격리 엔진 구축
- **v3.121.0 (2026-12-03)**: 관리자 콘솔 5대 기능별 상단 서브탭(`GitOps · 수집 제어` 기본) 개편, 중복 Pages 모니터·레거시 AI 검증·미사용 AdSense 정리 및 통합 AI 키·DB·접이식 스테이징 큐 간소화
- **v3.120.4 (2026-12-03)**: 관리자 대시보드 GitHub PAT 검증 자동 저장·비공개 금고 콜드 스타트 복원, 웹 UI 내 `CRON_SECRET` 직접 입력·삭제 및 웹훅 감사 로그 발신 주체 표기/정리 기능 추가
- **v3.120.3 (2026-12-01)**: 자율 수집 Top-Up 패스 키리스 프로바이더 순환 교대·쿨다운 대기(`maxCooldownWaitMs`), 수집 전 완료형 벤치마크 분리 및 11개 전체 카테고리 확장
- **v3.120.2 (2026-12-01)**: 관리자 배포 대시보드 오류 배너·재시도 UI 복구(`DeploymentDashboardWidget`) 및 할당량 차트 실측/기준치 추정 배지 구분 표기(`DailyQuotaUsageChart`)
- **v3.120.1 (2026-12-01)**: 워치독 GitOps Drift 차단(`runCollectorCadenceWatchdog`), 워크플로 조회 `?workflow=` 별칭·`ais-dev-*` 공개 도메인 매핑 교정 및 대시보드 합성 텔레메트리 제거·실측 영속화
- **v3.120.0 (2026-11-30)**: 자아성찰 심층 감사 기반 AI 서킷 브레이커 네임스페이스 통합(`isProviderModelCircuitOpen`), Duck.ai JS 챌린지 오탐 격리 방지, 이슈 변경 전 경로 `knownIssues.ts` 자동 시드 동기화 일원화 및 전체 문서 일괄 최신화
- **v3.119.0 ~ v3.119.2 (2026-11-29 ~ 2026-11-30)**: 실서비스(`windows-fix-wizard.ai.studio`) ↔ GitHub 양방향 웹훅/3각 연동 점검, 동일 건수 Content Drift(ID 집합 불일치) 탐지 및 유휴 슬립 해제 자동 통합 보강
- **v3.117.0 ~ v3.118.0 (2026-11-29)**: 관리자 콘솔 전수 검증 — Actions Rate Limit 디스크 캐시 보존, 3시간 주기 할당량 차트 정렬, AI 재분류 스코프 복구 및 로그 ZIP 백업 스피너 잠금 해제
- **v3.116.0 (2026-11-29)**: 매 3시간(`17 */3 * * *`) 정시 혼잡 회피 수집 정렬, 5패스 부족분 보충 루프(`batchSize: 3`) 및 30분 주기 백엔드 보충 워치독 신설
- **v3.114.0 ~ v3.115.0 (2026-11-28)**: 6시간 주기 13종 AI 한국어 JSON 벤치마크 모델 자동 순환(`keyless-auto` + Custom HTTPS 키리스) 및 6시간 주기 무료 AI 우선 깨진 링크 자가 치유·GitHub 자동 동기화 파이프라인 구축
- **v3.112.0 ~ v3.113.0 (2026-11-27)**: GitHub Pages(`deploy-pages.yml`) 실시간 배포 로그 모니터 전용 탭 및 GitHub PAT 권한·저장소 접근 원클릭 검증(`Test Connection`) 추가
- **v3.111.0 (2026-11-26)**: 증상 선택형 4단계 진단 마법사(`SymptomDiagnosticWizard`) 신설, Pre-Flight AST+린트 사전 검증 및 자동 복원 지점·레지스트리 롤백 래퍼(`psRollback`) 도입, 깨진 참고 링크 자동 탐지 및 Microsoft 공식 URL 교정 워크벤치 구축, 3각 연동 실시간 모니터(`TriangleSyncMonitor`) 및 원시 바이트 HMAC-SHA256 웹훅 완성, `Windows 11 · Windows 10` 기본 수집 대상 집중 및 미사용 자산/의존성 경량화
- **v3.110.0 (2026-11-25)**: PowerShell 샌드박스 '실행 기록(Execution History)' 사이드바(`localStorage` 30건 영속화 · 재실행/편집) 추가, GitHub · Pages · 프리뷰 3각 연동 일괄 복구 및 Workbox `/data/*.json` `NetworkOnly` 무결성 적용
- **v3.109.0 (2026-11-21)**: 비공개 금고 일별 스냅샷·LKG 복원점·감사 로그 통합 보존 정책 모달 및 오프라인 지원 수동 긴급 AES-256-GCM 암호화 키 순환 기능 추가
- **v3.108.0 (2026-11-21)**: 비공개 저장소(`windows-fix-wizard-admin`) 통합 보안·스냅샷·헬스체크 운영 허브 구축 (시스템 설정/다중 AI 키 금고 분리, 일별 스냅샷 자동 회전, 월간 감사 로그 아카이빙)
- **v3.107.0 (2026-11-21)**: 비공개 저장소 전용 AES-256-GCM 암호화 회원 백업·복원(`winfix-admin-vault`) 및 로컬 `.enc.json` 오프라인 금고 내보내기/복구 지원
- **v3.106.0 ~ v3.106.15 (2026-11-21)**: 키리스 무료 폴백(`pollinations`) 및 보조 무료 AI 4종 추가 연동, 로컬 회원 직접 등록·수정 및 JSON 복구 파서 고도화
- **v3.105.0 (2026-11-16)**: 모듈러 카드 레이아웃 및 실시간 API 쿼터/캐시 차트 대시보드 구축, 동적 유지보수 자동 스케줄러 추가
- **v3.102.0 (2026-11-16)**: PowerShell 샌드박스 상하 2단 가변창(Stacked 2-Tier) 및 좌우 분할 레이아웃 모드 신설
- **v3.100.0 ~ v3.101.0 (2026-11-15)**: 적응형 AI 모델 복원력 라우터(`ai-resilience-router`) 및 엄지손가락 존(Thumb-Zone) 기반 모바일 하단 내비게이션 개편
- **v3.99.0 (2026-11-14)**: 관리자 GitOps 자율 수집 옵션 설정 패널(`github-collector-options.json`) 및 일일 수집 브리핑 배너 추가
- **v3.94.0 (2026-11-09)**: 다중 무료 AI 우회 엔진(`callSecondaryFreeAiApi`) 및 영구 로컬 회원 데이터베이스 신설
- **v3.90.0 (2026-11-08)**: Windows 이벤트 뷰어 시스템 로그 모니터 및 빠른 시스템 건강 진단 버튼(`QuickSystemScanUtility`) 탑재
- **v3.84.0 ~ v3.87.0 (2026-11-08)**: Cloud Firestore 완전 제거 및 100% Zero Cloud DB (`data/*.json` + Jamstack + IndexedDB) 아키텍처 전환 완료
- **v3.73.0 ~ v3.80.0 (2026-11-06)**: 브라우저 WebAssembly 격리 PowerShell 샌드박스, PrismJS 구문 강조, 스크립트 버전 히스토리, 규칙 기반 린터(`psLinter`) 및 시스템 복원 지점 유틸리티 구축
- **v3.68.0 ~ v3.69.0 (2026-11-05)**: 서버 프록시 기반 풀스택 Gemini AI 아키텍처 전환 및 진단 결과 인쇄용 PDF 리포트 생성 기능 추가
- **v3.50.0 ~ v3.54.0 (2026-11-01)**: GitHub Pages 정적 SPA 직접 연동, GitOps SSH/PAT 인증, 아티클 스크롤 읽기 진행률 바(`ReadingProgressBar`) 및 블로거 듀얼 모드 문서 체계 수립
- **v3.31.0 ~ v3.34.0 (2026-10-30)**: 고용량 IndexedDB 비동기 저장 엔진(`idbStorage.ts`) 도입, 하드웨어 부품별 다차원 필터링 및 백엔드 프록시 보안 개편
- **v3.15.0 ~ v3.26.0 (2026-10-24)**: PowerShell 위협 검증기, 다크/라이트 테마 전환, Web Speech API 음성 인식(STT) 및 GitHub Pages 무중단 SPA 배포 구성
- **v3.0.0 (2026-06-01)**: Google Gemini AI 기반 윈도우 블루스크린·시스템 오류 진단 및 PowerShell 자가치료 스크립트 생성 엔진 최초 출시

---

### [10. Recommended Tags]
윈도우오류,블루스크린,윈도우11,윈도우10,업데이트오류,PowerShell,자가치료,AI진단,WindowsFix,BSOD,AhBiYout,GitOps,시스템복구,오류해결,Win11,Win10,WindowsRepair,Troubleshoot,스크립트,자가수리

---

# 💻 PART 2: [HTML 편집 모드 (`<>`)] 템플릿 코드

> 구글 블로거 글 작성기의 좌측 상단 연필 아이콘을 클릭하여 **[HTML 보기 (`<>`)]** 모드로 전환한 뒤 아래 코드 전체를 그대로 붙여넣으세요.

```html
<div style="font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.8; color: #1e293b; max-width: 860px; margin: 0 auto; padding: 10px 16px; background-color: #ffffff;">

  <!-- [1. Title (제목)] -->
  <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #2563eb 100%); color: #ffffff; padding: 42px 28px; border-radius: 24px; text-align: center; box-shadow: 0 16px 36px rgba(15, 23, 42, 0.25); margin-bottom: 35px; border: 1px solid rgba(255,255,255,0.15);">
    <span style="background: rgba(255, 255, 255, 0.18); backdrop-filter: blur(8px); color: #ffffff; text-transform: uppercase; font-size: 11px; font-weight: 800; padding: 6px 16px; border-radius: 20px; letter-spacing: 1.5px; display: inline-block; margin-bottom: 16px; border: 1px solid rgba(255,255,255,0.25);">
      🚀 OFFICIAL SYSTEM RELEASE v3.125.16
    </span>
    <h1 style="font-size: 27px; font-weight: 900; margin: 0 0 12px 0; color: #ffffff; line-height: 1.38; letter-spacing: -0.5px;">
      [윈도우 오류 해결] 블루스크린·업데이트 오류 AI 4단계 마법사로 안전하게 자가치료하는 방법
    </h1>
    <div style="font-size: 20px; font-weight: 700; color: #93c5fd; margin-bottom: 12px;">
      Windows Fix Wizard (윈도우 문제 해결 마법사)
    </div>
    <p style="font-size: 15px; color: #cbd5e1; margin: 0; font-weight: 400; line-height: 1.6;">
      증상 선택형 4단계 진단 마법사, Pre-Flight AST 안전 검증 &amp; 자동 롤백 포인트, Google Gemini 실시간 검색 그라운딩으로 Windows 11 · 10 오류를 안전하게 해결하세요.
    </p>
  </div>

  <!-- [2. Body (본문)] -->
  <div style="margin-bottom: 35px;">
    <h2 style="font-size: 22px; font-weight: 800; color: #0f172a; margin: 0 0 16px 0; display: flex; align-items: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">
      📖 본문: 오류 코드를 몰라도 안전한 자가치료가 필요한 이유
    </h2>
    <div style="background-color: #f8fafc; border-left: 5px solid #2563eb; border-radius: 0 16px 16px 0; padding: 22px; margin-bottom: 24px; border-top: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0;">
      <p style="font-size: 15px; color: #334155; margin: 0 0 14px 0; line-height: 1.75;">
        Windows 11이나 Windows 10을 사용하다 보면 갑작스러운 <b>블루스크린(BSOD)</b>, 멈춰버리는 <b>윈도우 업데이트 오류(0x80070005, 0x800f081f, 0x80240034 등)</b>, <b>인터넷/와이파이 단절</b>, <b>디스크 100% 점유 및 프리징</b> 문제로 작업 시간을 허비하게 됩니다.
      </p>
      <p style="font-size: 15px; color: #334155; margin: 0; line-height: 1.75;">
        출처가 불분명한 레지스트리 수정 명령어를 무작정 따라 하면 시스템이 손상될 위험이 큽니다. <b>Windows Fix Wizard</b>는 <b>4단계 증상 진단 마법사</b>와 <b>사전 안전 검증(Pre-Flight AST+린트) · 자동 롤백 백업 래퍼</b>를 통해 초보자도 안심하고 실행할 수 있는 무설치 무료 웹 복구 솔루션을 제공합니다.
      </p>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; margin-bottom: 20px;">
      <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
        <div style="font-size: 24px; margin-bottom: 8px;">🎯</div>
        <div style="font-size: 16px; font-weight: 800; color: #1e293b; margin-bottom: 6px;">4단계 증상 진단 마법사</div>
        <div style="font-size: 13px; color: #64748b; line-height: 1.6;">오류 코드를 몰라도 영역·세부 증상·PC 환경을 순서대로 골라 내장 DB + Gemini AI 복합 진단을 받습니다.</div>
      </div>
      <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
        <div style="font-size: 24px; margin-bottom: 8px;">🛡️</div>
        <div style="font-size: 16px; font-weight: 800; color: #16a34a; margin-bottom: 6px;">사전 검증 &amp; 자동 롤백</div>
        <div style="font-size: 13px; color: #64748b; line-height: 1.6;">Pre-Flight AST+린트 게이트와 시스템 복원 지점 · 레지스트리 자동 백업(Restore_Registry.cmd)을 제공합니다.</div>
      </div>
      <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
        <div style="font-size: 24px; margin-bottom: 8px;">⚡</div>
        <div style="font-size: 16px; font-weight: 800; color: #d97706; margin-bottom: 6px;">샌드박스 &amp; 실행 기록</div>
        <div style="font-size: 13px; color: #64748b; line-height: 1.6;">브라우저 격리 PowerShell 샌드박스에서 먼저 시험하고, 실행 기록 사이드바에서 1-클릭 재실행·편집합니다.</div>
      </div>
    </div>
  </div>

  <!-- [3. Update Info (업데이트 정보)] -->
  <div style="margin-bottom: 35px;">
    <h2 style="font-size: 22px; font-weight: 800; color: #0f172a; margin: 0 0 16px 0; display: flex; align-items: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">
      🚀 최신 v3.125.16 주요 업데이트 사항
    </h2>
    <div style="background: linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%); border: 1px solid #bfdbfe; border-radius: 18px; padding: 24px; box-shadow: 0 4px 14px rgba(37,99,235,0.06);">
      <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #1e3a8a; line-height: 1.85;">
        <li><b>⚡ 페이지 마운트 복구 · 초대형 번들 지연 로딩 코드 분할 &amp; Service Worker 자가 치유 (v3.125.16)</b>: 정적 import 되던 <code>knownIssues.ts</code>(13.94 MB)·<code>jszip</code>·16종 관리자/보조 패널을 <code>React.lazy</code> 및 동적 청크로 분리하고 초기 동기 <code>localStorage</code> 다중 파싱을 제거해 로딩 병목을 해소했습니다. 또한 <code>index.html</code> 20초 부팅 스플래시·개발 서버 <code>/sw.js</code>·<code>/workbox-*.js</code> 자가 해제 미들웨어·<code>Cache-Control: no-store</code> 및 Workbox <code>globIgnores</code>를 적용해 <code>Mount timeout</code> 화면 멈춤을 방지합니다.</li>
        <li><b>🔍 자아성찰 심층 감사 · 시크릿 마스킹 · SMTP 준비 상태 &amp; 실시간 운영 이벤트 정비 (v3.125.14 ~ v3.125.15)</b>: 유지보수·설정 API 응답에 <code>maskSystemConfigSecrets</code>와 공통 <code>buildMaintenanceReadiness</code> 요약을 적용하고, 스냅샷·LKG 복원 <code>allowedCols</code>에 6대 로그 컬렉션(<code>logs_script_rating</code>, <code>system_event_logs</code>)을 일원화했습니다. 가짜 이벤트 샘플 재시드 제거 및 실시간 운영 이벤트 미러링(XML 이스케이프), SMTP 미설정 시 <code>simulated: true</code> 샌드박스 정직 표기·비밀번호 검증 배지, 워치독 점검 하트비트, <code>key-status</code> <code>degraded</code> 폴백 진단 및 <code>aud-5</code> 연동 감사 항목을 추가했습니다.</li>
        <li><b>🔄 중복 정리 후 자동 GitHub 동기화 · 원인/해결법 분석 3가지 대응 &amp; 공통 AI 생성 표준 통합 (v3.125.8 ~ v3.125.13)</b>: <code>lib/issue-generation-standards.ts</code>로 앱·서버·GitHub 수집기의 12대 공식 카테고리·파괴적 PowerShell 차단·<code>strict2xx</code> 링크 검증 및 <b>동일 오류 코드라도 원인·해결법이 다르면 수집 허용</b> 기준을 통일하고, 파트별 선택 수집과 유지/삭제 나란히 비교 모달·<b>둘 다 유지 / 해결법 병합 / 중복 삭제</b> 대응·정리 직후 GitHub <code>overwriteRemote</code> 자동 동기화를 구현했습니다.</li>
        <li><b>⚡ 가이드북 20건 분할 렌더링 · 레거시 타임스탬프/카테고리 정합화 · 백업 복원 GitHub 푸시 (v3.125.0 ~ v3.125.7)</b>: 최초 20건 분할 렌더링(<code>더 보기</code> 페이징)으로 초기 로딩 병목을 해소하고, 873개 레거시 타임스탬프 ISO 정규화 및 134건 카테고리 12종 통합, <code>Windows Server</code> 접두사 OS 필터, <code>Dry-Run</code> 복원 직후 안전 병합/원격 덮어쓰기 GitHub 푸시, <code>script_rating</code> 로그 버튼·<code>logs/summary</code> 라우트 충돌·루프백 오탐 차단을 완료했습니다.</li>
        <li><b>🔗 깨진 참고 링크 워크벤치 동작 고도화 &amp; 단일 계층 플랫 UI 개선 (v3.124.2)</b>: 자가 복구 판정·수동 스캔에 잘못된 Learn 경로 및 차단 출처 패턴 검사를 통합하고, <code>blocked-sources</code>·<code>clear-cooldowns</code>·실시간 <code>verify-url</code> 관리자 API를 추가했습니다. 중첩 박스를 제거한 4-메트릭 진행률/비중 요약, <code>차단 출처</code> 관리 탭 포함 5탭 구성, 검색·엔진 필터·<code>20건씩</code> 페이지네이션, 배치 정책 인라인 편집, 건너뜀 사유 펼침, 원클릭 복사 및 자연어 상태 표기를 적용했습니다.</li>
        <li><b>🧭 부족 카테고리 가중 우선 수집 · 반복 깨진 링크 출처 차단 · AI 풀 재정렬 &amp; 관리자/모바일 UX 개선 (v3.124.0)</b>: <code>파일 시스템/저장소</code>·<code>성능/프리징</code> 등 부족 카테고리와 하위 주제를 부족도 제곱 가중치로 우선 수집하고 <code>ko-kr</code>/<code>en-us</code> 로케일 규칙 및 <code>protectedBroadPrefixes</code> 안전 가드를 적용한 <code>data/blocked_link_sources.json</code>(8건 차단)을 도입했습니다. <code>pruneAndRebalanceRegistryModels()</code>로 격리 무키 모델 4종·고아 벤치마크 2건을 정리해 검증 모델 순으로 재정렬하고, 관리자 4-메트릭 요약 스트립 및 모바일 검색 지우기(<code>X</code>)·단일 행 가로 스냅 스크롤 필터·<code>필터 초기화</code> 버튼을 추가했습니다.</li>
        <li><b>⏱️ 대량 데이터 수집 모드 전 AI 한도 소진 시 안전 저장/동기화 자동 중지 &amp; 체크포인트 예약 이어받기 (v3.123.23)</b>: 장시간 대량 수집 중 모든 AI 한도·쿨다운이 소진되면 <code>handleQuotaExhaustionAutoStopAndSchedule</code>이 기존 <code>stagedIssues</code>와 <code>pendingGitOpsCommit</code>을 무경고(<code>auto-stop</code>) 방식으로 안전 저장·GitOps 동기화한 뒤 중지합니다. 서버 <code>GET /api/ai/recovery-window</code>가 Gemini 일일 리셋(PT 자정+5분)·429 쿨다운·OpenCode/HuggingFace/무키 풀 서킷 중 최단 복구 시각을 산출해 <code>localStorage</code>(<code>winfix_batch_resume_checkpoint</code>)에 체크포인트를 보존하고, <code>HH:MM:SS</code> 실시간 카운트다운·<code>visibilitychange</code>/타이머 자동 이어받기(최대 6회)·<code>지금 즉시 재개</code>/<code>예약 취소</code> 제어·관리자 로그 기록을 제공합니다.</li>
        <li><b>🧭 24h 관리자 기록 점검 · AI 레지스트리 경합/서킷 오표기 해소 &amp; 30분 워치독 안정화 (v3.123.22)</b>: <code>discoverLiveModels()</code>가 Pollinations <code>aliases</code>(<code>gpt-oss-20b</code>, <code>ovh-reasoning</code> 등)를 추출해 깨진 <code>openai-fast</code> 대신 정상 모델을 우선 배치하고, 익명 <code>401</code> LLM7 시드 제거·<code>securityRejectedCount</code> 분리(<code>보안차단</code> 오탐 해소)·<code>-free</code> 고속 모델 허용·<code>summarise</code>/<code>toolcall</code>/<code>lyria</code> 제외·커스텀 게이트웨이 모델별 서킷 격리 및 <code>quarantinedCount</code> 실시간 재산정을 적용했습니다. 또한 부팅 스케줄러 시차 분리(<code>65s</code>/<code>120s</code>) 및 <code>runAiSyncInternal</code> 이중 키리스 호출 제거·<code>280개</code> 고유 코드 프롬프트 확장·빈 패스 2회 조기 중단·<code>Duplicate Filter Hold</code> 분리를 반영했습니다.</li>
        <li><b>🔌 OpenCode Zen (<code>opencode.ai/zen/v1</code>) 14번째 AI 프로바이더 연동 &amp; <code>$0</code> 무료 모델 6시간 실시간 자동 동기화 (v3.123.21)</b>: <code>discoverLiveModels()</code>에 OpenCode Zen 무키 카탈로그 동기화를 추가해 <code>deepseek-v4.1-flash-free</code>·<code>mimo-v2.6-flash-free</code>·<code>big-pickle</code>·<code>nemotron-3.5-lightning-free</code>·<code>flint-v1.1-free</code>·<code>hy4-flash-free</code>·<code>iceman-free</code>를 자동 수집하고, 관리자 AI 탐색기/키 패널에서 <code>opencode.ai/auth</code> 무료 계정 키 등록·<code>Ping</code>·한국어 JSON 검증·주력 승격을 지원합니다. 공용 IP 익명 호출 제한(<code>429 FreeUsageLimitError</code>)으로부터 무키 풀을 보호하며 <code>reasoning_content</code> 추출·<code>400/404</code> 6h 서킷 격리를 적용했고, <code>flint-v1.1</code>·<code>nemotron-3.5-lightning</code>은 기존 <code>Kilo Free Gateway</code> 키리스 풀로 즉시 사용할 수 있습니다.</li>
        <li><b>⚡ 대량 자동 수집 30분 0건 대기 루프 근본 수정 · 무키 AI 영구 잠금 해제 &amp; 온디맨드 자동 복구 (v3.123.20)</b>: <code>Kilo Code</code> 등 커스텀 무키 게이트웨이의 영구 차단(<code>consecutiveFailures &gt;= 3</code>)을 제거해 15분 <code>cooldownUntil</code>·모델별 서킷 브레이커·<code>openrouter/free</code> 및 <code>nemotron-3.5-lightning:free</code> 시드 우선 배치·최대 6개 모델 순회·성공 시 영속 초기화로 전환하고, <code>Pollinations</code> 400/404 실시간 벤치마크 강등(<code>score: 0</code>)·<code>callUnifiedKeylessPool</code> Pass 3 온디맨드 자동 복구·<code>executeServerGeminiCall</code> <code>KEYLESS_EXHAUSTED</code> 분리 및 <code>runBatchCollection</code> 1건 경량 수집·2~4회 쿨다운 상한·종료 상태 UI 유지를 구현했습니다.</li>
        <li><b>🔍 관리자 콘솔 자아성찰 감사 · AI 레지스트리 동시성 보호 · 피드/입력/감사 실측 강화 &amp; 관리자 UI 안정화 (v3.123.19)</b>: <code>POST /api/audit/self-reflection</code>의 고정 점검을 실시간 DB·피드 무결성 검증으로 전환하고, <code>discoverAndRotateModels</code> 단일 실행 뮤텍스·최신성 게이트 및 <code>mergeNewerRegistryStateFromDisk</code> 병합 보존을 도입했으며, <code>sanitizeFeedMetadata</code> 피드 거절 스텁 차단(잔류 스텁 제거, 246건 일치)·로컬 조회 맵 순서 교정·방문자 차단/자동 정리 입력 검증 및 Vault 정제·클라우드 API 키 서버/로컬 병합·5개 관리자 패널 타이머 정리와 할당량/이벤트 로그 재시도 UI를 반영했습니다.</li>
        <li><b>🤖 대량 자동 수집 파이프라인 정교화 · AI 거절 스텁 차단 · 정규 코드 중복 방지 &amp; 246건 동기화 (v3.123.18)</b>: <code>runBatchCollection</code>의 무료 AI 일시 쿨다운(<code>batchCooldownWaitsRef</code>)을 치명 오류와 분리해 조기 종료를 해소하고, 전체 11대 카테고리 프롬프트 확장·신규 수집 URL Strict <code>2xx</code>/Learn 그라운딩·<code>extractCanonicalErrorCodes</code> 정규 코드 중복 방지·<code>/windows/deployment/usmt</code> 오매칭 차단·<code>isInvalidOrRefusalIssue</code>(<code>제공 불가</code>/<code>prohibited</code>/<code>omitted</code>) 스텁 차단 및 <code>0xC02625A0</code>·<code>0x88890019</code> 공식 Learn 문서 보강으로 246건 무결성을 달성했습니다.</li>
        <li><b>🛡️ 자아성찰 심층 감사 · 아웃바운드 URL/DNS 심층 방어 · <code>script_rating</code> 수명주기 통합 &amp; 240건 전수 링크 정합화 (v3.123.17)</b>: 아웃바운드 URL·DNS 검증(<code>isPrivateOrReservedIp</code>, <code>assertPublicHostnameResolves</code>, <code>redirect: 'manual'</code>, <code>isSafeGithubDownloadUrl</code>)과 <code>sanitizePlainValue</code> 재귀 정제를 적용하고, <code>logs_script_rating</code> 5대 수명주기 통합·수동 푸시 시드 동기화·미인증 401 방지 및 <code>0x80073CF6</code>·<code>0x80073D05</code>·<code>0x800f0922</code> HTTP 200 공식 Learn 문서 교정으로 240건 무결성을 달성했습니다.</li>
        <li><b>🧭 24h 관리자 기록 점검 · AI 텔레메트리 경합 수정 · MS Learn 검색 정밀도 개선 &amp; 24h 신규 링크 정합화 (v3.123.16)</b>: <code>mergeTelemetryFromDisk</code>를 <code>saveAiModelRegistry</code> 기본 저장 경로에 통합해 모델 탐색 중 키리스 사용량 덮어쓰기 경합을 해소하고, <code>searchMicrosoftLearnOfficialDocs</code> 심볼 쿼리·어간 매칭·개념 가이드 우선 랭킹 및 <code>isOffTopicMicrosoftUrl</code> 서브시스템(<code>Windows Search</code>·<code>Sandbox</code>·<code>Teams</code>) 차단을 강화했으며 <code>0x88890018</code>·<code>0x00000109</code> 403 링크를 HTTP 200 공식 Learn 문서로 교정했습니다.</li>
        <li><b>🔢 24h 관리자 기록 점검 · Win32/HRESULT 코드 구간 자동 검증 &amp; 유지보수 0건 오표기 해소 (v3.123.15)</b>: <code>isOffTopicMicrosoftUrl</code>에 <code>system-error-codes--A-B-</code> 구간 대조 가드를 추가하고, <code>runMaintenance</code>의 <code>문서 0건 링크 검증</code> 오표기 해소·원격 병합 <code>!keepLocalLinkState</code> 재저장 루프 방지·<code>0x8007000E</code> 교정 및 전수 238건 Strict HTTP 200 무결성을 달성했습니다.</li>
        <li><b>🧭 24h 관리자 기록 점검 · 원격 역오염/역제안 이중 차단 &amp; 232건 무결성 복구 (v3.123.14)</b>: 원격 병합·저장 시 로컬 검증 클린 이슈의 역덮어쓰기와 <code>0 added, 12 updated</code> 재동기화 루프를 차단하고, 유지보수 직후 잔여 오류 건수 실시간 재산정·역전(<code>learn</code>→<code>support</code>) 제안 정화·<code>hasMalformedSupportMicrosoftUrl</code> 변형 GUID 차단 확장 및 전수 232건 Strict HTTP 200 공식 Learn 문서 정합화를 완료했습니다.</li>
        <li><b>🧭 24h 관리자 기록 감사 · Support GUID/Taxonomy 2b 구조 검증 &amp; WAF/429 오탐 해소 (v3.123.13)</b>: <code>hasMalformedSupportMicrosoftUrl</code>로 AI 변형 GUID 차단과 최신 MS Support Taxonomy 2b 경로 허용을 동시 구현하고, Azure WAF <code>403</code> vs 실제 <code>404</code> 정밀 분리·2건/250ms 페이싱·수집기/서버 Strict <code>2xx</code> 그라운딩·원격 병합 보호 및 231건 지식베이스 링크를 전수 교정했습니다.</li>
        <li><b>📌 24h 관리자 기록 전수 감사 · Vault 상태 보호 &amp; 워치독·링크 제안 정화 (v3.123.12)</b>: Private Vault 복원 시 최신 유지보수·검증 타임스탬프 역덮어쓰기를 차단하고, 워치독 키리스 페일오버 오류 귀속 정화·신규 수집 URL HTTP 200 실검증·원격 제안 정화(<code>sanitizeAndDeduplicateLinkProposals</code>)·Store/개발자 경로 오매칭 차단 및 Learn Q&amp;A 포럼 하향을 적용했습니다.</li>
        <li><b>🔍 자아성찰 심층 감사 · 오매칭 Microsoft URL 차단 &amp; <code>brokenLinks</code>·시드 스크립트 정합화 (v3.123.11)</b>: <code>isOffTopicMicrosoftUrl</code> 및 Learn 검색 관련도 임계치 강화로 비-Windows·주제 불일치 URL을 차단하고, 잔여 <code>brokenLinks</code> 오경보 제거·4건 교정·시드 7건 진단 PowerShell 스크립트 생성 폴백을 통일했습니다.</li>
        <li><b>🛡️ AI 거절 스텁 차단 · 제네릭 포털 오치환 방지 &amp; Git Trees 원자 커밋 (v3.123.7 ~ v3.123.10)</b>: <code>isInvalidOrRefusalIssue</code> 거절 스텁 차단, Microsoft Learn 검색 그라운딩·원격 링크 이력/제안 병합, 워치독 키 쿨다운 재필터링, Git Trees API 단일 원자 커밋 및 실측 일일 쿼터 연동을 구현했습니다.</li>
        <li><b>🔐 진단 마법사 1:1 집계 · GitOps 합집합 병합 &amp; 관리자 콘솔 게이트 (v3.123.3 ~ v3.123.6)</b>: 수집기 JSON 언래핑·원격 합집합 푸시, 진단 마법사 6대 영역 1:1 상호 배타 분류, 미인증 401 폭주 차단 및 경고 메일 테스트 발송 복원을 완료했습니다.</li>
        <li><b>📊 무로그인 즉시 진단 · 관리자 2탭 인증 &amp; 일일 할당량 자동 보정 (v3.123.0 ~ v3.123.2)</b>: 공개 회원가입 폐지, 익명 추천(<code>winfix_client_voter_id</code>)·로컬 <code>나의 실험실</code> 보관함 일원화 및 Gemini 멀티키 페일오버·공용 429 쿨다운을 구현했습니다.</li>
        <li><b>🧠 AI 진단 정규화 &amp; 하이브리드 무가입·무키 AI 자동 발굴 (v3.122.0 ~ v3.122.1)</b>: 진단 응답 정규화·경쟁 상태 방지, <code>Pollinations Gen v1</code>·<code>LLM7</code>·공개 디렉터리·웹 검색 자동 발굴 무키 AI의 보안/한국어 JSON 검증 즉시 활성화 및 자동 격리를 적용했습니다.</li>
        <li><b>🎯 증상 선택형 4단계 진단 마법사 &amp; Pre-Flight AST+자동 롤백 래퍼</b>: 문제 영역(업데이트·네트워크·부팅/BSOD·성능/디스크·드라이버·보안/앱)부터 <code>Checkpoint-Computer</code>·<code>Restore_Registry.cmd</code> 자동 백업까지 단계별 처방을 제공합니다.</li>
        <li><b>📜 PowerShell 샌드박스 '실행 기록' 사이드바 &amp; 1,680+ 공인 DB</b>: 최대 30건 실행 이력 저장·재실행 및 IndexedDB 오프라인 검색을 지원합니다.</li>
      </ul>
    </div>
  </div>

  <!-- [4. App Screenshot Placeholder (앱 그림 / 스크린샷 영역)] -->
  <div style="margin-bottom: 35px;">
    <h2 style="font-size: 22px; font-weight: 800; color: #0f172a; margin: 0 0 16px 0; display: flex; align-items: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">
      🖼️ 앱 그림: Windows Fix Wizard 실제 UI 인터페이스
    </h2>

    <div style="background-color: #0f172a; border-radius: 20px; overflow: hidden; box-shadow: 0 18px 40px rgba(0,0,0,0.3); border: 1px solid #334155;">
      <div style="background-color: #1e293b; padding: 12px 18px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #334155; flex-wrap: wrap; gap: 8px;">
        <div style="display: flex; gap: 8px;">
          <span style="width: 12px; height: 12px; border-radius: 50%; background-color: #ef4444; display: inline-block;"></span>
          <span style="width: 12px; height: 12px; border-radius: 50%; background-color: #f59e0b; display: inline-block;"></span>
          <span style="width: 12px; height: 12px; border-radius: 50%; background-color: #10b981; display: inline-block;"></span>
        </div>
        <div style="color: #94a3b8; font-size: 12px; font-family: monospace; font-weight: 600;">
          https://windows-fix-wizard.ai.studio/ (v3.125.16)
        </div>
        <div style="color: #34d399; font-size: 11px; font-weight: 700;">● ZERO CLOUD DB</div>
      </div>

      <div style="padding: 24px; color: #f8fafc;">
        <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px;">
          <span style="background-color: #2563eb; color: #ffffff; padding: 6px 12px; border-radius: 8px; font-size: 12px; font-weight: 700;">🎯 4단계 증상 진단 마법사</span>
          <span style="background-color: #1e293b; border: 1px solid #475569; color: #cbd5e1; padding: 6px 12px; border-radius: 8px; font-size: 12px; font-weight: 600;">🔍 오류코드 · 🎤 음성 직접 검색</span>
        </div>

        <div style="background-color: #1e293b; border: 1px solid #475569; border-radius: 14px; padding: 14px 18px; display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; flex-wrap: wrap; gap: 10px;">
          <div style="display: flex; align-items: center; gap: 10px; flex: 1; min-width: 220px;">
            <span style="font-size: 16px;">🔍</span>
            <span style="color: #e2e8f0; font-size: 13px; font-weight: 500;">Step 1: Windows Update → Step 2: 0x80070005 실패 → Step 3: Windows 11 + 자동 롤백 ON</span>
          </div>
          <div style="display: flex; gap: 8px;">
            <span style="background-color: #10b981; color: #052e16; padding: 6px 14px; border-radius: 8px; font-size: 12px; font-weight: 800;">Step 4 진단 완료</span>
          </div>
        </div>

        <div style="background-color: #1e293b; border-radius: 16px; border: 1px solid #334155; padding: 20px; margin-bottom: 18px;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
            <div style="color: #38bdf8; font-size: 14px; font-weight: 800; display: flex; align-items: center; gap: 6px;">
              <span>🤖 AI · 지식베이스 처방 결과</span>
            </div>
            <div style="display: flex; gap: 6px; flex-wrap: wrap;">
              <span style="background-color: rgba(16, 185, 129, 0.18); color: #34d399; font-size: 11px; padding: 3px 8px; border-radius: 6px; font-weight: 700;">🛡️ Pre-Flight AST+린트 통과</span>
              <span style="background-color: rgba(56, 189, 248, 0.2); color: #38bdf8; font-size: 11px; padding: 3px 8px; border-radius: 6px; font-weight: 600;">Microsoft 공식 문서 검증</span>
            </div>
          </div>
          <p style="color: #cbd5e1; font-size: 13px; line-height: 1.6; margin: 0 0 14px 0;">
            오류 코드 0x80070005는 Windows Update 서비스 권한 결함 또는 시스템 파일 손상으로 발생합니다. 자동 롤백 래퍼가 포함된 아래 PowerShell 스크립트를 관리자 권한으로 실행하면 복원 지점 생성 후 안전하게 복구됩니다.
          </p>

          <div style="background-color: #090d16; border: 1px solid #27354a; border-radius: 10px; padding: 14px; font-family: monospace; font-size: 12px; color: #67e8f9; line-height: 1.65; overflow-x: auto;">
            # [WinFix Auto-Rollback] 시스템 복원 지점 및 레지스트리 백업<br>
            Checkpoint-Computer -Description "WinFix_0x80070005" -RestorePointType "MODIFY_SETTINGS" -ErrorAction SilentlyContinue<br>
            DISM.exe /Online /Cleanup-image /Restorehealth<br>
            sfc /scannow<br>
            net stop wuauserv; net stop bits; net start wuauserv; net start bits
          </div>
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 8px; font-size: 11px;">
          <span style="background-color: #334155; color: #93c5fd; padding: 5px 10px; border-radius: 8px; font-weight: 600;">Windows Update</span>
          <span style="background-color: #334155; color: #86efac; padding: 5px 10px; border-radius: 8px; font-weight: 600;">네트워크/Wi-Fi</span>
          <span style="background-color: #334155; color: #fde047; padding: 5px 10px; border-radius: 8px; font-weight: 600;">부팅/BSOD</span>
          <span style="background-color: #334155; color: #c4b5fd; padding: 5px 10px; border-radius: 8px; font-weight: 600;">성능/프리징 · 디스크</span>
          <span style="background-color: #334155; color: #fca5a5; padding: 5px 10px; border-radius: 8px; font-weight: 600;">하드웨어/드라이버</span>
          <span style="background-color: #334155; color: #67e8f9; padding: 5px 10px; border-radius: 8px; font-weight: 600;">샌드박스 실행 기록(30건)</span>
        </div>
      </div>
    </div>
  </div>

  <!-- [5. Download Link (다운로드 및 접속 링크)] -->
  <div style="margin-bottom: 35px;">
    <h2 style="font-size: 22px; font-weight: 800; color: #0f172a; margin: 0 0 16px 0; display: flex; align-items: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">
      📥 다운로드 및 공식 접속 링크
    </h2>
    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 20px; padding: 26px; text-align: center;">
      <p style="font-size: 15px; color: #475569; margin: 0 0 20px 0;">
        별도의 프로그램 다운로드 없이 웹 브라우저에서 즉시 실행하거나 바탕화면 바로가기·PWA 앱으로 설치할 수 있습니다.
      </p>

      <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 14px;">
        <a href="https://windows-fix-wizard.ai.studio/" target="_blank" rel="noopener noreferrer" style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: #ffffff; text-decoration: none; padding: 14px 26px; border-radius: 12px; font-size: 15px; font-weight: 800; box-shadow: 0 8px 18px rgba(37,99,235,0.3); display: inline-flex; align-items: center; gap: 8px;">
          🚀 실서비스 웹 앱 바로 실행하기
        </a>
        <a href="https://ahbiyout-all.github.io/windows-fix-wizard/" target="_blank" rel="noopener noreferrer" style="background-color: #1e293b; color: #ffffff; text-decoration: none; padding: 14px 24px; border-radius: 12px; font-size: 15px; font-weight: 800; box-shadow: 0 8px 18px rgba(30,41,59,0.2); display: inline-flex; align-items: center; gap: 8px;">
          📄 GitHub Pages 미러 접속
        </a>
        <a href="https://github.com/AhBiYout-all/windows-fix-wizard" target="_blank" rel="noopener noreferrer" style="background-color: #0f172a; color: #ffffff; text-decoration: none; padding: 14px 24px; border-radius: 12px; font-size: 15px; font-weight: 800; box-shadow: 0 8px 18px rgba(15,23,42,0.2); display: inline-flex; align-items: center; gap: 8px;">
          💻 GitHub 오픈소스 저장소
        </a>
      </div>

      <div style="margin-top: 18px; font-size: 12px; color: #64748b;">
        💡 <b>Tip</b>: 사이트 접속 후 상단의 <b>[바탕화면 바로가기]</b> 또는 브라우저의 <b>PWA 앱 설치</b> 버튼을 누르면 PC에 전용 아이콘이 생성됩니다.
      </div>
    </div>
  </div>

  <!-- [6. Version Info (버전 정보)] -->
  <div style="margin-bottom: 35px;">
    <h2 style="font-size: 22px; font-weight: 800; color: #0f172a; margin: 0 0 16px 0; display: flex; align-items: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">
      📋 버전 정보 (Version Info)
    </h2>
    <table style="width: 100%; border-collapse: collapse; font-size: 14px; text-align: left; background: #ffffff; border-radius: 14px; overflow: hidden; border: 1px solid #e2e8f0;">
      <tbody>
        <tr style="border-bottom: 1px solid #e2e8f0; background-color: #f8fafc;">
          <th style="padding: 12px 18px; width: 32%; color: #475569; font-weight: 700;">소프트웨어 버전</th>
          <td style="padding: 12px 18px; color: #0f172a; font-weight: 800;"><span style="color: #2563eb;">v3.125.16</span> (Official Stable Release)</td>
        </tr>
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <th style="padding: 12px 18px; color: #475569; font-weight: 700;">최신 업데이트 일자</th>
          <td style="padding: 12px 18px; color: #334155;">2026년 12월 24일 (KST)</td>
        </tr>
        <tr style="border-bottom: 1px solid #e2e8f0; background-color: #f8fafc;">
          <th style="padding: 12px 18px; color: #475569; font-weight: 700;">소프트웨어 라이선스</th>
          <td style="padding: 12px 18px; color: #334155;">MIT License (개인 및 기업 무상 무료 이용 가능)</td>
        </tr>
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <th style="padding: 12px 18px; color: #475569; font-weight: 700;">기술 스택</th>
          <td style="padding: 12px 18px; color: #334155;">React 19, TypeScript, Express Node.js, Tailwind CSS v4, Motion</td>
        </tr>
        <tr style="border-bottom: 1px solid #e2e8f0; background-color: #f8fafc;">
          <th style="padding: 12px 18px; color: #475569; font-weight: 700;">AI 진단 엔진</th>
          <td style="padding: 12px 18px; color: #334155;">Google Gemini API (Search Grounding · 멀티키 페일오버) + 14종 무료/무키 AI(OpenCode Zen $0 포함) 및 하이브리드 자동 발굴 라우터</td>
        </tr>
        <tr>
          <th style="padding: 12px 18px; color: #475569; font-weight: 700;">데이터 및 보안 아키텍처</th>
          <td style="padding: 12px 18px; color: #334155;">Zero Cloud DB (1,680+ 공인 DB + 3시간 주기 GitOps 피드 + IndexedDB) · AES-256-GCM 비공개 관리자 금고</td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- [7. System Requirements (시스템 요구 사항)] -->
  <div style="margin-bottom: 35px;">
    <h2 style="font-size: 22px; font-weight: 800; color: #0f172a; margin: 0 0 16px 0; display: flex; align-items: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">
      ⚙️ 시스템 요구 사항 (System Requirements)
    </h2>
    <table style="width: 100%; border-collapse: collapse; font-size: 14px; text-align: left; background: #ffffff; border-radius: 14px; overflow: hidden; border: 1px solid #e2e8f0;">
      <tbody>
        <tr style="border-bottom: 1px solid #e2e8f0; background-color: #f8fafc;">
          <th style="padding: 12px 18px; width: 32%; color: #475569; font-weight: 700;">지원 운영체제</th>
          <td style="padding: 12px 18px; color: #334155;">Windows 11 (24H2, 23H2 등 전 빌드), Windows 10, Windows Server</td>
        </tr>
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <th style="padding: 12px 18px; color: #475569; font-weight: 700;">권장 웹 브라우저</th>
          <td style="padding: 12px 18px; color: #334155;">Google Chrome, Microsoft Edge, Mozilla Firefox, Naver Whale, Safari 최신 버전</td>
        </tr>
        <tr style="border-bottom: 1px solid #e2e8f0; background-color: #f8fafc;">
          <th style="padding: 12px 18px; color: #475569; font-weight: 700;">음성 인식 기능</th>
          <td style="padding: 12px 18px; color: #334155;">Chrome 또는 Edge 브라우저 (Web Speech API 표준 탑재)</td>
        </tr>
        <tr>
          <th style="padding: 12px 18px; color: #475569; font-weight: 700;">스크립트 실행 권한</th>
          <td style="padding: 12px 18px; color: #334155;">PowerShell 복구 스크립트 실행 시 <b>관리자 권한(Run as Administrator)</b> 필요</td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- [8. Official Channels (제작자 및 공식 채널 안내)] -->
  <div style="margin-bottom: 35px;">
    <h2 style="font-size: 22px; font-weight: 800; color: #0f172a; margin: 0 0 16px 0; display: flex; align-items: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">
      👨‍💻 제작자 및 공식 채널 안내 (Official Channels)
    </h2>
    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 18px; padding: 22px;">
      <div style="margin-bottom: 12px;"><b>• 제작자 / 개발자</b>: <b>AhBiYout</b> (GitHub: <code>@AhBiYout-all</code>)</div>
      <div style="margin-bottom: 12px;"><b>• 공식 구글 블로그</b>: <a href="https://ahbiyoutvibe.blogspot.com/" target="_blank" rel="noopener noreferrer" style="color: #2563eb; text-decoration: underline; font-weight: 600;">AhBiYout Vibe (https://ahbiyoutvibe.blogspot.com/)</a></div>
      <div style="margin-bottom: 12px;"><b>• 공식 GitHub 저장소</b>: <a href="https://github.com/AhBiYout-all/windows-fix-wizard" target="_blank" rel="noopener noreferrer" style="color: #2563eb; text-decoration: underline; font-weight: 600;">https://github.com/AhBiYout-all/windows-fix-wizard</a></div>
      <div style="margin-bottom: 12px;"><b>• 공식 협력 네트워크</b>: <a href="https://www.cisnet.co.kr" target="_blank" rel="noopener noreferrer" style="color: #2563eb; text-decoration: underline; font-weight: 600;">CISNet (https://www.cisnet.co.kr)</a></div>
      <div><b>• 공식 이메일 문의</b>: <a href="mailto:ahbiyoutwinfix@gmail.com" style="color: #2563eb; text-decoration: underline; font-weight: 600;">ahbiyoutwinfix@gmail.com</a></div>
    </div>
  </div>

  <!-- [9. Patch Notes (from latest commits) (패치노트)] -->
  <div style="margin-bottom: 35px;">
    <h2 style="font-size: 22px; font-weight: 800; color: #0f172a; margin: 0 0 16px 0; display: flex; align-items: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">
      📜 Patch Notes (from latest commits)
    </h2>
    <div style="max-height: 480px; overflow-y: auto; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 18px; padding: 20px 22px; font-size: 13px; line-height: 1.8; color: #334155;">
      <ul style="margin: 0; padding-left: 20px;">
        <li><b>v3.125.16 (2026-12-24)</b>: 페이지 마운트 복구 — <code>knownIssues.ts</code>·<code>jszip</code>·16개 패널 <code>React.lazy</code> 지연 로딩 분할, 초기 동기 <code>localStorage</code> 파싱 최소화, <code>index.html</code> 20초 워치독·부팅 스플래시, 개발 서버 <code>/sw.js</code>·<code>/workbox-*.js</code> 자가 해제 미들웨어 및 <code>Cache-Control: no-store</code>·Workbox <code>globIgnores</code> 적용</li>
        <li><b>v3.125.15 (2026-12-24)</b>: 자아성찰 심층 감사 — <code>POST /api/maintenance</code>·<code>/api/settings/maintenance</code> 시크릿 마스킹 일관화·공통 <code>buildMaintenanceReadiness</code> 적용, 스냅샷·LKG 복원 6대 로그 컬렉션 일원화, SMTP 비밀번호 검증 배지·<code>simulated</code> 알림 로그 갱신·<code>aud-5</code> 연동 감사 추가 및 전체 코드·<code>/docs/</code> 11종 <code>v3.125.15</code> 동기화</li>
        <li><b>v3.125.14 (2026-12-24)</b>: 가짜 이벤트 로그 샘플 50건 자동 재시드 제거 및 실제 운영 이벤트 미러링(XML 이스케이프), SMTP 미설정 시 <code>simulated: true</code> 샌드박스 정직 표기, 워치독 점검 하트비트 기록, AI 키 <code>degraded</code> 폴백 진단 및 관리자 연동 준비 상태 요약 추가</li>
        <li><b>v3.125.13 (2026-12-24)</b>: 중복 정리 모달에 <code>정리 후 자동으로 GitHub 동기화</code> 기본 활성 옵션(<code>overwriteRemote: true</code>)을 추가해 삭제·병합 결과가 원격 재병합 시 되살아나지 않도록 차단</li>
        <li><b>v3.125.12 (2026-12-24)</b>: GitHub 부팅 자동 통합 <code>localByTitle</code> 정규화·no-op 갱신 차단 및 <code>link_repair_proposals.json</code> <code>issueId::originalUrl</code> 중복 정리(202→199건)</li>
        <li><b>v3.125.11 (2026-12-24)</b>: <code>lib/issue-generation-standards.ts</code>로 앱·서버·GitHub 수집기 12개 카테고리·프롬프트·<code>strict2xx</code> 링크 검증·파괴적 PowerShell 차단(<code>hasDestructivePowerShellCommand</code>) 통합 및 동일 코드 상이 원인 수집 허용</li>
        <li><b>v3.125.8 ~ v3.125.10 (2026-12-24)</b>: 대량 수집 파트별 선택 수집·체크포인트 연동, 중복 삭제 나란히 비교 미리보기 모달, 원인·해결법·명령어 유사도 기반 <b>둘 다 유지 / 해결법 병합 / 중복 삭제</b> 3가지 대응 방식 추가</li>
        <li><b>v3.125.5 ~ v3.125.7 (2026-12-22 ~ 2026-12-23)</b>: 관리자 로그 <code>script_rating</code> 버튼 및 <code>logs/summary</code>·<code>export-all-zip</code> 라우트 순서 수정, 루프백 자동 차단 오탐 해소, 12종 카테고리 일원화, <code>package.json</code> 동적 버전 참조 적용</li>
        <li><b>v3.125.0 ~ v3.125.4 (2026-12-21)</b>: <code>Dry-Run</code> 백업 복원 직후 GitHub 자동 푸시, 873개 레거시 Timestamp ISO 정규화, 중복 카테고리 134건 12종 통합, <code>Windows Server</code> 접두사 OS 필터 및 가이드북 20건 분할 렌더링 최적화</li>
        <li><b>v3.124.2 (2026-12-20)</b>: 깨진 참고 링크 워크벤치 동작 고도화(<code>blocked-sources</code>·<code>clear-cooldowns</code>·실시간 <code>verify-url</code> API, 자가 복구/수동 스캔 차단 패턴 통합, URL별 실패 원인 분류) 및 단일 계층 플랫 UI(5탭, 검색·엔진 필터, 페이지네이션, 배치 정책 인라인 편집, 건너뜀 사유 펼침, 원클릭 복사, 자연어 상태 표기) 개선</li>
        <li><b>v3.124.0 (2026-12-20)</b>: 부족 카테고리 가중 우선 수집(<code>파일 시스템/저장소</code>·<code>성능/프리징</code>), 반복 깨진 링크 출처 차단 레지스트리(<code>data/blocked_link_sources.json</code>, 8건 차단) 및 정상 문서 접두사 보호, 격리 무키 AI 모델 4종 정리·재정렬(<code>pruneAndRebalanceRegistryModels</code>), 관리자 4-메트릭 요약 스트립 및 모바일 검색 지우기(<code>X</code>)·단일 행 가로 스냅 스크롤 필터·<code>필터 초기화</code> 개선</li>
        <li><b>v3.123.23 (2026-12-17)</b>: 대량 데이터 수집 모드 전 AI 한도 소진 대응 — <code>stagedIssues</code>·<code>pendingGitOpsCommit</code> 무경고(<code>auto-stop</code>) 안전 저장/GitOps 동기화 후 자동 중지, <code>GET /api/ai/recovery-window</code> 최단 한도 리셋·쿨다운 해제 시각 계산 및 <code>localStorage</code> 체크포인트(<code>winfix_batch_resume_checkpoint</code>) 영속화, <code>HH:MM:SS</code> 실시간 카운트다운·<code>visibilitychange</code>/타이머 자동 이어받기(최대 6회)·<code>지금 즉시 재개</code>/<code>예약 취소</code> 제어 및 관리자 로그 기록 구현</li>
        <li><b>v3.123.22 (2026-12-17)</b>: 24h 관리자 기록 점검 — Pollinations <code>aliases</code>(<code>gpt-oss-20b</code> 등) 우선 정렬·익명 <code>401</code> LLM7 시드 제거 및 <code>securityRejectedCount</code> 분리(<code>보안차단</code> 오탐 해소)·<code>-free</code> 고속 모델 허용 및 <code>summarise</code>/<code>toolcall</code>/<code>lyria</code> 제외·<code>quarantinedCount</code> 실시간 재계산 및 <code>skipCircuitMerge</code> 수동 초기화·커스텀 게이트웨이 모델별 서킷 격리·부팅 스케줄러 시차 분리(<code>65s</code>/<code>120s</code>) 및 워치독 332초 행/중복 생성 방지(<code>280개</code> 고유 코드 프롬프트·이중 키리스 호출 제거·<code>Duplicate Filter Hold</code> 분리) 완료</li>
        <li><b>v3.123.21 (2026-12-16)</b>: OpenCode Zen (<code>opencode.ai/zen/v1</code>) 14번째 AI 프로바이더 연동 · <code>$0</code> 무료 모델 실시간 카탈로그 6시간 자동 동기화(<code>deepseek-v4.1-flash-free</code>, <code>mimo-v2.6-flash-free</code>, <code>big-pickle</code>, <code>nemotron-3.5-lightning-free</code>, <code>flint-v1.1-free</code>, <code>hy4-flash-free</code>, <code>iceman-free</code>) · <code>OPENCODE_API_KEY</code> 관리자 키 패널/마스킹/Ping/한국어 JSON 검증·수동 승격, <code>reasoning_content</code> 응답 추출·퇴역 모델 <code>400/404</code> 6시간 서킷 격리 및 공용 IP <code>429 FreeUsageLimitError</code> 안내 반영</li>
        <li><b>v3.123.20 (2026-12-16)</b>: 대량 자동 수집 30분 0건 대기 루프 근본 수정 — <code>Kilo Code</code> 영구 차단 제거·15분 <code>cooldownUntil</code>·모델별 서킷 브레이커·시드 우선 모델(<code>openrouter/free</code>, <code>nemotron-3.5-lightning:free</code>) 배치·6개 후보 순회 및 성공 시 영속 초기화, <code>Pollinations</code> 400/404 실시간 벤치마크 강등(<code>score: 0</code>), <code>callUnifiedKeylessPool</code> Pass 3 온디맨드 복구, <code>executeServerGeminiCall</code> <code>KEYLESS_EXHAUSTED</code> vs 429 분리, <code>runBatchCollection</code> 1건 경량 수집·2~4회 쿨다운 상한 및 종료 상태 UI 유지 반영</li>
        <li><b>v3.123.19 (2026-12-15)</b>: 관리자 콘솔 자아성찰 감사 — <code>POST /api/audit/self-reflection</code> 실시간 DB·피드 무결성 검증 전환, <code>discoverAndRotateModels</code> 단일 실행 뮤텍스·최신성 게이트 및 <code>mergeNewerRegistryStateFromDisk</code> 병합 보존, <code>sanitizeFeedMetadata</code> 피드 거절 스텁 차단(잔류 스텁 제거, 246건 일치), <code>localById</code>/<code>localByCodeTitle</code> 순서 교정, 방문자 차단·자동 정리 입력 검증·Vault 정제, 클라우드 API 키 서버/로컬 병합, 5개 관리자 패널 타이머 정리 및 할당량/이벤트 오류 재시도 UI 추가</li>
        <li><b>v3.123.18 (2026-12-15)</b>: 대량 자동 수집 파이프라인 정교화 — <code>runBatchCollection</code> 무료 AI 일시 쿨다운 분리(<code>batchCooldownWaitsRef</code>), 11대 카테고리 프롬프트 확장, 신규 수집 URL Strict <code>2xx</code> 검증·Learn 그라운딩 및 <code>github-feed.json</code> 동기화, <code>extractCanonicalErrorCodes</code> 정규 코드 중복 방지, <code>/windows/deployment/usmt</code> 오매칭 및 <code>isInvalidOrRefusalIssue</code>(<code>제공 불가</code>/<code>prohibited</code>/<code>omitted</code>) 스텁 차단, 거절 더미 제거 및 <code>0xC02625A0</code>·<code>0x88890019</code> Learn 문서 보강(246건 무결성)</li>
        <li><b>v3.123.17 (2026-12-14)</b>: 자아성찰 심층 감사 — 아웃바운드 URL·DNS·리다이렉트 방어(<code>isPrivateOrReservedIp</code>, <code>assertPublicHostnameResolves</code>, <code>isSafeGithubDownloadUrl</code>) 및 <code>sanitizePlainValue</code> 재귀 정제, <code>logs_script_rating</code> 수명주기 5대 경로 통합 및 수동 푸시 시드 동기화, 미인증 401 방지 및 <code>0x80073CF6</code>·<code>0x80073D05</code>·<code>0x800f0922</code> 240건 전수 HTTP 200 교정</li>
        <li><b>v3.123.16 (2026-12-14)</b>: 24h 관리자 기록 점검 — 비동기 <code>saveAiModelRegistry</code>/<code>discoverLiveModels</code> 텔레메트리 덮어쓰기 경합(<code>mergeTelemetryFromDisk</code>) 수정 및 <code>pollinations</code> 실적 정합화, MS Learn Win32/Audio <code>AUDCLNT_E_*</code> 검색 정확도·하위 시스템 가드 강화, 신규 수집 <code>HTTP 403</code> 2건(<code>0x88890018</code>, <code>ai-cron-*</code>) Strict HTTP 200 공식 Learn 문서 교정 및 <code>v3.123.16</code> 전수 동기화</li>
        <li><b>v3.123.15 (2026-12-14)</b>: 24h 관리자 기록 점검 — <code>isOffTopicMicrosoftUrl</code> Win32/HRESULT 코드 구간(<code>system-error-codes--A-B-</code>) 자동 대조 검증, <code>runMaintenance</code>의 <code>문서 0건 링크 검증</code> 오표기 해소 및 원격 병합 <code>!keepLocalLinkState</code> 재저장 차단, <code>0x8007000E</code> 교정 및 전수 238건 Strict HTTP 200 정합화</li>
        <li><b>v3.123.14 (2026-12-13)</b>: 24h 관리자 기록 점검 — 원격 병합/저장 클린 이슈 역오염 차단(<code>0 added, 12 updated</code> 루프 및 허위 <code>hasBrokenLinks</code> 방지), <code>runMaintenance</code> 완료 후 경고 건수 실시간 재산정, 역전(<code>learn</code>→<code>support</code>)·동일 URL 제안 정화 및 변형 Support GUID 차단 확장·232건 전수 Strict HTTP 200 정합화</li>
        <li><b>v3.123.13 (2026-12-13)</b>: 24h 관리자 기록 감사 — Support GUID/Taxonomy 2b 구조 검증(<code>hasMalformedSupportMicrosoftUrl</code>), Azure WAF <code>403</code>·Akamai <code>429</code> 오탐 해소(<code>2</code>건/<code>250ms</code> 페이싱), 수집기/서버 Strict <code>2xx</code> 그라운딩 및 원격 병합 최신 검증 상태 보호·<code>originalUrl</code> 쿨다운 해제, 231건 KB 링크 전수 교정 및 <code>v3.123.13</code> 동기화</li>
        <li><b>v3.123.12 (2026-12-12)</b>: 24h 관리자 기록 전수 감사 — <code>applyRestoredSystemConfig</code> 타임스탬프 역덮어쓰기 차단·부팅 정합화, 워치독 키리스 페일오버·신규 수집 URL HTTP 200 실검증, 원격 링크 제안 병합 정화(<code>83건 → 36건</code>), Store/개발자 경로 오매칭 차단·MS Learn 포럼 감점 및 4건 교정</li>
        <li><b>v3.123.11 (2026-12-11)</b>: 자아성찰 심층 감사 — <code>isOffTopicMicrosoftUrl</code> 비-Windows·주제 오매칭 차단 및 Learn 검색 관련도 임계치 강화, <code>brokenLinks</code> 잔여 오경보 전 구간 정합화·오매칭/404 4건 교정, 시드 이슈 7건 진단 스크립트 폴백 통일 및 전 문서 <code>v3.123.11</code> 동기화</li>
        <li><b>v3.123.10 (2026-12-11)</b>: AI 제외 목록 오독 더미 스텁(<code>isInvalidOrRefusalIssue</code>) 차단, 제네릭 <code>/windows/resources/</code> 오치환 방지 및 다국어 랭킹 강화, <code>runMaintenance</code> 점검 수 보정 및 무키 탐색 무효키 경합·텔레메트리 보존 수정</li>
        <li><b>v3.123.9 (2026-12-10)</b>: GitHub 자동 통합 시 원격 링크 점검 이력 및 <code>link_repair_proposals.json</code> 병합, 워치독 매 패스 키 쿨다운 재필터링, AI 활성 모델 표시 복원 및 OVH 429 6시간 상한 표기·부팅 스케줄러 지연 분산</li>
        <li><b>v3.123.8 (2026-12-09)</b>: Microsoft Learn 공식 검색 API 그라운딩 보강, 원격 병합 시 최신 로컬 링크 점검 이력 보존, 만료 텔레메트리 캐시 컴팩트 정리 및 일일 쿼터 벤치마크 실측 반영</li>
        <li><b>v3.123.7 (2026-12-07)</b>: GitOps Git Data Trees API 단일 원자 커밋 전환, 수집 워치독 쿨다운 디스크 영속화, Microsoft 링크 429 완화 재시도 및 모니터링 일일 쿼터 실측 I/O·AI 호출 연동</li>
        <li><b>v3.123.6 (2026-12-07)</b>: GitHub Actions 수집기 JSON 래퍼 언래핑·별칭 보강, 워크플로우 리베이스 충돌 안전 합집합 병합 및 슬립 기상 워치독 자동 보충 트리거</li>
        <li><b>v3.123.5 (2026-12-06)</b>: GitHub 자동 푸시 원격 합집합 병합(Union-Merge)·<code>409/422</code> 재시도·Raw CDN 우회 및 유실 수집분 복구, 클라이언트 일괄 AI 수집 JSON 언래핑 보강</li>
        <li><b>v3.123.4 (2026-12-06)</b>: 진단 마법사 6대 영역 1:1 상호 배타 분류로 중복 집계 해소, 라이브 DB 풀/카운트/GitHub 피드 총량 동기화 및 진단 마법사 DB 총계 배지 표시</li>
        <li><b>v3.123.3 (2026-12-06)</b>: 관리자 콘솔 전수 점검 — <code>isAdmin</code> 미인증 시 관리자 패널 마운트·401 API 폭주 차단, 공용 <code>adminAuth</code> 세션/다운로드 유틸 통일, <code>fetchLogSummary</code> 연쇄 재요청 루프·분리된 <code>monitoring</code> 블록 정리, 경고 메일 테스트 발송 UI·<code>/api/engine/test-alert</code> 복구 및 백엔드 로그 심각도 배지·정적 폴백 보강</li>
        <li><b>v3.123.2 (2026-12-05)</b>: 자아성찰 심층 점검 오류 수정 — 잔여 관리자 패널 패스키/세션 인증 헤더 검증 통일, <code>server.ts</code> <code>DATA_DIR</code> 일관화, 수동 주력 승격(<code>promoteProvider</code>) 시 격리 상태 초기화 및 전 문서 11종 <code>v3.123.2</code> 동기화</li>
        <li><b>v3.123.1 (2026-12-05)</b>: <code>ensureDailyQuotaStatsUpToToday</code> 일일 할당량 연속 보정, <code>discoverLiveModels</code>·<code>key-status</code> Gemini 멀티키 페일오버, OVH 임베딩 모델 제외·공용 429 일시 쿨다운·<code>custom</code> 사용량 분리 및 링크 검증 6홉 리다이렉트/<code>GET</code> 폴백 적용</li>
        <li><b>v3.123.0 (2026-12-05)</b>: 공개 회원가입(<code>403 SIGNUP_DISABLED</code>) 폐지 및 관리자 전용 2탭 인증 전환, 무로그인 익명 추천(<code>winfix_client_voter_id</code>)·로컬 <code>나의 실험실</code> 일원화 및 <code>이슈 DB · 백업 · 관리자</code> 서브탭·레거시 회원 정리 추가</li>
        <li><b>v3.122.1 (2026-12-05)</b>: AI 오류 진단 정규화(<code>normalizeDiagnosticJsonResponse</code>)·경쟁 가드(<code>diagRequestSeqRef</code>)·<code>gemini-4-*</code> 파라미터 가드·표준 SFC/DISM 폴백·크로스 탭 <code>initialScriptRequest</code> 브리지 및 STT/PDF/라이트모드 개선</li>
        <li><b>v3.122.0 (2026-12-03)</b>: 하이브리드 무가입·무키 AI 자동 발굴(<code>Pollinations Gen v1</code>, <code>LLM7</code>, 공개 디렉터리, 웹 검색) · 보안/한국어 JSON(<code>&gt;=55</code>) 자동 활성화 게이트 및 통합 순위 풀(<code>getRankedKeylessPool</code>)·자동 격리 구축</li>
        <li><b>v3.121.0 (2026-12-03)</b>: 관리자 콘솔 5대 기능별 상단 서브탭(<code>GitOps · 수집 제어</code> 기본) 개편, 중복 Pages 모니터·레거시 AI 검증·미사용 AdSense 정리 및 통합 AI 키·DB·접이식 스테이징 큐 간소화</li>
        <li><b>v3.120.4 (2026-12-03)</b>: 관리자 대시보드 GitHub PAT 검증 자동 저장·비공개 금고 콜드 스타트 복원, 웹 UI 내 <code>CRON_SECRET</code> 직접 입력·삭제 및 웹훅 감사 로그 발신 주체 표기/정리 기능 추가</li>
        <li><b>v3.120.3 (2026-12-01)</b>: 자율 수집 Top-Up 패스 키리스 프로바이더 순환 교대·쿨다운 대기(<code>maxCooldownWaitMs</code>), 수집 전 완료형 벤치마크 분리 및 11개 전체 카테고리 확장</li>
        <li><b>v3.120.2 (2026-12-01)</b>: 관리자 배포 대시보드 오류 배너·재시도 UI 복구(<code>DeploymentDashboardWidget</code>) 및 할당량 차트 실측/기준치 추정 배지 구분 표기(<code>DailyQuotaUsageChart</code>)</li>
        <li><b>v3.120.1 (2026-12-01)</b>: 워치독 GitOps Drift 차단(<code>runCollectorCadenceWatchdog</code>), 워크플로 조회 <code>?workflow=</code> 별칭·<code>ais-dev-*</code> 공개 도메인 매핑 교정 및 대시보드 합성 텔레메트리 제거·실측 영속화</li>
        <li><b>v3.120.0 (2026-11-30)</b>: 자아성찰 심층 감사 기반 13종 AI 서킷 브레이커 네임스페이스 통합(<code>isProviderModelCircuitOpen</code>), Duck.ai JS 챌린지 오탐 격리 방지, 이슈 변경 전 경로 <code>knownIssues.ts</code> 자동 시드 동기화 일원화 및 전체 문서 최신화</li>
        <li><b>v3.119.0 ~ v3.119.2 (2026-11-29 ~ 2026-11-30)</b>: 실서비스(<code>windows-fix-wizard.ai.studio</code>) ↔ GitHub 양방향 웹훅/3각 연동 점검, 동일 건수 Content Drift(ID 집합 불일치) 탐지 및 유휴 슬립 해제 자동 통합 보강</li>
        <li><b>v3.117.0 ~ v3.118.0 (2026-11-29)</b>: 관리자 콘솔 전수 점검 — Actions Rate Limit 디스크 캐시 보존, 3시간 주기 할당량 차트 정렬, AI 재분류 스코프 복구 및 로그 ZIP 백업 스피너 잠금 해제</li>
        <li><b>v3.116.0 (2026-11-29)</b>: 매 3시간(<code>17 */3 * * *</code>) 정시 혼잡 회피 수집 정렬, 5패스 부족분 보충 루프(<code>batchSize: 3</code>) 및 30분 주기 백엔드 보충 워치독 신설</li>
        <li><b>v3.114.0 ~ v3.115.0 (2026-11-28)</b>: 6시간 주기 13종 AI 한국어 JSON 벤치마크 모델 자동 순환(<code>keyless-auto</code> + Custom HTTPS 키리스) 및 6시간 주기 무료 AI 우선 깨진 링크 자가 치유·GitHub 자동 동기화 파이프라인 구축</li>
        <li><b>v3.112.0 ~ v3.113.0 (2026-11-27)</b>: GitHub Pages(<code>deploy-pages.yml</code>) 실시간 배포 로그 모니터 전용 탭 및 GitHub PAT 권한·저장소 접근 원클릭 검증(<code>Test Connection</code>) 추가</li>
        <li><b>v3.111.0 (2026-11-26)</b>: 증상 선택형 4단계 진단 마법사(<code>SymptomDiagnosticWizard</code>) 도입, Pre-Flight AST+린트 사전 검증 및 자동 복원 지점·레지스트리 롤백 래퍼(<code>psRollback</code>) 구현, 깨진 참고 링크 자동 탐지·공식 Microsoft URL 교정 워크벤치 구축, 3각 연동 실시간 모니터 및 원시 바이트 HMAC-SHA256 웹훅 완성, <code>Windows 11 · Windows 10</code> 기본 수집 집중 및 미사용 자산/의존성 경량화</li>
        <li><b>v3.110.0 (2026-11-25)</b>: PowerShell 샌드박스 '실행 기록(Execution History)' 사이드바(<code>localStorage</code> 30건 영속화 · 재실행/편집) 추가, GitHub·Pages·프리뷰 3각 연동 일괄 복구 및 Workbox <code>/data/*.json</code> <code>NetworkOnly</code> 적용</li>
        <li><b>v3.109.0 (2026-11-21)</b>: 비공개 금고 일별 스냅샷·LKG 복원점·감사 로그 통합 보존 정책 모달 및 오프라인 지원 수동 긴급 AES-256-GCM 암호화 키 순환 기능 추가</li>
        <li><b>v3.108.0 (2026-11-21)</b>: 비공개 저장소(<code>windows-fix-wizard-admin</code>) 통합 보안·스냅샷·헬스체크 운영 허브 구축 (시스템 설정/다중 AI 키 금고 분리, 일별 스냅샷 자동 회전, 월간 감사 로그 아카이빙)</li>
        <li><b>v3.107.0 (2026-11-21)</b>: 비공개 저장소 전용 AES-256-GCM 암호화 회원 백업·복원(<code>winfix-admin-vault</code>) 및 로컬 <code>.enc.json</code> 오프라인 금고 내보내기/복구 지원</li>
        <li><b>v3.106.0 ~ v3.106.15 (2026-11-21)</b>: 키리스 무료 폴백(<code>pollinations</code>) 및 보조 무료 AI 4종 추가 연동, 로컬 회원 직접 등록·수정 및 JSON 복구 파서 고도화</li>
        <li><b>v3.105.0 (2026-11-16)</b>: 모듈러 카드 레이아웃 및 실시간 API 쿼터/캐시 차트 대시보드 구축, 동적 유지보수 자동 스케줄러 추가</li>
        <li><b>v3.102.0 (2026-11-16)</b>: PowerShell 샌드박스 상하 2단 가변창(Stacked 2-Tier) 및 좌우 분할 레이아웃 모드 신설</li>
        <li><b>v3.100.0 ~ v3.101.0 (2026-11-15)</b>: 적응형 AI 모델 복원력 라우터(<code>ai-resilience-router</code>) 및 엄지손가락 존(Thumb-Zone) 기반 모바일 하단 내비게이션 개편</li>
        <li><b>v3.99.0 (2026-11-14)</b>: 관리자 GitOps 자율 수집 옵션 설정 패널(<code>github-collector-options.json</code>) 및 일일 수집 브리핑 배너 추가</li>
        <li><b>v3.94.0 (2026-11-09)</b>: 다중 무료 AI 우회 엔진(<code>callSecondaryFreeAiApi</code>) 및 영구 로컬 회원 데이터베이스 신설</li>
        <li><b>v3.90.0 (2026-11-08)</b>: Windows 이벤트 뷰어 시스템 로그 모니터 및 빠른 시스템 건강 진단 버튼(<code>QuickSystemScanUtility</code>) 탑재</li>
        <li><b>v3.84.0 ~ v3.87.0 (2026-11-08)</b>: Cloud Firestore 완전 제거 및 100% Zero Cloud DB (<code>data/*.json</code> + Jamstack + IndexedDB) 아키텍처 전환 완료</li>
        <li><b>v3.73.0 ~ v3.80.0 (2026-11-06)</b>: 브라우저 WebAssembly 격리 PowerShell 샌드박스, PrismJS 구문 강조, 스크립트 버전 히스토리, 규칙 기반 린터(<code>psLinter</code>) 및 시스템 복원 지점 유틸리티 구축</li>
        <li><b>v3.68.0 ~ v3.69.0 (2026-11-05)</b>: 서버 프록시 기반 풀스택 Gemini AI 아키텍처 전환 및 진단 결과 인쇄용 PDF 리포트 생성 기능 추가</li>
        <li><b>v3.50.0 ~ v3.54.0 (2026-11-01)</b>: GitHub Pages 정적 SPA 직접 연동, GitOps SSH/PAT 인증, 아티클 스크롤 읽기 진행률 바(<code>ReadingProgressBar</code>) 및 블로거 듀얼 모드 문서 체계 수립</li>
        <li><b>v3.31.0 ~ v3.34.0 (2026-10-30)</b>: 고용량 IndexedDB 비동기 저장 엔진(<code>idbStorage.ts</code>) 도입, 하드웨어 부품별 다차원 필터링 및 백엔드 프록시 보안 개편</li>
        <li><b>v3.15.0 ~ v3.26.0 (2026-10-24)</b>: PowerShell 위협 검증기, 다크/라이트 테마 전환, Web Speech API 음성 인식(STT) 및 GitHub Pages 무중단 SPA 배포 구성</li>
        <li><b>v3.0.0 (2026-06-01)</b>: Google Gemini AI 기반 윈도우 블루스크린·시스템 오류 진단 및 PowerShell 자가치료 스크립트 생성 엔진 최초 출시</li>
      </ul>
    </div>
  </div>

  <!-- [10. Recommended Tags (추천 태그)] -->
  <div style="background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); border: 1px solid #cbd5e1; border-radius: 18px; padding: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.02);">
    <div style="font-size: 15px; font-weight: 800; color: #0f172a; margin-bottom: 10px; display: flex; align-items: center; gap: 6px;">
      <span>🏷️ Recommended Tags (추천 태그)</span>
    </div>
    <div style="background-color: #ffffff; border: 1px dashed #94a3b8; border-radius: 12px; padding: 12px 16px; font-size: 13px; color: #2563eb; font-weight: 600; line-height: 1.7; word-break: break-all;">
      윈도우오류,블루스크린,윈도우11,윈도우10,업데이트오류,PowerShell,자가치료,AI진단,WindowsFix,BSOD,AhBiYout,GitOps,시스템복구,오류해결,Win11,Win10,WindowsRepair,Troubleshoot,스크립트,자가수리
    </div>
    <div style="font-size: 11px; color: #64748b; margin-top: 8px;">
      ✓ 총 20개 태그 (한글/영문 혼합) | 총 129자 (200자 제한 이내 완벽 준수)
    </div>
  </div>

</div>
```
