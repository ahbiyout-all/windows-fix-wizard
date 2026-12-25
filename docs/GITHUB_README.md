# 🛠️ Windows Fix Wizard - GitHub Repository Documentation (v3.125.16)

[![Version](https://img.shields.io/badge/version-v3.125.16-blue.svg?style=flat-square)](https://github.com/AhBiYout-all/windows-fix-wizard/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg?style=flat-square)](../LICENSE)
[![GitHub Pages Deploy](https://github.com/AhBiYout-all/windows-fix-wizard/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/AhBiYout-all/windows-fix-wizard/actions/workflows/deploy-pages.yml)
[![GitOps Collector](https://github.com/AhBiYout-all/windows-fix-wizard/actions/workflows/windows-fix-collector.yml/badge.svg)](https://github.com/AhBiYout-all/windows-fix-wizard/actions/workflows/windows-fix-collector.yml)

본 문서는 **Windows Fix Wizard (윈도우 문제 해결 마법사)** 프로젝트의 GitHub 오픈소스 저장소 전용 종합 가이드 및 아키텍처 사양서입니다.

---

## 📌 주요 링크 (Official Channels)
- 🚀 **실서비스 웹 앱 (풀스택 AI · 3각 동기화)**: [https://windows-fix-wizard.ai.studio/](https://windows-fix-wizard.ai.studio/)
- 📄 **GitHub Pages 정적 PWA 미러**: [https://ahbiyout-all.github.io/windows-fix-wizard/](https://ahbiyout-all.github.io/windows-fix-wizard/)
- 💻 **공식 GitHub 저장소**: [https://github.com/AhBiYout-all/windows-fix-wizard](https://github.com/AhBiYout-all/windows-fix-wizard)
- 🌐 **공식 구글 기술 블로그**: [https://ahbiyoutvibe.blogspot.com/](https://ahbiyoutvibe.blogspot.com/)
- 🏢 **공식 제휴사 (CISNet)**: [https://www.cisnet.co.kr](https://www.cisnet.co.kr)

---

## 🌟 핵심 기술 스택 및 아키텍처
1. **Frontend**: React 19, Vite, Tailwind CSS v4, 지연 로딩(`knownIssues.ts`·`jszip`·16개 관리자/보조 패널 `React.lazy` 코드 분할) 및 20초 마운트 워치독·자가 복구 SW 해제, Workbox PWA (`NetworkOnly` 정적 JSON · `knownIssues` 프리캐시 제외), 무로그인 즉시 이용 체계(익명 `winfix_client_voter_id` 추천 · `LocalStorage`+`IndexedDB` `나의 실험실`), 2탭 관리자 전용 인증(`관리자 이메일 로그인` / `관리자 비상 인증`), 5대 관리자 콘솔 서브탭(`이슈 DB · 백업 · 관리자`의 파트별 선택 수집·중복 원인/해결법 비교 병합 및 정리 후 자동 GitHub 동기화·연동 준비 상태 요약 포함), 4단계 증상 선택형 진단 마법사(`SymptomDiagnosticWizard`), Pre-Flight AST·린트 및 자동 롤백 컴파일러(`src/utils/psRollback.ts`), PowerShell 샌드박스·실행 기록 사이드바, 실시간 `PagesDeploymentLogMonitor`
2. **Backend**: Express (TypeScript/Node.js), esbuild, Nodemailer(`simulated` 샌드박스 정직 표기 · `maskSystemConfigSecrets` 시크릿 마스킹), `DATA_DIR` 일관 스토리지, Zero Cloud DB (`data/*.json` `1,680+` 12대 공식 카테고리 이슈 원자적 로컬 저장 · `src/data/knownIssues.ts` 자동 시드 동기화 · Git Trees API 단일 원자 커밋 · `system_event_logs` 실시간 운영 이벤트 미러링), `lib/issue-generation-standards.ts` 공통 AI 생성/중복/비파괴 보안 가드, `ensureDailyQuotaStatsUpToToday` 실측 일일 할당량 자동 보정, 6시간 주기(`30 */6 * * *`) Microsoft Learn 검색 + 무료 AI 우선 깨진 참고 링크 자동 교정 엔진(`lib/link-repair-engine.ts` · 6홉 리다이렉트 & `isGenericMicrosoftLandingUrl`/`isOffTopicMicrosoftUrl` 오매칭 차단 + `brokenLinks` 실시간 정합화)
3. **AI Engine**: 14종 AI 프로바이더 + 하이브리드 무가입·무키 자동 발굴/자동 교체 라우터(`lib/ai-resilience-router.ts`: Gemini 멀티키 페일오버 + Groq · Mistral · NVIDIA · Cohere · OpenRouter `:free` · OpenCode Zen `$0` · Cloudflare · HF · Cerebras · DeepInfra · Pollinations 알리아스 연동 · OVHcloud · Duck.ai + `Kilo Code` `-free`/`:free`·공개 디렉터리/웹 검색 시드 우선 발굴 `custom:*` 키리스) · 6시간 주기(`15 */6 * * *`) 한국어 JSON 벤치마크 자동 순환 · `package.json` 동적 버전 연동 · 모델별 서킷 브레이커 실시간 카운트 · 시간 제한 쿨다운(`cooldownUntil`) · `key-status` `degraded` 폴백 진단 및 온디맨드 3차 자가 복구 · 진단 응답 정규화(`normalizeDiagnosticJsonResponse`) · `isInvalidOrRefusalIssue` 거절 스텁 차단
4. **Data Persistence & 3각 자동 연동**:
   - **Jamstack Static CDN & PWA**: `data/issues.json`, `data/github-feed.json`, `data/ai-model-registry.json`, `data/github-collector-options.json`을 GitHub Pages 정적 빌드에 포함해 0원 서빙
   - **Browser Storage**: High-Capacity IndexedDB (`src/utils/idbStorage.ts`) 기반 고속 인메모리 검색 및 사용자 지정 저장소·브랜치 병합
   - **GitOps Automation & HMAC Webhooks**: `.github/workflows/windows-fix-collector.yml`(매 3시간 `17 */3 * * *`, 회당 3건 목표 + 백엔드 30분 워치독, 기본 대상 `Windows 11, Windows 10`)과 `deploy-pages.yml`이 원시 바이트 기반 HMAC-SHA256(`x-winfix-signature-256`) 서명으로 `https://windows-fix-wizard.ai.studio`에 웹훅을 전송하고, 관리자 `TriangleSyncMonitor`가 건수 및 ID 집합 Content Drift를 실시간 관제합니다.
   - **Preview Wake-Up Catch-Up**: 서버 부팅·유휴 슬립 해제·탭 복귀(`visibilitychange`) 시 `/api/github/auto-integrate`가 GitHub Contents API로 CDN 지연 없이 이슈·피드·수집 옵션을 동기화합니다.
   - **Private Admin Vault**: 별도 비공개 저장소(`windows-fix-wizard-admin`)에 관리자 계정·시스템 설정·보안 금고 및 일별 스냅샷을 AES-256-GCM으로 암호화 백업·복원 (긴급 키 순환 정책 · 실서비스 헬스체크 지원, 공개 회원가입 비활성화 `403 SIGNUP_DISABLED`)

---

## 🛠️ GitHub Actions 워크플로 목록
| 워크플로 파일 | 역할 | 트리거 주기 / 기본 대상 | 권한 요구사항 |
| :--- | :--- | :--- | :--- |
| `.github/workflows/deploy-pages.yml` | GitHub Pages 웹 앱 빌드·정적 데이터 4종 배포 및 `pages-deploy` HMAC 웹훅 통지 | `main` 푸시 · 수동 디스패치 (`collector` 완료 후 옵션 연동) | `contents: read`, `pages: write`, `id-token: write`, `actions: read` |
| `.github/workflows/windows-fix-collector.yml` | Multi-AI/Gemini 실시간 수집(회당 3건), 모델 벤치마크/링크 점검, GitOps 커밋 및 HMAC 웹훅 | 매 3시간 (`17 */3 * * *`) 및 수동 디스패치 (`Windows 11,Windows 10`) | `contents: write`, `actions: write` |

---

## 🔍 자동화 파이프라인 E2E 검증 (`scripts/verify-sync-pipeline.sh`)
```bash
# 로컬 Express API + 보안 헤더 + HMAC/관리자 가드 + Pre-Flight AST·롤백 9단계([1/9]~[9/9]) 검증
npm run verify:sync

# 원격 Pages/실서비스 URL + TypeScript 린트 + PWA 빌드 포함 전체 검증
bash scripts/verify-sync-pipeline.sh --check-remote --shared-url https://windows-fix-wizard.ai.studio --with-build
```

---

## 📜 라이선스
MIT License. Copyright (c) 2026 AhBiYout.
