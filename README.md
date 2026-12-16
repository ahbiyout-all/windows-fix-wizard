# 🛠️ Windows Fix Wizard (윈도우 문제 해결 마법사)

[![Version](https://img.shields.io/badge/version-v3.123.21-blue.svg?style=flat-square)](https://github.com/AhBiYout-all/windows-fix-wizard/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg?style=flat-square)](LICENSE)
[![GitHub Pages Deploy](https://github.com/AhBiYout-all/windows-fix-wizard/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/AhBiYout-all/windows-fix-wizard/actions/workflows/deploy-pages.yml)
[![GitOps Collector](https://github.com/AhBiYout-all/windows-fix-wizard/actions/workflows/windows-fix-collector.yml/badge.svg)](https://github.com/AhBiYout-all/windows-fix-wizard/actions/workflows/windows-fix-collector.yml)

> **Google Gemini AI 실시간 웹 그라운딩 · 14종 무료/무키 AI(OpenCode Zen $0 포함) 자동 발굴·교체 라우터 · 무가입 공개 도구 & 관리자 전용 콘솔 · Zero Cloud DB (`data/*.json` + AES-256-GCM 비공개 백업 금고) · 실서비스(`windows-fix-wizard.ai.studio`)와 GitHub Actions/Pages 3각 자동 연동 파이프라인을 결합한 Windows 11 · Windows 10 시스템 복구 플랫폼**

---

## 🌐 공식 서비스 접속 및 리소스
- 🚀 **실서비스 웹 앱 (풀스택 AI · 3각 동기화)**: [https://windows-fix-wizard.ai.studio/](https://windows-fix-wizard.ai.studio/)
- 📄 **무료 정적 PWA 미러 (GitHub Pages)**: [https://ahbiyout-all.github.io/windows-fix-wizard/](https://ahbiyout-all.github.io/windows-fix-wizard/)
- 🌐 **공식 기술 블로그 (AhBiYout Vibe)**: [https://ahbiyoutvibe.blogspot.com/](https://ahbiyoutvibe.blogspot.com/)
- 💻 **공식 GitHub 소스코드 저장소**: [https://github.com/AhBiYout-all/windows-fix-wizard](https://github.com/AhBiYout-all/windows-fix-wizard)
- 🏢 **공식 협력 네트워크**: [https://www.cisnet.co.kr](https://www.cisnet.co.kr)

---

## 💡 주요 핵심 기능 (Key Features)

### 1. 🎯 증상 선택형 4단계 진단 마법사 & 14종 AI 자동 발굴·교체 라우터 (`keyless-auto`)
- 모든 방문자는 별도 회원가입 없이 가이드북·AI 오류 진단·PS 샌드박스·스크립트 검증기·나의 실험실(로컬 보관함)을 즉시 이용할 수 있으며, 오류 코드를 몰라도 **문제 영역 → 세부 증상·발생 시점 → PC 환경·자동 롤백 옵션 → 내장 DB 랭킹 처방 / AI 복합 진단**의 4단계 퍼널을 따라 맞춤형 해결책을 제시합니다.
- `lib/ai-resilience-router.ts`가 6시간마다(`15 */6 * * *`) 공개 카탈로그·웹 검색으로 신규 무키 엔드포인트를 보안·한국어 JSON 검증 후 자동 활성화(시드 우선 병합, 모델별 서킷 브레이커, 시간 제한 쿨다운 `cooldownUntil`, 단일 실행 뮤텍스 및 온디맨드 자동 복구 패스)하며, 14종 AI 프로바이더(Kilo Code · LLM7 · Pollinations · OVHcloud · Duck.ai · 자동발굴/커스텀 HTTPS 무키 게이트웨이 + Groq · Mistral · NVIDIA NIM · Cohere · OpenRouter `:free` · OpenCode Zen `$0` · Cloudflare · Hugging Face · Cerebras · DeepInfra + Gemini 멀티키)를 순환·장애 격리 및 우선순위 자동 교체합니다.

### 2. 🛡️ 복구 스크립트 사전 안전 검증(Pre-Flight AST+린트) & 자동 롤백 포인트 래퍼
- 스크립트 복사 또는 WebAssembly 샌드박스 모의 실행 전 **AST 보안 분석(`psVerifier`) + 17종 품질 린트(`psLinter`)** 사전 게이트를 실행합니다.
- 자동 롤백 옵션을 켜면 `Checkpoint-Computer` 시스템 복원 지점 생성과 수정 대상 레지스트리 키 자동 백업(`reg.exe export` + `Restore_Registry.cmd`)을 스크립트 상단에 멱등하게 결합합니다.

### 3. 🔗 6시간 주기 무료 AI 우선 깨진 링크 자동 탐지 & 공식 Microsoft URL 자가 치유
- 백엔드 6시간 크론(`30 */6 * * *`)과 워크벤치(`LinkRepairWorkbench`)가 깨진 참고 링크를 탐지해 무키·무료 AI 및 Gemini Search Grounding으로 공식 Microsoft 도메인(`learn.microsoft.com`, `support.microsoft.com`) + 리다이렉트 홉 검증 + HTTP 200 실검증을 통과한 URL을 자동 교정 반영하고 GitHub까지 동기화합니다.

### 4. 🔄 실서비스 · GitHub · GitHub Pages 3각 실시간 관제 & Content Drift 감지
- `.github/workflows/windows-fix-collector.yml`(매 3시간 `17 */3 * * *`, 회당 3건 목표 + 백엔드 30분 워치독)과 `deploy-pages.yml`이 **원시 바이트 기반 HMAC-SHA256(`x-winfix-signature-256`)** 서명으로 실서비스(`https://windows-fix-wizard.ai.studio`)에 `/api/github/sync` 및 `/api/github/webhook/heartbeat` 웹훅을 전송합니다.
- 관리자 **3각 연동 실시간 모니터(`TriangleSyncMonitor`)**와 **Pages 실시간 배포 로그 모니터(`PagesDeploymentLogMonitor`)**가 로컬/실서비스 · GitHub 저장소 · GitHub Pages 3노드의 건수뿐 아니라 동일 건수 ID 집합 Content Drift 및 피드/DB 실시간 무결성까지 진단합니다.

### 5. 📦 Zero Cloud DB + Jamstack PWA + AES-256-GCM 비공개 금고
- 외부 클라우드 DB 과금 없는 **로컬 파일 DB(`data/*.json`) + `src/data/knownIssues.ts` 자동 시드 동기화 + GitHub Pages 정적 PWA(`NetworkOnly`) + IndexedDB** 구조와 별도 비공개 저장소 AES-256-GCM 암호화 백업·긴급 키 순환·실시간 자가성찰 감사를 제공합니다.

---

## 🏗️ 시스템 아키텍처 (System Architecture)

```
[사용자 브라우저] (Desktop / Mobile / PWA)
       │
       ├─► [GitHub Pages 정적 PWA] ──► data/issues.json · github-feed.json · ai-model-registry.json (NetworkOnly)
       │         │
       │         └─► [IndexedDB 로컬 스토리지] (오프라인·초고속 인메모리 검색)
       │
       └─► [Express Node.js 풀스택 API (https://windows-fix-wizard.ai.studio)]
                 │
                 ├─► /api/ai/*      ──► Gemini 멀티키 + 14종 무료/무키 AI 6시간 한국어 JSON 벤치마크 라우터
                 ├─► /api/scripts/* ──► Pre-Flight AST+린트 검증 · 자동 롤백 포인트 컴파일러
                 ├─► /api/github/*  ──► GitOps · HMAC-SHA256 웹훅 · Content Drift 3각 프로브 · Actions 실시간 로그
                 └─► /api/admin/*   ──► 로컬 파일 DB(data/*.json) + 6h 링크 자동 교정 + 비공개 AES-256-GCM 금고
```

---

## 🚀 로컬 개발 및 실행 방법 (Quick Start)

### 요구사항 (Prerequisites)
- Node.js 20 LTS 이상
- npm 또는 yarn

### 설치 및 실행
```bash
# 1. 저장소 복제
git clone https://github.com/AhBiYout-all/windows-fix-wizard.git
cd windows-fix-wizard

# 2. 의존성 설치
npm install

# 3. 환경 변수 설정 (.env 파일 생성)
cp .env.example .env
# .env 파일에 GEMINI_API_KEY 입력 (선택: ADMIN_PASSKEY 등)

# 4. 개발 서버 실행 (포트 3000)
npm run dev

# 5. 프로덕션 빌드
npm run build
```

---

## 📄 라이선스 (License)

This project is licensed under the [MIT License](LICENSE) - see the LICENSE file for details.

Copyright (c) 2026 **AhBiYout** (AhBiYout-all). All rights reserved.