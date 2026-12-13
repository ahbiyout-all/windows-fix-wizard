# 📝 구글 블로거 (Google Blogger / Blogspot) 공식 포스팅 통합 가이드 (v3.123.13)

본 문서는 **Windows Fix Wizard (윈도우 문제 해결 마법사 v3.123.13)** 서비스를 구글 블로거(Google Blogger / Blogspot)에 공식 소개·릴리즈 공지하기 위한 종합 관리 템플릿입니다.

블로거의 에디터 작성 모드에 맞추어 아래 전용 문서를 그대로 복사해 사용하세요:

1. **[작성 모드 (서식 있는 텍스트)] 전용 문서**: [`docs/BLOGGER_COMPOSE_MODE.md`](./BLOGGER_COMPOSE_MODE.md)
   - 블로거 기본 비주얼 에디터에 그대로 드래그 & 복사/붙여넣기(`Ctrl+C` → `Ctrl+V`)하여 즉시 발행 가능한 문서입니다.
2. **[HTML 편집 모드 (`<>`)] 전용 문서**: [`docs/BLOGGER_HTML_MODE.md`](./BLOGGER_HTML_MODE.md)
   - 모바일 반응형 카드, 다크 터미널 앱 UI 목업, 사전 안전 검증·마법사 기능 배지, 다운로드 CTA 버튼이 포함된 인라인 HTML 코드 블록입니다.
3. **표준 규격 및 듀얼 템플릿 원본**: [`docs/blogger_patch_guide.md`](./blogger_patch_guide.md)
   - 10단계 포스팅 규격 및 작성/HTML 듀얼 모드 기준서입니다.

---

## 📌 구글 블로거 공식 포스팅 필수 구성 순서 (10단계 표준)

구글 블로그 포스팅 시 아래의 10단계 순서를 엄격히 준수하여 발행합니다:

1. **제목**: `[윈도우 오류 해결] 블루스크린·업데이트 오류 AI 4단계 마법사로 안전하게 자가치료하는 방법 (Windows Fix Wizard v3.123.13)`
2. **본문**: Windows 11/10 사용 중 마주치는 BSOD, 업데이트 실패, 네트워크/디스크 오류의 위험성과 무가입·무설치 자가치료 마법사의 해결 가치 소개
3. **업데이트**: `v3.123.13` 최신 핵심 기능 (24h 관리자 기록 전수 감사 — Support GUID 구조·Taxonomy 2b 검증 `hasMalformedSupportMicrosoftUrl` 및 수집기/서버 Strict HTTP `2xx` 그라운딩 연동, Azure Front Door WAF `403` vs 실제 `404` 정밀 분리 및 `429` 3배 증폭 차단·2건/250ms 페이싱, `originalUrl` 쿨다운 해제·원격 병합 최신 검증 상태 보호 및 231건 전수 DB 공식 링크 교정, 비-Windows 오매칭 차단 `isOffTopicMicrosoftUrl`·`brokenLinks` 정합화·시드 폴백 스크립트 통일, AI 거절 스텁 차단 `isInvalidOrRefusalIssue` 및 제네릭 포털 오치환 방지, Git Trees API 단일 원자 커밋, 진단 마법사 영역별 1:1 상호 배타 집계, 무로그인 즉시 진단 및 관리자 전용 5대 서브탭, 하이브리드 무키 AI 자동 발굴/교체 및 Pre-Flight AST+자동 롤백 래퍼)
4. **앱 그림**: 4단계 진단 마법사, Pre-Flight 안전 검증, PowerShell 샌드박스 UI 목업
5. **다운로드**: 실서비스 웹 앱(`https://windows-fix-wizard.ai.studio/`), GitHub Pages 미러, GitHub 공식 저장소, 바탕화면 바로가기 안내
6. **버전정보**: 소프트웨어 버전(`v3.123.13`), 릴리즈 일자(`2026-12-13 KST`), 라이선스(`MIT`), 기술 스택, 데이터셋 규모(`220+ 공인 DB + 3시간 주기 GitOps 자율 수집`)
7. **시스템 요구 사항**: 지원 OS (`Windows 11 · Windows 10`), 브라우저, Web Speech API 음성 인식, PowerShell 관리자 권한
8. **제작자 및 공식 채널 안내**: 개발자 `AhBiYout` (`@AhBiYout-all`), 공식 블로그 `AhBiYout Vibe`, GitHub 저장소, 공식 협력 네트워크 `CISNet`, 문의 이메일
9. **전체 업데이트**: `v3.0.0`부터 `v3.123.13`까지의 주요 **기능 개선(Feature Improvements)** 히스토리
10. **추천 태그**: 한글 및 영문 혼합 20개, 200자 이내 규격 태그 (`129자`)

---

## 🏷️ 추천 태그 (Search Tags) 규격
```text
윈도우오류,블루스크린,윈도우11,윈도우10,업데이트오류,PowerShell,자가치료,AI진단,WindowsFix,BSOD,AhBiYout,GitOps,시스템복구,오류해결,Win11,Win10,WindowsRepair,Troubleshoot,스크립트,자가수리
```
- **태그 수**: 정확히 20개 (한글 14개 · 영문 6개)
- **글자 수**: 129자 (200글자 이내 제한 준수)

---

## 🌐 공식 리소스 링크
- 🚀 **실서비스 웹 앱 즉시 실행**: [https://windows-fix-wizard.ai.studio/](https://windows-fix-wizard.ai.studio/)
- 📄 **GitHub Pages 정적 PWA 미러**: [https://ahbiyout-all.github.io/windows-fix-wizard/](https://ahbiyout-all.github.io/windows-fix-wizard/)
- 🌐 **공식 구글 블로그**: [https://ahbiyoutvibe.blogspot.com/](https://ahbiyoutvibe.blogspot.com/)
- 💻 **공식 GitHub 저장소**: [https://github.com/AhBiYout-all/windows-fix-wizard](https://github.com/AhBiYout-all/windows-fix-wizard)
- 🏢 **공식 협력 네트워크**: [https://www.cisnet.co.kr](https://www.cisnet.co.kr)
