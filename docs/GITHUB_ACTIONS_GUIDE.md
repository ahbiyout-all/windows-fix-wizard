# GitHub Actions & GitOps 자율 데이터 수집 시스템 구축 가이드

본 문서는 **Windows Fix Wizard** 시스템에서 **GitHub Actions의 무료 클라우드 크론 러너(Free Cloud Runner)**와 **Google Gemini AI (Google Search Grounding)**를 결합하여, **서버 부하 및 상시 서버 과금(0원 운영)** 없이 최신 Windows 10/11 오류 트렌드와 검증된 해결책을 24/7 자율 수집하고 Git 저장소에 영구 버전 관리(GitOps)하는 전 과정 구축 및 운영 매뉴얼입니다.

---

## 📌 목차 (Table of Contents)
1. [아키텍처 및 핵심 메커니즘](#1-아키텍처-및-핵심-메커니즘)
2. [전체 데이터 라이프사이클 흐름도](#2-전체-데이터-라이프사이클-흐름도)
3. [프로덕션 워크플로 정밀 해설 (.github/workflows/windows-fix-collector.yml)](#3-프로덕션-워크플로-정밀-해설)
4. [GitHub 저장소 Secrets 및 권한(Permissions) 설정 필수 가이드](#4-github-저장소-secrets-및-권한permissions-설정-필수-가이드)
5. [Gemini AI 실시간 웹 그라운딩 수집 엔진 (scripts/github-collector.ts)](#5-gemini-ai-실시간-웹-그라운딩-수집-엔진)
6. [로컬 환경 및 터미널(CLI) 테스트 가이드](#6-로컬-환경-및-터미널cli-테스트-가이드)
7. [앱 관리자(Admin) UI 연동 및 원격 제어 매뉴얼](#7-앱-관리자admin-ui-연동-및-원격-제어-매뉴얼)
8. [GitOps 데이터셋 스키마 사양서](#8-gitops-데이터셋-스키마-사양서)
9. [실전 트러블슈팅 및 장애 조치 (FAQ)](#9-실전-트러블슈팅-및-장애-조치-faq)

---

## 🏗️ 1. 아키텍처 및 핵심 메커니즘

### 💡 왜 GitHub Actions 기반 GitOps인가?
일반적인 데이터 수집 시스템은 AWS EC2, GCP Compute Engine 등의 상시 가동 서버나 크론 데몬을 유지해야 하므로 매달 서버 비용이 발생하고, 서버 장애 시 수집이 중단됩니다.
반면 **Windows Fix Wizard의 GitOps 자율 수집 엔진**은 다음과 같은 혁신적 이점을 제공합니다:

1. **완전 무료 클라우드 인프라 (Zero-Cost Operation)**:
   - GitHub Actions는 퍼블릭 저장소에 대해 **무제한 무료 실행 시간**을 제공합니다.
   - 개인/프라이빗 저장소도 매월 2,000분(Ubuntu 기준 약 2,000회 실행)의 무료 쿼터를 제공하여 비용이 0원입니다.
2. **불변 데이터 이력 관리 (Immutable Git History)**:
   - 수집된 모든 문제는 `data/issues.json`에 `git commit`되어 커밋 단위로 이력이 보존됩니다.
   - 문제 발생 시 언제든지 특정 커밋으로 데이터를 롤백(Rollback)하거나 브랜치별로 격리 검증할 수 있습니다.
3. **무제한 글로벌 CDN 배포**:
   - Git 저장소에 커밋된 파일은 GitHub Raw Content CDN(`raw.githubusercontent.com`) 또는 GitHub Pages(`*.github.io`)를 통해 전 세계 어디서든 지연 없이 직접 읽어올 수 있습니다.
4. **Zero Cloud DB & 3각 무손실 자동 동기화**:
   - Git 저장소(`data/*.json`), GitHub Pages 정적 PWA, AI Studio Express 로컬 DB가 웹훅·Contents API로 병렬 동기화되므로 클라우드 DB 과금이나 일일 쿼터 소진 없이 24/7 무중단으로 유지됩니다.

---

## 🔄 2. 전체 데이터 라이프사이클 흐름도

```mermaid
sequenceDiagram
    autonumber
    participant Cron as ⏰ GitHub Actions Scheduler (17 */3 * * * / 수동)
    participant Runner as 🐧 Ubuntu Runner (Node.js 22 LTS)
    participant Gemini as 🤖 Gemini + 14종 무료/무키 AI 라우터
    participant Git as 📦 GitHub Repo (data/issues.json)
    participant Webhook as 📡 Live App (windows-fix-wizard.ai.studio)
    participant Pages as 🌐 GitHub Pages PWA

    Cron->>Runner: 워크플로 트리거 (windows-fix-collector.yml)
    Runner->>Runner: git checkout & Node.js 22 의존성 설치
    Runner->>Gemini: 최신 Windows 10/11 오류 트렌드 요청 (부족분 보충 최대 5패스)
    Gemini-->>Runner: Google Search / Keyless 기반 해결책 + PowerShell 스크립트 반환
    Runner->>Runner: JSON 스키마 검증 · 중복 제거 · broken link 점검
    Runner->>Git: data/issues.json · github-feed.json · src/data/knownIssues.ts 푸시
    opt Live Webhook 활성화 시 (기본: https://windows-fix-wizard.ai.studio)
        Runner->>Webhook: HMAC-SHA256 서명 POST (/sync 또는 0건 /heartbeat)
        Webhook->>Webhook: 로컬 data/*.json · knownIssues.ts 동기화 & 감사 로그 기록
    end
    Git->>Pages: deploy-pages.yml 정적 PWA 배포 & pages-deploy 하트비트 통지
```
    Runner->>Runner: GITHUB_STEP_SUMMARY 리포트 생성 및 실행 종료
```

---

## 📜 3. 프로덕션 워크플로 정밀 해설

`.github/workflows/windows-fix-collector.yml` 워크플로는 최신 GitHub Actions 표준(Node 22 LTS, Actions Checkout v4, Setup-Node v4)을 준수하도록 설계되어 있습니다.

```yaml
name: Windows Fix Autonomous Collector & GitOps Sync

on:
  # 1. 자동 스케줄링 (매 3시간 :17 정시 혼잡 회피 정기 실행, 일 8회)
  schedule:
    - cron: '17 */3 * * *'

  # 2. GitHub 웹 UI, 앱 관리자 센터, 또는 REST API를 통한 수동 실행
  workflow_dispatch:
    inputs:
      topic:
        description: '수집 대상 카테고리 (Target Error Category)'
        required: false
        default: 'all'
        type: choice
        options:
          - 'all'
          - '업데이트'
          - '네트워크'
          - '시스템/블루스크린'
          - '스토어/앱'
          - '정품인증'
          - '보안/백신'
          - '오디오/사운드'
          - '디스플레이/그래픽'
      batch_size:
        description: 'Number of fixes to collect (1-10)'
        required: false
        default: ''
      model_preference:
        description: 'Preferred Gemini AI Model (auto or model ID)'
        required: false
        default: 'auto'
      target_windows:
        description: 'Comma-separated Windows versions'
        required: false
        default: 'Windows 11,Windows 10'

# 3. Git 커밋 및 푸시를 위한 필수 권한 부여
permissions:
  contents: write
  actions: write

jobs:
  collect-and-sync:
    runs-on: ubuntu-latest
    timeout-minutes: 15

    steps:
      - name: 📥 Check out repository code
        uses: actions/checkout@v4
        with:
          fetch-depth: 0
          token: ${{ secrets.GITHUB_TOKEN }}

      - name: ⚙️ Set up Node.js 22 (LTS)
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: 'npm'

      - name: 📦 Install project dependencies
        run: |
          npm ci || npm install --no-audit --prefer-offline

      - name: 🤖 Run Autonomous Windows Fix Collector via Gemini AI
        id: run-collector
        env:
          GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}
          GROQ_API_KEY: ${{ secrets.GROQ_API_KEY }}
          MISTRAL_API_KEY: ${{ secrets.MISTRAL_API_KEY }}
          OPENROUTER_API_KEY: ${{ secrets.OPENROUTER_API_KEY }}
          APP_WEBHOOK_URL: ${{ secrets.APP_WEBHOOK_URL }}
          CRON_SECRET: ${{ secrets.CRON_SECRET }}
          INPUT_TOPIC: ${{ github.event.inputs.topic || '' }}
          INPUT_BATCH_SIZE: ${{ github.event.inputs.batch_size || '' }}
          INPUT_MODEL_PREFERENCE: ${{ github.event.inputs.model_preference || '' }}
          INPUT_TARGET_WINDOWS: ${{ github.event.inputs.target_windows || '' }}
          GITHUB_EVENT_NAME: ${{ github.event_name }}
        run: |
          npx tsx scripts/github-collector.ts

      - name: 🚀 Commit & Push updated issues dataset (GitOps)
        id: git-push-step
        run: |
          git config --local user.email "github-actions[bot]@users.noreply.github.com"
          git config --local user.name "github-actions[bot]"

          if [ -n "$(git status --porcelain data/issues.json data/github-feed.json data/ai-model-registry.json src/data/knownIssues.ts)" ]; then
            git add data/issues.json data/github-feed.json
            [ -f data/ai-model-registry.json ] && git add data/ai-model-registry.json || true
            [ -f src/data/knownIssues.ts ] && git add src/data/knownIssues.ts || true
            TIMESTAMP=$(date -u +'%Y-%m-%d %H:%M UTC')
            git commit -m "🤖 [GitOps] Autonomous AI Windows Fixes collected ($TIMESTAMP)"

            for i in {1..3}; do
              git pull --rebase origin ${{ github.ref_name }} || true
              git push origin HEAD:${{ github.ref_name }} && break || sleep 5
            done
            echo "dataset_changed=true" >> $GITHUB_OUTPUT
          else
            echo "dataset_changed=false" >> $GITHUB_OUTPUT
          fi

      - name: 🌐 Trigger GitHub Pages Deployment
        if: steps.git-push-step.outputs.dataset_changed == 'true' || github.event_name == 'workflow_dispatch'
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        run: |
          AUTO_DEPLOY=$(node -e "try{const fs=require('fs');const o=JSON.parse(fs.readFileSync('data/github-collector-options.json','utf8'));console.log(o.autoDeployPages===false?'false':'true')}catch{console.log('true')}")
          if [ "$AUTO_DEPLOY" = "false" ] && [ "${{ github.event_name }}" != "workflow_dispatch" ]; then
            exit 0
          fi
          gh workflow run deploy-pages.yml --ref ${{ github.ref_name }} || true
```

### ⏰ Cron 스케줄 시간대(Timezone) 변환표
GitHub Actions의 스케줄 크론은 **UTC 기준**으로 동작합니다. 한국 표준시(KST, UTC+9)와의 매핑은 아래와 같습니다:

| UTC 설정값 | KST (한국 시간) | 주기 설명 |
| :--- | :--- | :--- |
| `17 */3 * * *` | **매 3시간 17분 (하루 8회)** | **기본 권장 주기** (`:00` 러너 정체 회피 · 회당 `batchSize: 3` + 백엔드 30분 워치독 보완) |
| `0 */6 * * *` | **09:00, 15:00, 21:00, 03:00** | 6시간 간격 하루 4회 실행 |
| `0 0,12 * * *` | **09:00, 21:00** | 출근 및 퇴근 시간 하루 2회 집중 수집 |

> 💡 **참고**: GitHub Actions 무료 러너의 정시(`:00`) 혼잡을 피하기 위해 `17 */3 * * *` 주기를 기본 적용하며, 만약 러너 지연·중복 제거 등으로 3시간 구간 목표(`batchSize: 3`)를 채우지 못한 경우 백엔드 30분 워치독(`runCollectorCadenceWatchdog`)이 부족분을 자동 보충하고 GitHub에 푸시합니다.

---

## 🔑 4. GitHub 저장소 Secrets 및 권한(Permissions) 설정 필수 가이드

GitHub Actions가 문제 없이 자동 커밋하고 AI API를 호출하려면 **저장소 권한**과 **Secrets**가 반드시 올바르게 구성되어 있어야 합니다.

### 4-1. 🚨 필수! Workflow 쓰기 권한 활성화 (가장 흔한 403 오류 해결책)
기본적으로 신규 GitHub 저장소는 Actions 봇에게 '읽기 전용(Read only)' 권한만 부여합니다. 이 설정을 변경하지 않으면 `git push` 시 `Permission to ... denied to github-actions[bot]` 에러가 발생합니다.

1. 저장소 상단 메뉴의 **`Settings`** 탭을 클릭합니다.
2. 좌측 사이드바에서 **`Actions`** > **`General`** 메뉴를 클릭합니다.
3. 페이지 하단의 **`Workflow permissions`** 섹션으로 스크롤합니다.
4. **`Read and write permissions`** 라디오 버튼을 선택합니다.
5. 바로 아래 **`Allow GitHub Actions to create and approve pull requests`** 체크박스를 활성화합니다.
6. 초록색 **`Save`** 버튼을 눌러 저장합니다.

---

### 4-2. 저장소 Secrets 등록 (`Settings > Secrets and variables > Actions`)
우측 상단의 **`New repository secret`** 버튼을 눌러 다음 값들을 등록합니다:

| Secret 이름 | 설명 | 필수 여부 | 예시 값 |
| :--- | :--- | :---: | :--- |
| **`GEMINI_API_KEY`** | Google AI Studio에서 발급받은 Gemini API 키 *(미설정 시에도 14종 무키/무료 AI 풀로 자동 우회 수집)* | 권장 | `AIzaSy...` / `AQ.Ab8...` |
| **`APP_WEBHOOK_URL`** | 실서비스 공개 URL *(미입력 또는 만료된 `ais-pre-*`/`ais-dev-*` 설정 시 실서비스 URL로 자동 폴백)* | 선택 (실시간 앱 동기화용) | `https://windows-fix-wizard.ai.studio` |
| **`CRON_SECRET`** | 웹훅 인증용 비밀 문자열 (앱 환경변수의 `CRON_SECRET`과 일치) | 선택 | 임의의 강력한 난수 문자열 |

> ⚠️ **웹훅 URL 주의사항**: AI Studio 개발 프리뷰 URL(`https://ais-dev-...`)이나 만료된 임시 프리뷰(`ais-pre-*`) 대신 실서비스 도메인 **`https://windows-fix-wizard.ai.studio`**를 사용하세요. `scripts/github-collector.ts`와 `.github/workflows/deploy-pages.yml`은 `APP_WEBHOOK_URL`이 비어 있거나 `ais-dev-*`/`ais-pre-*`인 경우 실서비스 URL을 우선 사용하여 404/HTML 게이트 오류를 예방합니다.
>
> 🔒 **보안 안내**: GitHub Secrets에 등록된 값은 실행 로그에서 자동으로 `***`로 마스킹되며, 커밋이나 코드 외부로 노출되지 않습니다.

---

## 🧠 5. Gemini AI 실시간 웹 그라운딩 수집 엔진 (`scripts/github-collector.ts`)

자율 수집 엔진인 `scripts/github-collector.ts`는 공통 표준 모듈(`lib/issue-generation-standards.ts`)을 기반으로 12개 공식 카테고리(`계정/로그인`·`하드웨어/드라이버`·`성능/프리징`·`파일 시스템/저장소` 포함)와 다층 방어 기법을 적용하고 있습니다.

### 1) 다중 모델 자동 폴백 (14종 AI 프로바이더 + 하이브리드 무키 자동 발굴·6시간 벤치마크 순환)
`lib/ai-resilience-router.ts` 기반 통합 서킷 브레이커(`isProviderModelCircuitOpen`)와 6시간 주기 한국어 JSON 벤치마크(`15 */6 * * *`)가 동작하며, Gemini 멀티키 페일오버·쿼터 소진·키 부재 시 14종 외부 프로바이더 및 하이브리드 자동 발굴 무키 엔드포인트로 자동 전환됩니다:
1. `gemini-4-hydrogen` / `gemini-3.8-flash` / `gemini-3.1-flash-lite` (Search Grounding · 멀티키 순차 페일오버)
2. 키 기반 무료 티어 10종 (`Groq`, `Mistral`, `NVIDIA NIM`, `Cohere`, `OpenRouter :free`, `OpenCode Zen $0`, `Cloudflare`, `Hugging Face`, `Cerebras`, `DeepInfra`)
3. 하이브리드 무가입 키리스 통합 풀 (`Pollinations`, `OVHcloud`, `Duck.ai`, `Kilo Code` · 공개 디렉터리 및 웹 검색 자동 발굴 `custom:*` HTTPS 엔드포인트) — `GEMINI_API_KEY` 미설정 시에도 서버 백엔드/러너 자동 수집 가능 (`maxTokens: 4096`, 부족분 보충 루프 최대 5패스, 공용 429 쿨다운 및 임베딩 모델 자동 제외)

### 2) 실시간 웹 그라운딩 (Google Search Grounding)
`tools: [{ googleSearch: {} }]` 옵션을 활성화하여, 단순 사전 학습된 지식이 아니라 **Microsoft 공식 지원 문서(learn.microsoft.com / support.microsoft.com), Windows 11 24H2/23H2 최신 릴리즈 노트**의 실시간 오류 해결책을 검색하고 `strict2xx` 검증과 함께 반영합니다.

### 3) 원인·해결방법 인식 중복 방지 및 AI 거절 스텁·오매칭 URL 차단 (`Zero-Duplication & Integrity Guard`)
- 기존 `data/issues.json`에 이미 존재하는 오류 코드(`avoidCodes`)와 최근 제목 목록(`avoidTitles`)을 표준 프롬프트에 전달하되, **동일 오류 코드라도 원인(카테고리/제목/증상)이 다르면 수집을 허용**하고 동일 제목 또는 동일 코드+동일·유사 원인만 차단합니다.
- AI가 응답한 후에도 `isInvalidOrRefusalIssue`(제외 목록 오독 거절 스텁 차단), `hasDestructivePowerShellCommand`(파괴적 디스크/포맷/섀도 삭제 명령 차단), `isGenericMicrosoftLandingUrl`/`isOffTopicMicrosoftUrl`(일반 포털 및 비-Windows 제품·주제 불일치 Microsoft URL 제거)로 다중 검증을 수행합니다.

### 4) 안전한 PowerShell 스크립트 검증
생성된 모든 PowerShell 명령어는 시스템을 파괴하는 위험 명령어(`Format-Volume`, `rm -rf`, 무분별한 파일 삭제 등)가 배제되며, 진단(`sfc`, `dism`, `netsh`, 서비스 재기동 등) 위주의 안전한 명령어로 표준화됩니다.

---

## 💻 6. 로컬 환경 및 터미널(CLI) 테스트 가이드

GitHub Actions에 올리기 전, 내 컴퓨터 터미널에서 즉시 수집기를 실행하여 동작을 확인할 수 있습니다.

### 1) 기본 전체 수집 실행 (npm script)
```bash
# 기본 수집 실행 (랜덤 카테고리 1개, 2개 해결책 수집)
npm run collect:github
```

### 2) Windows PowerShell 환경에서 특정 파라미터 지정 실행
```powershell
# 블루스크린(BSOD) 관련 3개 항목 수집
$env:INPUT_TOPIC="시스템/블루스크린"
$env:BATCH_SIZE="3"
npm run collect:github
```

### 3) Windows 명령 프롬프트(CMD) 환경
```cmd
set INPUT_TOPIC=업데이트
set BATCH_SIZE=2
npm run collect:github
```

### 4) Linux / macOS / Git Bash 환경
```bash
INPUT_TOPIC="네트워크" BATCH_SIZE=2 npm run collect:github
```

수집이 완료되면:
- `data/issues.json` 파일에 신규 해결책이 자동으로 추가됩니다.
- `data/github-feed.json` 파일에 수집 모델, 대상 카테고리, 시간 정보가 요약 기록됩니다.

---

## 🎛️ 7. 앱 관리자(Admin) UI 연동 및 원격 제어 매뉴얼 (v3.125.16 최신)

Windows Fix Wizard 웹 애플리케이션의 **관리자 콘솔 (Admin Console)**은 `GitOps · 수집 제어` · `Pages 배포 로그` · `AI 라우터 · 키 관리` · `모니터링 · 복구` · `이슈 DB · 백업 · 관리자` 5대 상단 서브탭으로 구성되며(관리자 전용 2탭 인증 보호, 파트별 선택 수집·중복 원인/해결법 분석 및 정리 후 자동 GitHub 동기화·연동 준비 상태 요약·실시간 `aud-5` 자아성찰 진단 포함), **`GitOps · 수집 제어`** 탭(`GitHub Actions & GitOps 자율 데이터 수집 센터`)에서 모든 수집·동기화 기능을 브라우저 클릭만으로 원격 제어할 수 있습니다:

### 1) 듀얼 인증 모드 · PAT 권한 검증('Test Connection' 자동 저장) · `CRON_SECRET` 웹 설정 · 일일 할당량 자동 보정
- **PAT 권한 검증 (`POST /api/github/test-connection`)**: 저장된 서버 PAT 또는 입력 토큰의 사용자명, `repo`/`workflow` 스코프, 대상 저장소 쓰기 접근 여부를 즉시 진단하며, 새로 입력한 유효 PAT는 검증 성공 시 서버 설정과 비공개 금고에 자동 저장됩니다.
- **웹훅 비밀 키 (`CRON_SECRET`) 관리자 UI 입력**: 서버 환경변수(`CRON_SECRET` / `GITHUB_WEBHOOK_SECRET`) 외에 관리자 **GitHub 설정** 카드에서도 웹훅 서명 검증용 `CRON_SECRET`을 직접 저장·삭제할 수 있습니다(서버 저장소에 안전 보관, GET 마스킹).
- **서버 PAT 프록시 & SSH Private Key**: 서버 모드(`https://windows-fix-wizard.ai.studio` / AI Studio 프리뷰)에서는 서버 `GITHUB_TOKEN`/`GITHUB_PAT` 또는 저장된 서버 PAT를 브라우저에 평문 노출하지 않고 프록시(`/api/github/workflow-status`, `workflow-runs`, `workflow-run-jobs`, `workflow-job-logs`)로 안전 조회하며 GitHub API Rate Limit(403/429) 시에도 디스크 캐시(`stale: true`)로 화면을 유지합니다.

### 2) 원격 워크플로 가동 & Pages 실시간 배포 로그 모니터 (`PagesDeploymentLogMonitor`)
- 관리자 상단 탭과 GitOps 허브에서 `deploy-pages.yml` 실행 목록·Job·Step 소요 시간·원시 콘솔 터미널 로그 검색/필터/`.log` 다운로드를 실시간 관제할 수 있습니다(진행 중 10초 · 대기 30초 적응형 폴링).
- 원하는 카테고리(`업데이트`, `블루스크린`, `네트워크` 등)를 선택하고 **`워크플로 가동`** 또는 각 상태 카드의 **`실행(Run)`** 버튼으로 즉시 디스패치할 수 있습니다.

### 3) 지금 데이터 불러와 동기화 & 유휴 슬립 해제 자동 통합
- **서버 모드(실서비스 / AI Studio 프리뷰)**: 부팅, 탭 복귀(`visibilitychange`), 그리고 Cloud Run 유휴 슬립 해제 후 첫 `/api/issues`·`/api/github/feed` 요청 시(`triggerStaleGithubAutoIntegrateIfNeeded`) `/api/github/auto-integrate`가 GitHub Contents API(`no-cache`)로 `data/issues.json`, `data/github-feed.json`, `data/github-collector-options.json`을 자동 병합하고 `src/data/knownIssues.ts`까지 동기화합니다.
- **GitHub Pages 정적 모드**: Workbox PWA 서비스 워커가 `/data/*.json`을 `NetworkOnly`로 조회하며, 사용자 지정 저장소·브랜치 기준으로 `data/issues.json`과 `data/github-feed.json`을 IndexedDB 캐시에 병합합니다.

### 4) 실시간 3각 연동 모니터(`TriangleSyncMonitor`) · Content Drift 감지 & HMAC 웹훅
- **로컬/실서비스(`windows-fix-wizard.ai.studio`) · GitHub 저장소 · GitHub Pages** 노드를 동시 프로브해 건수 차이뿐 아니라 동일 건수일 때 발생하는 **ID 집합 불일치(Content Drift)**, 미발행 404, 로그인 HTML 게이트 여부를 진단합니다.
- **자율 수집 엔진 (`windows-fix-collector.yml`)**과 **웹 배포 워크플로 (`deploy-pages.yml`)**가 보내는 `dataset-sync`, `collector-heartbeat`, `pages-deploy` 웹훅의 HMAC-SHA256(`x-winfix-signature-256`) 검증 이력을 실시간 테이블로 확인할 수 있습니다.

### 5) GitHub Pages 정적 웹사이트와의 연동
- `deploy-pages.yml`은 `dist/data/`에 `issues.json`, `github-feed.json`, `ai-model-registry.json`, `github-collector-options.json` 4종을 함께 배포하고, 완료 시 `https://windows-fix-wizard.ai.studio/api/github/webhook/heartbeat`로 `pages-deploy` 이벤트를 보고해 정적 웹사이트(`https://ahbiyout-all.github.io/windows-fix-wizard/`)와 실시간 일치 상태를 유지합니다.

---

## 📋 8. GitOps 데이터셋 스키마 사양서

수집된 데이터는 `data/issues.json`에 아래와 같은 엄격한 TypeScript 인터페이스 구조로 정규화되어 저장됩니다:

```typescript
export interface KnownIssue {
  id: string;                     // 고유 식별자 (예: gh-0x80070005-m1a2b3)
  category: string;               // 카테고리 (업데이트, 시스템/블루스크린, 네트워크 등)
  code: string;                   // Windows 오류 코드 (예: 0x80070005, KERNEL_DATA_INPAGE_ERROR)
  title: string;                  // 한국어 제목
  title_en?: string;              // 영어 제목 (글로벌 지원)
  symptoms: string;               // 한국어 증상 상세
  symptoms_en?: string;           // 영어 증상 상세
  script?: string;                // 자동 해결용 안전한 PowerShell 스크립트
  manualSteps: string[];          // 한국어 단계별 수동 복구 가이드 (3~5단계)
  manualSteps_en?: string[];       // 영어 단계별 수동 복구 가이드
  sourceUrls: string[];           // 공인 기술 문서 링크 (support.microsoft.com 등)
  source?: string;                // 출처 표기 (GitHub Actions Autonomous Collector)
  windowsVersions?: string[];     // 적용 Windows 버전 (['Windows 11', 'Windows 10'])
  searchKeywords?: string[];      // 검색 키워드 목록
  upvoteCount?: number;           // 커뮤니티 추천수
  isLatest?: boolean;             // 최신 수집 여부 플래그 (true)
  createdAt?: string;             // 생성 일시 (ISO 8601)
  updatedAt?: string;             // 갱신 일시 (ISO 8601)
  verifiedAt?: string;            // 검증 일시 (ISO 8601)
  verificationStatus?: 'pending' | 'verified' | 'needs_update' | 'obsolete'; // AI 검증 상태
  aiFeedback?: string;            // AI 검증 피드백
  hasBrokenLinks?: boolean;       // 참고 링크 자동 점검 깨짐 여부 플래그
  brokenLinks?: string[];         // HTTP 도달 불가 판정된 원본 참고 URL 목록
  lastLinkCheckAt?: string;       // 최근 링크 유효성 점검 일시 (ISO 8601)
  linkRepairProposals?: LinkRepairProposal[]; // 공식 Microsoft URL 교정 제안 내역
}
```

---

## ❓ 9. 실전 트러블슈팅 및 장애 조치 (FAQ)

### Q1. `git push` 단계에서 `Permission to ... denied to github-actions[bot]` (403) 오류가 발생합니다.
> **원인**: GitHub 저장소의 Actions 기본 권한이 'Read only'로 제한되어 있기 때문입니다.  
> **해결책**: 본 문서 [4-1 섹션](#4-1--필수-workflow-쓰기-권한-활성화-가장-흔한-403-오류-해결책)을 참조하여 저장소 `Settings` > `Actions` > `General` > `Workflow permissions`에서 **`Read and write permissions`**를 활성화하고 저장하세요.

### Q2. 워크플로 실행 시 `GEMINI_API_KEY is not configured` 에러가 발생합니다.
> **원인**: GitHub Secrets에 API 키가 등록되지 않았거나 이름 오타가 발생했습니다.  
> **해결책**: 저장소 `Settings` > `Secrets and variables` > `Actions`로 이동하여 시크릿 이름을 정확히 `GEMINI_API_KEY`로 생성하고 Google AI Studio의 API 키를 입력하세요.

### Q3. 여러 워크플로가 동시에 실행되거나 로컬에서 커밋을 올려서 충돌(Conflict)이 나면 어떻게 되나요?
> **해결책**: 워크플로의 푸시 스텝에 `git pull --rebase origin ${{ github.ref_name }}` 재시도 루프가 3회 구현되어 있어, 최신 원격 변경사항을 자동으로 리베이스한 뒤 푸시하므로 충돌로 인한 워크플로 실패가 방지됩니다.

### Q4. 스케줄 크론(`17 */3 * * *`)이 지연되거나 1회 수집 건수가 부족할 때는 어떻게 보완되나요?
> **설명**: `:00` 정시 혼잡을 피하기 위해 매 3시간 17분(`17 */3 * * *`)에 실행하며, GitHub 러너가 해당 3시간 구간에서 목표(`batchSize: 3`)를 채우지 못하거나 건너뛴 경우에도 서버 백엔드의 30분 주기 워치독(`runCollectorCadenceWatchdog`)과 유휴 해제 자동 통합이 부족분을 자동 보충·동기화합니다. 즉시 수집을 원할 경우 Actions 탭의 **`Run workflow`** 버튼이나 앱 UI의 **`워크플로 가동`** 버튼을 누르시면 됩니다.

### Q5. 수집 결과를 한눈에 확인하려면 어디로 가야 하나요?
> **확인 방법**:
> 1. GitHub 저장소의 **`Actions`** 탭을 클릭합니다.
> 2. 가장 최근 실행된 **`Windows Fix Autonomous Collector & GitOps Sync`** 실행 건을 클릭합니다.
> 3. 실행 결과 페이지 하단의 **`Summary` (Step Summary)** 섹션에 AI 모델, 수집된 오류 코드, 해결책 목록이 표(Table) 형태로 예쁘게 정리되어 표시됩니다.
