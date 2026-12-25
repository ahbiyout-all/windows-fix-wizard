# 📝 구글 블로거 [작성 모드 (서식 있는 텍스트)] 전용 포스팅 문서 (v3.125.16)

> **안내**: 본 문서는 구글 블로거(Blogger / Blogspot)의 **[작성 모드 (서식 있는 텍스트)]** 에디터에 그대로 드래그하여 복사/붙여넣기(`Ctrl+C` → `Ctrl+V`)하여 바로 발행할 수 있도록 최적화된 서식 텍스트 포스팅 문서입니다.  
> 지정된 순서: **1.제목 → 2.본문 → 3.업데이트 → 4.앱 그림 → 5.다운로드 → 6.버전정보 → 7.시스템 요구 사항 → 8.제작자 및 공식 채널 안내 → 9.전체 업데이트 → 10.추천 태그**를 엄격히 준수합니다.

---

# [1. 제목]
[윈도우 오류 해결] 블루스크린·업데이트 오류 AI 4단계 마법사로 안전하게 자가치료하는 방법 (Windows Fix Wizard v3.125.16)

---

# [2. 본문]
Windows 11이나 Windows 10 PC를 업무, 학업, 게임으로 사용하다 보면 예고 없이 찾아오는 **블루스크린(BSOD)**, 멈추거나 실패하는 **윈도우 업데이트 오류(`0x80070005`, `0x800f081f`, `0x80240034` 등)**, **와이파이/네트워크 끊김**, **디스크 100% 점유율 및 프리징** 때문에 귀중한 시간과 작업 내용을 잃어버리곤 합니다.

인터넷 검색으로 찾은 오래된 블로그 글이나 출처 불명의 레지스트리 수정 명령어는 현재 Windows 빌드와 맞지 않거나 오히려 시스템을 손상시킬 위험이 큽니다. 더구나 일반 사용자는 에러 코드조차 뜨지 않는 애매한 증상 앞에서 무엇을 검색해야 할지조차 막막한 경우가 많습니다.

**Windows Fix Wizard (윈도우 문제 해결 마법사)**는 이러한 불안을 없애기 위해 설계된 100% 무료 무설치 웹 진단·자가치료 플랫폼입니다.

### 💡 왜 Windows Fix Wizard를 사용해야 할까요?
1. **증상 선택형 4단계 진단 마법사**: 오류 코드를 몰라도 **문제 영역 → 세부 증상·발생 시점 → Windows 11/10 환경·롤백 옵션 → 내장 DB 및 AI 복합 진단** 순서로 클릭 몇 번만으로 정확한 처방을 받습니다.
2. **복구 스크립트 사전 안전 검증 & 자동 롤백 래퍼**: 실행 전 AST 보안 분석과 17종 품질 린트(`Pre-Flight`)를 통과한 스크립트만 제공하며, **자동 롤백 옵션**을 켜면 실행 직전 `Checkpoint-Computer` 복원 지점과 수정 대상 레지스트리 백업(`Restore_Registry.cmd`)을 스크립트 상단에 자동으로 결합합니다.
3. **WebAssembly PowerShell 샌드박스 & 실행 기록 사이드바**: 내 PC에 스크립트를 바로 실행하기 전에 브라우저 격리 샌드박스에서 동작을 미리 시험해 보고, 성공한 진단 명령을 `localStorage` 실행 기록 사이드바에서 언제든 1-클릭 재실행·편집할 수 있습니다.
4. **Google Gemini AI 실시간 검색 그라운딩 & 하이브리드 무가입·무키 자동 발굴 풀**: 최신 Windows 11(24H2/23H2)·Windows 10 패치 이슈까지 실시간 검색 그라운딩과 하이브리드 무키 자동 발굴·자동 교체 라우터로 끊김 없이 진단합니다.
5. **1,680+ 공인 데이터베이스 & 3시간 주기 GitOps 자율 수집**: 검증된 내장 가이드북(12대 공식 카테고리)과 3시간마다(`17 */3 * * *`) 자동 업데이트되는 GitHub Actions 기반 해결책 피드를 IndexedDB 오프라인 캐시로 빠르게 검색할 수 있습니다.
6. **100% 무료·무가입·무설치 오픈소스 웹 앱**: 별도 회원가입이나 로그인, 클라우드 DB 과금 없이 브라우저에서 즉시 모든 진단·추천·보관함 기능을 사용 가능하며, 바탕화면 바로가기 및 PWA 앱 설치도 지원합니다.

---

# [3. 업데이트]
### 🚀 이번 v3.125.16 최신 버전 주요 업데이트 안내
- **페이지 마운트 복구 · 초대형 번들 지연 로딩 코드 분할 & Service Worker 자가 치유 (v3.125.16)**: 정적 import 되던 `knownIssues.ts`(`13.94 MB`)·`jszip`·16종 관리자/보조 패널을 `React.lazy` 및 동적 청크로 분리하고 초기 동기 `localStorage` 다중 파싱을 제거해 초기 로딩 지연을 근본 해소했습니다. 또한 `index.html` 부팅 스플래시(20초 워치독 · 스크립트/모듈 에러 캡처)와 개발 서버 `/sw.js`·`/workbox-*.js` 자가 등록 해제 미들웨어·정적 HTML/SW `Cache-Control: no-store` 및 `knownIssues` Workbox 프리캐시 제외(`globIgnores`)를 적용해 `Mount timeout` 화면 멈춤을 방지합니다.
- **자아성찰 심층 감사 · 보안 시크릿 마스킹 · SMTP 준비 상태 & 실시간 운영 이벤트 파이프라인 정비 (v3.125.14 ~ v3.125.15)**: 유지보수·설정 API(`POST /api/maintenance`, `/api/settings/maintenance`) 응답에 `maskSystemConfigSecrets`와 공통 `buildMaintenanceReadiness` 요약을 적용하고, 스냅샷·LKG 복원에 6대 로그 컬렉션(`logs_script_rating`, `system_event_logs` 포함)을 일원화했습니다. 가짜 이벤트 샘플 재시드 제거 및 실시간 운영 이벤트 미러링(XML 이스케이프), SMTP 미설정 시 `simulated: true` 샌드박스 정직 표기·비밀번호 검증 배지, `runCollectorCadenceWatchdog` 점검 하트비트 기록, `GET /api/ai/key-status` `degraded` 폴백 진단 및 `aud-5` 연동 감사 항목을 추가했습니다.
- **중복 정리 후 자동 GitHub 동기화 · 원인/해결법 분석 3가지 대응 & 공통 AI 생성 표준 통합 (v3.125.8 ~ v3.125.13)**: `lib/issue-generation-standards.ts`로 앱·서버·GitHub 수집기의 12개 공식 카테고리, 파괴적 PowerShell 차단(`hasDestructivePowerShellCommand`), `strict2xx` 링크 검증, **동일 오류 코드라도 원인·해결법이 다르면 수집 허용** 기준을 통일했습니다. 또한 파트별 선택 수집과 유지/삭제 나란히 비교 미리보기 모달, 원인·해결법·명령어 유사도 기반 **`둘 다 유지` / `해결법 병합` / `중복 삭제`** 3가지 대응 및 정리 직후 GitHub `overwriteRemote` 자동 동기화를 지원합니다.
- **가이드북 20건 분할 렌더링 · 레거시 타임스탬프/카테고리 정합화 · 백업 복원 GitHub 푸시 (v3.125.0 ~ v3.125.7)**: 초기 20건 분할 렌더링(`더 보기` 페이징)으로 로딩 병목을 제거하고, 873개 레거시 타임스탬프 ISO 정규화 및 134건 카테고리 12종 통합, `Windows Server` 접두사 OS 필터, `Dry-Run` 백업 복원 직후 안전 병합/원격 덮어쓰기 GitHub 푸시, 7번째 로그(`script_rating`) 버튼과 `logs/summary` 라우트 순서 충돌·루프백 오탐 차단을 완료했습니다.
- **깨진 참고 링크 워크벤치 동작 고도화 & 단일 계층 플랫 UI 개선 (v3.124.2)**: 자가 복구 판정·수동 스캔에 잘못된 Learn 경로 및 차단 출처 패턴 검사를 통합하고, `blocked-sources`·`clear-cooldowns`·실시간 `verify-url` 관리자 API를 추가했습니다. 중첩 박스를 제거한 4-메트릭 진행률/비중 요약, `차단 출처` 관리 탭 포함 5탭 구성, 검색·엔진 필터·`20건씩` 페이지네이션, 배치 정책 인라인 편집, 건너뜀 사유 펼침, 원클릭 복사 및 자연어 상태 표기를 적용했습니다.
- **부족 카테고리 가중 우선 수집 · 반복 깨진 링크 출처 차단 · 격리 AI 모델 정리 & 관리자/모바일 UX 고도화 (v3.124.0)**: `파일 시스템/저장소`·`성능/프리징` 등 부족 카테고리와 하위 주제를 부족도 제곱 가중치로 우선 수집하고 `ko-kr`/`en-us` 로케일 URL 규칙과 `protectedBroadPrefixes` 안전 가드를 적용한 `data/blocked_link_sources.json`(8건 차단)을 도입했습니다. `pruneAndRebalanceRegistryModels()`로 격리된 무키 모델 4종과 고아 벤치마크 2건을 정리해 실사용 검증 모델 순으로 재정렬하고, 관리자 4-메트릭 요약 스트립 및 모바일 검색 지우기(`X`)·단일 행 가로 스냅 스크롤 필터·`필터 초기화` 버튼을 추가했습니다.
- **대량 데이터 수집 모드 전 AI 한도 소진 시 안전 저장/동기화 자동 중지 · 최단 복구 시각 자동 예약 & 체크포인트 이어받기 (v3.123.23)**: 장시간 대량 수집 중 모든 AI 프로바이더의 일일 한도(RPD)·분당 쿨다운이 소진되면 `handleQuotaExhaustionAutoStopAndSchedule`가 기존 `stagedIssues`와 `pendingGitOpsCommit`을 무경고(`auto-stop`) 방식으로 안전 저장·GitOps 동기화한 뒤 수집을 중지합니다. 동시에 서버 `GET /api/ai/recovery-window`가 Gemini 일일 리셋(PT 자정+5분)·429 쿨다운·OpenCode/HuggingFace/무키 풀 서킷 중 가장 빠른 복구 시각을 보안 마스킹 없이 산출해 `localStorage`(`winfix_batch_resume_checkpoint`)에 체크포인트를 보존하며, `HH:MM:SS` 실시간 카운트다운, `visibilitychange`/타이머 자동 이어받기(최대 6회), `지금 즉시 재개`·`예약 취소` 제어 및 관리자 감사 로그 기록을 제공합니다.
- **24h 관리자 기록 점검 · AI 레지스트리 경합/서킷 오표기 해소 · 30분 워치독 332초 행/중복 생성 해결 & Pollinations/Kilo 라우터 안정화 (v3.123.22)**: `discoverLiveModels()`가 Pollinations 모델 `aliases`(`gpt-oss-20b`, `ovh-reasoning`, `gpt-oss`, `mistral`)를 추출해 깨진 `openai-fast` 대신 정상 작동 모델을 우선 배치하고, 익명 `401 missing_api_key`로 전환된 `LLM7` 시드 제거 및 `securityRejectedCount` 분리(`보안차단 1` 오탐 해소)·`-free` 고속 모델(`upstage/solar-mini-4-5-free`) 허용·비대화형(`summarise`/`toolcall`/`lyria`) 제외·커스텀 게이트웨이 모델별 서킷 격리·Pollinations `402` 일시 쿨다운 분리를 적용했습니다. 또한 부팅 스케줄러 시차 분리(`65s`/`120s`), `quarantinedCount` 저장 시 실시간 재계산, `runAiSyncInternal` 이중 키리스 호출 제거·280개 고유 오류 코드 프롬프트 확장·빈 패스 2회 조기 중단 및 `Duplicate Filter Hold` 분리를 통해 자율 수집 워치독 안정성을 대폭 높였습니다.
- **OpenCode Zen (`opencode.ai/zen/v1`) 14번째 AI 프로바이더 연동 · `$0` 무료 모델 6시간 실시간 자동 동기화 (v3.123.21)**: `discoverLiveModels()`에서 OpenCode Zen 공개 모델 목록을 6시간마다 자동 수집해 `$0` chat-completions 모델(`deepseek-v4.1-flash-free`, `mimo-v2.6-flash-free`, `big-pickle`, `nemotron-3.5-lightning-free`, `flint-v1.1-free`, `hy4-flash-free`, `iceman-free`)을 실시간 반영하고, 관리자 AI 탐색기·키 패널에서 `opencode.ai/auth` 무료 계정 키 등록·`Ping`·한국어 JSON 검증·주력 승격을 지원합니다. 공용 서버 IP의 익명 호출 제한(`HTTP 429 FreeUsageLimitError`)으로부터 무키 풀을 보호하기 위해 `free-account` 키형으로 분리하고 `reasoning_content` 추출 및 퇴역 모델 `400/404` 6시간 서킷 격리를 적용했으며, `flint-v1.1`·`nemotron-3.5-lightning`은 기존 `Kilo Free Gateway` 키리스 풀로 즉시 사용할 수 있습니다.
- **대량 자동 수집 30분 0건 대기 루프 근본 수정 · 무키 AI 영구 잠금 해제 & 온디맨드 자동 복구 (v3.123.20)**: `Kilo Code` 등 커스텀 무키 게이트웨이의 영구 차단(`consecutiveFailures >= 3`)을 제거해 15분 `cooldownUntil`과 모델별 서킷 브레이커(`openrouter/free`, `nemotron-3.5-lightning:free` 시드 우선 배치 · 최대 6개 모델 순회 · 성공 시 영속 초기화)로 전환하고, `Pollinations` 400/404 오류 시 실시간 벤치마크 점수 즉시 강등(`score: 0`)·`callUnifiedKeylessPool` Pass 3 온디맨드 자동 복구·`executeServerGeminiCall`의 `KEYLESS_EXHAUSTED` vs 일시 429 분리 및 `runBatchCollection` 1회 1건 경량 수집·2~4회 쿨다운 제한·종료 상태 UI 유지를 구현했습니다.
- **관리자 콘솔 자아성찰 감사 · AI 레지스트리 동시성 보호 · 피드/입력/감사 실측 강화 & 관리자 UI 안정화 (v3.123.19)**: `POST /api/audit/self-reflection`의 고정 점검을 실시간 `issues.json`·`github-feed.json` 무결성 검증으로 전환하고, `discoverAndRotateModels` 단일 실행 뮤텍스·최신성 게이트 및 `mergeNewerRegistryStateFromDisk` 병합 보존을 도입했으며, `sanitizeFeedMetadata` 피드 거절 스텁 차단(잔류 `"제공 불가"` 스텁 1건 제거, 246건 일치)·로컬 조회 맵 순서 교정·방문자 차단/자동 정리 입력 검증 및 Vault 정제·클라우드 API 키 서버/로컬 병합·5개 관리자 패널 타이머 정리와 할당량/이벤트 로그 재시도 UI를 반영했습니다.
- **대량 자동 수집 파이프라인 정교화 · AI 거절 스텁(`제공 불가`) 차단 · 정규 코드 중복 방지 & 246건 전수 동기화 (v3.123.18)**: `runBatchCollection`의 무료 AI 일시 쿨다운(`batchCooldownWaitsRef`)을 치명 오류 카운트와 분리해 조기 중단을 해소하고, 전체 11대 카테고리 프롬프트 확장·신규 수집 URL Strict `2xx`/Learn 그라운딩·`extractCanonicalErrorCodes` 정규 코드 중복 차단·`/windows/deployment/usmt` 오매칭 차단·`isInvalidOrRefusalIssue`(`제공 불가`/`prohibited`/`omitted`) 스텁 차단을 적용했으며, 오염 스텁 1건 제거 및 `0xC02625A0`·`0x88890019` 공식 Learn 문서 보강으로 `data/issues.json`·`knownIssues.ts`·`github-feed.json`(`246건`) 전수 무결성을 달성했습니다.
- **자아성찰 심층 감사 · 아웃바운드 URL/DNS 심층 방어 · `script_rating` 수명주기 통합 & 240건 전수 링크 정합화 (v3.123.17)**: 아웃바운드 URL·리다이렉트·DNS 검증(`isPrivateOrReservedIp`, `assertPublicHostnameResolves`, `redirect: 'manual'`, `isSafeGithubDownloadUrl`)과 `sanitizePlainValue` 재귀 정제를 도입해 사설망·IPv6 매핑·중첩 오염을 차단하고, `logs_script_rating` 5대 수명주기(정리/요약/감사/ZIP/복원) 통합·수동 푸시 `knownIssues.ts` 동기화·미인증 401 방지 및 `0x80073CF6`·`0x80073D05`·`0x800f0922` 3건 HTTP 200 교정(240건 전수 무결성)을 완료했습니다.
- **24h 관리자 기록 점검 · AI 텔레메트리 경합 수정 · MS Learn 검색 정밀도 개선 & 24h 신규 링크 HTTP 200 정합화 (v3.123.16)**: `mergeTelemetryFromDisk`를 `saveAiModelRegistry` 기본 저장 경로에 통합해 모델 탐색 중 키리스 AI 사용량이 덮어씌워지던 경합을 해소하고, `searchMicrosoftLearnOfficialDocs` 심볼 쿼리·어간 매칭·개념 가이드 우선 순위와 `isOffTopicMicrosoftUrl` 비관련 서브시스템(`Windows Search`·`Sandbox`·`Teams`) 차단을 강화했으며, 최근 24시간 신규 이슈(`0x88890018`, `0x00000109`)의 403 링크를 HTTP 200 공식 Learn 문서로 교정했습니다.
- **24h 관리자 기록 점검 · Win32/HRESULT 코드 구간 자동 검증 · 유지보수 0건 오표기 해소 & 238건 정합화 (v3.123.15)**: `isOffTopicMicrosoftUrl`에 `0x8007XXXX`·`ERROR_<num>`과 Learn `system-error-codes--A-B-` 문서 구간 대조 검증기를 추가하고, `runMaintenance`의 `문서 0건 링크 검증` 오기록(`checkedCount: 0`) 해소·원격 병합 `!keepLocalLinkState` 무의미 재저장 루프 차단·`0x8007000E` 교정 및 전수 238건 Strict HTTP 200 무결성을 달성했습니다.
- **24h 관리자 기록 점검 · 원격 역오염/역제안 이중 차단 · 유지보수 경고 재산정 & 232건 무결성 복구 (v3.123.14)**: `syncGithubDatasetIntoMainData`와 `saveIssuesToServer`에서 로컬 검증 완료 클린 이슈가 구형/오류 원격 데이터로 덮어씌워지는 재동기화 루프와 허위 `hasBrokenLinks` 재유입을 차단하고, 유지보수 직후 잔여 오류 건수를 즉시 재산정하며 `sanitizeAndDeduplicateLinkProposals` 역전(`learn`→`support`) 제안 정화 및 `hasMalformedSupportMicrosoftUrl` 변형 GUID 차단 확장·전수 232건 Strict HTTP 200 공식 Learn 문서 정합화를 완료했습니다.
- **24h 관리자 기록 감사 · Support GUID/Taxonomy 2b 구조 검증 & WAF/429 오탐 해소 · 231건 전수 링크 교정 (v3.123.13)**: `hasMalformedSupportMicrosoftUrl`로 AI 변형 GUID를 차단하되 HTTP 200 MS Support Taxonomy 2b 경로를 정확히 허용하고, Azure Front Door WAF `403`(`x-azure-ref`)과 실제 `404` 분리·2건/250ms 페이싱·수집기/서버 Strict HTTP `2xx` 그라운딩·원격 병합 보호 가드(`localVerifiedCleanAfterRemote`) 및 231건 지식베이스 링크 전수 교정을 완료했습니다.
- **24h 관리자 기록 전수 감사 · Vault 상태 보호 & 워치독·링크 제안 정화 (v3.123.12)**: Private Vault 복원 시 최신 유지보수·검증 타임스탬프 역덮어쓰기를 차단하고, 워치독 키리스 페일오버 오류 귀속 정화·신규 수집 URL HTTP 200 실검증·원격 제안 병합 중복 제거(`sanitizeAndDeduplicateLinkProposals`)·Store/개발자 경로 오매칭 차단 및 MS Learn 포럼 하향·4건 교정을 완료했습니다.
- **자아성찰 심층 감사 · 오매칭 Microsoft URL 차단 & `brokenLinks`·시드 스크립트 정합화 (v3.123.11)**: `isOffTopicMicrosoftUrl` 및 Learn 검색 관련도 임계치 강화로 비-Windows 제품·주제 불일치 URL 유입을 차단하고, 잔여 `brokenLinks` 오경보 제거·오매칭 4건 교정·시드 이슈 7건 마법사/로컬 진단 PowerShell 스크립트 생성 폴백을 통일했습니다.
- **AI 거절 스텁 차단 · 일반 포털 오치환 방지 · Git Trees 원자 커밋 (v3.123.7 ~ v3.123.10)**: `isInvalidOrRefusalIssue`로 AI 제외 목록 오독 스텁 유입을 차단하고, 제네릭 `/windows/resources/` 오치환 방지·Microsoft Learn 공식 API 그라운딩·원격 링크 이력/제안 병합·워치독 키 쿨다운 재필터링·Git Trees API 단일 원자 커밋·실측 일일 쿼터 동기화를 구축했습니다.
- **진단 마법사 1:1 집계 · GitOps 합집합 푸시 & 관리자 콘솔 보안 (v3.123.3 ~ v3.123.6)**: 수집기 JSON 래퍼 언래핑·GitHub 원격 합집합 병합·진단 마법사 6대 영역 1:1 상호 배타 분류·미인증 콘솔 401 게이트·경고 메일 테스트 발송 복원·`adminAuth` 공용 유틸을 적용했습니다.
- **공개 회원가입 폐지 · 무로그인 즉시 이용 & 일일 할당량 연속 보정 (v3.123.0 ~ v3.123.2)**: 일반 사용자 회원가입 없이 즉시 진단·익명 추천·로컬 보관함(`나의 실험실`)을 이용할 수 있도록 개편하고, 관리자 5대 서브탭·2탭 인증·일일 할당량 연속 보정 및 Gemini 멀티키 페일오버를 완성했습니다.
- **증상 선택형 4단계 진단 마법사 & 하이브리드 무키 AI + Pre-Flight 자동 롤백**: 문제 영역→증상 칩→PC 환경→복구 처방 퍼널, `Checkpoint-Computer`·`Restore_Registry.cmd` 자동 백업 및 13종 무료/무키 AI 자동 발굴 라우터(`keyless-auto`)를 제공합니다.

---

# [4. 앱 그림]
*(구글 블로거 [작성 모드]에서는 아래 레이아웃 목업을 그대로 사용하거나 실제 앱 스크린샷 이미지를 삽입하세요)*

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

> **주요 화면 구성**:
> - **1. 4단계 증상 진단 마법사**: 오류 코드를 몰라도 증상 칩을 골라 원인과 PowerShell 복구 스크립트를 즉시 도출합니다.
> - **2. Pre-Flight 안전 게이트 & 자동 롤백**: 실행 전 AST 위협·린트 점수를 검사하고 시스템 복원 지점 및 레지스트리 백업 래퍼를 자동 삽입합니다.
> - **3. PowerShell 샌드박스 & 실행 기록 사이드바**: 상하/좌우 분할 편집기에서 명령을 시뮬레이션하고 이전 실행 기록을 1-클릭으로 재실행합니다.
> - **4. 3각 연동 모니터 · 링크 자가치유 · Pages 배포 관제**: 실서비스 · GitHub · Pages 동기화, 실시간 배포 로그, 공식 Microsoft 링크 무결성을 통합 검증합니다.

---

# [5. 다운로드]
별도의 프로그램 설치 없이 웹 브라우저에서 바로 실행하거나 바탕화면 바로가기·PWA 앱으로 등록해 사용할 수 있습니다:

- 🚀 **실서비스 웹 브라우저 즉시 실행 (풀스택 AI 진단 · 무료)**:  
  👉 [https://windows-fix-wizard.ai.studio/](https://windows-fix-wizard.ai.studio/)
- 📄 **GitHub Pages 정적 PWA 미러 (오프라인 · 무설치 무료)**:  
  👉 [https://ahbiyout-all.github.io/windows-fix-wizard/](https://ahbiyout-all.github.io/windows-fix-wizard/)
- 💻 **공식 GitHub 최신 릴리즈 및 소스코드**:  
  👉 [https://github.com/AhBiYout-all/windows-fix-wizard](https://github.com/AhBiYout-all/windows-fix-wizard)
- 📌 **바탕화면 바로가기 및 PWA 설치**:  
  웹 서비스 접속 후 상단의 **[바탕화면 바로가기 만들기]** 또는 브라우저 주소창의 **앱 설치(PWA)** 버튼을 누르면 전용 아이콘으로 빠르게 실행할 수 있습니다.

---

# [6. 버전정보]
| 항목 | 사양 및 정보 |
| :--- | :--- |
| **소프트웨어 버전** | **v3.125.16 (Official Stable Release)** |
| **최신 업데이트 일자** | 2026년 12월 24일 (KST) |
| **소프트웨어 라이선스** | MIT License (개인 및 기업 무상 무료 이용 가능) |
| **기술 스택** | React 19, TypeScript, Express Node.js, Tailwind CSS v4, Motion |
| **AI 진단 엔진** | Google Gemini API (Search Grounding · 멀티키 페일오버) + 14종 무료/무키 AI(OpenCode Zen $0 포함) 및 하이브리드 자동 발굴 라우터 (`keyless-auto`) |
| **데이터 및 보안 아키텍처** | Zero Cloud DB (`1,680+` 공인 DB + 3시간 주기 GitOps 피드 + IndexedDB) · AES-256-GCM 비공개 관리자 금고 |

---

# [7. 시스템 요구 사항]
| 구성 요소 | 최소 및 권장 사양 |
| :--- | :--- |
| **지원 운영체제** | Windows 11 (24H2, 23H2 등 전 빌드), Windows 10, Windows Server |
| **지원 웹 브라우저** | Google Chrome, Microsoft Edge, Mozilla Firefox, Naver Whale, Safari 최신 버전 |
| **음성 인식 (STT)** | Chrome 또는 Edge 브라우저 (Web Speech API 지원) 권장 |
| **스크립트 실행 권한** | Windows PowerShell 관리자 권한 (`Run as Administrator`) |
| **오프라인 지원** | 최초 접속 후 1,680+ 내장 가이드북 및 IndexedDB 캐시 오프라인 검색 지원 |

---

# [8. 제작자 및 공식 채널 안내]
- 👤 **제작자 및 총괄 개발**: **AhBiYout** (GitHub: `@AhBiYout-all`)
- 🌐 **공식 구글 블로그**: [AhBiYout Vibe (https://ahbiyoutvibe.blogspot.com/)](https://ahbiyoutvibe.blogspot.com/)
- 💻 **공식 GitHub 저장소**: [https://github.com/AhBiYout-all/windows-fix-wizard](https://github.com/AhBiYout-all/windows-fix-wizard)
- 🏢 **공식 협력 네트워크**: [CISNet (https://www.cisnet.co.kr)](https://www.cisnet.co.kr)
- 📧 **기술 지원 및 문의**: [ahbiyoutwinfix@gmail.com](mailto:ahbiyoutwinfix@gmail.com)

---

# [9. 전체 업데이트]
*(Windows Fix Wizard `v3.0.0`부터 현재 `v3.125.16`까지의 **주요 기능 개선 히스토리**입니다)*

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
- **v3.123.22 (2026-12-17)**: 24h 관리자 기록 점검 — Pollinations `aliases`(`gpt-oss-20b` 등) 우선 정렬·익명 `401` LLM7 시드 제거 및 `securityRejectedCount` 분리(`보안차단` 오탐 해소)·`-free` 고속 모델 허용 및 `summarise`/`toolcall`/`lyria` 제외·`quarantinedCount` 실시간 재계산 및 `skipCircuitMerge` 수동 초기화·커스텀 게이트웨이 모델별 서킷 격리·부팅 스케줄러 시차 분리(`65s`/`120s`) 및 워치독 `332초` 행/중복 생성 방지(`280개` 고유 코드 프롬프트·이중 키리스 호출 제거·`Duplicate Filter Hold` 분리) 완료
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
- **v3.123.11 (2026-12-11)**: 자아성찰 심층 감사 — `isOffTopicMicrosoftUrl` 비-Windows·주제 오매칭 URL 차단 및 Learn 검색 관련도 임계치 강화, `brokenLinks` 잔여 오경보 전 구간 정합화·오매칭/404 4건 교정·제네릭 제안 정화, 시드 이슈 7건 마법사/로컬 진단 PowerShell 스크립트 폴백 통일 및 전 문서 `v3.123.11` 동기화
- **v3.123.10 (2026-12-11)**: AI 제외 목록 오독 더미 스텁(`isInvalidOrRefusalIssue`) 차단, 제네릭 `/windows/resources/` 오치환 방지 및 다국어 랭킹 강화, `runMaintenance` 점검 수 보정 및 무키 탐색 무효키 경합·텔레메트리 보존 수정
- **v3.123.9 (2026-12-10)**: GitHub 자동 통합 시 원격 링크 점검 이력 및 `link_repair_proposals.json` 병합, 워치독 매 패스 키 쿨다운 재필터링, AI 활성 모델(`effectivePrimaryProvider`/`Model`) 표시 복원 및 OVH 429 6시간 상한 표기·부팅 스케줄러 지연 분산
- **v3.123.8 (2026-12-09)**: Microsoft Learn 공식 검색 API(`searchMicrosoftLearnOfficialDocs`) 그라운딩 보강, 원격 병합 시 최신 로컬 링크 점검 이력 보존, 만료 텔레메트리 캐시 컴팩트 정리 및 일일 쿼터 벤치마크 실측 반영
- **v3.123.7 (2026-12-07)**: GitOps Git Data Trees API 단일 원자 커밋 전환, 수집 워치독 쿨다운 디스크 영속화, Microsoft 링크 429 완화 재시도 및 모니터링 일일 쿼터 실측 I/O·AI 호출 연동
- **v3.123.6 (2026-12-07)**: GitHub Actions 수집기 JSON 래퍼 언래핑·별칭 보강, 워크플로우 리베이스 충돌 안전 합집합 병합 및 슬립 기상 워치독 자동 보충 트리거
- **v3.123.5 (2026-12-06)**: GitHub 자동 푸시 원격 합집합 병합(Union-Merge)·`409/422` 재시도·Raw CDN 우회 및 유실 수집분 복구, 클라이언트 일괄 AI 수집 JSON 언래핑 보강
- **v3.123.4 (2026-12-06)**: 진단 마법사 6대 영역 1:1 상호 배타 분류로 중복 집계 해소, 라이브 DB 풀/카운트/GitHub 피드 총량 동기화 및 진단 마법사 DB 총계 배지 표시
- **v3.123.3 (2026-12-06)**: 관리자 콘솔 전수 점검 — 미인증 콘솔 조기 마운트·401 연쇄 요청 차단 게이트 적용, `adminAuth` 세션/다운로드 공용화, `fetchLogSummary` 재요청 루프 제거, 테스트 경고 발송 UI·API(`/api/engine/test-alert`) 복원, `monitoring` 분리 JSX 통합 및 백엔드 로그 심각도·정적 폴백 개선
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
- **v3.119.0 ~ v3.119.2 (2026-11-29 ~ 2026-11-30)**: 실서비스(`windows-fix-wizard.ai.studio`) ↔ GitHub 양방향 웹훅/3각 연동 정밀 점검, 동일 건수 Content Drift(ID 집합 불일치) 감지 및 유휴 슬립 해제 자동 통합 보강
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

# [10. 추천 태그]
윈도우오류,블루스크린,윈도우11,윈도우10,업데이트오류,PowerShell,자가치료,AI진단,WindowsFix,BSOD,AhBiYout,GitOps,시스템복구,오류해결,Win11,Win10,WindowsRepair,Troubleshoot,스크립트,자가수리
