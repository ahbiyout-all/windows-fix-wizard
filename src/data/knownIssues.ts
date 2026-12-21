import { KnownIssue } from "../types";

export const KNOWN_ISSUES: KnownIssue[] = [
  {
    "id": "seed-update-0x80070002",
    "category": "업데이트",
    "code": "0x80070002",
    "title": "Windows 업데이트 실패 (0x80070002)",
    "title_en": "Windows Update Failed (0x80070002)",
    "symptoms": "업데이트 파일이 손상되었거나 누락되어 누적 업데이트 설치가 0% 또는 특정 비율에서 더 이상 진행되지 않고 중단됩니다.",
    "symptoms_en": "Update files are corrupted or missing, causing cumulative updates to freeze or fail during installation.",
    "manualSteps": [
      "Windows 설정 > 업데이트 및 보안 > 문제 해결사에서 'Windows 업데이트' 도구를 가동합니다.",
      "관리자 권한으로 명령 프롬프트(CMD)를 열고 'net stop wuauserv', 'net stop cryptSvc', 'net stop bits', 'net stop msiserver'를 차례로 입력해 정지합니다.",
      "C:\\Windows\\SoftwareDistribution 및 C:\\Windows\\System32\\catroot2 폴더 내의 모든 파일을 영구 삭제하여 캐시를 포맷합니다.",
      "명령 프롬프트에서 'net start wuauserv', 'net start cryptSvc', 'net start bits', 'net start msiserver'를 입력해 서비스를 재기동하고 업데이트를 재시도합니다."
    ],
    "manualSteps_en": [
      "Go to Windows Settings > Update & Security > Troubleshoot and run the 'Windows Update' troubleshooter.",
      "Open Command Prompt (CMD) as administrator and stop update services: 'net stop wuauserv', 'net stop cryptSvc', 'net stop bits', 'net stop msiserver'.",
      "Delete all files inside C:\\Windows\\SoftwareDistribution and C:\\Windows\\System32\\catroot2 to purge cache.",
      "Restart the services: 'net start wuauserv', 'net start cryptSvc', 'net start bits', 'net start msiserver', then retry the update."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/ko-kr/windows/windows-%EC%97%85%EB%8D%B0%EC%9D%B4%ED%8A%B8-%EB%AC%B8%EC%A0%9C-%ED%95%B4%EA%B2%B0-19bc41ca-ad72-ae67-af3c-89ce169755dd"
    ],
    "windowsVersions": [
      "Windows 10",
      "Windows 11"
    ],
    "searchKeywords": [
      "업데이트",
      "update",
      "0x80070002",
      "SoftwareDistribution",
      "오류코드"
    ],
    "isLatest": true,
    "createdAt": "2026-09-03T16:35:51.830+09:00",
    "source": "System Grounding (Initial Setup)",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "updatedAt": "2026-12-14T16:38:39.431+09:00",
    "script": "# Windows Update 0X80070002 Automated Repair Script\r\n# Target: Reset Windows Update Components & SoftwareDistribution Cache\r\n\r\nWrite-Host \"[1/5] Stopping Windows Update & BITS Services...\" -ForegroundColor Cyan\r\nStop-Service -Name \"wuauserv\" -Force -ErrorAction SilentlyContinue\r\nStop-Service -Name \"bits\" -Force -ErrorAction SilentlyContinue\r\nStop-Service -Name \"cryptsvc\" -Force -ErrorAction SilentlyContinue\r\n\r\nWrite-Host \"[2/5] Purging Update Cache Directories...\" -ForegroundColor Cyan\r\nRemove-Item -Path \"$env:SystemRoot\\SoftwareDistribution\\Download\\*\" -Recurse -Force -ErrorAction SilentlyContinue\r\nRemove-Item -Path \"$env:SystemRoot\\System32\\catroot2\\*\" -Recurse -Force -ErrorAction SilentlyContinue\r\n\r\nWrite-Host \"[3/5] Re-registering Update DLL Libraries...\" -ForegroundColor Cyan\r\nregsvr32.exe /s wuaueng.dll\r\nregsvr32.exe /s qmgr.dll\r\n\r\nWrite-Host \"[4/5] Restarting Core Update Services...\" -ForegroundColor Cyan\r\nStart-Service -Name \"cryptsvc\" -ErrorAction SilentlyContinue\r\nStart-Service -Name \"bits\" -ErrorAction SilentlyContinue\r\nStart-Service -Name \"wuauserv\" -ErrorAction SilentlyContinue\r\n\r\nWrite-Host \"[5/5] Triggering Windows Update Detection Cycle...\" -ForegroundColor Cyan\r\nusoclient StartScan\r\n\r\nWrite-Host \"[+] Windows Update repair complete. Retry updating now.\" -ForegroundColor Green"
  },
  {
    "id": "seed-network-dns",
    "category": "네트워크",
    "code": "DNS_PROBE_FINISHED_NO_INTERNET",
    "title": "웹 브라우저 접속 장애 및 DNS 조회 실패",
    "title_en": "DNS Probe Finished No Internet Access",
    "symptoms": "인터넷 선이나 공유기는 물리적으로 연결되어 있으나, 웹 브라우저에서 '사이트에 연결할 수 없음' 에러와 함께 페이지가 열리지 않습니다.",
    "symptoms_en": "Physical connection is active, but web pages show 'Site cannot be reached' or DNS resolution failures.",
    "manualSteps": [
      "관리자 권한으로 CMD를 열어 'ipconfig /flushdns'를 입력하여 DNS 캐시를 즉시 포맷합니다.",
      "계속해서 'netsh winsock reset' 및 'netsh int ip reset'을 실행하여 네트워크 소켓 및 TCP/IP 아키텍처를 강제 초기화합니다.",
      "제어판 > 네트워크 및 공유 센터 > 어댑터 설정 변경에서 사용 중인 어댑터 속성을 선택합니다.",
      "Internet Protocol Version 4 (TCP/IPv4) 속성에서 DNS 서버 주소를 구글 공용 DNS인 '8.8.8.8' 및 '8.8.4.4'로 변경합니다."
    ],
    "manualSteps_en": [
      "Open CMD as Administrator and type 'ipconfig /flushdns' to purge DNS resolver cache.",
      "Run 'netsh winsock reset' and 'netsh int ip reset' to restore network socket and TCP/IP stack configuration.",
      "Go to Control Panel > Network and Sharing Center > Change Adapter Settings and right-click your adapter properties.",
      "Select Internet Protocol Version 4 (TCP/IPv4) Properties and specify DNS addresses manually to '8.8.8.8' and '8.8.4.4' (Google DNS)."
    ],
    "sourceUrls": [
      "https://developers.google.com/speed/public-dns/docs/using"
    ],
    "windowsVersions": [
      "Windows 11",
      "Windows 10",
      "Windows Server"
    ],
    "searchKeywords": [
      "DNS",
      "internet",
      "인터넷",
      "연결끊김",
      "ipconfig",
      "구글dns"
    ],
    "isLatest": false,
    "createdAt": "2026-09-03T16:35:51.830+09:00",
    "source": "System Grounding (Initial Setup)",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "updatedAt": "2026-12-14T16:38:39.431+09:00",
    "script": "# Windows DNS_PROBE_FINISHED_NO_INTERNET Automatic Recovery Script\r\n# Target: Reset TCP/IP Stack, DNS Cache & Winsock Catalog\r\n\r\nWrite-Host \"[1/4] Flushing DNS Resolver Cache...\" -ForegroundColor Cyan\r\nipconfig /flushdns\r\n\r\nWrite-Host \"[2/4] Resetting Winsock & IP Interfaces...\" -ForegroundColor Cyan\r\nnetsh winsock reset\r\nnetsh int ip reset\r\n\r\nWrite-Host \"[3/4] Releasing & Renewing IPv4 Leases...\" -ForegroundColor Cyan\r\nipconfig /release\r\nipconfig /renew\r\n\r\nWrite-Host \"[4/4] Restarting Network Location Awareness Service...\" -ForegroundColor Cyan\r\nRestart-Service -Name \"NlaSvc\" -Force -ErrorAction SilentlyContinue\r\n\r\nWrite-Host \"[+] Network stack reset complete. Please restart your PC.\" -ForegroundColor Green"
  },
  {
    "id": "seed-system-bsod",
    "category": "시스템/블루스크린",
    "code": "CRITICAL_PROCESS_DIED",
    "title": "Critical Process Died 블루스크린 (0x000000EF)",
    "title_en": "Critical Process Died BSOD (0x000000EF)",
    "symptoms": "작업 도중 PC가 갑자기 크래시되면서 블루스크린(BSOD)이 발생하고 'CRITICAL_PROCESS_DIED' 중지 코드가 출력됩니다.",
    "symptoms_en": "The system suddenly crashes displaying BSOD with stop code 'CRITICAL_PROCESS_DIED'.",
    "manualSteps": [
      "PC 부팅 시 F8 혹은 안전 모드로 진입하기 위해 자동 복구 상태로 3회 강제 리부팅하여 블루스크린 루프를 정지시킵니다.",
      "관리자 권한 명령 프롬프트에서 'sfc /scannow'를 실행하여 커널 등 하드디스크 시스템 파일 무결성을 자동 검증하고 복구합니다.",
      "복구가 더 진행되지 않는다면 'DISM /Online /Cleanup-Image /RestoreHealth' 명령어를 가동해 Windows 업데이트 서버로부터 깨끗한 시스템 이미지를 다운로드 받아 치환합니다.",
      "최근 추가된 드라이버나 그래픽 카드의 장치 관리자 제어판에서 롤백을 수행하고, 메인보드 칩셋 호환 드라이버 다운로드를 진행합니다."
    ],
    "manualSteps_en": [
      "Boot into Safe Mode by interrupting the boot process 3 times to trigger Automated Troubleshooting Recovery.",
      "Run 'sfc /scannow' in Admin CMD to analyze and repair systemic system file corruptions.",
      "Execute 'DISM /Online /Cleanup-Image /RestoreHealth' to replace corrupt files from official Windows Component Store.",
      "Roll back recently installed graphics or system drivers inside Device Manager and inspect memory using 'mdsched.exe'."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/ko-kr/windows/experience/backup-recovery/using-system-file-checker-in-windows"
    ],
    "windowsVersions": [
      "Windows 10",
      "Windows 11"
    ],
    "searchKeywords": [
      "블루스크린",
      "BSOD",
      "critical",
      "sfc",
      "dism",
      "scannow",
      "크래시"
    ],
    "isLatest": true,
    "createdAt": "2026-09-03T16:35:51.830+09:00",
    "source": "System Grounding (Initial Setup)",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "updatedAt": "2026-12-02T11:46:25.567+09:00"
  },
  {
    "id": "seed-activation-error",
    "category": "정품인증",
    "code": "0xC004C003",
    "title": "Windows 정품 인증 실패 (0xC004C003)",
    "title_en": "Windows Activation Error (0xC004C003)",
    "symptoms": "하드웨어를 변경(메인보드 교체 등)한 뒤 화면 우측 하단에 'Windows 정품 인증' 메시지가 표시되고 오류 코드 0xC004C003이 표시됩니다.",
    "symptoms_en": "After motherboard replacement or major hardware upgrades, Windows shows 'Activate Windows' watermarks and error 0xC004C003.",
    "manualSteps": [
      "Windows 설정 > 업데이트 및 보안 > 정품 인증 탭으로 이동하여 하단의 '문제 해결' 링크를 클릭합니다.",
      "'최근에 이 기기의 하드웨어를 변경했습니다'를 선택하고 마이크로소프트 계정(MSA)에 기 바인딩된 원격 디지털 서명 라이선스를 체크하여 이전 선택 복구를 진행합니다.",
      "만약 OEM 라이선스 재주입이 필요한 경우 CMD를 관리자 권한으로 가동해 'slmgr.vbs /ipk <보유 정품 시리얼 키>'를 입력해 라이선스를 재장착합니다.",
      "서버 강제 동기화 명령어인 'slmgr.vbs /ato'를 가동해 온라인 상에서 원격 마이크로소프트 검증 서버로부터 디지털 활성 완료 통보를 즉시 유도합니다."
    ],
    "manualSteps_en": [
      "Open Windows Settings > Update & Security > Activation and select 'Troubleshoot' at the bottom of the registry panel.",
      "Select 'I recently changed hardware on this device' and sign into your Microsoft Account to migrate digital licenses.",
      "To re-inject your product key, open Admin CMD and write 'slmgr.vbs /ipk YOUR-PRODUCT-KEY'.",
      "Force online activation registry synchronization immediately by running 'slmgr.vbs /ato'."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-server/licensing-and-activation/activation-error-0xc004c003-product-key-blocked"
    ],
    "windowsVersions": [
      "Windows 10",
      "Windows 11"
    ],
    "searchKeywords": [
      "정품인증",
      "activation",
      "0xC004C003",
      "slmgr",
      "라이선스",
      "메인보드"
    ],
    "isLatest": false,
    "createdAt": "2026-09-03T16:35:51.830+09:00",
    "source": "System Grounding (Initial Setup)",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "updatedAt": "2026-12-10T17:42:07.374+09:00",
    "script": "# Windows Licensing & Software Protection Service Diagnostic Script\r\n# Target: Clear License Cache & Restart Software Protection Service (sppsvc)\r\n\r\nWrite-Host \"[1/3] Restarting Software Protection Service...\" -ForegroundColor Cyan\r\nRestart-Service -Name \"sppsvc\" -Force -ErrorAction SilentlyContinue\r\n\r\nWrite-Host \"[2/3] Querying Current Licensing Status...\" -ForegroundColor Cyan\r\ncscript.exe //NoLogo \"$env:SystemRoot\\System32\\slmgr.vbs\" /dli\r\n\r\nWrite-Host \"[3/3] Re-arm License State...\" -ForegroundColor Cyan\r\ncscript.exe //NoLogo \"$env:SystemRoot\\System32\\slmgr.vbs\" /ato\r\n\r\nWrite-Host \"[+] Windows activation diagnostic complete.\" -ForegroundColor Green"
  },
  {
    "id": "seed-store-failed",
    "category": "스토어/앱",
    "code": "0x80073CF9",
    "title": "Windows Microsoft Store 앱 다운로드 에러",
    "title_en": "Microsoft Store App Install Fail (0x80073CF9)",
    "symptoms": "마이크로소프트 스토어에서 카카오톡, 게임, 넷플릭스 등 앱 다운로드 클릭 시 즉각 다운로드가 끊기며 '다운로드 대기 중' 혹은 '0x80073CF9' 에러가 팝업됩니다.",
    "symptoms_en": "Downloading games or applications inside Microsoft Store instantly crashes with code 0x80073CF9.",
    "manualSteps": [
      "Windows 실행창(Win + R)을 활성화한 후 'wsreset.exe'를 입력한 후 검은색 명령창이 종료되고 Store가 자동 재진입되는 구조를 마칠 때까지 약 10초 대기합니다.",
      "Windows 앱 설정 > 설치된 앱 제어판으로 진입해 'Microsoft Store'를 클릭한 뒤 고급 옵션에서 '초기화(Reset)' 버튼을 클릭합니다.",
      "시스템 탐색기에서 C:\\Windows 폴더 아래에 'AUInstallAgent' 폴더가 강제 손상 유무를 확인하고 폴더가 보이지 않을 시 'AUInstallAgent' 및 'AppReadiness' 폴더를 수동으로 새로 만들기(N) 생성합니다.",
      "관리자 권한의 PowerShell에서 'Get-AppXPackage -AllUsers | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\"}'을 전면 가동하여 Windows 구조 앱들을 전체 재등록시킵니다."
    ],
    "manualSteps_en": [
      "Press Windows Keys + R, type 'wsreset.exe' into the run utility and let the black empty console clear and auto-refresh the Store.",
      "Navigate to Windows Apps > Installed Apps, search Microsoft Store, open advanced settings and click 'Reset'.",
      "Verify if C:\\Windows\\AUInstallAgent exists inside system root. If missing, manually create folders named 'AUInstallAgent' and 'AppReadiness'.",
      "Launch Admin PowerShell and deploy UWP registration: 'Get-AppXPackage -AllUsers | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\"}'."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/answers/questions/2698891/0x80073cf9"
    ],
    "windowsVersions": [
      "Windows 10",
      "Windows 11"
    ],
    "searchKeywords": [
      "스토어",
      "store",
      "wsreset",
      "0x80073CF9",
      "앱다운로드",
      "초기화"
    ],
    "isLatest": false,
    "createdAt": "2026-09-03T16:35:51.830+09:00",
    "source": "System Grounding (Initial Setup)",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "updatedAt": "2026-12-10T17:42:07.374+09:00",
    "script": "# Windows Store & AppX Package Repair Script\r\n# Target: Re-register Microsoft Store & Repair System Apps\r\n\r\nWrite-Host \"[1/3] Resetting Microsoft Store Cache...\" -ForegroundColor Cyan\r\nwsreset.exe\r\n\r\nWrite-Host \"[2/3] Re-registering all AppX Packages for Current User...\" -ForegroundColor Cyan\r\nGet-AppXPackage -AllUsers | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\" -ErrorAction SilentlyContinue}\r\n\r\nWrite-Host \"[3/3] Checking AppX Deployment Service Status...\" -ForegroundColor Cyan\r\nGet-Service -Name \"AppXSvc\" | Start-Service -ErrorAction SilentlyContinue\r\n\r\nWrite-Host \"[+] Microsoft Store repair completed.\" -ForegroundColor Green"
  },
  {
    "id": "seed-defender-failed",
    "category": "보안/백신",
    "code": "0x80073AFC",
    "title": "Microsoft Defender 백신 강제 비활성화 해결법",
    "title_en": "Microsoft Defender Startup Error (0x80073AFC)",
    "symptoms": "Windows 보안 센터를 동작하면 먹통이 되거나 백신 실시간 보호가 켜지지 않으며, 위협 요소 확인 도중 보호 서비스가 중지되는 에러 코드가 호출됩니다.",
    "symptoms_en": "Windows Security client crashes, and real-time Protection service refuse to start showing error 0x80073AFC.",
    "manualSteps": [
      "보안 위협 로그 조작을 위해 타사 외장형 애드웨어 백신(V3, 알약 등)이 다중 탑재되어 Defender 드라이버 필터가 충돌하는지 수동 검토 후 타사 백신 정리를 진행합니다.",
      "Windows 검색에서 '서비스(services.msc)' 제어 패널을 열고 'Microsoft Defender 백신 서비스(WinDefend)' 서비스 항목을 찾아 시작 상태가 자동 기동으로 유지되고 있는지 체크합니다.",
      "명령 프롬프트를 관리자 권한으로 가고하여 'DISM /Online /Cleanup-Image /ScanHealth' 및 복구 명령어를 가동해 손상된 엔진 모듈을 전면 정비합니다.",
      "Windows 보안 설정 내 클라우드 전송 보호를 포함한 Defender 플랫폼 캐시를 수동 갱신하기 위해 최신 엔진 오프라인 팩다운로드를 Microsoft 공식 센터에서 진행해 교체합니다."
    ],
    "manualSteps_en": [
      "Uninstall conflicting third-party antivirus utilities (Avast, McAfee, Al-yak, V3) completely to stop active filter drivers conflicts.",
      "Open 'services.msc' and locate 'Microsoft Defender Antivirus Service (WinDefend)' ensuring startup state parameter is set to Automatic.",
      "Run 'DISM /Online /Cleanup-Image /ScanHealth' into administrative cmd to analyze registry engine corruption.",
      "Force update the base protection engine directly by visiting Microsoft center or running command line update configurations."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/defender-endpoint/troubleshoot-microsoft-defender-antivirus"
    ],
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "보안",
      "백신",
      "디펜더",
      "defender",
      "WinDefend",
      "실시간보호"
    ],
    "isLatest": true,
    "createdAt": "2026-09-03T16:35:51.830+09:00",
    "source": "System Grounding (Initial Setup)",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "updatedAt": "2026-12-02T11:46:25.567+09:00"
  },
  {
    "id": "seed-hardware-flicker",
    "category": "하드웨어/드라이버",
    "code": "GRAPHICS_DRIVER_RESET",
    "title": "그래픽 드라이버 중단으로 인한 화면 블랙아웃 현상",
    "title_en": "Graphics Driver Timeout / Sleep Blackouts",
    "symptoms": "모니터 화면이 수초간 까맣게 꺼진 후 돌아오거나, 게임 가동 도중 그래픽 카드가 튕기고 드라이버 타임아웃 오류 메시지가 송출됩니다.",
    "symptoms_en": "Display panel goes completely black for a few seconds or device freezes with Graphic Driver Timeout alerts during gaming.",
    "manualSteps": [
      "화면 즉시 재기동 특수 단축키인 [Ctrl + Shift + Win + B] 키를 동시 입력하여 그래픽 드라이버 장치 레지스트리 세션을 고속 리부팅합니다 (경고 비프 발생).",
      "호환성이 안 좋은 기존 버전을 안전하게 소각하기 위해 'DDU (Display Driver Uninstaller)' 소프트웨어를 다운받아 드라이버를 영구 소거한 뒤, 제조업체 공식 드라이버(NVIDIA, AMD 등)를 신규 클린 설치합니다.",
      "Windows 레지스트리 편집기(regedit)를 활성화해 'HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers' 경로로 제어 탐색 이동합니다.",
      "레지스트리 우클릭하여 'TdrDelay' 이름의 DWORD(32비트) 값을 추가 정의하고 값을 10진수 '8'(초 단위 장치 응답 지연 허용 시간)로 확장 상향해 타임아웃 충돌 루프를 임시 방어 조치합니다."
    ],
    "manualSteps_en": [
      "Press the keyboard shortcut shortcut [Ctrl + Shift + Win + B] to force-reload and reset display driver sessions immediately.",
      "Use DDU (Display Driver Uninstaller) tool inside Safe Mode to completely wipe legacy display driver files, then install standard driver suite.",
      "Open registry editor (regedit) and drill down to: 'HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers'.",
      "Create a new DWORD (32-bit) with name 'TdrDelay' and configure decimal limit value to '8' to tolerate display response lag windows."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/display/timeout-detection-and-recovery"
    ],
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "그래픽",
      "드라이버",
      "NVIDIA",
      "Intel",
      "단축키",
      "블랙아웃",
      "레지스트리"
    ],
    "isLatest": false,
    "createdAt": "2026-09-03T16:35:51.830+09:00",
    "source": "System Grounding (Initial Setup)",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "updatedAt": "2026-12-14T16:38:39.432+09:00",
    "script": "# Windows System Integrity Repair Script (GRAPHICS_DRIVER_RESET)\r\n# Target: SFC System File Checker & DISM Image Servicing\r\n\r\nWrite-Host \"[1/3] Running System File Checker (SFC)...\" -ForegroundColor Cyan\r\nsfc /scannow\r\n\r\nWrite-Host \"[2/3] Checking Component Store Health via DISM...\" -ForegroundColor Cyan\r\ndism /Online /Cleanup-Image /CheckHealth\r\n\r\nWrite-Host \"[3/3] Restoring Component Store Corruption via DISM...\" -ForegroundColor Cyan\r\ndism /Online /Cleanup-Image /RestoreHealth\r\n\r\nWrite-Host \"[+] System file integrity repair complete. Please restart your system.\" -ForegroundColor Green"
  },
  {
    "id": "seed-performance-leak",
    "category": "성능/프리징",
    "code": "SYSTEM_RESOURCES_MAX",
    "title": "DWM.exe 프로세스 메모리 누수 및 마우스 급버벅임 현상",
    "title_en": "Desktop Window Manager (dwm.exe) Memory Leak",
    "symptoms": "장시간 PC 가동 후 화면 주사율이 급정지하고 렉이 심각해지며, 작업관리자를 체크하면 '데스크톱 창 관리자(dwm.exe)' 메모리 점유가 기가바이트 단결까지 점진적으로 솟구칩니다.",
    "symptoms_en": "Desktop frame rate decreases with significant mouse lag. Task Manager shows Desktop Window Manager memory climbing into gigabytes.",
    "manualSteps": [
      "설치된 그래픽 어댑터 인텔 내장 그래픽 드라이버의 특정 호환 누수를 점검하기 위해 최신 혹은 구형 LTS 인증 그래픽 설치로 이중 교환합니다.",
      "제어판 > 시스템 성능 정보로 진입해 컴퓨터 시각 효과 옵션 중 세부 '창 아래에 그림자 표시', '투명한 유리 효과' 옵션을 일괄 해제하여 dwm의 자원 렌더 버퍼 생성을 급정지합니다.",
      "Windows 설정 > 개인 설정 > 색상으로 진입해 '투명 효과' 제어 토글 스위치를 완전히 비활성화(Off) 처리합니다.",
      "작업 스케줄러를 수행하여 불필요한 제조사 Bloatware 유틸리티의 GPU 후킹 자원들을 관리자 권한으로 찾아 강제 정지 명령을 설정합니다."
    ],
    "manualSteps_en": [
      "Install older or OEM dedicated stable Intel Integrated Graphics display driver package to tackle active buffer leaks within dwm modules.",
      "Open Windows Performance Options panel, and opt to disable 'Enable transparent glass' or transparency visuals.",
      "Navigate to Personalization Settings > Colors and turn off transparency effects to avoid massive canvas overlays initialization.",
      "Inspect background services and disable custom third-party active wallpaper customization tools (e.g. Wallpaper Engine, customization docks)."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/en-us/windows/experience/performance-optimization/tips-to-improve-pc-performance-in-windows"
    ],
    "windowsVersions": [
      "Windows 10",
      "Windows 11"
    ],
    "searchKeywords": [
      "메모리누수",
      "dwm",
      "버벅임",
      "프리징",
      "작업관리자",
      "시각효과"
    ],
    "isLatest": true,
    "createdAt": "2026-09-03T16:35:51.830+09:00",
    "source": "System Grounding (Initial Setup)",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "updatedAt": "2026-12-02T11:46:25.567+09:00"
  },
  {
    "id": "seed-fs-system",
    "category": "파일 시스템/저장소",
    "code": "0x80070057",
    "title": "NTFS 디스크 포맷 실패 및 파일 복사 손상 오류 (0x80070057)",
    "title_en": "Format Drive Failed / File Write Error (0x80070057)",
    "symptoms": "대용량 파일을 외장 드라이브로 복사하거나 디스크 검사를 구동 시 데이터 구조 파라미터 유효성 한계를 초과하는 경고 단선이 뜨며 복사가 강제 튕김 됩니다.",
    "symptoms_en": "Copying huge datasets on external formatted drives failed with parameter corruptions or drive I/O failures (0x80070057).",
    "manualSteps": [
      "어플리케이션 시스템이 데이터를 안전하게 읽도록 CMD 창에서 'chkdsk /f /r <대상디바이스문자:>'를 수동 파티셔닝에 탑재 가동해 물리 배드 섹터를 자동 진압 시도합니다.",
      "포맷하려는 파일 시스템의 주 유형이 4GB 넘는 파일 연동을 위해 FAT32 구조가 아닌 'NTFS' 또는 외장형 규격인 'exFAT' 형식으로 정상 지향 포맷 구조 체크 유도합니다.",
      "시스템 레지스트리 편집기로 진입하여 'HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Microsoft\\SystemCertificates'로 전입합니다.",
      "'CopyFileBufferedThreshold' DWORD 매개변수를 새로 삽입해 포맷 가치를 조율 검토 수행합니다."
    ],
    "manualSteps_en": [
      "Launch command shell and perform drive sectors validation checks using: 'chkdsk /f /r E:' replacing drive letter properly.",
      "Ensure targeted partition file formatting relies on NTFS or exFAT rather than standard legacy FAT32.",
      "Check disk health state manually using official smart utility diagnostics to check if drive shows hardware decay warnings.",
      "Optimize disk sectors alignment layout inside Windows Disk Management dashboard directly."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/chkdsk"
    ],
    "windowsVersions": [
      "Windows 11",
      "Windows 10",
      "Windows Server"
    ],
    "searchKeywords": [
      "디스크",
      "포맷",
      "ntfs",
      "0x80070057",
      "복사오류",
      "chkdsk"
    ],
    "isLatest": false,
    "createdAt": "2026-09-03T16:35:51.830+09:00",
    "source": "System Grounding (Initial Setup)",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "updatedAt": "2026-12-02T11:46:25.567+09:00"
  },
  {
    "id": "kb-update-0x80070003",
    "category": "업데이트",
    "code": "0x80070003",
    "title": "Windows 업데이트 경로를 찾을 수 없음 (0x80070003)",
    "title_en": "Windows Update The system cannot find the path specified (0x80070003)",
    "symptoms": "업데이트 다운로드 폴더의 디렉터리 구조가 손상되었거나 지정된 파일 경로를 찾을 수 없어 설치 프로세스가 중단됩니다.",
    "symptoms_en": "Windows Update installation fails because the system cannot find the specified download path or directory structure is corrupted.",
    "manualSteps": [
      "관리자 권한 명령 프롬프트(CMD)를 엽니다.",
      "net stop wuauserv 및 net stop bits 명령으로 업데이트 서비스를 중지합니다.",
      "ren C:\\Windows\\SoftwareDistribution SoftwareDistribution.old 명령으로 캐시 디렉터리를 백업 및 재설정합니다.",
      "net start wuauserv 및 net start bits를 실행하여 서비스를 재기동하고 업데이트를 다시 실행합니다."
    ],
    "manualSteps_en": [
      "Open Command Prompt as Administrator.",
      "Stop update services: 'net stop wuauserv' and 'net stop bits'.",
      "Rename cache folder: 'ren C:\\Windows\\SoftwareDistribution SoftwareDistribution.old'.",
      "Restart services: 'net start wuauserv' and 'net start bits', then retry updating."
    ],
    "script": "Stop-Service -Name wuauserv -Force; Stop-Service -Name bits -Force; Rename-Item -Path \"C:\\Windows\\SoftwareDistribution\" -NewName \"SoftwareDistribution.bak\" -ErrorAction SilentlyContinue; Start-Service -Name wuauserv; Start-Service -Name bits",
    "sourceUrls": [
      "https://support.microsoft.com/en-us/windows/deployment/updates-lifecycle/troubleshoot-problems-updating-windows"
    ],
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070003",
      "업데이트",
      "update",
      "SoftwareDistribution",
      "경로오류"
    ],
    "isLatest": true,
    "createdAt": "2026-09-03T07:45:54.488Z",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "updatedAt": "2026-12-03T11:31:47.218+09:00"
  },
  {
    "id": "kb-update-0x80070422",
    "category": "업데이트",
    "code": "0x80070422",
    "title": "Windows Update 서비스 비활성화 오류 (0x80070422)",
    "title_en": "Windows Update Service Disabled Error (0x80070422)",
    "symptoms": "Windows Update 또는 관련 종속 서비스가 비활성화되어 업데이트를 설치하거나 확인할 수 없습니다.",
    "symptoms_en": "Windows Update or dependent services are disabled, preventing any downloads or installations.",
    "manualSteps": [
      "Win + R을 누르고 services.msc를 입력하여 서비스 관리자를 엽니다.",
      "'Windows Update' 서비스를 찾아 마우스 우클릭 후 '속성'을 클릭합니다.",
      "시작 유형을 '자동' 또는 '수동'으로 변경하고 '시작' 버튼을 누릅니다.",
      "'Background Intelligent Transfer Service(BITS)' 및 'Cryptographic Services'도 동일하게 시작으로 설정합니다."
    ],
    "manualSteps_en": [
      "Press Win + R, type 'services.msc' and press Enter.",
      "Locate 'Windows Update' service, right-click and open Properties.",
      "Set Startup type to 'Automatic', click 'Start', then Apply.",
      "Verify that BITS and Cryptographic Services are also set to Running."
    ],
    "script": "Set-Service -Name wuauserv -StartupType Automatic; Start-Service -Name wuauserv; Set-Service -Name bits -StartupType Automatic; Start-Service -Name bits",
    "sourceUrls": [
      "https://support.microsoft.com/en-us/windows/deployment/updates-lifecycle/troubleshoot-problems-updating-windows"
    ],
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070422",
      "wuauserv",
      "서비스 비활성화",
      "업데이트 오류"
    ],
    "isLatest": false,
    "createdAt": "2026-09-03T07:45:54.488Z",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "updatedAt": "2026-12-03T11:31:47.218+09:00"
  },
  {
    "id": "kb-update-0x800f081f",
    "category": "업데이트",
    "code": "0x800F081F",
    "title": "Windows 누적 업데이트 소스 파일 누락 (0x800F081F)",
    "title_en": "Windows Cumulative Update Source Files Missing (0x800F081F)",
    "symptoms": ".NET Framework 3.5 설치 또는 최신 누적 보안 업데이트 진행 시 소스 파일을 찾을 수 없어 0x800F081F 오류가 발생합니다.",
    "symptoms_en": "Installation of .NET Framework 3.5 or cumulative security updates fails because required source files cannot be found.",
    "manualSteps": [
      "관리자 권한으로 PowerShell 또는 CMD를 실행합니다.",
      "Dism /Online /Cleanup-Image /ScanHealth 명령을 실행하여 이미지 무결성을 검사합니다.",
      "Dism /Online /Cleanup-Image /RestoreHealth 명령으로 손상된 시스템 구성요소를 온라인 복구합니다.",
      "완료 후 sfc /scannow 명령을 가동하여 시스템 파일을 최종 점검합니다."
    ],
    "manualSteps_en": [
      "Open PowerShell as Administrator.",
      "Run: 'Dism /Online /Cleanup-Image /ScanHealth'.",
      "Run: 'Dism /Online /Cleanup-Image /RestoreHealth' to restore missing components from Windows Update servers.",
      "Run: 'sfc /scannow' to verify system files."
    ],
    "script": "Dism.exe /Online /Cleanup-Image /RestoreHealth; sfc /scannow",
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-troubleshooting"
    ],
    "windowsVersions": [
      "Windows 11",
      "Windows 10",
      "Windows Server"
    ],
    "searchKeywords": [
      "0x800f081f",
      "DISM",
      "넷프레임워크",
      ".NET",
      "RestoreHealth"
    ],
    "isLatest": true,
    "createdAt": "2026-09-03T07:45:54.488Z",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "updatedAt": "2026-12-03T11:31:47.218+09:00"
  },
  {
    "id": "kb-update-0x80070643",
    "category": "업데이트",
    "code": "0x80070643",
    "title": "KB5034441 복구 파티션 용량 부족 업데이트 실패 (0x80070643)",
    "title_en": "Windows Recovery Environment (WinRE) Update Failure (0x80070643)",
    "symptoms": "Windows RE(복구 환경) 파티션의 여유 공간이 부족하여 보안 업데이트(KB5034441 등) 설치 시 0x80070643 오류가 무한 반복됩니다.",
    "symptoms_en": "WinRE partition does not have sufficient free space to install BitLocker vulnerability patches, failing repeatedly with 0x80070643.",
    "manualSteps": [
      "관리자 권한 CMD에서 'reagentc /info'를 입력하여 복구 파티션 상태를 확인합니다.",
      "'reagentc /disable'을 입력하여 임시로 WinRE를 비활성화합니다.",
      "디스크 관리(diskmgmt.msc) 또는 diskpart를 이용하여 OS C: 드라이브를 250MB 축소하고 복구 파티션을 확장합니다.",
      "'reagentc /enable'을 입력하여 WinRE를 재가동한 뒤 업데이트를 재시도합니다."
    ],
    "manualSteps_en": [
      "Check WinRE status via 'reagentc /info' in Admin CMD.",
      "Disable WinRE temporarily: 'reagentc /disable'.",
      "Shrink OS partition by 250MB and extend Recovery Partition.",
      "Re-enable WinRE: 'reagentc /enable' and retry Windows Update."
    ],
    "script": "reagentc /info; Write-Host 'WinRE partition inspection completed'",
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/answers/questions/2189243/windows-server2022-kb5034439-0x80070643"
    ],
    "windowsVersions": [
      "Windows 10",
      "Windows 11"
    ],
    "searchKeywords": [
      "0x80070643",
      "KB5034441",
      "WinRE",
      "복구 파티션",
      "reagentc"
    ],
    "isLatest": true,
    "createdAt": "2026-09-03T07:45:54.488Z",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "updatedAt": "2026-12-10T17:42:07.374+09:00",
    "source": "GitHub Actions Autonomous Collector"
  },
  {
    "id": "kb-network-0x800704cf",
    "category": "네트워크",
    "code": "0x800704cf",
    "title": "네트워크 위치에 연결할 수 없음 (0x800704cf)",
    "title_en": "The Network Location Cannot Be Reached (0x800704cf)",
    "symptoms": "Microsoft 계정 로그인, 스토어 접속 또는 사내 공유 폴더 접근 시 '네트워크 위치에 연결할 수 없습니다' 오류가 표시됩니다.",
    "symptoms_en": "Cannot sign in to Microsoft account or access local network shares, displaying error 0x800704cf.",
    "manualSteps": [
      "장치 관리자를 열고 '네트워크 어댑터' 항목을 확장합니다.",
      "보기 > '숨겨진 장치 표시'를 클릭한 뒤, 비활성화된 이전 TAP 또는 가상 어댑터를 제거합니다.",
      "네트워크 연결(ncpa.cpl)에서 사용 중인 이더넷/Wi-Fi 어댑터 속성을 열어 'Microsoft 네트워크용 클라이언트' 체크 해제 후 재체크합니다.",
      "CMD에서 'netsh winsock reset' 실행 후 PC를 재부팅합니다."
    ],
    "manualSteps_en": [
      "Open Device Manager, click View > Show hidden devices.",
      "Uninstall unused virtual network adapters or VPN TAP drivers.",
      "Open 'ncpa.cpl', open adapter properties, toggle 'Client for Microsoft Networks'.",
      "Run 'netsh winsock reset' in CMD and restart computer."
    ],
    "script": "netsh winsock reset; netsh int ip reset; ipconfig /flushdns",
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/cannot-access-shared-folder-file-explorer",
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--1000-1299-"
    ],
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x800704cf",
      "네트워크위치",
      "네트워크 오류",
      "winsock"
    ],
    "isLatest": false,
    "createdAt": "2026-09-03T07:45:54.488Z",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "source": "GitHub Actions Autonomous Collector"
  },
  {
    "id": "kb-system-kmode",
    "category": "시스템/블루스크린",
    "code": "KMODE_EXCEPTION_NOT_HANDLED",
    "title": "Kmode Exception Not Handled 블루스크린 (0x0000001E)",
    "title_en": "KMODE_EXCEPTION_NOT_HANDLED Blue Screen (0x0000001E)",
    "symptoms": "커널 모드 프로그램이 예외를 발생시켰으나 오류 처리기가 이를 처리하지 못해 블루스크린 크래시가 발생합니다. 종종 특정 .sys 드라이버 파일이 언급됩니다.",
    "symptoms_en": "Kernel mode exception wasn't caught by the handler, often referencing faulty hardware drivers like netwtw.sys or nvlddmkm.sys.",
    "manualSteps": [
      "오류 화면에 표시된 파일명(예: nvlddmkm.sys, amdppm.sys)을 메모합니다.",
      "그래픽 카드 또는 무선 랜 드라이버 공식 제조사 웹사이트에서 최신 WHQL 드라이버로 클린 설치합니다.",
      "Windows 메모리 진단 도구(mdsched.exe)를 실행하여 RAM 불량 여부를 검사합니다.",
      "CMD에서 'chkdsk C: /f /r'을 실행하여 디스크 배드섹터를 복구합니다."
    ],
    "manualSteps_en": [
      "Note down the failing driver module (e.g. nvlddmkm.sys) on BSOD.",
      "Perform a clean installation of GPU/Network drivers using DDU.",
      "Run Windows Memory Diagnostic tool ('mdsched.exe') to check RAM integrity.",
      "Run 'chkdsk C: /f /r' to verify disk health."
    ],
    "script": "sfc /scannow; Dism.exe /Online /Cleanup-Image /RestoreHealth",
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x1e--kmode-exception-not-handled"
    ],
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "KMODE_EXCEPTION_NOT_HANDLED",
      "0x0000001E",
      "블루스크린",
      "BSOD",
      "드라이버크래시"
    ],
    "isLatest": true,
    "createdAt": "2026-09-03T07:45:54.488Z",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "source": "GitHub Actions Autonomous Collector",
    "updatedAt": "2026-12-14T16:38:39.433+09:00"
  },
  {
    "id": "kb-system-pagefault",
    "category": "시스템/블루스크린",
    "code": "PAGE_FAULT_IN_NONPAGED_AREA",
    "title": "Page Fault In Nonpaged Area 블루스크린 (0x00000050)",
    "title_en": "PAGE_FAULT_IN_NONPAGED_AREA Blue Screen (0x00000050)",
    "symptoms": "유효하지 않은 시스템 메모리를 참조할 때 발생하며, 메모리 접촉 불량, 가상 메모리(페이징 파일) 손상 또는 백신 충돌이 주원인입니다.",
    "symptoms_en": "Invalid system memory address reference, caused by faulty RAM sticks, corrupted pagefile, or antivirus conflict.",
    "manualSteps": [
      "PC 본체를 열어 RAM 슬롯을 골드핑거 지우개로 세척 후 재장착합니다.",
      "제어판 > 시스템 > 고급 시스템 설정 > 성능 '설정' > 고급 > 가상 메모리 '변경'을 엽니다.",
      "'모든 드라이브에 대한 페이징 파일 크기 자동 관리'를 체크 해제 후 '페이징 파일 없음'으로 설정 후 재부팅, 다시 '시스템이 관리하는 크기'로 재설정합니다.",
      "최근 설치된 서드파티 백신 프로그램을 임시 삭제합니다."
    ],
    "manualSteps_en": [
      "Reseat RAM modules into motherboard slots after cleaning pins.",
      "Recreate Windows Paging File via Advanced System Settings > Virtual Memory.",
      "Run 'sfc /scannow' to repair corrupted system files.",
      "Temporarily uninstall third-party antivirus utilities."
    ],
    "script": "sfc /scannow; Get-WmiObject win32_pagefileusage",
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x50--page-fault-in-nonpaged-area"
    ],
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "PAGE_FAULT_IN_NONPAGED_AREA",
      "0x00000050",
      "메모리",
      "RAM",
      "가상메모리"
    ],
    "isLatest": false,
    "createdAt": "2026-09-03T07:45:54.488Z",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "source": "GitHub Actions Autonomous Collector",
    "updatedAt": "2026-12-14T16:38:39.433+09:00"
  },
  {
    "id": "kb-store-0x80073d05",
    "category": "스토어/앱",
    "code": "0x80073D05",
    "title": "Windows 앱 패키지 배포 데이터 삭제 실패 (0x80073D05)",
    "title_en": "Windows Store App Package Deployment Error (0x80073D05)",
    "symptoms": "앱 설치 또는 업데이트 도중 기존 패키지 폴더의 잔여 데이터 삭제 권한 부족으로 인해 설치가 취소됩니다.",
    "symptoms_en": "Error occurs when trying to install or update a store app because the previous package folder cannot be removed.",
    "manualSteps": [
      "Win + R을 누르고 '%localappdata%\\Packages' 경로로 이동합니다.",
      "오류가 발생하는 해당 앱 이름의 폴더(예: Microsoft.WindowsStore_...)를 찾아 이름을 '.old'로 변경하거나 삭제합니다.",
      "삭제되지 않을 경우 안전 모드로 부팅하여 해당 디렉터리를 정리합니다.",
      "스토어에서 앱을 다시 다운로드합니다."
    ],
    "manualSteps_en": [
      "Navigate to '%localappdata%\\Packages'.",
      "Find the problematic app folder and append '.old' or delete it.",
      "Re-open Microsoft Store and retry the download."
    ],
    "script": "wsreset.exe",
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/msix/app-installer/troubleshoot-appinstaller-issues"
    ],
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80073D05",
      "Packages",
      "스토어앱설치",
      "배포오류"
    ],
    "isLatest": false,
    "createdAt": "2026-09-03T07:45:54.488Z",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "updatedAt": "2026-12-06T17:11:04.972+09:00"
  },
  {
    "id": "kb-activation-0xc004f074",
    "category": "정품인증",
    "code": "0xC004F074",
    "title": "KMS 정품 인증 서버에 연결할 수 없음 (0xC004F074)",
    "title_en": "Key Management Service (KMS) Activation Failed (0xC004F074)",
    "symptoms": "회사 또는 학교의 KMS 호스트에 연결할 수 없어 Windows 라이선스 정품 인증이 만료되거나 실패합니다.",
    "symptoms_en": "Windows cannot contact the Key Management Service (KMS) host, resulting in activation failure.",
    "manualSteps": [
      "사내 인트라넷 또는 VPN에 올바르게 연결되어 있는지 확인합니다.",
      "관리자 권한 명령 프롬프트에서 'slmgr.vbs /dli'를 실행하여 현재 라이선스 채널을 확인합니다.",
      "개인 라이선스를 보유한 경우 'slmgr.vbs /ipk <25자리-제품키>'를 입력하여 올바른 제품 키를 등록합니다.",
      "'slmgr.vbs /ato'를 실행하여 온라인 정품 인증을 즉시 완료합니다."
    ],
    "manualSteps_en": [
      "Ensure PC is connected to enterprise network or corporate VPN.",
      "Run 'slmgr.vbs /dli' in Admin CMD to check license details.",
      "Install official Retail/OEM product key: 'slmgr.vbs /ipk <YOUR-KEY>'.",
      "Trigger activation: 'slmgr.vbs /ato'."
    ],
    "script": "slmgr.vbs /dli; slmgr.vbs /ato",
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/volume-activation/activate-using-key-management-service-vamt"
    ],
    "windowsVersions": [
      "Windows 11",
      "Windows 10",
      "Windows Server"
    ],
    "searchKeywords": [
      "0xC004F074",
      "정품인증",
      "KMS",
      "slmgr",
      "라이선스"
    ],
    "isLatest": true,
    "createdAt": "2026-09-03T07:45:54.488Z",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "updatedAt": "2026-12-06T17:11:04.972+09:00"
  },
  {
    "id": "kb-hardware-code43",
    "category": "하드웨어/드라이버",
    "code": "Code 43",
    "title": "문제가 보고되었기 때문에 이 장치를 중지했습니다 (코드 43)",
    "title_en": "Windows has stopped this device because it has reported problems (Code 43)",
    "symptoms": "장치 관리자에서 그래픽 카드 또는 USB 장치에 노란색 느낌표 아이콘과 함께 '코드 43' 오류가 표시되며 작동하지 않습니다.",
    "symptoms_en": "Device Manager shows yellow exclamation mark with Code 43 on graphics card or USB device, causing malfunction.",
    "manualSteps": [
      "DDU(Display Driver Uninstaller) 유틸리티를 안전 모드에서 실행하여 기존 그래픽 드라이버를 완전히 클린 제거합니다.",
      "NVIDIA 또는 AMD 공식 홈페이지에서 최신 인증 드라이버를 다운로드하여 재설치합니다.",
      "노트북의 경우 전원 어댑터 및 배터리를 분리하고 전원 버튼을 30초간 길게 눌러 메인보드 잔류 전원을 방전(EC 리셋)합니다.",
      "장치 관리자에서 해당 장치를 마우스 우클릭 후 '디바이스 제거' 선택 후 상단 '하드웨어 변경 사항 검색'을 클릭합니다."
    ],
    "manualSteps_en": [
      "Uninstall display drivers using Display Driver Uninstaller (DDU) in Safe Mode.",
      "Reinstall the latest official drivers from GPU manufacturer.",
      "Perform hard power reset to clear residual capacitors on motherboard.",
      "Right-click device in Device Manager, select 'Uninstall', then scan for hardware changes."
    ],
    "script": "pnputil /scan-devices; Write-Host 'Hardware scan requested'",
    "sourceUrls": [
      "https://support.microsoft.com/en-us/windows/hardware/drivers/update-drivers-through-device-manager-in-windows"
    ],
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Code 43",
      "코드 43",
      "그래픽카드",
      "장치관리자",
      "느낌표"
    ],
    "isLatest": true,
    "createdAt": "2026-09-03T07:45:54.488Z",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "updatedAt": "2026-12-06T17:11:04.972+09:00"
  },
  {
    "id": "kb-performance-disk100",
    "category": "성능/프리징",
    "code": "DISK_USAGE_100",
    "title": "Windows 10/11 작업 관리자 디스크 사용률 100% 프리징",
    "title_en": "100% Disk Usage and System Freezing in Task Manager",
    "symptoms": "아무 작업도 하지 않는데 작업 관리자에서 C: 드라이브 디스크 사용률이 100%로 고정되며 PC가 극도로 버벅이고 멈춥니다.",
    "symptoms_en": "Disk usage spikes to 100% continuously in Task Manager without heavy active tasks, causing severe lags and freezes.",
    "manualSteps": [
      "Win + R > services.msc를 실행하여 'Connected User Experiences and Telemetry' 및 'SysMain(이전 SuperFetch)' 서비스를 찾습니다.",
      "각각 속성에서 시작 유형을 '사용 안 함'으로 변경하고 서비스를 '중지'합니다.",
      "설정 > 시스템 > 알림에서 'Windows에 대한 팁과 제안 받기' 옵션을 비활성화합니다.",
      "관리자 권한 CMD에서 'chkdsk C: /f'를 예약하여 다음 부팅 시 디스크 오류를 검사합니다."
    ],
    "manualSteps_en": [
      "Open services.msc, disable 'SysMain' and 'Connected User Experiences and Telemetry'.",
      "Turn off 'Get tips and suggestions when using Windows' in Settings > Notifications.",
      "Run 'chkdsk C: /f' to fix disk file system errors.",
      "Update storage controller (AHCI/NVMe) drivers."
    ],
    "script": "Stop-Service -Name SysMain -Force; Set-Service -Name SysMain -StartupType Disabled; Write-Host 'SysMain optimized successfully'",
    "sourceUrls": [
      "https://support.microsoft.com/en-us/windows/experience/storage-filemanagement/free-up-drive-space-in-windows"
    ],
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "디스크 100%",
      "SysMain",
      "Superfetch",
      "프리징",
      "느려짐",
      "SSD 버벅임"
    ],
    "isLatest": true,
    "createdAt": "2026-09-03T07:45:54.488Z",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "updatedAt": "2026-12-10T17:43:29.974+09:00",
    "source": "GitHub Actions Autonomous Collector"
  },
  {
    "id": "kb-storage-0x80070570",
    "category": "파일 시스템/저장소",
    "code": "0x80070570",
    "title": "파일 또는 디렉터리가 손상되었거나 읽을 수 없음 (0x80070570)",
    "title_en": "The file or directory is corrupted and unreadable (0x80070570)",
    "symptoms": "외장 하드, USB 드라이브 또는 특정 폴더 접근/삭제 시 0x80070570 오류가 발생하며 파일 조작이 불가능합니다.",
    "symptoms_en": "Files or folders on internal or external drives cannot be accessed or deleted due to filesystem corruption.",
    "manualSteps": [
      "관리자 권한 명령 프롬프트(CMD)를 엽니다.",
      "손상된 드라이브 문자가 E: 라면 'chkdsk E: /f /r' 명령어를 실행합니다.",
      "배드섹터 복구 및 인덱스 테이블 검사가 끝날 때까지 대기합니다.",
      "완료 후 탐색기를 재실행하여 파일 정상 접근 여부를 확인합니다."
    ],
    "manualSteps_en": [
      "Open Command Prompt as Administrator.",
      "Execute 'chkdsk <DriveLetter>: /f /r' (e.g. 'chkdsk E: /f /r').",
      "Wait for filesystem index repair and bad cluster recovery to complete.",
      "Verify access to the files in File Explorer."
    ],
    "script": "chkdsk C: /scan",
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/chkdsk"
    ],
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070570",
      "chkdsk",
      "파일손상",
      "외장하드",
      "디스크오류"
    ],
    "isLatest": false,
    "createdAt": "2026-09-03T07:45:54.488Z",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "source": "GitHub Actions Autonomous Collector",
    "updatedAt": "2026-12-14T16:38:39.434+09:00"
  },
  {
    "id": "gh-0x00000124--whea-uncorrectable-error--mvhwcok6",
    "category": "시스템/블루스크린",
    "code": "0x00000124 (WHEA_UNCORRECTABLE_ERROR)",
    "title": "WHEA_UNCORRECTABLE_ERROR 블루스크린 오류 (0x00000124) 발생 및 해결 방법",
    "title_en": "WHEA_UNCORRECTABLE_ERROR Blue Screen Error (0x00000124) and Troubleshooting",
    "symptoms": "Windows 10 또는 11 시스템에서 예기치 않게 시스템이 재부팅되거나 블루스크린이 나타나며 'WHEA_UNCORRECTABLE_ERROR' 메시지와 함께 중지 코드 0x00000124가 표시됩니다. 이 오류는 주로 CPU, RAM, 저장 장치, 그래픽 카드 등 하드웨어 구성 요소의 심각한 오류나 불안정성으로 인해 발생합니다. 오버클러킹 설정, 과열, 손상된 하드웨어, 오래되거나 손상된 드라이버, 또는 최근 Windows 업데이트로 인한 드라이버 비호환성이 원인일 수 있습니다.",
    "symptoms_en": "Your Windows 10 or 11 system unexpectedly reboots or displays a blue screen with the 'WHEA_UNCORRECTABLE_ERROR' message and stop code 0x00000124. This error is primarily caused by severe faults or instability in hardware components such as the CPU, RAM, storage devices, or graphics card. Possible causes include overclocking settings, overheating, faulty hardware, outdated or corrupted drivers, or driver incompatibilities introduced by recent Windows updates.",
    "script": "# Windows System Integrity Repair Script (0x00000124 - WHEA_UNCORRECTABLE_ERROR)\r\n# Target: SFC System File Checker & DISM Image Servicing\r\n\r\nWrite-Host \"[1/3] Running System File Checker (SFC)...\" -ForegroundColor Cyan\r\nsfc /scannow\r\n\r\nWrite-Host \"[2/3] Checking Component Store Health via DISM...\" -ForegroundColor Cyan\r\ndism /Online /Cleanup-Image /CheckHealth\r\n\r\nWrite-Host \"[3/3] Restoring Component Store Corruption via DISM...\" -ForegroundColor Cyan\r\ndism /Online /Cleanup-Image /RestoreHealth\r\n\r\nWrite-Host \"[+] System file integrity repair complete. Please restart your system.\" -ForegroundColor Green",
    "manualSteps": [
      "1. 오버클러킹 설정 해제: BIOS/UEFI 설정으로 들어가 CPU, GPU, RAM에 적용된 모든 오버클러킹 설정을 기본값으로 되돌리고 XMP/EXPO 프로필을 비활성화합니다.",
      "2. 드라이버 업데이트 및 Windows 업데이트 확인: 장치 관리자에서 모든 하드웨어 드라이버(특히 칩셋, 그래픽, 저장 장치 드라이버)를 최신 버전으로 업데이트하고, Windows Update를 통해 최신 보안 및 기능 업데이트를 설치합니다.",
      "3. 시스템 파일 검사 및 디스크 오류 확인: 관리자 권한으로 PowerShell 또는 명령 프롬프트를 열고 `sfc /scannow`를 실행하여 시스템 파일을 검사하고, `Dism /Online /Cleanup-Image /RestoreHealth`를 실행하여 Windows 이미지를 복구합니다. 또한, `chkdsk C: /f` 명령어를 사용하여 디스크 오류를 확인하고 수정합니다.",
      "4. 하드웨어 진단 실행: Windows 메모리 진단 도구를 사용하여 RAM에 문제가 없는지 확인하고, CPU 및 기타 하드웨어 제조업체에서 제공하는 진단 도구를 사용하여 하드웨어 오류를 검사합니다.",
      "5. BIOS/UEFI 펌웨어 업데이트: 마더보드 제조사 웹사이트에서 최신 BIOS/UEFI 펌웨어를 다운로드하여 업데이트합니다. 이는 하드웨어 호환성 및 안정성을 개선할 수 있습니다."
    ],
    "manualSteps_en": [
      "1. Disable Overclocking Settings: Enter BIOS/UEFI settings and revert all overclocking configurations applied to the CPU, GPU, and RAM to their default values, and disable XMP/EXPO profiles.",
      "2. Update Drivers and Check Windows Updates: Update all hardware drivers (especially chipset, graphics, and storage drivers) to the latest versions via Device Manager, and install the latest security and feature updates through Windows Update.",
      "3. Run System File Checker and Check Disk for Errors: Open PowerShell or Command Prompt as an administrator and execute `sfc /scannow` to scan system files, then run `Dism /Online /Cleanup-Image /RestoreHealth` to repair the Windows image. Additionally, use `chkdsk C: /f` to check and fix disk errors.",
      "4. Perform Hardware Diagnostics: Use the Windows Memory Diagnostic tool to check for RAM issues, and use diagnostic tools provided by your CPU and other hardware manufacturers to check for hardware failures.",
      "5. Update BIOS/UEFI Firmware: Download and install the latest BIOS/UEFI firmware from your motherboard manufacturer's website. This can improve hardware compatibility and stability."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x124---whea-uncorrectable-error"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "WHEA_UNCORRECTABLE_ERROR",
      "0x00000124",
      "블루스크린",
      "하드웨어 오류",
      "Windows 10/11 시스템 문제",
      "WHEA_UNCORRECTABLE_ERROR",
      "0x00000124",
      "Blue Screen",
      "Hardware Error",
      "Windows 10/11 System Issue"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-21T09:15:26.934Z",
    "updatedAt": "2026-12-10T17:43:29.974+09:00",
    "verifiedAt": "2026-10-21T09:15:26.934Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00"
  },
  {
    "id": "gh-0x800f0922-mvhwdyid",
    "category": "업데이트",
    "code": "0x800f0922",
    "title": "Windows 누적 업데이트 설치 실패 오류 (0x800f0922)",
    "title_en": "Windows Cumulative Update Installation Failure (0x800f0922)",
    "symptoms": "최신 Windows 10/11 누적 업데이트 진행 중 96%~99% 지점에서 '업데이트를 완료할 수 없습니다. 변경 사항 취소 중' 메시지가 표시되며 설치가 실패하고 0x800f0922 오류 코드가 발생합니다. 주로 시스템 예약 파티션(EFI 파티션)의 공간 부족, .NET Framework 기능 손상, 또는 Edge 브라우저 구성 요소 간섭으로 인해 발생합니다.",
    "symptoms_en": "During recent Windows 10/11 cumulative update installation, progress stops near 96%-99% displaying the message 'Undoing changes made to your computer' and error code 0x800f0922. This issue is primarily triggered by insufficient space on the System Reserved/EFI partition, corrupted .NET Framework settings, or leftover flags from uninstalled system components.",
    "script": "Get-Service -Name wuauserv, bits, cryptsvc | Select-Object Name, Status, StartType\nWrite-Host 'Restarting Windows Update services...' -ForegroundColor Green\nStop-Service -Name wuauserv, bits, cryptsvc -Force -ErrorAction SilentlyContinue\nStart-Sleep -Seconds 2\nStart-Service -Name cryptsvc, bits, wuauserv -ErrorAction SilentlyContinue\nWrite-Host 'Analyzing Component Store status...' -ForegroundColor Green\nDism.exe /Online /Cleanup-Image /AnalyzeComponentStore",
    "manualSteps": [
      "Windows Update 서비스 중지 및 캐시 삭제: 명령 프롬프트를 관리자 권한으로 실행하고 net stop wuauserv, net stop bits, net stop cryptsvc를 실행한 후 C:\\Windows\\SoftwareDistribution 및 C:\\Windows\\System32\\catroot2 폴더 내 파일들을 정리하고 서비스를 다시 시작합니다.",
      "EFI / 시스템 예약 파티션 공간 확보: 파티션 관리 도구를 사용하여 EFI 시스템 파티션 용량이 최소 100MB 이상 여유 공간을 가지고 있는지 확인하고 비어있지 않은 임시 로그 파일 등을 정리합니다.",
      ".NET Framework 3.5 기능 재설정: [제어판] - [프로그램 및 기능] - [Windows 기능 켜기/끄기]에서 '.NET Framework 3.5' 항목을 체크 해제하고 재부팅한 후, 다시 체크하여 활성화합니다.",
      "DISM 및 SFC 무결성 검사 실행: 관리자 권한 PowerShell에서 DISM /Online /Cleanup-Image /RestoreHealth 및 sfc /scannow 명령을 순차적으로 실행하여 손상된 시스템 파일을 복구합니다."
    ],
    "manualSteps_en": [
      "Stop Windows Update services and clear cache: Run Command Prompt as administrator, execute 'net stop wuauserv', 'net stop bits', and 'net stop cryptsvc', clear contents in C:\\Windows\\SoftwareDistribution and C:\\Windows\\System32\\catroot2, then restart the services.",
      "Free up space on EFI / System Reserved Partition: Check the EFI System Partition to ensure at least 100MB of free space is available, removing unnecessary font or log files if space is tight.",
      "Reset .NET Framework 3.5 Features: Navigate to Control Panel > Programs and Features > Turn Windows features on or off, uncheck '.NET Framework 3.5', restart your PC, and then re-enable it.",
      "Run DISM and SFC Integrity Checks: Open PowerShell as administrator and run 'DISM /Online /Cleanup-Image /RestoreHealth' followed by 'sfc /scannow' to repair component store corruption."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/en-us/windows/deployment/updates-lifecycle/troubleshoot-problems-updating-windows"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x800f0922",
      "Windows update 0x800f0922",
      "Windows 업데이트 0x800f0922",
      "누적 업데이트 실패 0x800f0922",
      "EFI 파티션 업데이트 오류"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-21T09:16:26.485Z",
    "updatedAt": "2026-12-09T17:22:22.296+09:00",
    "verifiedAt": "2026-10-21T09:16:26.485Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00"
  },
  {
    "id": "gh-0x00000133-mvmde3db",
    "category": "시스템/블루스크린",
    "code": "0x00000133",
    "title": "NVMe SSD 및 드라이버 충돌로 인한 DPC_WATCHDOG_VIOLATION 블루스크린 (0x00000133) 해결 방법",
    "title_en": "How to Fix DPC_WATCHDOG_VIOLATION BSOD (0x00000133) Caused by NVMe SSD and Driver Conflicts",
    "symptoms": "Windows 11 최신 기능 및 누적 업데이트(24H2 등) 적용 후 특정 NVMe SSD(호스트 메모리 버퍼 HMB 기능 사용 모델 등) 또는 스토리지 컨트롤러 드라이버와의 비호환성으로 인해 시스템이 순간적으로 멈춘 뒤 DPC_WATCHDOG_VIOLATION(0x00000133) 블루스크린이 발생하는 현상입니다.",
    "symptoms_en": "After applying recent Windows 11 updates (such as 24H2), the system freezes and crashes with a DPC_WATCHDOG_VIOLATION (0x00000133) BSOD due to driver or Host Memory Buffer (HMB) incompatibility with certain NVMe SSDs and storage controllers.",
    "script": "Write-Output 'Checking System Integrity and Disk Health Status...'; sfc /scannow; Dism /Online /Cleanup-Image /RestoreHealth; Get-PhysicalDisk | Select-Object DeviceId, FriendlyName, OperationalStatus, HealthStatus",
    "manualSteps": [
      "SSD 전용 관리 소프트웨어(예: Western Digital Dashboard, Samsung Magician 등)를 실행하여 SSD 펌웨어를 최신 버전으로 업데이트합니다.",
      "장치 관리자(devmgmt.msc)를 열고 '스토리지 컨트롤러' 및 'NVMe 컨트롤러' 항목의 드라이버를 최신 제조사 드라이버로 업데이트하거나 표준 NVM Express 컨트롤러로 변경합니다.",
      "Windows 11 24H2에서 HMB 관련 블루스크린이 발생하는 경우, 레지스트리 편집기(HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Control\\StorPort)에서 HMB 할당 크기를 조정하거나 비활성화합니다.",
      "관리자 권한으로 명령 프롬프트를 실행한 후 'sfc /scannow' 및 'DISM /Online /Cleanup-Image /RestoreHealth' 명령어를 입력하여 시스템 파일을 복구합니다.",
      "제어판의 전원 옵션에서 '빠른 시작 켜기(Fast Startup)' 옵션을 해제한 후 시스템을 다시 시작합니다."
    ],
    "manualSteps_en": [
      "Update your SSD firmware to the latest version using official management software (e.g., Western Digital Dashboard, Samsung Magician).",
      "Open Device Manager (devmgmt.msc), locate 'Storage controllers' and 'NVMe controllers', and update drivers to the latest official version or switch to the standard NVM Express Controller.",
      "If experiencing HMB-related BSODs on Windows 11 24H2, adjust or disable Host Memory Buffer settings via Registry Editor under 'HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Control\\StorPort'.",
      "Open Command Prompt as Administrator and run 'sfc /scannow' and 'DISM /Online /Cleanup-Image /RestoreHealth' to repair corrupted system files.",
      "Disable 'Turn on fast startup' under Power Options in Control Panel and restart your computer."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x133-dpc-watchdog-violation"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "DPC_WATCHDOG_VIOLATION",
      "0x00000133",
      "NVMe SSD 블루스크린",
      "Windows 11 24H2 블루스크린",
      "SSD 펌웨어 업데이트",
      "HMB 블루스크린"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-24T12:23:30.959Z",
    "updatedAt": "2026-12-09T17:22:22.296+09:00",
    "verifiedAt": "2026-10-24T12:23:30.959Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00"
  },
  {
    "id": "gh-0x00000139-mvmde3db",
    "category": "시스템/블루스크린",
    "code": "0x00000139",
    "title": "커널 보안 구조 손상 및 메모리 무결성 충돌로 인한 KERNEL_SECURITY_CHECK_FAILURE 블루스크린 (0x00000139) 해결 방법",
    "title_en": "How to Fix KERNEL_SECURITY_CHECK_FAILURE BSOD (0x00000139) Caused by Kernel Corruption and Memory Integrity Conflicts",
    "symptoms": "Windows 10/11 보안 업데이트 후 시스템 커널 데이터 구조 손상, 구형 타사 드라이버와 코어 격리(메모리 무결성/HVCI) 기능 간의 충돌, 또는 메모리(RAM) 불안정성으로 인해 작업 도중 KERNEL_SECURITY_CHECK_FAILURE(0x00000139) 블루스크린이 발생하는 현상입니다.",
    "symptoms_en": "After Windows 10/11 security updates, the system crashes with a KERNEL_SECURITY_CHECK_FAILURE (0x00000139) BSOD caused by kernel data structure corruption, driver incompatibility with Core Isolation (Memory Integrity/HVCI), or RAM instability.",
    "script": "Write-Output 'Running System Kernel Diagnostics...'; sfc /scannow; Dism /Online /Cleanup-Image /RestoreHealth; Get-CimInstance -ClassName Win32_OperatingSystem | Select-Object Caption, OSArchitecture, Version",
    "manualSteps": [
      "Windows 보안 > 장치 보안 > 코어 격리 세부 정보로 이동하여 '메모리 무결성(Memory Integrity)' 옵션을 비활성화한 뒤 재부팅하여 드라이버 충돌 여부를 확인합니다.",
      "Windows 검색창에 'Windows 메모리 진단(mdsched.exe)'을 입력 및 실행하여 RAM 하드웨어 오작동 유무를 검사합니다.",
      "관리자 권한으로 PowerShell을 열고 'sfc /scannow' 및 'DISM /Online /Cleanup-Image /RestoreHealth'를 실행하여 손상된 커널 시스템 파일을 복구합니다.",
      "BIOS/UEFI 설정에 진입하여 RAM 오버클럭(XMP / EXPO)이 적용되어 있다면 기본값(Default)으로 원상 복구합니다.",
      "최근 설치되거나 호환되지 않는 타사 백신 프로그램 또는 가상화 관련 드라이버를 최신 버전으로 업데이트하거나 제거합니다."
    ],
    "manualSteps_en": [
      "Go to Windows Security > Device Security > Core Isolation details and toggle off 'Memory Integrity', then restart to verify driver conflicts.",
      "Search for 'Windows Memory Diagnostic' (mdsched.exe) in the search bar and run it to scan for physical RAM defects.",
      "Open PowerShell as Administrator and run 'sfc /scannow' and 'DISM /Online /Cleanup-Image /RestoreHealth' to repair corrupted kernel files.",
      "Enter BIOS/UEFI settings and reset memory overclocking (XMP / EXPO) profiles back to default values if enabled.",
      "Update or uninstall incompatible third-party security software, antivirus apps, or virtualization drivers."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x139--kernel-security-check-failure",
      "https://learn.microsoft.com/ko-kr/windows-hardware/drivers/debugger/bug-check-0x139--kernel-security-check-failure"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "KERNEL_SECURITY_CHECK_FAILURE",
      "0x00000139",
      "메모리 무결성 블루스크린",
      "코어 격리 오류",
      "Windows 11 커널 블루스크린",
      "RAM 메모리 진단"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-24T12:23:30.959Z",
    "updatedAt": "2026-12-09T17:22:22.296+09:00",
    "verifiedAt": "2026-10-24T12:23:30.959Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00"
  },
  {
    "id": "gh-0x88890004-mvmq3osg",
    "category": "오디오/사운드",
    "code": "0x88890004",
    "title": "Windows 10/11 WASAPI 오디오 끝점 무효화 및 오디오 출력 중단 오류 (0x88890004)",
    "title_en": "Windows 10/11 WASAPI Audio Endpoint Device Invalidated Error (0x88890004)",
    "symptoms": "최신 Windows 10/11 업데이트 후 웹 브라우저(Chrome, Edge), 미디어 플레이어 또는 게임 실행 중 갑자기 오디오 출력이 멈추고 '오디오 장치가 무효화되었습니다'라는 메시지와 함께 오류 코드 0x88890004(AUDCLNT_E_DEVICE_INVALIDATED)가 발생합니다. 오디오 장치의 드라이버 상태 변경, 샘플링 전환 또는 절전 모드 복귀 시 Windows Audio Endpoint Builder 서비스와 애플리케이션 세션 간의 동기화가 끊어지며 소리가 나오지 않는 현상이 지속됩니다.",
    "symptoms_en": "Following recent Windows 10/11 updates, audio playback suddenly stops in web browsers (Chrome, Edge), media players, or games, throwing error code 0x88890004 (AUDCLNT_E_DEVICE_INVALIDATED). This occurs when the audio device session disconnects from the Windows Audio Endpoint Builder due to power state transitions, sample rate mismatches, or audio enhancement driver conflicts, leaving the device unresponsive until services or applications are restarted.",
    "script": "Get-Service -Name \"Audiosrv\", \"AudioEndpointBuilder\" | Restart-Service -Force -Verbose",
    "manualSteps": [
      "'Win + R' 키를 누르고 services.msc를 입력하여 서비스 창을 열고, 'Windows Audio' 및 'Windows Audio Endpoint Builder' 서비스를 각각 찾아 우클릭 후 '재시작'을 클릭합니다.",
      "작업 표시줄의 사운드 아이콘 우클릭 > '소리 설정' > '더 많은 소리 설정' 선택 후, 현재 재생 장치의 '속성'에서 '고급' 탭으로 이동하여 '신호 향상 가능' 및 '단독 제어 모드' 항목을 모두 해제합니다.",
      "장치 관리자(devmgmt.msc)를 열고 '사운드, 비디오 및 게임 컨트롤러' 항목에서 기본 오디오 장치를 우클릭하여 '디바이스 제거'를 실행한 후, 상단 메뉴의 '동작' > '하드웨어 변경 사항 스캔'을 통해 드라이버를 재로드합니다.",
      "Windows 설정 > '업데이트 및 보안' (또는 'Windows 업데이트')에서 문제 해결사 중 '오디오 재생' 문제 해결사를 실행하여 시스템 레벨의 엔드포인트 세션을 재구성합니다."
    ],
    "manualSteps_en": [
      "Press 'Win + R', type services.msc, locate 'Windows Audio' and 'Windows Audio Endpoint Builder', right-click each and select 'Restart'.",
      "Right-click the sound icon on the taskbar > 'Sound settings' > 'More sound settings', right-click your default playback device, go to 'Properties' > 'Advanced' tab, and uncheck 'Enable audio enhancements' and 'Allow applications to take exclusive control of this device'.",
      "Open Device Manager (devmgmt.msc), expand 'Sound, video and game controllers', right-click the audio adapter, select 'Uninstall device', then click 'Action' > 'Scan for hardware changes' to re-initialize the audio driver.",
      "Go to Windows Settings > Update & Security (or System in Win 11) > Troubleshoot > Other troubleshooters, and run the 'Playing Audio' troubleshooter to reset endpoint configurations."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/coreaudio/wasapi"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x88890004",
      "AUDCLNT_E_DEVICE_INVALIDATED",
      "Windows audio endpoint error",
      "오디오 장치 무효화 오류",
      "Windows 11 사운드 먹통",
      "WASAPI audio error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-24T18:19:20.512Z",
    "updatedAt": "2026-12-09T17:22:22.296+09:00",
    "verifiedAt": "2026-10-24T18:19:20.512Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00"
  },
  {
    "id": "gh-0x00000437-mvmq3osg",
    "category": "오디오/사운드",
    "code": "0x00000437",
    "title": "Windows Audio 및 Audio Endpoint Builder 서비스 시작 실패 오류 (Error 1079 / 0x00000437)",
    "title_en": "Windows Audio & Audio Endpoint Builder Service Start Failure (Error 1079 / 0x00000437)",
    "symptoms": "Windows 10/11 시스템 작업 표시줄의 스피커 아이콘에 빨간색 'X' 표시가 나타나며 '오디오 서비스가 실행되고 있지 않습니다'라는 경고가 출력됩니다. 서비스 관리자(services.msc)에서 'Windows Audio' 또는 'Windows Audio Endpoint Builder' 서비스를 수동으로 시작하려고 시도하면 '오류 1079: 이 서비스에 대해 지정된 계정이 동일한 프로세스에서 실행 중인 다른 서비스에 대해 지정된 계정과 다릅니다(0x00000437)'라는 메시지와 함께 오디오 서비스가 시작되지 않습니다.",
    "symptoms_en": "A red 'X' appears over the speaker icon on the Windows 10/11 taskbar with the message 'Audio services not responding'. Attempting to manually start the 'Windows Audio' or 'Windows Audio Endpoint Builder' service via services.msc triggers 'Error 1079: The account specified for this service differs from the account specified for other services running in the same process (0x00000437)', preventing system audio initialization.",
    "script": "Set-Service -Name \"Audiosrv\" -StartupType Automatic; Set-Service -Name \"AudioEndpointBuilder\" -StartupType Automatic",
    "manualSteps": [
      "'Win + R' 키를 누르고 services.msc를 입력하여 서비스 관리자를 엽니다.",
      "'Windows Audio' 서비스를 찾아 마우스 우클릭 후 '속성'을 선택합니다.",
      "'로그온' 탭으로 이동하여 '계정 지정(This account)' 옵션을 선택하고 계정 이름에 NT AUTHORITY\\LocalService를 입력한 뒤 암호 필드를 비우고 '확인'을 클릭합니다.",
      "동일하게 'Windows Audio Endpoint Builder' 서비스의 '속성' > '로그온' 탭에서 계정 정보를 확인하고 필요시 LocalSystem 또는 LocalService 계정으로 통일하여 설정합니다.",
      "두 서비스를 우클릭하여 '시작'을 누르고 시스템을 재부팅하여 오디오 시스템이 정상 복구되었는지 확인합니다."
    ],
    "manualSteps_en": [
      "Press 'Win + R', type services.msc, and press Enter to open Services management.",
      "Locate the 'Windows Audio' service, right-click it, and select 'Properties'.",
      "Navigate to the 'Log On' tab, select 'This account', type NT AUTHORITY\\LocalService, leave the password fields empty, and click 'Apply'.",
      "Repeat the process for the 'Windows Audio Endpoint Builder' service, ensuring its service logon account credentials properly match local system requirements.",
      "Right-click both services, click 'Start', and reboot the system to restore audio playback."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/services/service-user-accounts"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x00000437",
      "Error 1079",
      "오디오 서비스가 실행되고 있지 않습니다",
      "Windows Audio 서비스 시작 오류",
      "Audio Endpoint Builder 1079",
      "Windows 11 audio service error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-24T18:19:20.512Z",
    "updatedAt": "2026-12-10T17:42:07.374+09:00",
    "verifiedAt": "2026-10-24T18:19:20.512Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00"
  },
  {
    "id": "gh-0x80070641-mvn314hj",
    "category": "보안/백신",
    "code": "0x80070641",
    "title": "Windows Defender 실시간 보호 서비스 실행 불가 및 업데이트 오류",
    "title_en": "Windows Defender Real-time Protection Service Failure and Update Error",
    "symptoms": "Windows 11 23H2/24H2 업데이트 이후 보안 서비스가 시작되지 않거나, Defender 서비스 자체가 중지되어 백신 활성화가 불가능한 현상.",
    "symptoms_en": "Security services fail to start or Windows Defender service remains stopped, preventing antivirus activation after recent Windows 11 23H2/24H2 updates.",
    "script": "Get-Service WinDefend | Set-Service -StartupType Automatic -PassThru | Start-Service",
    "manualSteps": [
      "관리자 권한으로 명령 프롬프트를 실행합니다.",
      "sc config WinDefend start= auto 명령어를 입력하여 서비스 시작 유형을 자동화합니다.",
      "net start WinDefend 명령어로 서비스를 강제 재시작합니다.",
      "시스템을 재부팅하여 보안 서비스가 활성화되었는지 확인합니다."
    ],
    "manualSteps_en": [
      "Run Command Prompt as Administrator.",
      "Enter the command 'sc config WinDefend start= auto' to set the service startup type to automatic.",
      "Force restart the service using the command 'net start WinDefend'.",
      "Reboot the system and verify if the security service is now active."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/defender-endpoint/troubleshoot-microsoft-defender-antivirus"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Windows Defender 실행 오류",
      "0x80070641",
      "Windows 보안 서비스 중지",
      "Windows Defender service not starting",
      "antivirus update error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-25T00:21:15.895Z",
    "updatedAt": "2026-10-25T00:21:15.895Z",
    "verifiedAt": "2026-10-25T00:21:15.895Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0x800705b4-mvn314hk",
    "category": "보안/백신",
    "code": "0x800705b4",
    "title": "Windows 보안 앱의 격리된 보안 위협 검사 실패",
    "title_en": "Windows Security App Isolation/Threat Scan Failure",
    "symptoms": "최신 보안 업데이트 이후 Windows 보안 앱 내에서 위협 검사를 실행할 때 '예기치 않은 오류'가 발생하며 실시간 보호가 비활성화됨.",
    "symptoms_en": "An 'unexpected error' occurs when running threat scans in the Windows Security app following recent security updates, causing real-time protection to be disabled.",
    "script": "Get-AppxPackage *Microsoft.SecHealthUI* | Reset-AppxPackage",
    "manualSteps": [
      "설정 > 앱 > 설치된 앱으로 이동합니다.",
      "Windows 보안 앱을 검색한 후 고급 옵션을 클릭합니다.",
      "초기화(Reset) 버튼을 눌러 앱 설정을 초기화합니다.",
      "PowerShell을 관리자 권한으로 실행하고 'sfc /scannow'를 입력하여 시스템 파일을 복구합니다."
    ],
    "manualSteps_en": [
      "Navigate to Settings > Apps > Installed apps.",
      "Search for 'Windows Security', then click 'Advanced options'.",
      "Click the 'Reset' button to reset the app configuration.",
      "Run PowerShell as Administrator and execute 'sfc /scannow' to repair system files."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/en-us/windows/security/threat-malware-protection/virus-and-threat-protection-in-the-windows-security-app"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Windows 보안 앱 초기화",
      "0x800705b4",
      "백신 위협 검사 오류",
      "Windows Security app reset",
      "threat scan failed"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-25T00:21:15.895Z",
    "updatedAt": "2026-12-09T17:22:22.296+09:00",
    "verifiedAt": "2026-10-25T00:21:15.895Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0x80070424-mvng1fes",
    "category": "보안/백신",
    "code": "0x80070424",
    "title": "Windows 보안 센터 및 Defender 서비스 누락/중단 오류 (0x80070424)",
    "title_en": "Windows Security Center and Defender Service Missing Error (0x80070424)",
    "symptoms": "Windows 10/11 누적 업데이트 실행 후 또는 악성코드 치료 과정 이후 Windows 보안 앱이 열리지 않거나, 지정된 서비스가 설치되지 않았다는 메시지(0x80070424)와 함께 보안 센터 및 Defender 서비스가 중단되는 현상입니다.",
    "symptoms_en": "After installing Windows 10/11 updates or undergoing malware remediation, the Windows Security app fails to launch or displays error 0x80070424, stating that the specified service does not exist as an installed service.",
    "script": "Get-Service -Name wscsvc, WinDefend, SecurityHealthService -ErrorAction SilentlyContinue | Select-Object Name, Status, StartType; Get-AppxPackage -AllUsers *Microsoft.SecHealthUI* | Reset-AppxPackage",
    "manualSteps": [
      "Windows 검색창에 'services.msc'를 입력하여 서비스 관리자를 연 후 'Security Center' 및 'Windows Defender Antivirus Service'가 목록에 존재하는지 확인합니다.",
      "명령 프롬프트를 관리자 권한으로 실행한 후 'sfc /scannow'를 입력하여 손상된 시스템 파일 및 보안 서비스 항목을 수리합니다.",
      "이어 'DISM /Online /Cleanup-Image /RestoreHealth' 명령을 실행하여 Windows 구성 요소 저장소를 복구합니다.",
      "PowerShell을 관리자 권한으로 실행하고 `Get-AppxPackage -AllUsers *Microsoft.SecHealthUI* | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\\\AppXManifest.xml\"}`을 실행하여 Windows 보안 UI 앱을 재등록한 후 재부팅합니다."
    ],
    "manualSteps_en": [
      "Type 'services.msc' in Windows Search, open Services manager, and verify if 'Security Center' and 'Windows Defender Antivirus Service' exist.",
      "Run Command Prompt as administrator and execute 'sfc /scannow' to repair missing or corrupted system and service files.",
      "Run 'DISM /Online /Cleanup-Image /RestoreHealth' to repair the Windows component store image.",
      "Open PowerShell as administrator and execute `Get-AppxPackage -AllUsers *Microsoft.SecHealthUI* | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\\\AppXManifest.xml\"}` to re-register the Windows Security App, then restart."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/en-us/windows/security/windows-security/stay-protected-with-the-windows-security-app",
      "https://learn.microsoft.com/en-us/defender-endpoint/troubleshoot-microsoft-defender-antivirus"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070424",
      "Windows Security error 0x80070424",
      "Windows Defender service missing",
      "보안 센터 서비스 오류",
      "SecHealthUI reset"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-25T06:25:25.060Z",
    "updatedAt": "2026-12-09T17:22:22.296+09:00",
    "verifiedAt": "2026-10-25T06:25:25.060Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0x800704ec-mvng1fes",
    "category": "보안/백신",
    "code": "0x800704ec",
    "title": "Windows Defender 그룹 정책 차단 오류 (0x800704ec)",
    "title_en": "Windows Defender Blocked by Policy Error (0x800704ec)",
    "symptoms": "타사 백신(McAfee, Norton 등)을 제거한 후 또는 Windows 10/11 기능 업데이트 적용 후 Microsoft Defender를 활성화하려고 할 때 '이 프로그램은 그룹 정책에 의해 차단되었습니다' 문구와 함께 0x800704ec 오류가 발생하는 현상입니다.",
    "symptoms_en": "When attempting to enable Microsoft Defender after uninstalling third-party antivirus software or applying Windows 10/11 updates, error 0x800704ec appears stating 'This program is blocked by group policy'.",
    "script": "Remove-ItemProperty -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows Defender' -Name 'DisableAntiSpyware' -ErrorAction SilentlyContinue; Remove-ItemProperty -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows Defender' -Name 'DisableAntiVirus' -ErrorAction SilentlyContinue",
    "manualSteps": [
      "Win + R 키를 누르고 'gpedit.msc'를 입력하여 로컬 그룹 정책 편집기를 실행합니다 (Windows Pro 이상).",
      "컴퓨터 구성 > 관리 템플릿 > Windows 구성 요소 > Microsoft Defender 백신으로 이동하여 'Microsoft Defender 백신 끄기' 옵션을 '구성되지 않음'으로 변경합니다.",
      "Windows Home 버전인 경우 Win + R 키를 누르고 'regedit'를 입력하여 레지스트리 편집기를 실행합니다.",
      "`HKEY_LOCAL_MACHINE\\\\SOFTWARE\\\\Policies\\\\Microsoft\\\\Windows Defender` 경로로 이동한 뒤 `DisableAntiSpyware` 및 `DisableAntiVirus` 값을 삭제하거나 '0'으로 변경하고 재부팅합니다."
    ],
    "manualSteps_en": [
      "Press Win + R, type 'gpedit.msc', and launch Local Group Policy Editor (Windows Pro or higher).",
      "Navigate to Computer Configuration > Administrative Templates > Windows Components > Microsoft Defender Antivirus, and set 'Turn off Microsoft Defender Antivirus' to 'Not Configured'.",
      "For Windows Home edition, press Win + R, type 'regedit', and open the Registry Editor.",
      "Navigate to `HKEY_LOCAL_MACHINE\\\\SOFTWARE\\\\Policies\\\\Microsoft\\\\Windows Defender`, delete or set the DWORD values `DisableAntiSpyware` and `DisableAntiVirus` to '0', then restart the PC."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-antivirus-windows"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x800704ec",
      "Windows Defender group policy error",
      "DisableAntiSpyware",
      "Windows 보안 백신 차단 해제",
      "Defender 0x800704ec"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-25T06:25:25.060Z",
    "updatedAt": "2026-12-10T17:42:07.374+09:00",
    "verifiedAt": "2026-10-25T06:25:25.060Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0x8007003b-mvnst7a5",
    "category": "네트워크",
    "code": "0x8007003B",
    "title": "SMB 네트워크 공유 파일 전송 중 예기치 않은 네트워크 오류 발생 (0x8007003B)",
    "title_en": "Unexpected Network Error Occurred During SMB File Transfer (0x8007003B)",
    "symptoms": "Windows 10/11에서 네트워크 공유 폴더(SMB)로 대용량 파일을 복사하거나 이동할 때 '예기치 않은 네트워크 오류가 발생했습니다 (0x8007003B)' 메시지와 함께 전송이 중단되는 현상입니다. 최근 누적 업데이트 후 TCP 자동 조정(TCP Auto-Tuning) 수신 창 설정 차이 또는 보안 프로그램의 네트워크 패킷 검사 간섭으로 주로 발생합니다.",
    "symptoms_en": "Occurs when copying or transferring large files across SMB network shared folders in Windows 10/11, terminating with the error 'An unexpected network error occurred (0x8007003B)'. This issue is commonly triggered by TCP Auto-Tuning window size mismatches or real-time packet inspection by security software following Windows updates.",
    "script": "netsh int tcp set global autotuninglevel=disabled\r\nnetsh winsock reset\r\nWrite-Output \"TCP Auto-Tuning disabled and Winsock stack reset successfully.\"",
    "manualSteps": [
      "관리자 권한으로 명령 프롬프트(cmd)를 실행합니다.",
      "'netsh int tcp set global autotuninglevel=disabled' 명령을 입력하여 TCP 수신 창 자동 조정을 비활성화합니다.",
      "실행 창(Win + R)에 'ncpa.cpl'을 입력하고 사용 중인 네트워크 어댑터 속성 > '구성' > '고급' 탭에서 'Large Send Offload (LSO)' 관련 항목을 비활성화(Disabled)로 변경합니다.",
      "Windows Defender 방화벽 또는 3사 백신 프로그램의 실시간 네트워크 감시 기능을 일시 중지하고 컴퓨터를 재부팅합니다."
    ],
    "manualSteps_en": [
      "Open Command Prompt as Administrator.",
      "Execute 'netsh int tcp set global autotuninglevel=disabled' to turn off TCP auto-tuning level.",
      "Press Win + R, type 'ncpa.cpl', right-click active network adapter > Properties > Configure > Advanced tab, and set 'Large Send Offload (LSO)' options to Disabled.",
      "Temporarily pause real-time network scanning in Windows Defender Firewall or third-party antivirus and restart the PC."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/answers/questions/3861340/0x8007003b-during-file-transfer"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x8007003B",
      "SMB 공유 오류",
      "네트워크 파일 복사 실패",
      "TCP Auto Tuning",
      "Unexpected Network Error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-25T12:22:56.284Z",
    "updatedAt": "2026-12-11T08:58:31.746Z",
    "verifiedAt": "2026-10-25T12:22:56.284Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0x80072ee2-mvnst7a5",
    "category": "네트워크",
    "code": "0x80072EE2",
    "title": "네트워크 연결 시간 초과 오류 및 서버 응답 없음 (0x80072EE2)",
    "title_en": "Network Connection Timeout and Server Unresponsive Error (0x80072EE2)",
    "symptoms": "Windows 10/11 환경에서 웹 브라우징, Windows 업데이트 서버 통신 또는 네트워크 앱 실행 시 '연결 시간이 초과되었습니다 (ERROR_INTERNET_TIMEOUT / 0x80072EE2)' 오류가 발생하는 현상입니다. DNS 캐시 오염, 손상된 Winsock / TCP IP 스택, 프록시 미해제 또는 VPN 어댑터 잔재로 인해 네트워크 요청에 대한 응답을 받지 못할 때 나타납니다.",
    "symptoms_en": "Appears when Windows 10/11 fails to connect to web services, Windows Update endpoints, or network resources, returning 'ERROR_INTERNET_TIMEOUT (0x80072EE2)'. Caused by corrupted DNS cache, damaged Winsock/TCP-IP stack, orphaned proxy settings, or residual VPN network adapters following system updates.",
    "script": "netsh winsock reset\r\nnetsh int ip reset\r\nipconfig /flushdns\r\nnetsh winhttp reset proxy\r\nWrite-Output \"Network stack, DNS cache, and WinHTTP proxy configuration reset successfully.\"",
    "manualSteps": [
      "관리자 권한으로 PowerShell을 실행하고 'ipconfig /flushdns' 및 'netsh winsock reset' 명령을 실행합니다.",
      "설정(Win + I) > 네트워크 및 인터넷 > 프록시로 이동하여 '자동으로 설정 감지'를 활성화하고 '수동 프록시 서버 사용'을 끔으로 설정합니다.",
      "실행 창(Win + R)에 'ncpa.cpl'을 입력하고 사용 중인 네트워크 어댑터 속성의 'Internet Protocol Version 4 (TCP/IPv4)'에서 기본 DNS 서버를 8.8.8.8 및 8.8.4.4(Google Public DNS)로 지정합니다.",
      "사용 중인 VPN 및 제3자 방화벽 앱을 일시적으로 비활성화한 후 시스템을 재부팅합니다."
    ],
    "manualSteps_en": [
      "Launch PowerShell as Administrator and run 'ipconfig /flushdns' followed by 'netsh winsock reset'.",
      "Navigate to Settings > Network & internet > Proxy, turn ON 'Automatically detect settings', and turn OFF manual proxy server.",
      "Press Win + R, enter 'ncpa.cpl', open 'Internet Protocol Version 4 (TCP/IPv4)' properties of your network connection, and set Primary/Secondary DNS to 8.8.8.8 and 8.8.4.4.",
      "Temporarily disable active VPN connections and third-party firewall applications, then restart your system."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/installing-updates-features-roles/windows-update-issues-troubleshooting",
      "https://support.microsoft.com/en-us/windows/experience/connectivity-networking/fix-ethernet-connection-problems-in-windows"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80072EE2",
      "ERROR_INTERNET_TIMEOUT",
      "네트워크 연결 시간 초과",
      "DNS Flush",
      "Winsock Reset"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-25T12:22:56.284Z",
    "updatedAt": "2026-12-11T08:58:31.878Z",
    "verifiedAt": "2026-10-25T12:22:56.284Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0xc004f213-mvoisoi0",
    "category": "정품인증",
    "code": "0xC004F213",
    "title": "하드웨어 교체 후 Windows 제품 키 미발견 오류 (0xC004F213)",
    "title_en": "Windows No Product Key Found Error After Hardware Replacement (0xC004F213)",
    "symptoms": "메인보드, CPU 등 주요 하드웨어를 교체한 후 Windows에서 디바이스에 제품 키가 설치되어 있지 않음을 감지하여 0xC004F213 오류가 발생합니다. 마이크로소프트 계정에 디지털 라이선스가 제대로 연결되어 있지 않거나 하드웨어 변경 후 디바이스 재연결 프로세스가 완료되지 않았을 때 나타납니다.",
    "symptoms_en": "Error 0xC004F213 occurs after replacing major hardware (such as the motherboard or CPU) when Windows fails to find a valid product key associated with the device. It indicates that the digital license is not linked or the hardware change reactivation process has not been completed.",
    "script": "try { (Get-CimInstance -Query 'select * from SoftwareLicensingService').OA3xOriginalProductKey } catch { Write-Output 'OEM Key not embedded in BIOS' }",
    "manualSteps": [
      "설정 > 시스템 > 정품 인증으로 이동하여 '문제 해결(Troubleshoot)'을 클릭합니다.",
      "'최근에 이 디바이스의 하드웨어를 변경했습니다' 링크를 선택합니다.",
      "마이크로소프트 계정(MSA)으로 로그인한 후 현재 사용 중인 디바이스를 목록에서 선택하고 '지금 사용 중인 디바이스입니다'를 체크한 후 '정품 인증'을 누릅니다.",
      "만약 메인보드에 포함된 OEM 키가 있는 경우, PowerShell에서 감지된 OEM 키를 복사하여 '제품 키 변경' 메뉴에 다시 입력합니다."
    ],
    "manualSteps_en": [
      "Navigate to Settings > System > Activation and click 'Troubleshoot'.",
      "Select the link 'I changed hardware on this device recently'.",
      "Sign in with your Microsoft Account (MSA), select your current device from the list, check 'This is the device I'm using right now', and click 'Activate'.",
      "If an embedded OEM product key exists on the new motherboard, copy the detected key and re-enter it under 'Change product key'."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/windows-server/get-started/activation-error-codes"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC004F213",
      "하드웨어 변경 정품인증",
      "Windows 11 activation 0xC004F213",
      "디지털 라이선스 하드웨어 변경",
      "No product key found"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-26T00:30:21.960Z",
    "updatedAt": "2026-12-11T08:58:32.018Z",
    "verifiedAt": "2026-10-26T00:30:21.960Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0x800f0831-mvovr02w",
    "category": "업데이트",
    "code": "0x800f0831",
    "title": "Windows 누적 업데이트 패키지 누락 설치 실패 오류 (0x800f0831)",
    "title_en": "Windows Update Installation Failure Error 0x800f0831",
    "symptoms": "Windows 10/11 최신 누적 업데이트 진행 중 이전 업데이트의 구성 요소(CBS 매니페스트 또는 패키지 파일)가 누락되어 업데이트 설치가 멈추거나 0x800f0831 오류 코드와 함께 변경 사항이 취소되는 증상이 발생합니다.",
    "symptoms_en": "During cumulative update installation on Windows 10/11, missing manifest files or corrupted previous package stores cause update failures accompanied by error code 0x800f0831 and system rollback.",
    "script": "Get-Service -Name wuauserv, bits, cryptsvc | Select-Object Name, Status, StartType\nWrite-Host 'Checking CBS Log for missing package references...'\nif (Test-Path 'C:\\Windows\\Logs\\CBS\\CBS.log') {\n    Select-String -Path 'C:\\Windows\\Logs\\CBS\\CBS.log' -Pattern '0x800f0831' -Context 0,2 | Select-Object -First 5\n}",
    "manualSteps": [
      "DISM 명령어를 사용하여 손상된 시스템 구성 요소 저장소를 복구합니다: 관리자 프롬프트에서 'sfc /scannow' 실행 후 'Dism /Online /Cleanup-Image /RestoreHealth' 명령을 실행합니다.",
      "오류 로그(C:\\Windows\\Logs\\CBS\\CBS.log)에서 누락된 KB 번호를 확인하고, Microsoft Update 카탈로그 웹사이트에서 해당 선행 업데이트 KB 패키지를 검색하여 직접 수동 설치합니다.",
      "Windows Update 관련 서비스(wuauserv, bits, cryptsvc)를 중지한 후 SoftwareDistribution 캐시 폴더를 재설정하고 서비스를 재시작합니다.",
      "모든 방법으로 해결되지 않을 경우 Microsoft Update 카탈로그에서 현재 시도 중인 누적 업데이트 MSU 파일을 수동으로 다운로드 받아 실행합니다."
    ],
    "manualSteps_en": [
      "Run DISM tool to repair the corrupted component store: Execute 'sfc /scannow' followed by 'Dism /Online /Cleanup-Image /RestoreHealth' in an elevated Terminal/Command Prompt.",
      "Check C:\\Windows\\Logs\\CBS\\CBS.log for missing package KB numbers, search for the prerequisite KB manually on Microsoft Update Catalog, and install it.",
      "Stop Windows Update services (wuauserv, bits, cryptsvc), rename/clear the SoftwareDistribution cache folder, and restart the services.",
      "If unresolved, manually download the standalone update package (.msu) for the failing update from Microsoft Update Catalog and install it directly."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-server/installing-updates-features-roles/error-0x800f0831-installing-update"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x800f0831",
      "Windows update error 0x800f0831",
      "CBS_E_STORE_CORRUPTION",
      "윈도우 업데이트 오류 0x800f0831",
      "누적 업데이트 설치 실패"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-26T06:32:58.664Z",
    "updatedAt": "2026-12-11T15:03:28.523+09:00",
    "verifiedAt": "2026-10-26T06:32:58.664Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0x80070005-mvovr02w",
    "category": "업데이트",
    "code": "0x80070005",
    "title": "Windows 업데이트 액세스 거부 및 권한 오류 (0x80070005)",
    "title_en": "Windows Update Access Denied Error 0x80070005",
    "symptoms": "Windows 10/11 업데이트 다운로드 및 설치 단계에서 시스템 디렉토리(SoftwareDistribution 또는 catroot2)에 대한 파일 접근 권한 부족이나 타사 보안 프로그램의 차단으로 인해 0x80070005 오류가 발생하며 업데이트가 중단됩니다.",
    "symptoms_en": "Windows 10/11 update process fails with error code 0x80070005 during download or installation due to access permission restrictions on system update folders or interference from third-party security software.",
    "script": "$paths = @('C:\\Windows\\SoftwareDistribution', 'C:\\Windows\\System32\\catroot2')\nforeach ($path in $paths) {\n    if (Test-Path $path) {\n        $acl = Get-Acl -Path $path\n        [PSCustomObject]@{ Path = $path; Owner = $acl.Owner; AccessToString = $acl.AccessToString.Substring(0, [Math]::Min(100, $acl.AccessToString.Length)) }\n    }\n}",
    "manualSteps": [
      "설정 > 시스템 > 문제 해결 > 기타 문제 해결사에서 'Windows 업데이트' 문제 해결사를 실행합니다.",
      "타사 실시간 감시 백신 프로그램이나 방화벽 소프트웨어를 임시로 비활성화한 후 업데이트를 다시 시도합니다.",
      "관리자 권한 프롬프트에서 'net stop wuauserv', 'net stop bits' 실행 후 C:\\Windows\\SoftwareDistribution 및 catroot2 폴더의 이름을 변경하여 캐시를 재설정하고 서비스를 재시작합니다.",
      "시스템 파일 및 권한 무결성을 검사하기 위해 관리자 PowerShell에서 'sfc /scannow' 및 'DISM /Online /Cleanup-Image /RestoreHealth'를 실행합니다."
    ],
    "manualSteps_en": [
      "Navigate to Settings > System > Troubleshoot > Other troubleshooters and run the Windows Update troubleshooter.",
      "Temporarily disable third-party antivirus software or firewalls that might lock system update directories.",
      "Open Command Prompt as Administrator, stop 'wuauserv' and 'bits' services, rename SoftwareDistribution and catroot2 folders to reset cache, then restart services.",
      "Execute 'sfc /scannow' and 'DISM /Online /Cleanup-Image /RestoreHealth' in Administrator PowerShell to verify and restore system file permissions."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-client/installing-updates-features-roles/troubleshoot-windows-update-error-0x80070005",
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/deployment/windows-update-issues-troubleshooting"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070005",
      "Windows update error 0x80070005",
      "액세스가 거부되었습니다 윈도우 업데이트",
      "Windows update access denied",
      "SoftwareDistribution 권한 오류"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-26T06:32:58.664Z",
    "updatedAt": "2026-12-11T15:03:28.523+09:00",
    "verifiedAt": "2026-10-26T06:32:58.664Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0x800f0988-mvpkxzqy",
    "category": "업데이트",
    "code": "0x800f0988",
    "title": "Windows 10/11 구성 요소 저장소 손상 업데이트 오류 (0x800f0988)",
    "title_en": "Windows 10/11 Component Store Corruption Update Error (0x800f0988)",
    "symptoms": "Windows 10/11 최신 누적 업데이트 다운로드 및 적용 단계에서 '변경 사항 취소 중' 메시지와 함께 0x800f0988 오류가 발생합니다. WinSxS 데이터베이스 및 캐시 간 업데이트 데이터 정합성이 일치하지 않거나 이전 업데이트 잔재 파일이 패키지 적용을 방해할 때 나타납니다.",
    "symptoms_en": "During the download or application phase of recent Windows 10/11 cumulative updates, the process fails with error 0x800f0988 and displays 'Undoing changes'. This happens when update data consistency fails in the WinSxS store or leftover update cache blocks installation.",
    "script": "Dism /Online /Cleanup-Image /StartComponentCleanup; sfc /scannow",
    "manualSteps": [
      "관리자 권한으로 PowerShell을 실행하고 'Dism /Online /Cleanup-Image /StartComponentCleanup' 명령으로 이전 업데이트 청소를 진행합니다.",
      "관리자 CMD에서 'net stop wuauserv' 및 'net stop cryptsvc'를 입력하여 관련 서비스를 정지합니다.",
      "'C:\\Windows\\SoftwareDistribution' 폴더의 내용을 삭제하여 업데이트 캐시를 초기화합니다.",
      "'net start wuauserv' 및 'net start cryptsvc'로 서비스를 재시작한 후 업데이트를 재시도합니다."
    ],
    "manualSteps_en": [
      "Run PowerShell as administrator and execute 'Dism /Online /Cleanup-Image /StartComponentCleanup' to clean up superseded update components.",
      "Stop update services by running 'net stop wuauserv' and 'net stop cryptsvc' in an elevated Command Prompt.",
      "Clear the update cache by deleting contents inside 'C:\\Windows\\SoftwareDistribution'.",
      "Restart the services using 'net start wuauserv' and 'net start cryptsvc', then retry Windows Update."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-resources"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x800f0988",
      "Windows Update Error 0x800f0988",
      "윈도우 업데이트 0x800f0988",
      "StartComponentCleanup",
      "ERROR_SXS_COMPONENT_STORE_CORRUPT",
      "SoftwareDistribution Reset"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-26T18:18:15.226Z",
    "updatedAt": "2026-12-11T15:03:28.523+09:00",
    "verifiedAt": "2026-10-26T18:18:15.226Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0x80073b01-mvq5gacc",
    "category": "보안/백신",
    "code": "0x80073b01",
    "title": "Windows Defender 서비스 초기화 실패 오류 (0x80073b01)",
    "title_en": "Windows Defender Service Initialization Error (0x80073b01)",
    "symptoms": "최근 Windows 10/11 보안 업데이트 후 Microsoft Defender를 실행하려 할 때 '이 프로그램을 초기화하지 못했습니다 (0x80073b01)' 오류 메세지가 출력되며 실시간 감시 기능이 켜지지 않는 현상입니다. 타사 백신 소프트웨어의 잔재 파일, 레지스트리 바이러스 정의 손상 또는 보안 센터 서비스 간 충돌로 인해 발생합니다.",
    "symptoms_en": "When launching Microsoft Defender after recent Windows 10/11 security updates, users receive error 'Failed to initialize this program (0x80073b01)' and real-time protection fails to start. This occurs due to leftover third-party antivirus registry keys, corrupted definition files, or service conflicts within Windows Security.",
    "script": "Get-Service -Name \"WinDefend\", \"SecurityHealthService\", \"wscsvc\" | Select-Object Name, Status, StartType\nWrite-Host \"Defender 보안 정의 초기화 수행 중...\" -ForegroundColor Green\nif (Test-Path \"C:\\Program Files\\Windows Defender\\MpCmdRun.exe\") {\n    Start-Process -FilePath \"C:\\Program Files\\Windows Defender\\MpCmdRun.exe\" -ArgumentList \"-RemoveDefinitions -All\" -Wait -WindowStyle Hidden\n    Start-Process -FilePath \"C:\\Program Files\\Windows Defender\\MpCmdRun.exe\" -ArgumentList \"-SignatureUpdate\" -Wait -WindowStyle Hidden\n}",
    "manualSteps": [
      "키보드의 Windows 키 + R을 누르고 services.msc를 입력하여 서비스 관리자를 엽니다.",
      "'Microsoft Defender Antivirus Service' 및 'Windows Security Service' 항목을 찾아 시작 유형을 '자동'으로 변경하고 서비스를 시작합니다.",
      "타사 바이러스 백신이 완전히 제거되었는지 확인하고 최신 전용 제거 툴(Uninstaller)로 잔재 폴더 및 레지스트리를 정리합니다.",
      "명령 프롬프트를 관리자 권한으로 실행한 후 sfc /scannow 명령어를 입력하여 시스템 파일을 복구합니다.",
      "PC를 재부팅한 후 Windows 보안 앱에서 '업데이트 확인'을 클릭하여 최신 보안 인텔리전스를 다운로드합니다."
    ],
    "manualSteps_en": [
      "Press Windows Key + R, type services.msc, and press Enter to open Services manager.",
      "Locate 'Microsoft Defender Antivirus Service' and 'Windows Security Service', set their Startup Type to 'Automatic', and start them.",
      "Ensure third-party antivirus software is completely uninstalled, using dedicated cleanup tools to remove residual registry keys.",
      "Open Command Prompt as Administrator and run 'sfc /scannow' to repair corrupted system files.",
      "Restart the PC and click 'Check for updates' in the Windows Security app to download the latest security intelligence."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/defender-endpoint/troubleshoot-microsoft-defender-antivirus"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80073b01",
      "Windows Defender 초기화 실패",
      "Defender service error 0x80073b01",
      "Microsoft Defender 실시간 보호 오류",
      "Windows 보안 센터 백신 오류"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-27T03:52:21.084Z",
    "updatedAt": "2026-12-11T15:03:28.523+09:00",
    "verifiedAt": "2026-10-27T03:52:21.084Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0x80240022-mvq5gacc",
    "category": "보안/백신",
    "code": "0x80240022",
    "title": "Windows Defender 보안 인텔리전스 업데이트 실패 (0x80240022)",
    "title_en": "Windows Defender Security Intelligence Update Error (0x80240022)",
    "symptoms": "Windows 10/11에서 Microsoft Defender의 보안 인텔리전스(백신 데이터베이스) 업데이트 다운로드 중 0x80240022 오류가 발생하며 업데이트가 반복적으로 실패하는 현상입니다. 최근 누적 업데이트 적용 후 Background Intelligent Transfer Service(BITS) 동기화 오류 또는 SignatureUpdate 캐시 폴더의 권한 손상으로 인해 발생합니다.",
    "symptoms_en": "Security Intelligence (antivirus definition) updates for Microsoft Defender repeatedly fail with error code 0x80240022 on Windows 10/11. This issue stems from Background Intelligent Transfer Service (BITS) sync glitches or permission corruption in the SignatureUpdate cache folder following recent Windows updates.",
    "script": "Stop-Service -Name wuauserv, bits, WinDefend -Force -ErrorAction SilentlyContinue\n$defPath = \"C:\\ProgramData\\Microsoft\\Windows Defender\\Definition Updates\"\nif (Test-Path $defPath) {\n    Get-ChildItem -Path $defPath -Recurse | Remove-Item -Force -Recurse -ErrorAction SilentlyContinue\n}\nStart-Service -Name bits, wuauserv, WinDefend -ErrorAction SilentlyContinue\nif (Test-Path \"C:\\Program Files\\Windows Defender\\MpCmdRun.exe\") {\n    Start-Process -FilePath \"C:\\Program Files\\Windows Defender\\MpCmdRun.exe\" -ArgumentList \"-SignatureUpdate\" -NoNewWindow\n}",
    "manualSteps": [
      "시작 메뉴에서 'cmd'를 검색하고 관리자 권한으로 명령 프롬프트를 실행합니다.",
      "\"cd C:\\Program Files\\Windows Defender\" 명령어로 이동한 후 \"MpCmdRun.exe -RemoveDefinitions -All\"을 입력하여 손상된 정의 파일 캐시를 제거합니다.",
      "\"MpCmdRun.exe -SignatureUpdate\" 명령어를 입력하여 보안 인텔리전스를 수동으로 다시 다운로드합니다.",
      "문제가 지속될 경우 Microsoft Security Intelligence 공식 포털(microsoft.com/en-us/wdsi/definitions)에서 오프라인 정의 업데이트 파일(.exe)을 직접 다운로드하여 설치합니다."
    ],
    "manualSteps_en": [
      "Search for 'cmd' in the Start menu and run Command Prompt as Administrator.",
      "Navigate using 'cd C:\\Program Files\\Windows Defender' and type 'MpCmdRun.exe -RemoveDefinitions -All' to clear damaged definition cache.",
      "Run 'MpCmdRun.exe -SignatureUpdate' to manually trigger a fresh security intelligence update download.",
      "If the issue persists, download and run the standalone Security Intelligence update installer directly from Microsoft Security Intelligence Portal (microsoft.com/en-us/wdsi/definitions)."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/defender-endpoint/troubleshoot-security-intelligence-not-updated"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80240022",
      "Windows Defender 업데이트 오류 0x80240022",
      "Security Intelligence Update error 0x80240022",
      "Microsoft Defender 백신 업데이트 실패",
      "MpCmdRun SignatureUpdate error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-27T03:52:21.084Z",
    "updatedAt": "2026-12-17T21:30:02.460+09:00",
    "verifiedAt": "2026-10-27T03:52:21.084Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-17T21:30:02.460+09:00"
  },
  {
    "id": "gh-0x80070643-mvqm68dt",
    "category": "업데이트",
    "code": "0x80070643",
    "title": "Windows RE 복구 파티션 용량 부족으로 인한 업데이트 설치 실패 (0x80070643)",
    "title_en": "Windows Update Failure Due to Insufficient WinRE Partition Size (0x80070643)",
    "symptoms": "Windows 10 및 11 보안 업데이트(예: KB5034441) 설치 중 '일부 업데이트 파일이 누락되었거나 문제가 있습니다' 메시지와 함께 0x80070643 오류가 발생합니다. 복구 환경(WinRE) 파티션의 남은 여유 공간이 부족하여 패치 패키지를 정상 적용하지 못할 때 나타납니다.",
    "symptoms_en": "During Windows 10/11 security update installations (such as KB5034441), the installation fails with error code 0x80070643 (ERROR_INSTALL_FAILURE). This occurs when the Windows Recovery Environment (WinRE) partition lacks sufficient free space to process the update package.",
    "script": "reagentc /info; Get-Partition | Where-Object { $_.Type -eq 'Recovery' }",
    "manualSteps": [
      "관리자 권한으로 명령 프롬프트(CMD)를 실행하고 'reagentc /disable'을 입력하여 WinRE 환경을 임시 비활성화합니다.",
      "'diskpart'를 실행하여 OS 파티션을 최소 250MB 축소(shrink desired=250 minimum=250)한 뒤 기존 복구 파티션을 삭제합니다.",
      "새로 확보한 미할당 공간에 확장된 복구 파티션을 생성하고 Primary 및 Recovery 유형으로 설정합니다.",
      "명령 프롬프트에서 'reagentc /enable'을 실행하여 WinRE를 다시 활성화합니다.",
      "[설정] > [Windows 업데이트]로 이동하여 [다시 시도]를 클릭하고 업데이트를 진행합니다."
    ],
    "manualSteps_en": [
      "Open Command Prompt as Administrator and run 'reagentc /disable' to temporarily disable WinRE.",
      "Run 'diskpart' to shrink the OS partition (shrink desired=250 minimum=250) and delete the existing recovery partition.",
      "Create a new larger recovery partition in the unallocated space and set its attributes to Primary and Recovery.",
      "Execute 'reagentc /enable' in Command Prompt to re-enable the WinRE environment.",
      "Navigate to Settings > Windows Update and click Retry to complete the installation."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/release-health/status-windows-11-23h2#3231msgdesc"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070643",
      "WinRE 업데이트 오류",
      "KB5034441",
      "복구 파티션 용량",
      "Windows Update 0x80070643",
      "WinRE Partition Resize"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-27T11:40:25.456Z",
    "updatedAt": "2026-12-11T17:47:11.347+09:00",
    "verifiedAt": "2026-10-27T11:40:25.456Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0x800f081f-mvqm68dt",
    "category": "업데이트",
    "code": "0x800f081f",
    "title": "Windows 업데이트 CBS 구성 요소 및 원본 파일 손상 오류 (0x800f081f)",
    "title_en": "Windows Update Component Store Corruption Error (0x800f081f)",
    "symptoms": "Windows 10 및 11 누적 업데이트 설치 중 패치에 필요한 시스템 구성 요소 또는 CBS(Component-Based Servicing) 매니페스트 파일이 누락되거나 손상되어 'CBS_E_SOURCE_MISSING' 메시지와 함께 업데이트 설치가 중간에 중단됩니다.",
    "symptoms_en": "During cumulative update installation on Windows 10/11, required system components or Component-Based Servicing (CBS) manifest files are missing or corrupted, resulting in update failure with error code 0x800f081f (CBS_E_SOURCE_MISSING).",
    "script": "Write-Host 'Checking Component Store Status...' -ForegroundColor Cyan; DISM.exe /Online /Cleanup-Image /CheckHealth; sfc /verifyonly",
    "manualSteps": [
      "관리자 권한으로 Windows PowerShell 또는 명령 프롬프트를 실행합니다.",
      "'DISM.exe /Online /Cleanup-Image /RestoreHealth' 명령어를 입력하여 Windows 이미지 구성 요소 저장소를 온라인 복구합니다.",
      "'sfc /scannow' 명령어를 실행하여 시스템 파일 무결성을 검사하고 손상된 파일을 자동 복구합니다.",
      "서비스 관리자(services.msc)를 열어 'Windows Update' 및 'Background Intelligent Transfer Service' 항목을 재시작합니다.",
      "시스템을 재부팅한 후 [설정] > [Windows 업데이트]에서 업데이트를 다시 확인합니다."
    ],
    "manualSteps_en": [
      "Open Windows PowerShell or Command Prompt with Administrator privileges.",
      "Execute 'DISM.exe /Online /Cleanup-Image /RestoreHealth' to repair the Windows Component Store online.",
      "Run 'sfc /scannow' to scan system file integrity and automatically repair corrupted files.",
      "Open Services (services.msc) and restart both 'Windows Update' and 'Background Intelligent Transfer Service'.",
      "Restart the system and re-check for updates under Settings > Windows Update."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/en-us/topic/use-the-system-file-checker-tool-to-repair-missing-or-corrupted-system-files-79aa86cb-ca52-166a-92a3-966e85d4094e",
      "https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/repair-a-windows-image"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x800f081f",
      "CBS_E_SOURCE_MISSING",
      "Windows 업데이트 오류 0x800f081f",
      "DISM RestoreHealth",
      "구성 요소 저장소 손상"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-27T11:40:25.456Z",
    "updatedAt": "2026-10-27T11:40:25.456Z",
    "verifiedAt": "2026-10-27T11:40:25.456Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0x80070035-mvqyr8s5",
    "category": "네트워크",
    "code": "0x80070035",
    "title": "Windows 10/11 SMB 네트워크 공유 접근 실패 오류 (0x80070035) 해결 방법",
    "title_en": "Fix Windows 10/11 SMB Network Path Not Found Error (0x80070035)",
    "symptoms": "최신 Windows 11(24H2/23H2) 및 Windows 10 업데이트 설치 이후 로컬 네트워크 공유 폴더 또는 NAS 장치에 접근할 때 '지정한 네트워크 경로를 찾을 수 없습니다 (0x80070035)' 오류가 발생합니다. 최신 보안 정책 개정으로 인해 보안되지 않은 SMB 게스트 차단 및 NTLM/SMB 서명 요구 사항이 강화되어 타사 파일 서버 접속이 차단되는 현상입니다.",
    "symptoms_en": "After installing recent Windows 11 (24H2/23H2) and Windows 10 updates, users encounter error '0x80070035: The network path was not found' when attempting to access shared network folders or NAS devices. Tightened OS security defaults disable insecure SMB guest logons and strictly require SMB signing, blocking access to third-party file servers.",
    "script": "# TCP/IP 스택 리셋 및 네트워크 서비스 재설정\nnetsh winsock reset\nnetsh int ip reset\nipconfig /flushdns\nGet-SmbClientConfiguration | Select-Object EnableBandwidthThrottling, EnableSecuritySignature, RequireSecuritySignature",
    "manualSteps": [
      "로컬 그룹 정책 편집기(gpedit.msc)를 실행하여 [컴퓨터 구성] > [관리 템플릿] > [네트워크] > [Lanman 워크스테이션]으로 이동한 후 '보안되지 않은 게스트 로그온 사용' 정책을 '사용'으로 변경합니다.",
      "[제어판] > [네트워크 및 공유 센터] > [고급 공유 설정]에서 '네트워크 검색 켜기' 및 '파일 및 프린터 공유 켜기' 항목을 활성화합니다.",
      "[제어판] > [자격 증명 관리자] > [Windows 자격 증명]으로 이동하여 접속하려는 NAS 또는 공유 컴퓨터의 IP/계정 정보를 직접 추가합니다.",
      "명령 프롬프트(관리자)에서 'sc config lanmanworkstation start= auto' 명령을 실행하여 관련 시스템 서비스 자동 시작 설정을 확인합니다."
    ],
    "manualSteps_en": [
      "Open Local Group Policy Editor (gpedit.msc), navigate to Computer Configuration > Administrative Templates > Network > Lanman Workstation, and set 'Enable insecure guest logons' to Enabled.",
      "Open Control Panel > Network and Sharing Center > Advanced sharing settings and ensure 'Turn on network discovery' and 'Turn on file and printer sharing' are both enabled.",
      "Go to Control Panel > Credential Manager > Windows Credentials, then manually add the target NAS or shared computer's IP address and user credentials.",
      "Run Command Prompt as Administrator and execute 'sc config lanmanworkstation start= auto' to ensure the required workstation service runs automatically."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/answers/questions/2592182/0x80070035"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070035",
      "네트워크 경로를 찾을 수 없습니다",
      "SMB 공유 오류",
      "NAS 접속 불가",
      "Lanman 게스트 로그온",
      "Network path not found"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-27T17:32:41.141Z",
    "updatedAt": "2026-12-11T17:47:11.347+09:00",
    "verifiedAt": "2026-10-27T17:32:41.141Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0x800704cf-mvqyr8s5",
    "category": "네트워크",
    "code": "0x800704CF",
    "title": "Windows 10/11 네트워크 위치에 도달할 수 없음 오류 (0x800704CF) 해결 방법",
    "title_en": "Fix Windows 10/11 Network Location Cannot Be Reached Error (0x800704CF)",
    "symptoms": "Windows 10/11 시스템에서 Microsoft 계정 로그인, OneDrive 동기화, 도메인 네트워크 연결 시 'ERROR_NETWORK_UNREACHABLE (0x800704CF: 네트워크 위치에 도달할 수 없습니다)' 오류가 발생합니다. 최신 누적 업데이트 적용 후 네트워크 어댑터의 가상 미니포트 바인딩 손상, TCP/IP 프로토콜 스택 오류 또는 WinHTTP 프록시 설정 충돌로 발생하는 네트워크 단선 현상입니다.",
    "symptoms_en": "When logging into a Microsoft account, syncing OneDrive, or connecting to domain network resources in Windows 10/11, users receive error 'ERROR_NETWORK_UNREACHABLE (0x800704CF) - The network location cannot be reached'. This issue is caused by corrupted network adapter bindings, TCP/IP stack glitches, or stale WinHTTP proxy configurations following updates.",
    "script": "# 네트워크 바인딩 및 프로토콜 초기화\nnetsh winsock reset\nnetsh int ip reset\nnetsh winhttp reset proxy\nipconfig /release\nipconfig /renew\nipconfig /flushdns",
    "manualSteps": [
      "[장치 관리자]를 열어 [네트워크 어댑터] 항목을 확장하고 사용 중인 이더넷/Wi-Fi 어댑터를 우클릭하여 '장치 제거'를 실행한 후 시스템을 재부팅하여 드라이버를 자동 재설치합니다.",
      "[설정] > [네트워크 및 인터넷] > [고급 네트워크 설정]으로 이동하여 '네트워크 초기화'를 클릭하고 5분 후 재부팅 과정을 진행합니다.",
      "[제어판] > [네트워크 및 공유 센터] > [어댑터 설정 변경]에서 속성 창을 열어 'Microsoft 네트워크용 클라이언트' 및 '인터넷 프로토콜 버전 4(TCP/IPv4)' 항목의 체크 상태를 확인하고 재바인딩합니다.",
      "명령 프롬프트(관리자)에서 'netsh winhttp reset proxy'를 입력하여 프록시 설정 리셋을 수행합니다."
    ],
    "manualSteps_en": [
      "Open Device Manager, expand Network adapters, right-click your network controller, select 'Uninstall device', and restart the system to let Windows reinstall standard drivers automatically.",
      "Go to Settings > Network & internet > Advanced network settings, select 'Network reset', and wait for the system restart sequence.",
      "Navigate to Control Panel > Network and Sharing Center > Change adapter settings, open Properties on your active adapter, and verify Client for Microsoft Networks and IPv4 protocol bindings.",
      "Run Command Prompt as Administrator and execute 'netsh winhttp reset proxy' to clear stale HTTP proxy settings."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/cannot-access-shared-folder-file-explorer",
      "https://support.microsoft.com/en-us/windows/experience/connectivity-networking/fix-ethernet-connection-problems-in-windows"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x800704CF",
      "네트워크 위치에 도달할 수 없습니다",
      "ERROR_NETWORK_UNREACHABLE",
      "네트워크 어댑터 초기화",
      "OneDrive 네트워크 오류",
      "Network location cannot be reached"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-27T17:32:41.141Z",
    "updatedAt": "2026-12-11T17:47:11.347+09:00",
    "verifiedAt": "2026-10-27T17:32:41.141Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0xc004c003-mvr80dj1",
    "category": "정품인증",
    "code": "0xC004C003",
    "title": "Windows 10/11 정품 인증 오류 0xC004C003 해결 방법",
    "title_en": "How to Fix Windows 10/11 Activation Error 0xC004C003",
    "symptoms": "Windows 10 또는 Windows 11에서 제품 키를 입력하거나 누적 업데이트 후 '입력한 제품 키가 작동하지 않습니다' 또는 '정품 인증 서버에서 지정한 제품 키가 차단된 것으로 확인되었습니다'라는 메시지와 함께 오류 코드 0xC004C003이 발생합니다. 최근 마이크로소프트의 Windows 7/8 이전 제품 키 차단 정책 업데이트 및 정품 인증 라이선스 서버 동기화 지연으로 인해 주로 나타납니다.",
    "symptoms_en": "Occurs during Windows 10 or Windows 11 product key entry or after cumulative updates with the error message 'The product key you entered didn't work' or 'The activation server determined the specified product key has been blocked' (0xC004C003). This is frequently caused by Microsoft's policy changes blocking legacy Windows 7/8 keys or digital license sync issues.",
    "script": "Get-CimInstance -ClassName SoftwareLicensingProduct | Where-Object { $_.PartialProductKey } | Select-Object Name, LicenseStatus, PartialProductKey; slmgr.vbs /dli",
    "manualSteps": [
      "시작 > 설정 > 시스템 > 정품 인증으로 이동하여 정품 인증 상태 및 '문제 해결' 도구를 실행합니다.",
      "관리자 권한으로 명령 프롬프트(CMD)를 실행한 뒤 slmgr.vbs /ipk <유효한_제품_키> 명령을 입력하여 올바른 키를 재등록합니다.",
      "이전 Windows 7/8 키를 사용 중인 경우 마이크로소프트 정책 변경에 따라 정품 Windows 10/11 디지털 라이선스 제품 키로 교체해야 합니다.",
      "Microsoft 계정에 연결된 디지털 라이선스인 경우 동일한 계정으로 로그인되어 있는지 확인하고 디지털 라이선스로 재인증합니다."
    ],
    "manualSteps_en": [
      "Go to Start > Settings > System > Activation, then click and run the 'Troubleshoot' option.",
      "Open Command Prompt as Administrator and run 'slmgr.vbs /ipk <Valid_Product_Key>' to re-register a valid key.",
      "If using an old Windows 7/8 key, replace it with a valid Windows 10/11 key due to Microsoft's updated activation policy.",
      "Ensure you are signed in with the correct Microsoft account that holds the digital entitlement and re-activate."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-server/licensing-and-activation/activation-error-0xc004c003-product-key-blocked"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC004C003",
      "Windows 정품인증 오류",
      "Windows 11 activation error 0xC004C003",
      "제품 키 차단 오류",
      "Windows 10 정품인증"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-27T21:51:43.740Z",
    "updatedAt": "2026-12-13T17:56:04.682+09:00",
    "verifiedAt": "2026-10-27T21:51:43.740Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-20T08:55:34.236+09:00"
  },
  {
    "id": "gh-0xc004f074-mvr80dj1",
    "category": "정품인증",
    "code": "0xC004F074",
    "title": "Windows 10/11 KMS 정품 인증 오류 0xC004F074 해결 방법",
    "title_en": "How to Fix Windows 10/11 KMS Activation Error 0xC004F074",
    "symptoms": "기업, 학교 등 조직 네트워크 환경에서 Windows 10 또는 Windows 11 정품 인증 시 '키 관리 서비스(KMS)에 연결할 수 없습니다'라는 메시지와 함께 0xC004F074 오류가 발생합니다. 시스템 시간과 KMS 서버 간의 시간 차이(NTP 시차), KMS 서버 호스트 이름 DNS 확인 실패, 또는 최근 보안 업데이트 후 TCP 1688 포트가 차단되었을 때 발생합니다.",
    "symptoms_en": "Appears in organization or enterprise networks when activating Windows 10 or Windows 11, displaying 'The Key Management Service (KMS) is unavailable' along with error code 0xC004F074. This is caused by NTP time desynchronization between client and KMS host, DNS lookup failures, or blocked TCP port 1688 after security updates.",
    "script": "w32tm /resync; Test-NetConnection -Port 1688 -WarningAction SilentlyContinue",
    "manualSteps": [
      "관리자 권한 명령 프롬프트에서 'w32tm /resync'를 실행하여 클라이언트 PC의 날짜 및 시간을 KMS 서버 시간과 동기화합니다.",
      "명령 프롬프트에서 'slmgr.vbs /skms <KMS_서버_주소>:1688'을 입력하여 KMS 호스트 서버 주소를 수동 지정합니다.",
      "명령 프롬프트에서 'slmgr.vbs /ato' 명령을 실행하여 정품 인증을 즉시 재시도합니다.",
      "조직 내 방화벽 또는 네트워크 설정에서 outbound TCP Port 1688 차단 여부를 점검합니다."
    ],
    "manualSteps_en": [
      "Run 'w32tm /resync' in Administrator Command Prompt to synchronize system date and time with the domain time server.",
      "Set the correct KMS host server address manually by running 'slmgr.vbs /skms <KMS_Server_Address>:1688'.",
      "Execute 'slmgr.vbs /ato' in the elevated prompt to force online Windows activation against the KMS host.",
      "Verify that outbound firewall settings allow communication over TCP Port 1688."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/licensing-and-activation/error-0xc004f074-activate-windows",
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-server/licensing-and-activation/error-0xc004f074-activate-windows"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC004F074",
      "KMS 정품인증 오류",
      "Windows 11 KMS error 0xC004F074",
      "키 관리 서비스 오류",
      "Windows 10 정품인증 0xC004F074"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-27T21:51:43.740Z",
    "updatedAt": "2026-12-13T17:56:04.682+09:00",
    "verifiedAt": "2026-10-27T21:51:43.740Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-20T08:55:34.236+09:00"
  },
  {
    "id": "gh-0x80073d02-mvrllz42",
    "category": "스토어/앱",
    "code": "0x80073D02",
    "title": "Microsoft Store 앱 업데이트 및 설치 중 0x80073D02 배포 차단 오류 해결 방법",
    "title_en": "Fixing Microsoft Store App Update and Installation Error 0x80073D02",
    "symptoms": "Windows 10 및 11 환경에서 Microsoft Store를 통해 UWP 앱(Xbox 앱, 게이밍 서비스 등)을 설치하거나 업데이트할 때 0x80073D02 오류가 발생하며 작업이 중단됩니다. 이 오류는 업데이트하려는 앱이나 관련 종속성 백그라운드 프로세스가 활성화되어 있어 패키지 수정이 잠긴 경우에 발생합니다.",
    "symptoms_en": "Error 0x80073D02 occurs when updating or installing UWP applications (such as Xbox app or Gaming Services) via the Microsoft Store in Windows 10 and 11. This typically happens because the app or its dependent background processes are actively running, blocking package modification.",
    "script": "Get-AppxPackage -AllUsers *Microsoft.WindowsStore* | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\"}",
    "manualSteps": [
      "작업 관리자(Ctrl + Shift + Esc)를 열고 업데이트 대상 앱 및 관련 백그라운드 프로세스(예: GamingServices, XboxApp)를 모두 종료합니다.",
      "Windows 검색창에 'wsreset.exe'를 입력한 후 관리자 권한으로 실행하여 Store 캐시를 초기화합니다.",
      "PowerShell을 관리자 권한으로 실행한 후 Store 재등록 스크립트를 수행합니다.",
      "설정 > 앱 > 설치된 앱에서 'Microsoft Store'를 찾아 고급 옵션으로 이동한 후 '복구' 및 '초기화'를 진행합니다."
    ],
    "manualSteps_en": [
      "Open Task Manager (Ctrl + Shift + Esc) and terminate the target application and any related background processes (e.g., GamingServices, XboxApp).",
      "Type 'wsreset.exe' in the Windows Search bar and run it as administrator to clear the Microsoft Store cache.",
      "Launch PowerShell as Administrator and run the Store re-registration script.",
      "Go to Settings > Apps > Installed apps, find 'Microsoft Store', click Advanced Options, and perform 'Repair' and 'Reset'."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80073D02",
      "Microsoft Store 오류",
      "AppX deployment error 0x80073D02",
      "스토어 앱 업데이트 실패",
      "Windows Store Update Blocked"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-28T04:12:26.498Z",
    "updatedAt": "2026-12-13T17:56:04.682+09:00",
    "verifiedAt": "2026-10-28T04:12:26.498Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-17T21:30:02.460+09:00"
  },
  {
    "id": "gh-0x80073cf9-mvrllz42",
    "category": "스토어/앱",
    "code": "0x80073CF9",
    "title": "Microsoft Store 앱 설치 실패 및 AUInstallAgent 오류 0x80073CF9 해결 방법",
    "title_en": "Resolving Microsoft Store App Installation Failure Error 0x80073CF9",
    "symptoms": "Microsoft Store에서 앱이나 게임 다운로드를 시도할 때 '오류가 발생했습니다' 문구와 함께 0x80073CF9 코드가 반환됩니다. 이는 Windows 시스템 폴더 내 AppX 배포 임시 폴더(AUInstallAgent)가 손상되었거나 삭제되어 앱 패키지를 정상적으로 스테이징하지 못할 때 발생합니다.",
    "symptoms_en": "Attempting to download or install applications from the Microsoft Store fails with error code 0x80073CF9. This is caused by missing or corrupted AppX deployment staging directories (such as AUInstallAgent) within the Windows system folder.",
    "script": "$folder = \"$env:SystemRoot\\AUInstallAgent\"; if (-not (Test-Path $folder)) { New-Item -Path $folder -ItemType Directory -Force; Write-Host \"AUInstallAgent folder created successfully.\" } else { Write-Host \"AUInstallAgent folder already exists.\" }",
    "manualSteps": [
      "Win + R 키를 눌러 실행 창을 열고 'C:\\Windows' 경로로 이동합니다.",
      "해당 폴더 내에 'AUInstallAgent' 이름의 새 폴더가 존재하는지 확인하고, 없다면 직접 생성합니다.",
      "PowerShell(관리자 권한)에서 'net stop wuauserv' 및 'net stop bits'를 입력하여 업데이트 관련 서비스를 일시 정지합니다.",
      "'C:\\Windows\\AppReadiness' 폴더가 존재하는지 확인하고, 존재하지 않는 경우 폴더를 생성합니다.",
      "컴퓨터를 재부팅한 후 Microsoft Store에서 앱 설치를 다시 시도합니다."
    ],
    "manualSteps_en": [
      "Press Win + R to open the Run dialog box and navigate to 'C:\\Windows'.",
      "Check if a folder named 'AUInstallAgent' exists; if missing, manually create it.",
      "Open PowerShell as Administrator and execute 'net stop wuauserv' and 'net stop bits' to temporarily pause update services.",
      "Verify the existence of 'C:\\Windows\\AppReadiness' folder, and create it if missing.",
      "Restart the computer and retry installing apps from the Microsoft Store."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/answers/questions/2698891/0x80073cf9"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80073CF9",
      "AUInstallAgent",
      "Microsoft Store 앱 설치 실패",
      "Windows Store Error 0x80073CF9",
      "AppX deployment failed 0x80073CF9"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-28T04:12:26.498Z",
    "updatedAt": "2026-12-12T08:45:51.366+09:00",
    "verifiedAt": "2026-10-28T04:12:26.498Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0xc004c003-mvs2qtti",
    "category": "정품인증",
    "code": "0xC004C003",
    "title": "Windows 10/11 정품 인증 실패 및 디지털 라이선스 차단 오류 (0xC004C003) 해결 방법",
    "title_en": "How to Fix Windows 10/11 Activation Failure Error (0xC004C003)",
    "symptoms": "최근 Windows 10/11 업데이트 및 구형 라이선스 차단 정책 적용 이후, 이전 Windows 7/8 제품 키를 사용한 라이선스 활성화가 거부되거나 메인보드 교체 등 주요 하드웨어 변경 후 '정품 인증 서버에서 지정한 제품 키가 차단되었습니다'라는 메시지와 함께 정품 인증이 해제되며 오류 코드 0xC004C003이 발생하는 현상입니다.",
    "symptoms_en": "Occurs when Windows activation fails with error code 0xC004C003 and a message stating that the specified product key is blocked. This frequently happens following recent Microsoft policy updates disabling legacy Windows 7/8 key migrations or after major system hardware changes such as motherboard replacement.",
    "script": "$spp = Get-CimInstance -ClassName SoftwareLicensingProduct -Filter \"PartialProductKey IS NOT NULL\" | Select-Object Name, ApplicationId, LicenseStatus, PartialProductKey\nWrite-Output \"--- Current Licensing Status ---\"\n$spp\nWrite-Output \"`n--- System Time & Sync Status ---\"\nw32tm /query /status",
    "manualSteps": [
      "[설정] > [시스템] > [정품 인증] 메뉴로 이동하여 '문제 해결(Troubleshoot)' 옵션을 실행합니다.",
      "최근 메인보드나 CPU 등 주요 부품을 변경한 경우, 문제 해결사 내 '최근에 이 장치의 하드웨어를 변경했습니다'를 선택한 후 Microsoft 계정에 로그인하여 디지털 라이선스를 다시 연결합니다.",
      "관리자 권한으로 명령 프롬프트를 열고 slmgr.vbs /dlv 명령을 실행하여 현재 라이선스 채널(Retail, OEM 등) 및 인증 상세 상태를 점검합니다.",
      "유효한 Windows 10/11 전용 정품 키를 slmgr.vbs /ipk <제품키> 명령으로 새로 입력한 뒤 slmgr.vbs /ato 명령을 실행하여 온라인 정품 인증을 완료합니다."
    ],
    "manualSteps_en": [
      "Go to [Settings] > [System] > [Activation] and click the 'Troubleshoot' option.",
      "If hardware was recently replaced, select 'I changed hardware on this device recently' inside the troubleshooter and sign in with your Microsoft account to re-link your digital license.",
      "Open Command Prompt as Administrator and run 'slmgr.vbs /dlv' to inspect the detailed activation channel (Retail, OEM) and licensing state.",
      "Enter a valid Windows 10/11 product key using 'slmgr.vbs /ipk <ProductKey>' and run 'slmgr.vbs /ato' to force online activation."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-server/licensing-and-activation/activation-error-0xc004c003-product-key-blocked"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC004C003",
      "Windows 정품인증 오류",
      "제품키 차단",
      "Windows activation error",
      "slmgr ato"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-28T12:12:06.389Z",
    "updatedAt": "2026-12-12T08:45:51.366+09:00",
    "verifiedAt": "2026-10-28T12:12:06.389Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0xc004f074-mvs2qtti",
    "category": "정품인증",
    "code": "0xC004F074",
    "title": "Windows 10/11 KMS 정품 인증 서버 연결 실패 및 시간 동기화 오류 (0xC004F074) 해결 방법",
    "title_en": "How to Fix Windows 10/11 KMS Activation Server Connection Error (0xC004F074)",
    "symptoms": "기업 또는 학교 네트워크 환경에서 Windows 10/11 기능 업데이트 적용 후 KMS(키 관리 서비스) 호스트 서버와 통신하지 못하거나, 클라이언트 PC와 KMS 서버 간 시스템 시각 불일치(시간 동기화 오류)로 인해 '소프트웨어 라이선스 서비스에서 컴퓨터를 활성화할 수 없다고 보고했습니다' 오류 메시지와 함께 정품 인증이 만료되거나 실패하는 현상입니다.",
    "symptoms_en": "Occurs in corporate or educational KMS environments when Windows fails to activate with error code 0xC004F074. This is caused by DNS lookup failures for the KMS host, network firewall blocking TCP port 1688, or system time desynchronization between the client computer and the activation server.",
    "script": "Write-Output \"--- Testing System Time Resynchronization ---\"\nw32tm /resync /force\nWrite-Output \"`n--- KMS DNS SRV Record Lookup ---\"\nResolve-DnsName -Name _vlmcs._tcp -Type SRV -ErrorAction SilentlyContinue",
    "manualSteps": [
      "[설정] > [시간 및 언어] > [날짜 및 시간]으로 이동하여 '지금 동기화' 버튼을 클릭해 PC의 시스템 시각을 인트라넷/NTP 시간 서버와 정확히 맞춥니다.",
      "관리자 권한 명령 프롬프트에서 nslookup -type=srv _vlmcs._tcp 명령을 실행하여 도메인 내 KMS 서버의 DNS SRV 레코드가 정상적으로 조회되는지 확인합니다.",
      "PowerShell에서 Test-NetConnection -ComputerName <KMS서버주소> -Port 1688 명령을 실행하여 KMS 전용 포트(1688) 통신 및 방화벽 차단 여부를 점검합니다.",
      "명령 프롬프트에서 slmgr.vbs /skms <KMS서버IP_또는_FQDN>:1688 명령으로 KMS 호스트를 수동 지정한 후 slmgr.vbs /ato 명령으로 정품 인증을 재시도합니다."
    ],
    "manualSteps_en": [
      "Navigate to [Settings] > [Time & Language] > [Date & Time] and click 'Sync now' to align system time with network time servers.",
      "Open Command Prompt as administrator and run 'nslookup -type=srv _vlmcs._tcp' to verify that the internal KMS server DNS SRV record is correctly resolved.",
      "Run 'Test-NetConnection -ComputerName <KMS_Server_Address> -Port 1688' in PowerShell to verify network connectivity and check for firewall blockages on port 1688.",
      "Manually set the KMS host by executing 'slmgr.vbs /skms <KMS_Server_IP>:1688' in Command Prompt, then run 'slmgr.vbs /ato' to retry activation."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-server/licensing-and-activation/error-0xc004f074-activate-windows"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC004F074",
      "KMS 정품인증 오류",
      "Windows KMS activation",
      "slmgr skms",
      "시간 동기화 정품인증"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-28T12:12:06.389Z",
    "updatedAt": "2026-12-12T08:45:51.366+09:00",
    "verifiedAt": "2026-10-28T12:12:06.389Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0x800704cf-mvso9nsn",
    "category": "네트워크",
    "code": "0x800704cf",
    "title": "Windows 네트워크 경로를 찾을 수 없음 (공유 폴더 및 네트워크 드라이브 연결 실패)",
    "title_en": "Windows Cannot Access Network Path (Network Sharing Connectivity Error)",
    "symptoms": "최신 Windows 업데이트 후 네트워크 위치에서 공유 폴더에 접근 시 '0x800704cf' 오류가 발생하며 네트워크 검색이나 파일 공유 연결이 차단되는 현상입니다. 특히 클라이언트 식별자 충돌이나 TCP/IP 설정 오류로 인해 로컬 네트워크 리소스가 응답하지 않을 때 나타납니다.",
    "symptoms_en": "Users experience the '0x800704cf' error when accessing shared folders after recent Windows updates. This issue occurs when the system fails to resolve network paths or when the Client for Microsoft Networks is improperly configured or corrupted.",
    "script": "Get-NetAdapter | Disable-NetAdapter -Confirm:$false; Start-Sleep -Seconds 2; Get-NetAdapter | Enable-NetAdapter -Confirm:$false; ipconfig /flushdns; nbtstat -RR",
    "manualSteps": [
      "네트워크 어댑터 설정에서 'Microsoft 네트워크용 클라이언트' 체크박스를 해제했다가 다시 체크합니다.",
      "명령 프롬프트(관리자)에서 'ipconfig /release' 및 'ipconfig /renew'를 입력하여 IP 구성을 갱신합니다.",
      "TCP/IPv4 속성에서 'NetBIOS over TCP/IP' 설정을 '기본값'에서 '사용'으로 강제 변경합니다.",
      "네트워크 초기화(설정 > 네트워크 및 인터넷 > 고급 네트워크 설정 > 네트워크 초기화)를 수행합니다."
    ],
    "manualSteps_en": [
      "Uncheck and re-check the 'Client for Microsoft Networks' in the Network Adapter properties.",
      "Run 'ipconfig /release' and 'ipconfig /renew' in an elevated Command Prompt to refresh IP configurations.",
      "Change the 'NetBIOS over TCP/IP' setting in TCP/IPv4 properties from 'Default' to 'Enable'.",
      "Perform a Network Reset via Settings > Network & internet > Advanced network settings > Network reset."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/cannot-access-shared-folder-file-explorer"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "네트워크 오류",
      "공유 폴더 연결",
      "0x800704cf",
      "Network error",
      "Shared folder access",
      "0x800704cf"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-28T22:14:36.982Z",
    "updatedAt": "2026-12-12T17:18:27.053+09:00",
    "verifiedAt": "2026-10-28T22:14:36.982Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0x800704b3-mvso9nsn",
    "category": "네트워크",
    "code": "0x800704b3",
    "title": "네트워크 경로를 찾을 수 없음 (WinHTTP 및 SMB 네트워킹 가용성 문제)",
    "title_en": "The Network Path Was Not Found (WinHTTP and SMB Networking Availability Issue)",
    "symptoms": "2024년 이후 업데이트된 SMB 세션 및 네트워크 인증 과정에서 WinHTTP 서비스가 올바르게 반응하지 않아 발생하는 오류입니다. 네트워크 경로를 찾을 수 없다는 메시지와 함께 특정 원격 서버 연결이 즉시 차단되거나 타임아웃됩니다.",
    "symptoms_en": "This error occurs when the WinHTTP service fails to respond correctly during SMB session negotiation after recent updates, leading to the 'Network path not found' error when attempting to connect to remote servers or shares.",
    "script": "netsh int ip reset; netsh winsock reset; Restart-Service -Name 'WinHttpAutoProxySvc' -Force",
    "manualSteps": [
      "제어판 > 프로그램 및 기능 > Windows 기능 켜기/끄기에서 'SMB 1.0/CIFS 파일 공유 지원' 항목을 확인하고 필요시 비활성화합니다.",
      "명령 프롬프트에서 'netsh winsock reset' 명령어를 실행하여 네트워크 소켓 설정을 초기화합니다.",
      "서비스(services.msc)에서 'WinHTTP Web Proxy Auto-Discovery Service'가 실행 중인지 확인하고 다시 시작합니다.",
      "PC를 재부팅하여 네트워크 스택을 새로 고침합니다."
    ],
    "manualSteps_en": [
      "Verify 'SMB 1.0/CIFS File Sharing Support' in Windows Features (Turn Windows features on or off) and disable it if unnecessary.",
      "Run 'netsh winsock reset' in an elevated Command Prompt to reset the network socket settings.",
      "Check if the 'WinHTTP Web Proxy Auto-Discovery Service' is running in services.msc and restart it.",
      "Restart your PC to refresh the network stack."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/cannot-access-shared-folder-file-explorer"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "네트워크 경로 오류",
      "WinHTTP 오류",
      "0x800704b3",
      "Network path not found",
      "WinHTTP issue",
      "0x800704b3"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-28T22:14:36.982Z",
    "updatedAt": "2026-12-12T17:18:27.053+09:00",
    "verifiedAt": "2026-10-28T22:14:36.982Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0x80070643-mvt1tu6r",
    "category": "보안/백신",
    "code": "0x80070643",
    "title": "Windows 보안 업데이트 및 Defender 인텔리전스 설치 실패 오류 (0x80070643)",
    "title_en": "Windows Security Update and Defender Intelligence Installation Failure Error (0x80070643)",
    "symptoms": "Windows 10 및 11 시스템에서 Windows 보안 업데이트(KB5034441 등) 또는 Defender 보안 인텔리전스 정의 업데이트 설치 시 '0x80070643' 오류코드와 함께 업데이트가 실패하는 현상입니다. 복구 파티션(WinRE)의 용량 부족 또는 Defender 서명 업데이트 캐시 손상으로 인해 최신 보안 패치가 적용되지 않습니다.",
    "symptoms_en": "On Windows 10 and 11 systems, Windows Security updates (such as KB5034441) or Defender security intelligence definition updates fail with error code '0x80070643'. This occurs due to insufficient Recovery Partition (WinRE) space or corrupted Defender signature update cache, preventing late security patches from applying.",
    "script": "# Check Defender Status and purge definition cache\nWrite-Host \"Checking Windows Defender Status...\" -ForegroundColor Cyan\nGet-MpComputerStatus | Select-Object -Property AntivirusEnabled, RealTimeProtectionEnabled, AVSignatureVersion\n\n$mpPath = \"$env:ProgramFiles\\Windows Defender\\MpCmdRun.exe\"\nif (Test-Path $mpPath) {\n    Write-Host \"Purging Defender Signature Cache...\" -ForegroundColor Yellow\n    Start-Process -FilePath $mpPath -ArgumentList \"-RemoveDefinitions -All\" -Wait -WindowStyle Hidden\n    Write-Host \"Updating Defender Signatures...\" -ForegroundColor Green\n    Update-MpSignature -UpdateSource MicrosoftUpdateServer\n}",
    "manualSteps": [
      "'cmd'를 관리자 권한으로 실행한 후 'net stop wuauserv' 및 'net stop bits'를 입력하여 업데이트 서비스를 중단합니다.",
      "'C:\\Windows\\SoftwareDistribution' 폴더 내의 임시 다운로드 파일들을 모두 삭제합니다.",
      "명령 프롬프트에서 'net start wuauserv' 및 'net start bits'를 실행하여 서비스를 재개합니다.",
      "WinRE 복구 파티션 용량 부족인 경우 디스크 관리를 통해 복구 파티션 크기를 확장하거나 Microsoft 안내에 따라 WinRE 파티션을 재구성합니다.",
      "'설정 > 업데이트 및 보안(Windows 업데이트)'에서 '업데이트 확인'을 클릭하여 설치를 다시 진행합니다."
    ],
    "manualSteps_en": [
      "Open Command Prompt as Administrator and run 'net stop wuauserv' and 'net stop bits' to stop update services.",
      "Delete all temporary installation files inside the 'C:\\Windows\\SoftwareDistribution' directory.",
      "Restart the services by entering 'net start wuauserv' and 'net start bits' in the Command Prompt.",
      "If caused by insufficient WinRE partition size, expand the recovery partition using Disk Management or reconfigure it per Microsoft guidance.",
      "Go to 'Settings > Windows Update' and click 'Check for updates' to retry the installation."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/answers/questions/2189243/windows-server2022-kb5034439-0x80070643"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070643",
      "Windows Defender Update Fail",
      "KB5034441 Error",
      "보안 인텔리전스 업데이트 오류",
      "WinRE Partition Security Error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-29T04:34:13.395Z",
    "updatedAt": "2026-12-12T17:18:27.053+09:00",
    "verifiedAt": "2026-10-29T04:34:13.395Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-18T09:46:37.039+09:00"
  },
  {
    "id": "gh-0x8050800c-mvt1tu6s",
    "category": "보안/백신",
    "code": "0x8050800C",
    "title": "Windows Defender 악성코드 검사 및 위협 제거 처리 실패 오류 (0x8050800C)",
    "title_en": "Windows Defender Threat Remediation and Scan Failure Error (0x8050800C)",
    "symptoms": "Windows 10/11의 Windows 보안(Defender)에서 바이러스 및 위협 방지 검사 진행 중 또는 위협 제거/격리 시도 시 '0x8050800C' 오류가 발생하며 프로세스가 중단되는 현상입니다. 최신 누적 업데이트 후 정의 데이터베이스 파일 손상이나 백신 엔진(Antimalware Engine) 동기화 오류로 인해 발생합니다.",
    "symptoms_en": "This issue occurs in Windows 10/11 Windows Security (Defender) when performing a virus & threat protection scan or attempting to remediate threats, failing with error '0x8050800C'. It is caused by corrupted definition database files or antimalware engine synchronization conflicts following recent updates.",
    "script": "# Diagnostic and Repair Script for Defender Engine 0x8050800C\nWrite-Host \"Checking Windows Defender Antimalware Engine...\" -ForegroundColor Cyan\nGet-Service -Name WinDefend, wscsvc | Select-Object Name, Status, StartType\n\n$defPath = \"$env:ProgramData\\Microsoft\\Windows Defender\\Platform\"\nif (Test-Path $defPath) {\n    Write-Host \"Verifying Defender Platform files...\" -ForegroundColor Yellow\n    Get-ChildItem -Path $defPath -Recurse -Filter \"MpCmdRun.exe\" | Select-Object FullName\n}\n\nWrite-Host \"Triggering Signature Update & Engine Sync...\" -ForegroundColor Green\nUpdate-MpSignature -ErrorAction SilentlyContinue",
    "manualSteps": [
      "'Windows 보안' 앱을 열고 '바이러스 및 위협 방지' 메뉴로 이동합니다.",
      "'바이러스 및 위협 방지 업데이트' 항목에서 '업데이트 확인'을 클릭하여 최신 백신 엔진 및 정의를 수동 다운로드합니다.",
      "명령 프롬프트를 관리자 권한으로 열고 '\"%ProgramFiles%\\Windows Defender\\MpCmdRun.exe\" -SignatureUpdate' 명령을 실행합니다.",
      "문제가 지속될 경우 '설정 > 앱 > 설치된 앱'에서 'Windows 보안'을 찾아 '고급 옵션'을 클릭한 후 '복구' 및 '초기화'를 진행합니다.",
      "시스템을 재부팅한 후 수동 검사를 다시 실행합니다."
    ],
    "manualSteps_en": [
      "Open the 'Windows Security' app and navigate to 'Virus & threat protection'.",
      "Under 'Virus & threat protection updates', click 'Check for updates' to manually fetch the latest engine and definitions.",
      "Open Command Prompt as Administrator and execute '\"%ProgramFiles%\\Windows Defender\\MpCmdRun.exe\" -SignatureUpdate'.",
      "If the issue persists, go to 'Settings > Apps > Installed apps', select 'Windows Security', click 'Advanced options', and perform 'Repair' and 'Reset'.",
      "Restart the system and rerun a manual scan."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-offline"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x8050800C",
      "Windows Defender Scan Error",
      "Threat Remediation Failed",
      "Defender 엔진 오류",
      "바이러스 검사 실패"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-29T04:34:13.395Z",
    "updatedAt": "2026-12-13T17:29:12.213+09:00",
    "verifiedAt": "2026-10-29T04:34:13.395Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-19T07:08:04.520+09:00"
  },
  {
    "id": "gh-0x80070643-mvtijrx4",
    "category": "보안/백신",
    "code": "0x80070643",
    "title": "Windows 보안 업데이트 및 환경 복구 실패 (KB5034441)",
    "title_en": "Windows Security Update and Recovery Environment Installation Failure (KB5034441)",
    "symptoms": "Windows 복구 파티션의 크기가 충분하지 않아 보안 관련 업데이트 설치 시 발생하는 오류로, 2024년 초부터 보고된 주요 보안 업데이트 설치 실패 문제입니다.",
    "symptoms_en": "Failure to install security updates due to insufficient storage space in the Windows Recovery Environment (WinRE) partition, a major issue reported since early 2024.",
    "script": "# Windows Update 0X80070643 Automated Repair Script\r\n# Target: Reset Windows Update Components & SoftwareDistribution Cache\r\n\r\nWrite-Host \"[1/5] Stopping Windows Update & BITS Services...\" -ForegroundColor Cyan\r\nStop-Service -Name \"wuauserv\" -Force -ErrorAction SilentlyContinue\r\nStop-Service -Name \"bits\" -Force -ErrorAction SilentlyContinue\r\nStop-Service -Name \"cryptsvc\" -Force -ErrorAction SilentlyContinue\r\n\r\nWrite-Host \"[2/5] Purging Update Cache Directories...\" -ForegroundColor Cyan\r\nRemove-Item -Path \"$env:SystemRoot\\SoftwareDistribution\\Download\\*\" -Recurse -Force -ErrorAction SilentlyContinue\r\nRemove-Item -Path \"$env:SystemRoot\\System32\\catroot2\\*\" -Recurse -Force -ErrorAction SilentlyContinue\r\n\r\nWrite-Host \"[3/5] Re-registering Update DLL Libraries...\" -ForegroundColor Cyan\r\nregsvr32.exe /s wuaueng.dll\r\nregsvr32.exe /s qmgr.dll\r\n\r\nWrite-Host \"[4/5] Restarting Core Update Services...\" -ForegroundColor Cyan\r\nStart-Service -Name \"cryptsvc\" -ErrorAction SilentlyContinue\r\nStart-Service -Name \"bits\" -ErrorAction SilentlyContinue\r\nStart-Service -Name \"wuauserv\" -ErrorAction SilentlyContinue\r\n\r\nWrite-Host \"[5/5] Triggering Windows Update Detection Cycle...\" -ForegroundColor Cyan\r\nusoclient StartScan\r\n\r\nWrite-Host \"[+] Windows Update repair complete. Retry updating now.\" -ForegroundColor Green",
    "manualSteps": [
      "명령 프롬프트를 관리자 권한으로 실행합니다.",
      "reagentc /info 명령어를 입력하여 복구 파티션 상태를 확인합니다.",
      "Microsoft 공식 가이드에 따라 WinRE 파티션 크기를 수동으로 조정합니다.",
      "업데이트를 다시 실행합니다."
    ],
    "manualSteps_en": [
      "Run Command Prompt as administrator.",
      "Execute 'reagentc /info' to check the recovery partition status.",
      "Follow the official Microsoft guide to manually resize the WinRE partition.",
      "Retry the Windows update."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/answers/questions/2189243/windows-server2022-kb5034439-0x80070643"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070643",
      "WinRE 파티션",
      "KB5034441 오류",
      "Security Update Failure",
      "WinRE partition resize"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-29T12:22:17.367Z",
    "updatedAt": "2026-12-12T17:44:31.045+09:00",
    "verifiedAt": "2026-10-29T12:22:17.367Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-19T07:08:04.520+09:00"
  },
  {
    "id": "gh-0x80073cf3-mvtijrx4",
    "category": "보안/백신",
    "code": "0x80073CF3",
    "title": "Windows 보안 앱 및 통합 패키지 설치/업데이트 충돌",
    "title_en": "Windows Security App and Package Installation/Update Conflict",
    "symptoms": "2024년 윈도우 보안 모듈 업데이트 과정에서 패키지 종속성 문제로 인해 보안 앱이 설치되거나 업데이트되지 않는 현상입니다.",
    "symptoms_en": "A conflict occurring during Windows security module updates where security apps fail to install or update due to package dependency issues identified in 2024.",
    "script": "Get-AppxPackage -AllUsers *Microsoft.SecHealthUI* | Reset-AppxPackage",
    "manualSteps": [
      "시작 메뉴에서 'Windows 보안'을 우클릭하고 '앱 설정'으로 이동합니다.",
      "해당 앱의 '초기화' 또는 '복구' 버튼을 클릭합니다.",
      "PowerShell을 관리자 권한으로 열고 해당 패키지를 재등록합니다.",
      "PC를 재부팅합니다."
    ],
    "manualSteps_en": [
      "Right-click 'Windows Security' in the Start menu and go to 'App settings'.",
      "Click the 'Reset' or 'Repair' button for the app.",
      "Open PowerShell as administrator and re-register the package.",
      "Restart the PC."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-antivirus-updates"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80073CF3",
      "보안 앱 오류",
      "Windows 보안 초기화",
      "Security App Reset",
      "Package Dependency Error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-29T12:22:17.367Z",
    "updatedAt": "2026-12-13T17:29:12.213+09:00",
    "verifiedAt": "2026-10-29T12:22:17.367Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-19T07:08:04.520+09:00"
  },
  {
    "id": "gh-video-tdr-failure--0x00000116--mvu47y43",
    "category": "디스플레이/그래픽",
    "code": "VIDEO_TDR_FAILURE (0x00000116)",
    "title": "디스플레이 드라이버 응답 중단 및 복구 실패 오류 (VIDEO_TDR_FAILURE 0x00000116)",
    "title_en": "Display Driver Timeout and Recovery Failure Error (VIDEO_TDR_FAILURE 0x00000116)",
    "symptoms": "Windows 10 및 Windows 11 시스템에서 고사양 게임 실행, 비디오 렌더링, 또는 누적 업데이트 직후 화면이 순간적으로 정지되거나 검은색으로 변하며 VIDEO_TDR_FAILURE(0x00000116) 블루스크린이 발생합니다. 이는 그래픽 카드 드라이버(nvlddmkm.sys, atikmpag.sys 등)가 지정된 시간 내에 처리 명령을 완료하지 못하여 Windows TDR(Timeout Detection and Recovery) 기능이 GPU를 복구하지 못했을 때 나타납니다.",
    "symptoms_en": "In Windows 10 and Windows 11 systems, high-load graphics tasks, video rendering, or recent cumulative updates can cause the display to freeze or go black, triggering a VIDEO_TDR_FAILURE (0x00000116) Blue Screen of Death. This occurs when the graphics driver (such as nvlddmkm.sys or atikmpag.sys) fails to respond within the designated Timeout Detection and Recovery (TDR) timeframe, preventing Windows from successfully resetting the GPU.",
    "script": "Get-CimInstance Win32_VideoController | Select-Object Name, DriverVersion, DriverDate, Status; Get-WinEvent -ListLog *System* | Get-WinEvent -FilterHashtable @{LogName='System'; ProviderName='Display'} -MaxEvents 5 -ErrorAction SilentlyContinue | Select-Object TimeCreated, Message",
    "manualSteps": [
      "'Win + Ctrl + Shift + B' 키 조합을 동시에 눌러 디스플레이 드라이버 그래픽 서브시스템을 즉시 재설정합니다.",
      "장치 관리자(devmgmt.msc)를 실행하고 '디스플레이 어댑터' 항목에서 해당 그래픽 카드를 마우스 우클릭하여 '드라이버 업데이트' 또는 '드라이버 롤백'을 수행합니다.",
      "DDU(Display Driver Uninstaller) 도구를 사용하여 안전 모드에서 기존 그래픽 드라이버를 완벽히 제거한 후 제조업체(NVIDIA/AMD/Intel) 공식 웹사이트에서 최신 WHQL 드라이버를 새로 설치합니다.",
      "레지스트리 편집기(regedit)를 실행하여 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers' 경로로 이동한 후 DWORD(32비트) 값 'TdrDelay'를 생성하고 데이터 값을 8(10진수)로 설정하여 TDR 응답 대기 시간을 연장합니다."
    ],
    "manualSteps_en": [
      "Press the key combination 'Win + Ctrl + Shift + B' to instantly restart and reset the display driver graphics subsystem.",
      "Open Device Manager (devmgmt.msc), navigate to 'Display adapters', right-click your graphics card, and select 'Update driver' or 'Roll back driver'.",
      "Use Display Driver Uninstaller (DDU) in Safe Mode to completely clean existing graphics drivers, then perform a fresh installation of the latest WHQL driver from official manufacturer websites (NVIDIA/AMD/Intel).",
      "Open Registry Editor (regedit), navigate to 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers', create a new DWORD (32-bit) value named 'TdrDelay', and set its value data to 8 (Decimal) to extend the TDR timeout threshold."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/windows-hardware/drivers/debugger/bug-check-0x116---video-tdr-failure"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "VIDEO_TDR_FAILURE",
      "0x00000116",
      "디스플레이 드라이버 오류",
      "nvlddmkm.sys BSOD",
      "Graphics Driver Timeout",
      "Windows 11 디스플레이 오류"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-29T22:28:57.075Z",
    "updatedAt": "2026-12-12T23:53:46.823+09:00",
    "verifiedAt": "2026-10-29T22:28:57.075Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-19T07:08:04.520+09:00"
  },
  {
    "id": "gh-video-scheduler-internal-error--0x00000119--mvu47y43",
    "category": "디스플레이/그래픽",
    "code": "VIDEO_SCHEDULER_INTERNAL_ERROR (0x00000119)",
    "title": "비디오 스케줄러 내부 시스템 오류 및 블루스크린 (VIDEO_SCHEDULER_INTERNAL_ERROR 0x00000119)",
    "title_en": "Video Scheduler Internal System Error and BSOD (VIDEO_SCHEDULER_INTERNAL_ERROR 0x00000119)",
    "symptoms": "Windows 11 23H2/24H2 또는 Windows 10 환경에서 다중 모니터 구성, 하드웨어 가속 일정 예약(HAGS) 활성화, 또는 DirectX/WDDM 시스템 업데이트 후 화면이 멈추면서 0x00000119 블루스크린 오류가 발생합니다. 이는 Windows 비디오 스케줄러가 그래픽 메모리 할당 및 GPU 작업 대기열을 관리하는 도중 동기화 실패나 치명적인 예외를 감지했을 때 발생합니다.",
    "symptoms_en": "In Windows 11 23H2/24H2 or Windows 10, using multi-monitor setups, enabling Hardware-Accelerated GPU Scheduling (HAGS), or applying DirectX/WDDM system updates can lead to screen freezes and a 0x00000119 BSOD error. This happens when the Windows video scheduler detects a fatal synchronization anomaly while managing display memory allocations and GPU command queues.",
    "script": "Get-ItemProperty -Path 'HKLM:\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers' -Name 'HwSchMode' -ErrorAction SilentlyContinue; Get-PnpDevice -Class 'Display' | Select-Object FriendlyName, Status, InstanceId",
    "manualSteps": [
      "Windows 설정 > 시스템 > 디스플레이 > 그래픽 설정으로 이동하여 '하드웨어 가속 GPU 일정 예약(HAGS)' 옵션을 '꺼짐'으로 변경하고 시스템을 재부팅합니다.",
      "관리자 권한으로 명령 프롬프트(CMD)를 실행하고 'sfc /scannow' 및 'DISM /Online /Cleanup-Image /RestoreHealth' 명령을 수행하여 손상된 비디오 스케줄러 시스템 파일을 복구합니다.",
      "NVIDIA 제어판 또는 AMD Software를 실행하여 전원 관리 모드를 '최고 성능 선호'로 변경하여 GPU 전력 절감 상태 진입 중 발생하는 스케줄링 오류를 방지합니다.",
      "Windows 업데이트 기록에서 최근 설치된 디스플레이 관련 업데이트나 누적 업데이트를 확인하고, 지속 발생 시 업데이트를 임시 롤백한 뒤 WDDM 규격을 정식 지원하는 최신 WHQL 그래픽 드라이버로 재설치합니다."
    ],
    "manualSteps_en": [
      "Go to Windows Settings > System > Display > Graphics Settings, turn off 'Hardware-Accelerated GPU Scheduling (HAGS)', and restart the computer.",
      "Open Command Prompt as Administrator and run 'sfc /scannow' followed by 'DISM /Online /Cleanup-Image /RestoreHealth' to repair corrupted video subsystem files.",
      "Open GPU Control Panel (NVIDIA Control Panel or AMD Software) and change Power Management Mode to 'Prefer maximum performance' to prevent scheduling faults during low-power states.",
      "Check Windows Update history for recent display-related or cumulative updates; if the issue persists, temporarily roll back the update and reinstall the latest WHQL driver with full WDDM compliance."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x119---video-scheduler-internal-error",
      "https://learn.microsoft.com/en-us/answers/questions/1852610/bsod-error-video-scheduler-internal-error"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "VIDEO_SCHEDULER_INTERNAL_ERROR",
      "0x00000119",
      "비디오 스케줄러 오류",
      "HAGS 블루스크린",
      "WDDM error",
      "Windows 11 그래픽 오류"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-29T22:28:57.075Z",
    "updatedAt": "2026-12-12T23:53:46.823+09:00",
    "verifiedAt": "2026-10-29T22:28:57.075Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-19T07:08:04.520+09:00"
  },
  {
    "id": "gh-code-10--status-device-power-failure--mvuh9k8w",
    "category": "오디오/사운드",
    "code": "Code 10 (STATUS_DEVICE_POWER_FAILURE)",
    "title": "Intel Smart Sound Technology(Intel SST) 오디오 드라이버 시작 불가 오류 (Code 10)",
    "title_en": "Intel Smart Sound Technology (Intel SST) Audio Driver Cannot Start (Code 10)",
    "symptoms": "Windows 11 23H2/24H2 또는 Windows 10 최신 업데이트 적용 후 스피커 및 마이크 장치를 인식하지 못합니다. 장치 관리자의 'Intel Smart Sound Technology (Intel SST) Audio Controller' 또는 'Intel SST OED' 항목에 노란색 느낌표 경고와 함께 '이 장치를 시작할 수 없습니다 (Code 10)' 오류가 표시됩니다.",
    "symptoms_en": "Audio output and microphone input fail after installing recent Windows 11 23H2/24H2 or Windows 10 updates. Device Manager displays a yellow exclamation triangle next to 'Intel Smart Sound Technology (Intel SST) Audio Controller' or 'Intel SST OED' with the error 'This device cannot start (Code 10)'.",
    "script": "Get-PnpDevice | Where-Object { $_.FriendlyName -like '*Intel*Smart Sound*' -or $_.FriendlyName -like '*High Definition Audio*' } | Select-Object FriendlyName, InstanceId, Status, Class; Get-PnpDevice -Class 'Media' | Disable-PnpDevice -Confirm:$false -ErrorAction SilentlyContinue; Get-PnpDevice -Class 'Media' | Enable-PnpDevice -Confirm:$false -ErrorAction SilentlyContinue; Write-Output 'Audio PnP devices rescanned and toggled.'",
    "manualSteps": [
      "시작 버튼을 우클릭하고 '장치 관리자'를 실행합니다.",
      "'시스템 장치' 및 '사운드, 비디오 및 게임 컨트롤러' 항목에서 'Intel(R) Smart Sound Technology' 드라이버를 찾습니다.",
      "드라이버 우클릭 후 '드라이버 업데이트' -> '내 컴퓨터에서 드라이버 찾아보기' -> '컴퓨터의 사용 가능한 드라이버 목록에서 직접 선택'을 클릭합니다.",
      "목록에서 표준 'High Definition Audio Controller' 드라이버를 선택하고 설치를 완료합니다.",
      "설치 완료 후 시스템을 재부팅하여 오디오 드라이버 충돌이 해결되었는지 확인합니다."
    ],
    "manualSteps_en": [
      "Right-click the Start menu and select 'Device Manager'.",
      "Expand 'System devices' and 'Sound, video and game controllers' to locate 'Intel(R) Smart Sound Technology'.",
      "Right-click the device and select 'Update driver' -> 'Browse my computer for drivers' -> 'Let me pick from a list of available drivers on my computer'.",
      "Select standard 'High Definition Audio Controller' from the list and finish installation.",
      "Reboot the system and check if the audio driver conflict is resolved."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/en-us/windows/hardware/drivers/update-drivers-through-device-manager-in-windows"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Intel SST Audio Controller",
      "Code 10 Sound Error",
      "Intel Smart Sound Technology 오류",
      "오디오 드라이버 코드 10",
      "소리 안남 드라이버 오류"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-30T04:34:07.424Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-10-30T04:34:07.424Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-17T22:17:52.647+09:00"
  },
  {
    "id": "gh-0x803f7001-mvuxnj5c",
    "category": "정품인증",
    "code": "0x803f7001",
    "title": "Windows 정품 인증을 수행할 수 없음: 라이선스 확인 실패",
    "title_en": "Windows Activation Error: License verification failed",
    "symptoms": "Windows 10/11 업데이트 후 하드웨어 변경 감지 또는 디지털 라이선스 연결 해제로 인해 '정품 인증을 받을 수 없음' 메시지가 표시되며 바탕 화면에 워터마크가 나타남.",
    "symptoms_en": "After a Windows update, the system reports 'Unable to activate Windows' due to hardware changes or broken digital license associations, often resulting in an activation watermark.",
    "script": "# Windows Licensing & Software Protection Service Diagnostic Script\r\n# Target: Clear License Cache & Restart Software Protection Service (sppsvc)\r\n\r\nWrite-Host \"[1/3] Restarting Software Protection Service...\" -ForegroundColor Cyan\r\nRestart-Service -Name \"sppsvc\" -Force -ErrorAction SilentlyContinue\r\n\r\nWrite-Host \"[2/3] Querying Current Licensing Status...\" -ForegroundColor Cyan\r\ncscript.exe //NoLogo \"$env:SystemRoot\\System32\\slmgr.vbs\" /dli\r\n\r\nWrite-Host \"[3/3] Re-arm License State...\" -ForegroundColor Cyan\r\ncscript.exe //NoLogo \"$env:SystemRoot\\System32\\slmgr.vbs\" /ato\r\n\r\nWrite-Host \"[+] Windows activation diagnostic complete.\" -ForegroundColor Green",
    "manualSteps": [
      "설정 > 시스템 > 정품 인증 메뉴로 이동합니다.",
      "문제 해결사(Troubleshoot) 단추를 클릭합니다.",
      "최근 하드웨어 변경 사항을 선택하고 연결된 Microsoft 계정으로 로그인합니다.",
      "장치 목록에서 현재 사용 중인 PC를 선택하고 정품 인증 버튼을 누릅니다."
    ],
    "manualSteps_en": [
      "Go to Settings > System > Activation.",
      "Click the 'Troubleshoot' button.",
      "Select 'I changed hardware on this device recently' and sign in with your linked Microsoft Account.",
      "Select your current PC from the device list and click Activate."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/licensing-and-activation/troubleshoot-activation-error-codes",
      "https://learn.microsoft.com/en-us/windows-server/get-started/activation-slmgr-vbs-options"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Windows 정품인증 오류",
      "0x803f7001 해결",
      "Windows Activation Error",
      "License Troubleshooting"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-30T12:12:53.040Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-10-30T12:12:53.040Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-17T22:17:52.647+09:00"
  },
  {
    "id": "gh-0x8007232b-mvuxnj5c",
    "category": "정품인증",
    "code": "0x8007232B",
    "title": "DNS 이름이 존재하지 않음: KMS 정품 인증 서버 연결 오류",
    "title_en": "DNS name does not exist: KMS activation server connection error",
    "symptoms": "기업용 볼륨 라이선스(Enterprise/Education) 환경에서 시스템 업데이트 또는 네트워크 변경 후 DNS 서버가 KMS 호스트를 찾지 못해 정품 인증이 차단됨.",
    "symptoms_en": "In Enterprise or Education environments, system updates or network changes cause the system to fail to locate the KMS host via DNS, blocking activation.",
    "script": "slmgr /skms kms.core.windows.net",
    "manualSteps": [
      "명령 프롬프트(CMD)를 관리자 권한으로 실행합니다.",
      "slmgr /ipk [제품키] 명령어를 입력하여 올바른 볼륨 라이선스 키를 다시 입력합니다.",
      "slmgr /ato 명령어를 입력하여 즉시 정품 인증을 시도합니다.",
      "네트워크 관리자에게 조직의 KMS 서버 주소를 확인하여 적용합니다."
    ],
    "manualSteps_en": [
      "Open Command Prompt as Administrator.",
      "Type 'slmgr /ipk [ProductKey]' to re-enter your valid Volume License key.",
      "Type 'slmgr /ato' to force activation.",
      "Contact your network administrator to verify and re-configure the organization's KMS server address."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-server/licensing-and-activation/activation-error-0x8007232b-dns-name-does-not-exist"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "KMS 정품인증 실패",
      "0x8007232B 해결",
      "Windows DNS Error",
      "KMS Activation Server"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-30T12:12:53.040Z",
    "updatedAt": "2026-12-12T23:57:09.715+09:00",
    "verifiedAt": "2026-10-30T12:12:53.040Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-19T07:08:04.520+09:00"
  },
  {
    "id": "gh-0x8007042c-mvvw3ejs",
    "category": "보안/백신",
    "code": "0x8007042c",
    "title": "Windows Defender 보안 센터 및 방화벽 서비스 시작 실패 오류 (0x8007042c) 해결 방법",
    "title_en": "Fix Windows Defender Security Center and Firewall Service Startup Failure (0x8007042c)",
    "symptoms": "Windows Defender 실시간 보호 또는 Windows 방화벽을 활성화하려 할 때 '종속성 서비스나 그룹이 시작될 수 없습니다(0x8007042c)' 오류 메시지가 발생하며 실행되지 않습니다. 최신 Windows 10/11 업데이트 이후 관련 보안 서비스(mpssvc, WinDefend)의 종속성 손상이나 타사 백신 프로그램 잔재로 인해 발생합니다.",
    "symptoms_en": "When attempting to enable Windows Defender Real-time Protection or Windows Firewall, error 0x8007042c occurs stating that the dependency service or group failed to start. This happens after recent Windows 10/11 updates due to corrupted security service dependencies or leftover third-party antivirus files.",
    "script": "Set-Service -Name BFE -StartupType Automatic; Start-Service -Name BFE -ErrorAction SilentlyContinue; Set-Service -Name mpssvc -StartupType Automatic; Start-Service -Name mpssvc -ErrorAction SilentlyContinue; Set-Service -Name WinDefend -StartupType Automatic; Start-Service -Name WinDefend -ErrorAction SilentlyContinue; Get-Service BFE, mpssvc, WinDefend",
    "manualSteps": [
      "키보드의 Windows 키 + R을 누르고 'services.msc'를 입력하여 서비스 관리자를 엽니다.",
      "'Base Filtering Engine (BFE)' 서비스를 찾아 마우스 오른쪽 버튼을 클릭하고 [속성]에서 시작 유형을 '자동'으로 변경한 후 [시작]을 클릭합니다.",
      "'Windows Defender Firewall (mpssvc)' 및 'Windows Defender Antivirus Service (WinDefend)' 서비스도 동일하게 '자동'으로 설정하고 시작합니다.",
      "기존에 설치되어 있던 타사 백신(AhnLab, Norton, McAfee 등)의 전용 삭제 툴을 다운로드하여 잔여 파일을 완전히 삭제합니다.",
      "명령 프롬프트를 관리자 권한으로 실행한 후 'sfc /scannow'를 실행하여 손상된 시스템 파일을 복구합니다."
    ],
    "manualSteps_en": [
      "Press Windows Key + R, type 'services.msc', and press Enter to open Services.",
      "Locate 'Base Filtering Engine (BFE)', right-click and select 'Properties', set Startup type to 'Automatic', and click 'Start'.",
      "Set 'Windows Defender Firewall (mpssvc)' and 'Windows Defender Antivirus Service (WinDefend)' to 'Automatic' and start them as well.",
      "Download and run official removal tools for any previously installed third-party antivirus programs to eliminate leftover files.",
      "Open Command Prompt as Administrator and run 'sfc /scannow' to repair corrupted system files."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/answers/questions/2722835/0x8007042c-0x90016-10"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x8007042c",
      "Windows Defender 서비스 시작 실패",
      "방화벽 오류 0x8007042c",
      "Windows Firewall Error 0x8007042c",
      "Security Center startup error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-31T04:17:00.520Z",
    "updatedAt": "2026-12-13T15:02:12.740+09:00",
    "verifiedAt": "2026-10-31T04:17:00.520Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-19T07:08:04.520+09:00"
  },
  {
    "id": "gh-0x80508002-mvvw3ejs",
    "category": "보안/백신",
    "code": "0x80508002",
    "title": "Windows Defender 악성코드 검사 및 위협 치료 실패 오류 (0x80508002) 해결 방법",
    "title_en": "Fix Windows Defender Threat Remediation and Scan Error (0x80508002)",
    "symptoms": "Windows Defender에서 검사 도중 악성코드를 탐지했으나 제거/격리 처리 과정에서 오류 코드 0x80508002가 표시되며 치료에 실패합니다. 최신 보안 인텔리전스 시그니처 파일의 손상이나 격리소(Quarantine) 폴더 권한 문제로 인해 발생합니다.",
    "symptoms_en": "Windows Defender identifies a security threat during scanning but fails during the remediation or removal phase with error code 0x80508002. This is caused by corrupted security intelligence definitions or permission issues in the quarantine folder after recent updates.",
    "script": "Start-Process -FilePath \"C:\\Program Files\\Windows Defender\\MpCmdRun.exe\" -ArgumentList \"-RemoveDefinitions -All\" -Wait -WindowStyle Hidden; Start-Process -FilePath \"C:\\Program Files\\Windows Defender\\MpCmdRun.exe\" -ArgumentList \"-SignatureUpdate\" -Wait -WindowStyle Hidden",
    "manualSteps": [
      "시작 메뉴에서 'Windows 보안'을 검색하여 실행한 뒤 [바이러스 및 위협 방지]로 이동합니다.",
      "[바이러스 및 위협 방지 업데이트] 섹션에서 '업데이트 확인'을 클릭하여 최신 보안 인텔리전스를 수동으로 다운로드합니다.",
      "명령 프롬프트를 관리자 권한으로 열고 '\"C:\\Program Files\\Windows Defender\\MpCmdRun.exe\" -RemoveDefinitions -All'을 입력하여 인텔리전스 캐시를 초기화합니다.",
      "이후 '\"C:\\Program Files\\Windows Defender\\MpCmdRun.exe\" -SignatureUpdate' 명령어로 엔진을 업데이트합니다.",
      "Windows 보안의 [검사 옵션]에서 'Windows Defender 오프라인 검사'를 선택하여 재부팅 후 안전 모드 환경에서 악성코드를 제거합니다."
    ],
    "manualSteps_en": [
      "Search for 'Windows Security' in the Start Menu and open it, then go to 'Virus & threat protection'.",
      "Under 'Virus & threat protection updates', click 'Check for updates' to manually download the latest definitions.",
      "Open Command Prompt as Administrator and run '\"C:\\Program Files\\Windows Defender\\MpCmdRun.exe\" -RemoveDefinitions -All' to clear definition cache.",
      "Run '\"C:\\Program Files\\Windows Defender\\MpCmdRun.exe\" -SignatureUpdate' to reload updated engine definitions.",
      "Go to 'Scan options' in Windows Security, select 'Microsoft Defender Offline scan', and restart to remove threats in a isolated environment."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-security-center-antivirus"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80508002",
      "Windows Defender 악성코드 치료 실패",
      "Defender error 0x80508002",
      "Defender remediation error",
      "바이러스 치료 실패 오류"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-31T04:17:00.520Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-10-31T04:17:00.520Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-20T08:55:34.236+09:00"
  },
  {
    "id": "gh-0x80073d05-mvwc4jhs",
    "category": "스토어/앱",
    "code": "0x80073D05",
    "title": "Microsoft Store 앱 설치 및 업데이트 중 오류 0x80073D05 (앱 데이터 삭제 실패) 해결 방법",
    "title_en": "How to Fix Microsoft Store App Update & Installation Error 0x80073D05 (Failed to Delete Application Data)",
    "symptoms": "Windows 10/11 환경에서 Microsoft Store 또는 Xbox 앱을 통해 앱을 업데이트하거나 재설치할 때 0x80073D05(ERROR_DELETING_EXISTING_APPLICATION_DATA_STORE_FAILED) 오류 메시지와 함께 작업이 중단됩니다. 이는 앱 데이터 캐시 폴더가 손상되었거나 기존 패키지 저장소 파일 삭제 권한이 차단되었을 때 발생합니다.",
    "symptoms_en": "Occurs when updating or reinstalling UWP apps (e.g., Xbox app, Gaming Services, Photos app) via Microsoft Store in Windows 10/11, displaying error 0x80073D05 (ERROR_DELETING_EXISTING_APPLICATION_DATA_STORE_FAILED). This is caused by corrupted application data cache directories or permission conflicts preventing Windows from removing old app data stores.",
    "script": "Get-AppxPackage -AllUsers *Microsoft.WindowsStore* | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\"}",
    "manualSteps": [
      "실행 창(Win + R)을 열고 'wsreset.exe'를 입력한 후 실행하여 Microsoft Store 캐시를 초기화합니다.",
      "설정 > 앱 > 설치된 앱에서 오류가 발생하는 앱(예: Microsoft Store)의 '고급 옵션'으로 이동한 뒤 '복구' 및 '초기화'를 실행합니다.",
      "파일 탐색기에서 '%localappdata%\\Packages\\Microsoft.WindowsStore_8wekyb3d8bbwe\\LocalCache' 경로로 이동하여 내부 모든 파일과 폴더를 삭제합니다.",
      "관리자 권한으로 PowerShell을 실행하고 제공된 재등록 스크립트를 실행한 후 시스템을 재부팅합니다."
    ],
    "manualSteps_en": [
      "Open the Run dialog (Win + R), type 'wsreset.exe', and press Enter to reset the Microsoft Store cache.",
      "Go to Settings > Apps > Installed apps, select 'Advanced options' for the affected app (e.g., Microsoft Store), and click 'Repair' followed by 'Reset'.",
      "Navigate to '%localappdata%\\Packages\\Microsoft.WindowsStore_8wekyb3d8bbwe\\LocalCache' in File Explorer and delete all contents inside.",
      "Open PowerShell as Administrator, execute the provided re-registration script, and restart your system."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80073D05",
      "Microsoft Store 오류 0x80073D05",
      "앱 설치 실패",
      "ERROR_DELETING_EXISTING_APPLICATION_DATA_STORE_FAILED",
      "스토어 앱 업데이트 오류"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-31T11:45:47.440Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-10-31T11:45:47.440Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-20T14:15:05.361+09:00"
  },
  {
    "id": "gh-0x80073cf6-mvwc4jht",
    "category": "스토어/앱",
    "code": "0x80073CF6",
    "title": "Microsoft Store 앱 등록 및 배포 실패 오류 0x80073CF6 해결 방법",
    "title_en": "How to Fix Microsoft Store App Registration and Deployment Error 0x80073CF6",
    "symptoms": "Windows 10/11에서 Microsoft Store 앱 설치 또는 업데이트 과정 중 '패키지를 등록할 수 없습니다 (0x80073CF6)' 오류가 발생합니다. AppX 배포 서비스(AppXSvc) 캐시 손상, 중복 앱 패키지 레지스트리 키 충돌, 또는 사용자 프로필 패키지 매니페스트 등록 오류로 인해 발생합니다.",
    "symptoms_en": "Occurs during UWP/MSIX package installation or update in Windows 10/11, throwing error 0x80073CF6 (ERROR_INSTALL_REGISTRATION_FAILURE). This failure is triggered by corrupted AppX Deployment Service (AppXSvc) caches, conflicting package registry keys, or broken manifest registration within user profiles.",
    "script": "Get-Service -Name AppXSvc | Restart-Service -Force; Get-AppXPackage -AllUsers | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\" -ErrorAction SilentlyContinue}",
    "manualSteps": [
      "Windows 서비스(services.msc)를 열고 'AppX Deployment Service (AppXSvc)' 서비스를 찾아 다시 시작합니다.",
      "설정 > 시스템 > 문제 해결 > 기타 문제 해결사 메뉴에서 'Windows 스토어 앱' 문제 해결사를 실행합니다.",
      "관리자 권한 PowerShell에서 다음 명령을 실행하여 임시 배포 캐시를 삭제합니다: Remove-Item -Path \"$env:LOCALAPPDATA\\Packages\\*\\AC\\Temp\\*\" -Recurse -Force -ErrorAction SilentlyContinue",
      "관리자 권한 PowerShell을 사용하여 UWP 앱 매니페스트를 전체 재등록한 후 PC를 다시 시작합니다."
    ],
    "manualSteps_en": [
      "Open Windows Services (services.msc), locate 'AppX Deployment Service (AppXSvc)', and restart the service.",
      "Go to Settings > System > Troubleshoot > Other troubleshooters and run the 'Windows Store Apps' troubleshooter.",
      "Open PowerShell as Administrator and run: Remove-Item -Path \"$env:LOCALAPPDATA\\Packages\\*\\AC\\Temp\\*\" -Recurse -Force -ErrorAction SilentlyContinue to clear temporary deployment cache.",
      "Re-register all default UWP package manifests using Administrator PowerShell and restart your PC."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/windows/win32/appxpkg/troubleshooting",
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80073CF6",
      "ERROR_INSTALL_REGISTRATION_FAILURE",
      "Microsoft Store 패키지 등록 실패",
      "AppXSvc 오류",
      "UWP App Registration Failure"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-31T11:45:47.440Z",
    "updatedAt": "2026-12-14T18:15:57.558+09:00",
    "verifiedAt": "2026-10-31T11:45:47.440Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "id": "gh-0x80072ee2-mvwn3lmr",
    "category": "네트워크",
    "code": "0x80072EE2",
    "title": "Windows 10/11 네트워크 연결 시간 초과 오류 (0x80072EE2) 해결 방법",
    "title_en": "How to Fix Windows 10/11 Network Connection Timeout Error (0x80072EE2)",
    "symptoms": "네트워크 서버 또는 Windows 업데이트 서버와 통신 중 응답 시간이 초과되어 발생합니다. 방화벽 설정, 프록시 미구성, MTU 크기 불일치 또는 잘못된 DNS 캐시로 인해 클라이언트가 적절한 시간 내에 패킷을 주고받지 못할 때 주로 표출됩니다.",
    "symptoms_en": "Occurs when a request to a network or update server times out. It typically happens when client packets are delayed or blocked due to restrictive firewall rules, proxy misconfigurations, incorrect MTU size, or corrupted DNS cache.",
    "script": "Clear-DnsClientCache\nReset-NetAdapterAdvancedProperty -Name \"*\" -DisplayName \"Large Send Offload*\" -ErrorAction SilentlyContinue\nnetsh int ip reset\nnetsh winsock reset\nWrite-Output \"Network stack and DNS cache reset completed. Please restart your PC.\"",
    "manualSteps": [
      "명령 프롬프트(관리자 권한)를 실행하여 ipconfig /flushdns 명령어로 DNS 캐시를 초기화합니다.",
      "Windows 보안 또는 타사 방화벽 소프트웨어에서 HTTP/HTTPS 통신용 포트(80, 443) 차단 여부를 확인합니다.",
      "네트워크 연결 속성에서 IPv4 프로토콜의 DNS 서버 주소를 Google Public DNS(8.8.8.8 및 8.8.4.4) 또는 Cloudflare DNS(1.1.1.1)로 변경합니다.",
      "설정 > 네트워크 및 인터넷 > 프록시 메뉴에서 '자동으로 설정 감지'를 활성화하고 수동 프록시 서버 사용을 해제합니다."
    ],
    "manualSteps_en": [
      "Open Command Prompt as Administrator and execute 'ipconfig /flushdns' to clear the DNS resolver cache.",
      "Check Windows Security or third-party firewall software to ensure HTTP/HTTPS traffic (ports 80 and 443) is not blocked.",
      "Change the IPv4 DNS server settings in Network Adapter properties to Google Public DNS (8.8.8.8 / 8.8.4.4) or Cloudflare DNS (1.1.1.1).",
      "Navigate to Settings > Network & internet > Proxy, turn on 'Automatically detect settings', and disable manual proxy server usage."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/winsock/windows-sockets-error-codes-2"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80072EE2",
      "네트워크 연결 시간 초과",
      "Windows 네트워크 오류",
      "Network Timeout Error",
      "DNS Flush",
      "Winsock Reset"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-31T16:52:59.331Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-10-31T16:52:59.331Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-20T14:15:05.361+09:00"
  },
  {
    "id": "gh-error-809-mvwn3lmr",
    "category": "네트워크",
    "code": "Error 809",
    "title": "Windows 10/11 L2TP/IPsec VPN 연결 실패 오류 809 해결 방법",
    "title_en": "How to Fix L2TP/IPsec VPN Connection Failed Error 809 in Windows 10/11",
    "symptoms": "클라이언트 및/또는 서버가 NAT(네트워크 주소 변환) 장치 뒤에 위치해 있을 때 L2TP/IPsec VPN 연결 시 발생합니다. IPsec SA(보안 연결) 협상이 NAT-T 지원 레지스트리 설정 누락 또는 방화벽 차단으로 인해 차단되어 연결 시도가 실패합니다.",
    "symptoms_en": "Occurs during L2TP/IPsec VPN connections when the client and/or server is located behind a NAT (Network Address Translation) device. The connection attempt fails because IPsec Security Association (SA) negotiations are blocked due to missing NAT-T registry key configurations or firewall blocks.",
    "script": "$regPath = \"HKLM:\\SYSTEM\\CurrentControlSet\\Services\\PolicyAgent\"\nif (-not (Test-Path $regPath)) { New-Item -Path $regPath -Force }\nSet-ItemProperty -Path $regPath -Name \"AssumeUDPEncapsulationContextOnSendRule\" -Value 2 -Type DWord\nSet-Service -Name \"PolicyAgent\" -StartupType Automatic\nRestart-Service -Name \"PolicyAgent\" -Force\nWrite-Output \"NAT-T registry value set to 2. Restart recommended.\"",
    "manualSteps": [
      "레지스트리 편집기(regedit)를 실행하고 HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Services\\PolicyAgent 경로로 이동합니다.",
      "DWORD(32비트) 값을 새 항목으로 생성한 후 이름을 AssumeUDPEncapsulationContextOnSendRule로 지정하고 값을 2로 변경합니다.",
      "서비스 관리자(services.msc)에서 'IPsec Policy Agent' 및 'IKE and AuthIP IPsec Keying Modules' 서비스의 시작 유형을 '자동'으로 변경하고 재시작합니다.",
      "공유기 및 방화벽 설정에서 UDP 포트 500, 4500, 1701이 허용되어 있는지 확인합니다."
    ],
    "manualSteps_en": [
      "Open Registry Editor (regedit) and navigate to HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Services\\PolicyAgent.",
      "Create a new DWORD (32-bit) Value named AssumeUDPEncapsulationContextOnSendRule and set its Value data to 2.",
      "Open Services (services.msc), locate 'IPsec Policy Agent' and 'IKE and AuthIP IPsec Keying Modules', set their Startup type to 'Automatic', and restart the services.",
      "Verify that UDP ports 500, 4500, and 1701 are forwarded and allowed through your router and firewall settings."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/configure-l2tp-ipsec-server-behind-nat-t-device"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Error 809",
      "L2TP VPN 오류",
      "AssumeUDPEncapsulationContextOnSendRule",
      "VPN NAT-T",
      "IPsec Policy Agent",
      "Windows VPN Connection Failed"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-31T16:52:59.331Z",
    "updatedAt": "2026-12-13T09:21:36.848Z",
    "verifiedAt": "2026-10-31T16:52:59.331Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0xc004f213-mvww0sue",
    "category": "정품인증",
    "code": "0xC004F213",
    "title": "Windows 10/11 정품 인증 오류 0xC004F213 (제품 키 미보유) 해결 방법",
    "title_en": "How to Fix Windows 10/11 Activation Error 0xC004F213 (No Product Key Found)",
    "symptoms": "메인보드 등 주요 하드웨어 교체 또는 Windows 클린 설치 후 정품 인증 설정 페이지에 '디바이스에서 제품 키를 찾지 못했습니다'라는 메시지와 함께 0xC004F213 오류가 발생합니다. BIOS/UEFI 내장 OEM 키를 찾지 못하거나 디지털 라이선스가 Microsoft 계정과 연동되어 있지 않을 때 주로 나타납니다.",
    "symptoms_en": "After a hardware change (such as a motherboard replacement) or a clean Windows installation, the Activation settings page displays error 0xC004F213 along with 'Windows reported that no product key was found on your device'. This occurs when the OS cannot locate an embedded OEM license key or when the digital license is not linked to your Microsoft account.",
    "script": "Write-Host \"[Windows Licensing Diagnostic]\" -ForegroundColor Cyan\nGet-CimInstance -ClassName SoftwareLicensingProduct | Where-Object { $_.PartialProductKey } | Select-Object Name, LicenseStatus, PartialProductKey | Format-Table -AutoSize\n$oemKey = (Get-CimInstance -ClassName SoftwareLicensingService).OA3xOriginalProductKey\nif ($oemKey) {\n    Write-Host \"Detected OEM Firmware Key: $oemKey\" -ForegroundColor Green\n} else {\n    Write-Host \"No embedded OEM Firmware Key found in UEFI/BIOS.\" -ForegroundColor Yellow\n}",
    "manualSteps": [
      "시작 > 설정 > 시스템 > 정품 인증으로 이동하여 '문제 해결(Troubleshoot)' 버튼을 클릭합니다.",
      "최근 메인보드나 시스템 부품을 교체한 경우 문제 해결사 화면에서 '최근에 이 디바이스의 하드웨어를 변경했습니다' 링크를 선택합니다.",
      "Microsoft 계정으로 로그인한 후 연결된 디바이스 목록에서 현재 사용 중인 PC를 선택하고 '지금 사용 중인 디바이스입니다'를 체크한 뒤 [정품 인증]을 진행합니다.",
      "UEFI BIOS에 OEM 키가 있는 경우 관리자 권한 명령 프롬프트에서 `wmic path softwarelicensingservice get OA3xOriginalProductKey` 명령으로 키를 확인하고 `slmgr.vbs /ipk <확인된 키>`로 직접 등록합니다."
    ],
    "manualSteps_en": [
      "Navigate to Start > Settings > System > Activation and click the 'Troubleshoot' button.",
      "If you recently replaced hardware like your motherboard, click the link 'I changed hardware on this device recently' in the troubleshooter window.",
      "Sign in with your Microsoft account, select your current PC from the linked device list, check 'This is the device I'm using right now', and click [Activate].",
      "If an OEM key is stored in your BIOS firmware, open Command Prompt as administrator, run `wmic path softwarelicensingservice get OA3xOriginalProductKey`, and apply it via `slmgr.vbs /ipk <ProductKey>`."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/licensing-and-activation/troubleshoot-activation-error-codes"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC004F213",
      "Windows 정품인증",
      "제품키를 찾을 수 없음",
      "No product key found",
      "메인보드 교체 정품인증"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-31T21:02:45.254Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-10-31T21:02:45.254Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-20T14:15:05.361+09:00"
  },
  {
    "id": "gh-0xc004c008-mvww0sue",
    "category": "정품인증",
    "code": "0xC004C008",
    "title": "Windows 10/11 정품 인증 오류 0xC004C008 (제품 키 사용 제한 초과) 해결 방법",
    "title_en": "How to Fix Windows 10/11 Activation Error 0xC004C008 (Product Key Exceeded Limit)",
    "symptoms": "Windows 제품 키를 지정된 허용 기기 수 이상으로 다른 PC에 입력했거나 라이선스 이전 횟수를 초과했을 때 정품 인증 서버에서 온라인 승인이 거부되며 0xC004C008 오류가 표시됩니다. 온라인 자동 인증 대신 전화 인증(slui 4) 절차를 통해 라이선스를 재인증해야 합니다.",
    "symptoms_en": "Error 0xC004C008 occurs when a product key has been used on more PCs than permitted by Microsoft Software License Terms, or transfer limits have been reached. Online activation fails, requiring telephone activation or releasing the key from the previous installation.",
    "script": "Write-Host \"[Windows License & Activation Check]\" -ForegroundColor Cyan\ncscript //nologo C:\\Windows\\System32\\slmgr.vbs /dli\nWrite-Host \"To unregister key from previous machine if accessible, run: slmgr.vbs /upk\" -ForegroundColor Yellow",
    "manualSteps": [
      "`Windows + R` 키를 눌러 실행 창을 열고 `slui.exe 4`를 입력한 후 Enter를 누릅니다.",
      "전화 정품 인증 마법사가 나타나면 국가/지역(대한민국)을 선택하고 화면에 안내된 수신자 부담 전화번호로 전화를 겁니다.",
      "자동 응답 시스템(ARS) 안내에 따라 화면에 표시된 9개 그룹의 설치 ID(Installation ID)를 입력합니다.",
      "ARS에서 발급해 주는 확인 ID(Confirmation ID)를 화면의 입력란에 입력한 후 [Windows 정품 인증]을 완료합니다.",
      "이전 PC를 여전히 사용할 수 있다면 관리자 명령 프롬프트에서 `slmgr.vbs /upk` 명령어로 제품 키 등록을 해제하여 사용 횟수를 정리합니다."
    ],
    "manualSteps_en": [
      "Press `Windows + R`, type `slui.exe 4`, and press Enter to launch the phone activation wizard.",
      "Select your country or region and call the toll-free phone number shown on the screen.",
      "Follow the automated phone system instructions to provide your 9-group Installation ID.",
      "Enter the Confirmation ID provided by the automated system into the wizard fields and click [Activate Windows].",
      "If the previous PC is still operational, open Command Prompt as administrator and run `slmgr.vbs /upk` to uninstall the product key."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-server/licensing-and-activation/activation-error-0xc004c008-product-key-not-used"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC004C008",
      "slui 4",
      "Windows 전화 정품인증",
      "제품 키 사용 제한 초과",
      "Product key limit exceeded"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-31T21:02:45.254Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-10-31T21:02:45.254Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-20T14:15:05.361+09:00"
  },
  {
    "id": "gh-0x00000139-mvxc9125",
    "category": "시스템/블루스크린",
    "code": "0x00000139",
    "title": "Windows 10/11 KERNEL_SECURITY_CHECK_FAILURE (0x00000139) 블루스크린 오류 해결 방법",
    "title_en": "How to Fix KERNEL_SECURITY_CHECK_FAILURE (0x00000139) Blue Screen Error in Windows 10/11",
    "symptoms": "Windows 10/11 최신 업데이트 후 커널 데이터 구조 손상 또는 구형 드라이버 충돌로 인해 시스템이 갑자기 중단되고 KERNEL_SECURITY_CHECK_FAILURE (0x00000139) 블루스크린이 발생합니다.",
    "symptoms_en": "The system unexpectedly crashes with a KERNEL_SECURITY_CHECK_FAILURE (0x00000139) stop code following Windows 10/11 updates, usually caused by driver memory corruption or damaged system integrity.",
    "script": "Write-Host \"Checking and Repairing System File Integrity...\" -ForegroundColor Cyan\r\nsfc /scannow\r\ndism /online /cleanup-image /restorehealth",
    "manualSteps": [
      "관리자 권한으로 명령 프롬프트(CMD)를 실행한 뒤 'sfc /scannow' 명령어를 입력하여 무결성 검사를 진행합니다.",
      "DISM 도구('dism /online /cleanup-image /restorehealth')를 실행하여 Windows 커널 이미지 데이터베이스를 복구합니다.",
      "장치 관리자에서 그래픽, 네트워크 및 주요 시스템 드라이버를 최신 버전으로 업데이트하거나 최근 설치한 드라이버를 롤백합니다.",
      "Windows 메모리 진단 도구('mdsched.exe')를 실행하여 물리적 RAM 모듈 이상 여부를 테스트합니다."
    ],
    "manualSteps_en": [
      "Open Command Prompt as Administrator and run 'sfc /scannow' to verify and fix system file integrity.",
      "Execute DISM command ('dism /online /cleanup-image /restorehealth') to repair the Windows component store image.",
      "Update graphic, network, and chipset drivers via Device Manager, or roll back recently updated drivers.",
      "Run the Windows Memory Diagnostic tool ('mdsched.exe') to test physical RAM for hardware memory faults."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/windows-hardware/drivers/debugger/bug-check-0x139--kernel-security-check-failure"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x00000139",
      "KERNEL_SECURITY_CHECK_FAILURE",
      "블루스크린 해결",
      "Windows 11 BSOD",
      "커널 보안 검사 실패",
      "Blue Screen Fix"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-01T04:37:03.004Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-01T04:37:03.004Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-20T14:15:05.361+09:00"
  },
  {
    "id": "gh-0x000000e6-mvxc9125",
    "category": "시스템/블루스크린",
    "code": "0x000000E6",
    "title": "Windows 10/11 DRIVER_VERIFIER_DMA_VIOLATION (0x000000E6) 블루스크린 오류 해결 방법",
    "title_en": "How to Fix DRIVER_VERIFIER_DMA_VIOLATION (0x000000E6) Blue Screen Error in Windows 10/11",
    "symptoms": "Windows Kernel DMA Protection(직접 메모리 액세스 보호) 활성화 상태에서 PCIe, NVMe SSD 또는 썬더볼트 드라이버의 결함으로 인해 시스템이 재부팅되며 DRIVER_VERIFIER_DMA_VIOLATION (0x000000E6) 블루스크린이 발생합니다.",
    "symptoms_en": "The system encounters a DRIVER_VERIFIER_DMA_VIOLATION (0x000000E6) BSOD when Kernel DMA Protection blocks illegal direct memory access operations caused by outdated PCIe, NVMe, or Thunderbolt drivers.",
    "script": "Write-Host \"Resetting Driver Verifier settings...\" -ForegroundColor Cyan\r\nverifier /reset\r\nGet-PnpDevice -Class \"System\" | Where-Object {$_.Status -ne \"OK\"}",
    "manualSteps": [
      "안전 모드로 부팅한 후 명령 프롬프트에서 'verifier /reset'을 실행하여 드라이버 검증 도구 설정을 리셋합니다.",
      "메인보드 제조업체 웹사이트를 방문하여 최신 BIOS/UEFI 업데이트 및 Chipset, Thunderbolt 드라이버를 설치합니다.",
      "장치 관리자에서 NVMe SSD 컨트롤러 및 PCIe 버스 드라이버를 최신 버전으로 업데이트합니다.",
      "오류가 지속될 경우 BIOS 설정 진입 후 'Kernel DMA Protection' 또는 'Virtualization Technology (VT-d)' 옵션을 점검 및 재설정합니다."
    ],
    "manualSteps_en": [
      "Boot into Safe Mode, open Command Prompt, and run 'verifier /reset' to disable Driver Verifier flags.",
      "Visit your motherboard manufacturer's website to update to the latest BIOS/UEFI firmware and chipset/Thunderbolt drivers.",
      "Update NVMe SSD controller drivers and PCIe bridge drivers in Device Manager.",
      "If the issue persists, enter BIOS setup to review and reconfigure 'Kernel DMA Protection' or 'VT-d' virtualization settings."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0xe6--driver-verifier-dma-violation"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x000000E6",
      "DRIVER_VERIFIER_DMA_VIOLATION",
      "Kernel DMA Protection",
      "블루스크린 0xE6",
      "NVMe 블루스크린",
      "DMA Violation Fix"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-01T04:37:03.004Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-01T04:37:03.004Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-20T14:15:05.361+09:00"
  },
  {
    "id": "gh-0x800704cf-mvxtobzs",
    "category": "네트워크",
    "code": "0x800704cf",
    "title": "Windows 10/11 네트워크 연결 오류 0x800704cf (네트워크 위치에 도달할 수 없음) 해결 방법",
    "title_en": "How to Fix Windows 10/11 Network Error 0x800704cf (The Network Location Cannot Be Reached)",
    "symptoms": "Windows 10/11 최신 누적 업데이트 적용 후 Microsoft 계정 로그인, 공유 드라이브 접근 또는 네트워크 리소스 연결 시 '오류 0x800704cf: 네트워크 위치에 도달할 수 없습니다' 메시지가 표시되며 통신이 중단되는 현상입니다. 어댑터 속성의 Microsoft 네트워크 용 클라이언트 비활성화, IP 스택 동기화 오류 또는 어댑터 바인딩 문제로 발생합니다.",
    "symptoms_en": "After installing recent cumulative updates on Windows 10/11, signing in to Microsoft accounts, accessing network drives, or connecting to local network resources fails with error code 0x800704cf ('The network location cannot be reached'). This typically occurs due to disabled Microsoft Network client components, IP stack desynchronization, or adapter binding failures.",
    "script": "# 네트워크 어댑터 바인딩 및 TCP/IP 스택 초기화\nWrite-Host '네트워크 스택 재설정 작업을 시작합니다...' -ForegroundColor Green\nnetsh winsock reset\nnetsh int ip reset\nipconfig /release\nipconfig /renew\nipconfig /flushdns\nWrite-Host '네트워크 초기화가 완료되었습니다. 시스템을 재부팅하세요.' -ForegroundColor Yellow",
    "manualSteps": [
      "[Windows 키 + R]을 누르고 ncpa.cpl을 입력하여 네트워크 연결 창을 열어줍니다.",
      "사용 중인 네트워크 어댑터(Wi-Fi 또는 이더넷)를 마우스 우클릭한 후 [속성]을 클릭합니다.",
      "[Microsoft 네트워크용 클라이언트 (Client for Microsoft Networks)] 항목에 체크가 누락되어 있다면 체크 후 [확인]을 눌러 적용합니다.",
      "장치 관리자(devmgmt.msc)를 실행하고 [네트워크 어댑터] 항목 아래의 어댑터를 마우스 우클릭하여 [디바이스 제거]를 진행한 뒤 PC를 재부팅하여 드라이버를 재로드합니다.",
      "[설정] > [네트워크 및 인터넷] > [고급 네트워크 설정] > [네트워크 재설정]을 실행하여 전체 어댑터 구성을 기본값으로 복구합니다."
    ],
    "manualSteps_en": [
      "Press [Windows Key + R], type ncpa.cpl, and press Enter to open Network Connections.",
      "Right-click your active network adapter (Wi-Fi or Ethernet) and select Properties.",
      "Ensure 'Client for Microsoft Networks' is checked. If unchecked, check it and click OK.",
      "Open Device Manager (devmgmt.msc), expand 'Network adapters', right-click your network device, select 'Uninstall device', and restart the PC to reinstall.",
      "Go to Settings > Network & internet > Advanced network settings > Network reset, and click 'Reset now' to restore all default settings."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--1000-1299-"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x800704cf",
      "네트워크 위치에 도달할 수 없습니다",
      "The network location cannot be reached",
      "Windows 11 네트워크 오류",
      "Winsock reset",
      "TCP IP 스택 초기화"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-01T12:44:50.488Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-01T12:44:50.488Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-20T14:15:05.361+09:00"
  },
  {
    "id": "gh-0x80072ee7-mvxtobzs",
    "category": "네트워크",
    "code": "0x80072EE7",
    "title": "Windows 10/11 DNS 이름 확인 실패 및 네트워크 업데이트 오류 0x80072EE7 해결 방법",
    "title_en": "How to Fix Windows 10/11 DNS Resolution & Network Update Error 0x80072EE7",
    "symptoms": "Windows 10/11 환경에서 인터넷 웹 페이지 접속, Windows 업데이트 진행 또는 Microsoft Store 이용 중 'ERROR_INTERNET_NAME_NOT_RESOLVED (0x80072EE7)' 오류가 발생하면서 서버 이름을 확인하지 못하는 현상입니다. DNS 캐시 오염, 손상된 HOSTS 파일, 또는 최근 업데이트 후 WinHTTP 프록시 설정 비정상 작동으로 인해 발생합니다.",
    "symptoms_en": "When browsing the web, running Windows Update, or accessing the Microsoft Store on Windows 10/11, error 0x80072EE7 (ERROR_INTERNET_NAME_NOT_RESOLVED) prevents the system from resolving domain names. This issue is caused by corrupted DNS cache entries, damaged HOSTS file entries, or misconfigured WinHTTP proxy settings following recent updates.",
    "script": "# DNS 캐시 플러시 및 네트워크 프록시 초기화\nWrite-Host 'DNS 캐시 클리어 및 프록시 초기화를 수행합니다...' -ForegroundColor Green\nClear-DnsClientCache\nipconfig /flushdns\nnetsh winhttp reset proxy\nGet-NetAdapter | Where-Object {$_.Status -eq 'Up'} | ForEach-Object {\n    Set-DnsClientServerAddress -InterfaceIndex $_.ifIndex -ResetServerAddresses\n}\nWrite-Host 'DNS 및 프록시 설정 초기화 완료.' -ForegroundColor Yellow",
    "manualSteps": [
      "[Windows 키 + R]을 누르고 ncpa.cpl을 입력하여 네트워크 연결로 이동한 뒤 사용 중인 어댑터 [속성]을 열어줍니다.",
      "[인터넷 프로토콜 버전 4(TCP/IPv4)]를 선택하고 [속성]을 클릭한 후, '다음 DNS 서버 주소 사용'을 선택해 기본 DNS를 8.8.8.8, 보조 DNS를 8.8.4.4로 지정합니다.",
      "파일 탐색기를 열어 C:\\Windows\\System32\\drivers\\etc 경로의 hosts 파일을 관리자 권한 메모장으로 열어 비정상적인 리다이렉션 항목을 제거합니다.",
      "명령 프롬프트를 관리자 권한으로 실행한 후 'netsh winhttp reset proxy'를 입력하여 WinHTTP 프록시 설정을 초기화합니다.",
      "시스템을 다시 시작한 후 네트워크 접속 및 인터넷 연결 상태를 재검증합니다."
    ],
    "manualSteps_en": [
      "Press [Windows Key + R], type ncpa.cpl, press Enter, and open Properties for your active network adapter.",
      "Select 'Internet Protocol Version 4 (TCP/IPv4)', click Properties, choose 'Use the following DNS server addresses', and enter Preferred DNS: 8.8.8.8 and Alternate DNS: 8.8.4.4.",
      "Open C:\\Windows\\System32\\drivers\\etc in File Explorer, open the 'hosts' file with Notepad as Administrator, and clean up invalid DNS entries.",
      "Open Command Prompt as Administrator and run 'netsh winhttp reset proxy' to reset proxy configurations.",
      "Restart your computer and verify network connectivity and system updates."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-server/active-directory/workplace-join-fail-error-0x80072ee7"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80072EE7",
      "ERROR_INTERNET_NAME_NOT_RESOLVED",
      "DNS 서버 응답 없음",
      "Hosts 파일 초기화",
      "Windows 11 DNS 오류",
      "WinHTTP reset proxy"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-01T12:44:50.488Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-01T12:44:50.488Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-20T14:15:05.361+09:00"
  },
  {
    "id": "gh-code-43-mvycy9iz",
    "category": "디스플레이/그래픽",
    "code": "Code 43",
    "title": "Windows 10/11 그래픽 드라이버 충돌 및 장치 작동 중단 오류 (코드 43)",
    "title_en": "Windows 10/11 Graphics Driver Conflict and Device Stop Error (Code 43)",
    "symptoms": "Windows 10/11 누적 업데이트 또는 드라이버 자동 업데이트 이후 장치 관리자의 디스플레이 어댑터에서 'Windows가 장치에서 문제를 보고했기 때문에 이 장치를 중지했습니다. (코드 43)' 오류가 발생하며 외장 GPU 가속, 다중 모니터 출력 및 고해상도 설정이 무력화되는 현상입니다.",
    "symptoms_en": "After recent Windows 10/11 cumulative updates or GPU driver auto-updates, Device Manager shows 'Windows has stopped this device because it has reported problems. (Code 43)' under Display Adapters, causing external GPU acceleration, multi-monitor display, and high-resolution options to fail.",
    "script": "Get-PnpDevice -Class Display | Where-Object { $_.Status -ne 'OK' } | Select-Object Name, InstanceId, Status, ErrorCode",
    "manualSteps": [
      "장치 관리자를 실행하고 '디스플레이 어댑터'에서 오류가 발생한 그래픽 카드를 우클릭한 후 '장치 사용 안 함'을 선택한 뒤 다시 '장치 사용'으로 전환합니다.",
      "DDU(Display Driver Uninstaller) 프로그램 또는 전용 삭제 툴을 사용하여 기존 디스플레이 드라이버를 안전 모드에서 완전히 제거합니다.",
      "GPU 제조사(NVIDIA, AMD, Intel) 공식 웹사이트에서 사용 중인 OS 버전에 맞는 최신 WHQL 인증 드라이버를 다운로드하여 새로 설치합니다.",
      "로컬 그룹 정책 편집기(gpedit.msc) 또는 설정에서 특정 디스플레이 드라이버가 Windows 업데이트에 의해 자동 덮어쓰기되지 않도록 방지 옵션을 구성합니다."
    ],
    "manualSteps_en": [
      "Open Device Manager, right-click the problematic graphics adapter under 'Display adapters', select 'Disable device', and then select 'Enable device' again.",
      "Completely remove existing graphics drivers in Safe Mode using Display Driver Uninstaller (DDU) or official cleanup utilities.",
      "Download and clean-install the latest WHQL-certified driver matching your OS version directly from the GPU manufacturer (NVIDIA, AMD, Intel).",
      "Configure Local Group Policy (gpedit.msc) or Settings to prevent Windows Update from automatically overwriting custom graphics drivers."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/install/cm-prob-failed-post-start"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "코드 43",
      "Code 43",
      "디스플레이 드라이버 오류",
      "그래픽 카드 중지",
      "Graphics Device Stopped",
      "GPU Driver Code 43"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-01T21:44:26.554Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-01T21:44:26.554Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-20T14:15:05.361+09:00"
  },
  {
    "id": "gh-0x0000003b-mvycy9iz",
    "category": "디스플레이/그래픽",
    "code": "0x0000003B",
    "title": "DirectX 그래픽 커널 오류로 인한 SYSTEM_SERVICE_EXCEPTION 블루스크린 (0x0000003B)",
    "title_en": "SYSTEM_SERVICE_EXCEPTION (0x0000003B) BSOD Caused by DirectX Graphics Kernel (dxgkrnl.sys)",
    "symptoms": "Windows 11/10 최신 환경에서 하드웨어 가속 앱 실행, HDR 모드 전환, 또는 게임 중 DirectX 커널 드라이버(dxgkrnl.sys)와 그래픽 드라이버 모듈 간 충돌로 인해 SYSTEM_SERVICE_EXCEPTION (0x0000003B) 블루스크린이 발생하고 시스템이 멈추거나 재부팅되는 현상입니다.",
    "symptoms_en": "In recent Windows 11/10 environments, when launching hardware-accelerated apps, toggling HDR, or playing games, driver call conflicts between the DirectX kernel (dxgkrnl.sys) and graphics drivers trigger a SYSTEM_SERVICE_EXCEPTION (0x0000003B) BSOD crash and system reboot.",
    "script": "Get-WinEvent -FilterHashtable @{LogName='System'; ProviderName='Microsoft-Windows-WER-SystemErrorReporting'} -MaxEvents 10 | Where-Object { $_.Message -match '0x0000003b' } | Select-Object TimeCreated, Message",
    "manualSteps": [
      "설정 > 시스템 > 디스플레이 > 그래픽 설정으로 이동하여 '하드웨어 가속 GPU 일정 관리(HAGS)' 항목을 끔(Off)으로 설정한 후 PC를 재부팅합니다.",
      "관리자 권한 프롬프트에서 'sfc /scannow' 및 'DISM /Online /Cleanup-Image /RestoreHealth' 명령을 실행하여 손상된 dxgkrnl.sys 등 그래픽 시스템 파일을 복구합니다.",
      "DirectX 최종 사용자 런타임 및 최신 Windows 누적 업데이트를 설치하여 그래픽 하위 시스템 코드를 최신 상태로 유지합니다.",
      "NVIDIA 제어판 또는 AMD Software에서 전력 관리 모드를 '최고 성능 선호'로 변경하고, 디스플레이 주사율 및 G-Sync/FreeSync 설정을 다시 맞춥니다."
    ],
    "manualSteps_en": [
      "Navigate to Settings > System > Display > Graphics settings, turn off 'Hardware-accelerated GPU scheduling (HAGS)', and restart the PC.",
      "Run 'sfc /scannow' and 'DISM /Online /Cleanup-Image /RestoreHealth' in an elevated command prompt to repair corrupted system files such as dxgkrnl.sys.",
      "Install the DirectX End-User Runtimes and the latest Windows cumulative updates to keep the graphics subsystem updated.",
      "In NVIDIA Control Panel or AMD Software, set Power Management Mode to 'Prefer maximum performance' and reconfigure refresh rate and G-Sync/FreeSync settings."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x3b--system-service-exception"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x0000003B",
      "SYSTEM_SERVICE_EXCEPTION",
      "dxgkrnl.sys 블루스크린",
      "DirectX 커널 오류",
      "HAGS 블루스크린",
      "Graphics BSOD 0x3B"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-01T21:44:26.554Z",
    "updatedAt": "2026-12-13T09:21:36.848Z",
    "verifiedAt": "2026-11-01T21:44:26.554Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0xc004c003-mvyrrrow",
    "category": "정품인증",
    "code": "0xC004C003",
    "title": "Windows 10/11 정품 인증 오류 0xC004C003 (유효하지 않은 제품 키)",
    "title_en": "Windows 10/11 Activation Error 0xC004C003 (Invalid Product Key)",
    "symptoms": "Windows 10 및 Windows 11 최신 기능 업데이트 후 또는 메인보드 등 주요 하드웨어 교체 시 정품 인증 상태가 취소되며 0xC004C003 오류가 발생하는 현상입니다. Microsoft 정품 인증 서버에서 입력된 제품 키가 차단되었거나 유효하지 않은 라이선스로 판정될 때 나타납니다.",
    "symptoms_en": "Occurs when Windows 10/11 activation fails after major feature updates or hardware replacements, displaying error code 0xC004C003 due to an invalid or blocked product key on Microsoft activation servers.",
    "script": "Get-CimInstance -ClassName SoftwareLicensingProduct -Filter \"PartialProductKey IS NOT NULL\" | Select-Object Name, ApplicationId, LicenseStatus, PartialProductKey",
    "manualSteps": [
      "설정 > 시스템 > 정품 인증으로 이동하여 '문제 해결(Troubleshoot)' 옵션을 실행합니다.",
      "메인보드 등 주요 하드웨어를 교체한 경우 문제 해결 도구에서 '최근에 이 장치의 하드웨어를 변경했습니다'를 선택하고 기존 Microsoft 계정으로 로그인합니다.",
      "명령 프롬프트(관리자)를 열고 'cscript C:\\Windows\\System32\\slmgr.vbs /dlv' 명령을 실행하여 상세 라이선스 상태를 확인합니다.",
      "올바른 정품 키를 재입력하기 위해 'cscript C:\\Windows\\System32\\slmgr.vbs /ipk <제품키>' 입력 후 'cscript C:\\Windows\\System32\\slmgr.vbs /ato'를 실행하여 온라인 인증을 완료합니다."
    ],
    "manualSteps_en": [
      "Navigate to Settings > System > Activation and run the 'Troubleshoot' tool.",
      "If you replaced major hardware, select 'I changed hardware on this device recently' in the troubleshooter and sign in with your Microsoft account.",
      "Open Command Prompt as Administrator and run 'cscript C:\\Windows\\System32\\slmgr.vbs /dlv' to check detailed licensing status.",
      "Re-register your valid key by running 'cscript C:\\Windows\\System32\\slmgr.vbs /ipk <ProductKey>' followed by 'cscript C:\\Windows\\System32\\slmgr.vbs /ato' to force activation."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-server/licensing-and-activation/activation-error-0xc004c003-product-key-blocked"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC004C003",
      "Windows 정품 인증 오류",
      "제품 키 유효성 오류",
      "Activation Error 0xC004C003",
      "Windows 11 activation failure"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-02T04:39:17.743Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-02T04:39:17.743Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-20T14:15:05.361+09:00"
  },
  {
    "id": "gh-0x803fa067-mvyrrrow",
    "category": "정품인증",
    "code": "0x803FA067",
    "title": "Windows 10/11 에디션 업그레이드 및 정품 인증 오류 0x803FA067",
    "title_en": "Windows 10/11 Edition Upgrade and Activation Error 0x803FA067",
    "symptoms": "Windows 10/11 Home 에디션에서 Pro 에디션으로 업그레이드를 시도하거나 디지털 라이선스를 적용할 때, Microsoft 정품 인증 서버의 자격 증명 검증 실패로 인해 0x803FA067 오류 메시지가 출력되며 에디션 전환이 중단되는 현상입니다.",
    "symptoms_en": "Occurs when attempting to upgrade Windows 10/11 Home to Pro edition using a product key or digital entitlement, failing with error code 0x803FA067 due to activation server validation issues.",
    "script": "Get-CimInstance -ClassName SoftwareLicensingService | Select-Object OA3xOriginalProductKey, KeyManagementServiceMachine",
    "manualSteps": [
      "PC의 네트워크 연결(Wi-Fi 또는 이더넷 랜선)을 일시적으로 해제합니다.",
      "'설정 > 시스템 > 정품 인증'으로 이동하여 '제품 키 변경'을 클릭하고 범용 업그레이드 키(VK7JG-NPHTM-C97JM-9MPGT-3V66T)를 입력하여 오프라인 에디션 업그레이드를 진행합니다.",
      "시스템 재부팅 후 Pro 에디션으로 전환되면 인터넷 네트워크를 다시 연결합니다.",
      "'설정 > 시스템 > 정품 인증'에서 보유 중인 정품 Windows Pro 제품 키를 입력하거나 명령 프롬프트(관리자)에서 'cscript C:\\Windows\\System32\\slmgr.vbs /ato'를 실행하여 디지털 인증을 완료합니다."
    ],
    "manualSteps_en": [
      "Temporarily disconnect your PC from the network (disable Wi-Fi or unplug the Ethernet cable).",
      "Go to Settings > System > Activation, click 'Change product key', and enter the generic upgrade key (VK7JG-NPHTM-C97JM-9MPGT-3V66T) to perform an offline upgrade.",
      "After the system restarts and upgrades to Pro edition, reconnect to the internet.",
      "Navigate to Settings > System > Activation and enter your legitimate Windows Pro product key, or run 'cscript C:\\Windows\\System32\\slmgr.vbs /ato' in Administrator Command Prompt to complete activation."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/answers/questions/2820139/0x803fa067"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x803FA067",
      "Home to Pro 업그레이드 오류",
      "Windows 11 Pro 정품 인증",
      "Activation Error 0x803FA067",
      "Windows Pro Upgrade failure"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-02T04:39:17.743Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-02T04:39:17.743Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0x800f0922-mvzdns80",
    "category": "업데이트",
    "code": "0x800f0922",
    "title": "Windows 10/11 누적 업데이트 설치 실패 및 롤백 오류 (0x800f0922)",
    "title_en": "Windows 10/11 Cumulative Update Failure and Rollback Error (0x800f0922)",
    "symptoms": "최신 Windows 10 및 11 누적 업데이트 진행 중 설치가 96%~99% 단계에서 중단되고 \"계획대로 진행되지 않았습니다\" 메시지와 함께 업데이트가 취소되며 롤백됩니다. 주로 시스템 예약 파티션(SRP) 공간 부족, VPN/네트워크 간섭, 또는 .NET Framework 관련 구성 요소 충돌로 인해 발생합니다.",
    "symptoms_en": "During recent Windows 10 and 11 cumulative update installations, the process reaches 96%-99% and rolls back with the message \"Something didn't go as planned\". This error is typically caused by insufficient System Reserved Partition (SRP) space, active VPN/network interference, or conflicts with .NET Framework components.",
    "script": "Stop-Service -Name wuauserv -Force -ErrorAction SilentlyContinue\nStop-Service -Name cryptsvc -Force -ErrorAction SilentlyContinue\nStop-Service -Name bits -Force -ErrorAction SilentlyContinue\nRename-Item -Path \"C:\\Windows\\SoftwareDistribution\" -NewName \"SoftwareDistribution.bak\" -Force -ErrorAction SilentlyContinue\nStart-Service -Name wuauserv\nStart-Service -Name cryptsvc\nStart-Service -Name bits\nWrite-Host \"Windows Update cache safely reset.\"",
    "manualSteps": [
      "설정 > 시스템 > 문제 해결 > 기타 문제 해결사에서 'Windows 업데이트' 문제 해결사를 실행합니다.",
      "활성화된 VPN 연결 및 제3자 백신 프로그램의 실시간 감시를 임시 비활성화합니다.",
      "제어판 > 프로그램 및 기능 > Windows 기능 켜기/끄기에서 .NET Framework 3.5 및 4.8 항목이 정상 활성화되어 있는지 확인합니다.",
      "관리자 권한 PowerShell에서 `dism /online /cleanup-image /restorehealth` 명령을 실행하여 시스템 이미지를 복구합니다.",
      "Microsoft Update 카탈로그 웹사이트에서 실패한 KB 패치를 직접 검색하여 수동 다운로드 후 설치합니다."
    ],
    "manualSteps_en": [
      "Run the Windows Update Troubleshooter via Settings > System > Troubleshoot > Other troubleshooters.",
      "Temporarily disable active VPN connections and third-party antivirus real-time protection.",
      "Ensure .NET Framework 3.5 and 4.8 feature options are properly enabled in 'Turn Windows features on or off'.",
      "Open PowerShell as Administrator and run `dism /online /cleanup-image /restorehealth` to repair system images.",
      "Search and download the standalone update package (KB number) directly from the Microsoft Update Catalog site."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-error-reference"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x800f0922",
      "Windows update rollback",
      "윈도우 업데이트 오류 0x800f0922",
      "업데이트 실패 롤백",
      "KB 업데이트 오류"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-02T14:52:03.359Z",
    "updatedAt": "2026-12-13T09:21:36.848Z",
    "verifiedAt": "2026-11-02T14:52:03.359Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0x800f081f-mvzdns80",
    "category": "업데이트",
    "code": "0x800f081f",
    "title": "Windows 업데이트 구성 요소 저장소 손상 오류 (0x800f081f)",
    "title_en": "Windows Update Component Store Corruption Error (0x800f081f)",
    "symptoms": "Windows 10/11 누적 패치 또는 기능 업데이트 설치 중 CBS_E_SOURCE_MISSING (0x800f081f) 오류가 발생하여 진행이 차단됩니다. WinSxS 시스템 구성 요소 저장소의 원본 파일이 손상되거나 누락되어 패치 패키지를 적용하지 못하는 현상입니다.",
    "symptoms_en": "Windows 10/11 cumulative patch or feature update fails with error code 0x800f081f (CBS_E_SOURCE_MISSING). This happens when required source files in the WinSxS component store are corrupted or missing, preventing Windows Update from staging the update payload.",
    "script": "Write-Host \"Checking Windows Component Store status...\"\nDISM /Online /Cleanup-Image /CheckHealth\nWrite-Host \"Running System File Checker...\"\nsfc /scannow",
    "manualSteps": [
      "관리자 권한으로 명령 프롬프트(CMD) 또는 PowerShell을 실행합니다.",
      "`sfc /scannow` 명령을 실행하여 손상된 시스템 파일을 검사하고 자동으로 복구합니다.",
      "`DISM /Online /Cleanup-Image /ScanHealth` 명령으로 구성 요소 저장소의 손상 여부를 진단합니다.",
      "`DISM /Online /Cleanup-Image /RestoreHealth` 명령을 실행하여 온라인 Windows Update 서버에서 손상된 패시지를 새로 받아와 복구합니다.",
      "복구 완료 후 PC를 재부팅하고 Windows 업데이트를 다시 검색하여 설치를 진행합니다."
    ],
    "manualSteps_en": [
      "Open Command Prompt or PowerShell with Administrator privileges.",
      "Run `sfc /scannow` to scan and automatically repair corrupted system files.",
      "Execute `DISM /Online /Cleanup-Image /ScanHealth` to check the component store health status.",
      "Execute `DISM /Online /Cleanup-Image /RestoreHealth` to repair component corruption using Windows Update sources.",
      "Reboot the computer upon completion and attempt checking for updates again."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/en-us/topic/use-the-system-file-checker-tool-to-repair-missing-or-corrupted-system-files-79aa86cb-ca52-166a-92a3-966e85d4094e"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x800f081f",
      "CBS_E_SOURCE_MISSING",
      "Windows update source missing",
      "윈도우 업데이트 0x800f081f",
      "DISM RestoreHealth"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-02T14:52:03.359Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-02T14:52:03.359Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-17T22:17:52.647+09:00"
  },
  {
    "id": "gh-0x80070643-mvzyhifp",
    "category": "업데이트",
    "code": "0x80070643",
    "title": "Windows 업데이트 중 복구 파티션 용량 부족으로 인한 0x80070643 설치 오류 (KB5034441)",
    "title_en": "Windows Update Error 0x80070643 Caused by Insufficient Recovery Partition Size (KB5034441)",
    "symptoms": "Windows 10 및 11 시스템에서 WinRE(Windows 복구 환경) 보안 업데이트(KB5034441/KB5034440)를 설치할 때 복구 파티션의 남은 공간 부족으로 인해 업데이트가 실패하고 0x80070643(ERROR_INSTALL_FAILURE) 오류가 발생합니다.",
    "symptoms_en": "When installing WinRE security updates (KB5034441/KB5034440) on Windows 10 and 11, the update fails with error code 0x80070643 (ERROR_INSTALL_FAILURE) due to insufficient free space on the system Recovery Partition.",
    "script": "Get-Partition | Where-Type -eq 'Recovery' | Select-Object DiskNumber, PartitionNumber, Size, Offset\nGet-Service -Name wuauserv, bits | Select-Object Name, Status",
    "manualSteps": [
      "관리자 권한으로 명령 프롬프트를 실행한 후 'reagentc /disable'을 입력하여 WinRE 활성화 상태를 해제합니다.",
      "Diskpart 도구를 사용하여 주요 OS 파티션 용량을 축소(약 250MB 이상)하고 복구 파티션 공간을 확장합니다.",
      "'reagentc /enable' 명령을 실행하여 WinRE를 다시 활성화합니다.",
      "Windows Update 서비스(wuauserv 및 bits)를 재시작한 후 업데이트를 다시 시도합니다."
    ],
    "manualSteps_en": [
      "Open Command Prompt as Administrator and run 'reagentc /disable' to turn off WinRE.",
      "Use the Diskpart tool to shrink the main OS partition by at least 250MB and extend the Recovery Partition.",
      "Run 'reagentc /enable' to re-enable the Windows Recovery Environment.",
      "Restart the Windows Update services (wuauserv and bits) and retry the update process."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/reagentc-command-line-options"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070643",
      "KB5034441",
      "WinRE 업데이트 오류",
      "복구 파티션 용량",
      "Windows Update 0x80070643",
      "Recovery Partition Shrink"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-03T00:35:02.676Z",
    "updatedAt": "2026-12-13T09:21:36.848Z",
    "verifiedAt": "2026-11-03T00:35:02.676Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0x800f0922-mvzyhifp",
    "category": "업데이트",
    "code": "0x800f0922",
    "title": "Windows 10/11 누적 업데이트 진행 중 96%에서 멈추고 롤백되는 0x800f0922 오류",
    "title_en": "Windows 10/11 Cumulative Update Fails at 96% and Rolls Back with Error 0x800f0922",
    "symptoms": "Windows 10/11 최신 누적 업데이트(KB5034765 등) 적용 중 설치가 96% 지점에서 중단된 뒤 '계획대로 진행되지 않았습니다' 메시지와 함께 변경 사항이 롤백되며 0x800f0922 오류가 발생합니다. 주로 C 드라이브 루트의 숨겨진 $WinREAgent 폴더 임시 데이터 충돌이 원인입니다.",
    "symptoms_en": "During cumulative update installation (e.g., KB5034765) on Windows 10/11, progress halts at 96%, triggers a rollback with the message 'Something didn't go as planned', and returns error code 0x800f0922. This is commonly caused by corrupted temporary files in the hidden C:\\$WinREAgent directory.",
    "script": "Get-Service -Name wuauserv, cryptsvc | Select-Object Name, Status\nif (Test-Path 'C:\\$WinREAgent') { Get-Item 'C:\\$WinREAgent' -Force }",
    "manualSteps": [
      "파일 탐색기 보기 옵션에서 '숨김 파일, 폴더 및 드라이브 표시'를 활성화한 후 'C:\\$WinREAgent' 폴더를 삭제합니다.",
      "관리자 권한으로 명령 프롬프트를 열고 'net stop wuauserv' 및 'net stop cryptsvc'를 입력하여 업데이트 관련 서비스를 정지합니다.",
      "'C:\\Windows\\SoftwareDistribution' 폴더 내부의 임시 데이터 파일들을 삭제합니다.",
      "'net start wuauserv' 및 'net start cryptsvc' 명령으로 서비스를 재시작한 뒤 시스템을 재부팅하고 업데이트를 재시도합니다."
    ],
    "manualSteps_en": [
      "Enable 'Show hidden files, folders, and drives' in File Explorer options and delete the hidden 'C:\\$WinREAgent' folder.",
      "Open Command Prompt as administrator and stop update services by running 'net stop wuauserv' and 'net stop cryptsvc'.",
      "Delete all temporary cache files inside 'C:\\Windows\\SoftwareDistribution'.",
      "Restart services using 'net start wuauserv' and 'net start cryptsvc', reboot the system, and attempt the update again."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-error-reference",
      "https://learn.microsoft.com/en-us/windows/release-health/status-windows-11-23h2#3269msgdesc",
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-server/installing-updates-features-roles/error-0x800f0922-installing-windows-updates"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x800f0922",
      "KB5034765",
      "WinREAgent 삭제",
      "Windows 업데이트 롤백",
      "Windows Update 0x800f0922",
      "Update Stuck 96%"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-03T00:35:02.676Z",
    "updatedAt": "2026-12-14T18:15:57.558+09:00",
    "verifiedAt": "2026-11-03T00:35:02.676Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "id": "gh-0x80073d02-mw0qmi1q",
    "category": "스토어/앱",
    "code": "0x80073D02",
    "title": "Microsoft Store 앱 업데이트 실패 및 패키지 리소스 충돌 오류 (0x80073D02) 해결 방법",
    "title_en": "How to Fix Microsoft Store App Update and Package Deployment Failure Error (0x80073D02)",
    "symptoms": "최신 Windows 10 및 Windows 11 환경에서 Microsoft Store를 통해 앱(Xbox 서비스, 시스템 기본 앱 등)을 업데이트하거나 설치할 때, 대상 앱 또는 종속성 프로세스가 백그라운드에서 실행 중이어서 리소스가 잠겨 0x80073D02 오류와 함께 업데이트가 취소되는 현상입니다.",
    "symptoms_en": "When attempting to update or install UWP applications via Microsoft Store in Windows 10 or 11, the deployment fails with error code 0x80073D02 because modified resources or background processes of the target app are currently active.",
    "script": "Get-Process -Name 'WinStore.App','GamingServices' -ErrorAction SilentlyContinue | Stop-Process -Force; Get-AppxPackage -AllUsers *Microsoft.WindowsStore* | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\"}",
    "manualSteps": [
      "작업 관리자(Ctrl + Shift + Esc)를 열어 Microsoft Store 및 업데이트하려는 앱(예: Xbox, Gaming Services) 관련 백그라운드 프로세스를 찾아 종료합니다.",
      "설정 > 앱 > 설치된 앱에서 'Microsoft Store'를 검색하고 고급 옵션으로 이동하여 '복구' 및 '초기화' 버튼을 클릭합니다.",
      "Windows 키 + R을 눌러 실행 창을 열고 wsreset.exe를 입력한 후 실행하여 스토어 캐시를 초기화합니다.",
      "PowerShell을 관리자 권한으로 실행하여 Microsoft Store 패키지를 재등록하고 시스템을 재부팅합니다."
    ],
    "manualSteps_en": [
      "Open Task Manager (Ctrl + Shift + Esc) and end all background processes related to Microsoft Store and the target application (e.g., Xbox, Gaming Services).",
      "Go to Settings > Apps > Installed apps, locate 'Microsoft Store', open Advanced Options, and click 'Repair' followed by 'Reset'.",
      "Press Windows Key + R, type wsreset.exe, and press Enter to clear the Microsoft Store cache.",
      "Run PowerShell as Administrator to re-register the Microsoft Store package and restart the computer."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80073D02",
      "Microsoft Store 오류 0x80073D02",
      "스토어 앱 업데이트 실패",
      "Package deployment error 0x80073D02",
      "AppX deployment failure",
      "Windows Store Update Error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-03T13:42:44.701Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-03T13:42:44.701Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0x80073cf9-mw0qmi1q",
    "category": "스토어/앱",
    "code": "0x80073CF9",
    "title": "Microsoft Store 앱 설치 및 업데이트 중단 오류 (0x80073CF9) 해결 방법",
    "title_en": "How to Fix Microsoft Store App Installation and Update Failure Error (0x80073CF9)",
    "symptoms": "Windows 10/11 환경에서 Microsoft Store를 통해 새로운 앱을 설치하거나 기존 앱을 업데이트할 때, 시스템 임시 폴더(AUInstallAgent) 누락 또는 AppReadiness 서비스 종속성 문제로 인해 0x80073CF9 오류 메시지와 함께 다운로드가 거부되는 현상입니다.",
    "symptoms_en": "During app download or update in Microsoft Store on Windows 10/11, the installation fails with error 0x80073CF9 due to missing AUInstallAgent system directory, corrupted AppReadiness service state, or store cache folder issues.",
    "script": "$folderPath = 'C:\\Windows\\AUInstallAgent'; if (-not (Test-Path $folderPath)) { New-Item -Path $folderPath -ItemType Directory -Force }; Get-Service -Name AppReadiness | Restart-Service -Force",
    "manualSteps": [
      "파일 탐색기에서 C:\\Windows 경로로 이동하여 'AUInstallAgent' 폴더가 없는 경우 새 폴더를 생성합니다.",
      "서비스 창(services.msc)을 열고 'AppReadiness' 서비스를 찾아 시작 유형을 '자동'으로 변경한 후 서비스를 다시 시작합니다.",
      "Windows 키 + R을 누르고 wsreset.exe를 실행하여 Microsoft Store 관련 임시 캐시 파일을 완전히 지웁니다.",
      "Microsoft Store 앱 실행 후 상단 프로필에서 로그아웃했다가 다시 로그인한 뒤 앱 다운로드를 재시도합니다."
    ],
    "manualSteps_en": [
      "Navigate to C:\\Windows in File Explorer and create a new folder named 'AUInstallAgent' if it does not exist.",
      "Open Services (services.msc), find 'AppReadiness', set its startup type to 'Automatic', and restart the service.",
      "Press Windows Key + R, run wsreset.exe to clear the Microsoft Store cache files.",
      "Open Microsoft Store, sign out of your account, sign back in, and retry downloading the apps."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/application-management/apps-in-windows-10"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80073CF9",
      "Microsoft Store 0x80073CF9",
      "AUInstallAgent",
      "AppReadiness 스토어 오류",
      "스토어 다운로드 취소 오류",
      "Windows Store App Installation Error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-03T13:42:44.701Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-03T13:42:44.701Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0x00000124--whea-uncorrectable-error--mw1af634",
    "category": "시스템/블루스크린",
    "code": "0x00000124 (WHEA_UNCORRECTABLE_ERROR)",
    "title": "Windows 10/11 WHEA_UNCORRECTABLE_ERROR (0x00000124) 치명적 하드웨어 블루스크린 해결 방법",
    "title_en": "How to Fix WHEA_UNCORRECTABLE_ERROR (0x00000124) BSOD in Windows 10/11",
    "symptoms": "고부하 작업 또는 시스템 구동 중 WHEA_UNCORRECTABLE_ERROR (0x00000124) 블루스크린이 발생하며 갑자기 컴퓨터가 재부팅됩니다. 최신 고성능 CPU 전압 불안정, 메인보드 BIOS 미지원, 과도한 오버클럭(XMP/EXPO 포함) 또는 하드웨어 드라이버 손상이 원인입니다.",
    "symptoms_en": "The system abruptly crashes with a WHEA_UNCORRECTABLE_ERROR (0x00000124) Blue Screen of Death during normal usage or high workloads. It is commonly triggered by CPU voltage instability, outdated BIOS microcode, memory overclocking (XMP/EXPO), or hardware driver corruption.",
    "script": "Get-WinEvent -FilterHashtable @{LogName='System'; ProviderName='Microsoft-Windows-WHEA-Logger'} -MaxEvents 10 -ErrorAction SilentlyContinue | Select-Object TimeCreated, Id, Message | Format-Table -AutoSize",
    "manualSteps": [
      "최신 BIOS 마이크로코드 업데이트: 메인보드 제조사 공식 지원 페이지에서 CPU 전압 안정화 패치가 적용된 최신 BIOS 버전을 다운로드하여 업데이트합니다.",
      "오버클럭 및 XMP/EXPO 비활성화: BIOS 설정 진입 후 CPU/RAM 오버클럭, XMP, EXPO 설정을 순정 기본값(Default)으로 복원합니다.",
      "시스템 파일 무결성 복구: 관리자 권한 명령 프롬프트에서 'sfc /scannow' 및 'DISM.exe /Online /Cleanup-image /Restorehealth'를 순차적으로 실행합니다.",
      "전원 옵션 최적화: 제어판 > 전원 옵션에서 '고성능' 프로필을 선택하고, PCI Express 링크 상태 전원 관리를 '해제'로 설정합니다."
    ],
    "manualSteps_en": [
      "Update BIOS Microcode: Visit your motherboard manufacturer's website and update to the latest BIOS version containing CPU voltage stability patches.",
      "Disable Overclocking & XMP/EXPO: Access BIOS setup and reset all CPU/RAM overclocking, XMP, or EXPO profiles to factory defaults.",
      "Run SFC and DISM Repairs: Open Administrator Command Prompt and run 'sfc /scannow' followed by 'DISM.exe /Online /Cleanup-image /Restorehealth'.",
      "Adjust Power Plan Settings: In Control Panel Power Options, select the 'High Performance' plan and turn off PCI Express Link State Power Management."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x124---whea-uncorrectable-error"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "WHEA_UNCORRECTABLE_ERROR",
      "0x00000124",
      "Windows 11 BSOD",
      "블루스크린 0x124",
      "하드웨어 오류 해결",
      "CPU 전압 불안정"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-03T22:56:54.927Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-03T22:56:54.927Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0x00000050--page-fault-in-nonpaged-area--mw1af634",
    "category": "시스템/블루스크린",
    "code": "0x00000050 (PAGE_FAULT_IN_NONPAGED_AREA)",
    "title": "Windows 10/11 PAGE_FAULT_IN_NONPAGED_AREA (0x00000050) 블루스크린 오류 해결 방법",
    "title_en": "How to Fix PAGE_FAULT_IN_NONPAGED_AREA (0x00000050) BSOD in Windows 10/11",
    "symptoms": "부팅 중 또는 특정 애플리케이션 및 드라이버 구동 시 PAGE_FAULT_IN_NONPAGED_AREA (0x00000050) 메시지와 함께 시스템이 멈춥니다. 시스템이 올바르지 않은 시스템 메모리 주소를 참조하거나 서드파티 커널 드라이버, 보안 프로그램 충돌, RAM 칩 손상 시 발생합니다.",
    "symptoms_en": "The operating system crashes with a PAGE_FAULT_IN_NONPAGED_AREA (0x00000050) stop code during startup or execution of apps/drivers. This occurs when Windows invalidly requests non-paged memory, caused by faulty kernel drivers, security software conflicts, or RAM failure.",
    "script": "Get-CimInstance -ClassName Win32_NTLogEvent -Filter \"Logfile='System' AND EventCode=1001\" | Select-Object -First 5 TimeGenerated, Message | Format-List",
    "manualSteps": [
      "Windows 메모리 진단 실행: Win + R을 누르고 'mdsched.exe'를 입력한 후 즉시 다시 시작하여 RAM 메모리의 물리적 불량 여부를 검사합니다.",
      "가상 메모리(페이징 파일) 재설정: 제어판 > 시스템 > 고급 시스템 설정 > 성능 설정 > 고급 > 가상 메모리 변경에서 '모든 드라이브에 대한 페이징 파일 크기 자동 관리'를 껐다 다시 설정합니다.",
      "충돌 드라이버 및 보안 소프트웨어 제거: 안전 모드로 부팅하여 최근 설치되거나 업데이트된 백신, 안티치트, 타사 커널 드라이버를 삭제합니다.",
      "디스크 무결성 검사: 관리자 권한 명령 프롬프트에서 'chkdsk C: /f /r' 명령어를 실행하여 파일 시스템 및 섹터 오류를 복구합니다."
    ],
    "manualSteps_en": [
      "Run Windows Memory Diagnostic: Press Win + R, type 'mdsched.exe', and choose to restart now to check physical RAM modules for defects.",
      "Reconfigure Virtual Memory Paging File: Go to System Properties > Advanced > Performance Settings > Advanced > Virtual Memory, uncheck automatic management, apply, and re-enable it.",
      "Uninstall Conflict Drivers & Security Software: Boot into Safe Mode and remove recently updated antivirus software, anti-cheat drivers, or third-party hardware drivers.",
      "Perform Disk Check: Open Administrator Command Prompt and run 'chkdsk C: /f /r' to scan and fix file system integrity issues."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x50--page-fault-in-nonpaged-area",
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/performance/stop-code-error-troubleshooting"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "PAGE_FAULT_IN_NONPAGED_AREA",
      "0x00000050",
      "블루스크린 0x50",
      "Windows 메모리 오류",
      "커널 드라이버 충돌",
      "BSOD 0x00000050"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-03T22:56:54.927Z",
    "updatedAt": "2026-12-13T09:23:48.565Z",
    "verifiedAt": "2026-11-03T22:56:54.927Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "id": "gh-0x80073d02-mw1nd94q",
    "category": "스토어/앱",
    "code": "0x80073D02",
    "title": "Microsoft Store 앱 설치 및 업데이트 시 패키지 배포 실패 오류",
    "title_en": "Microsoft Store App Installation and Update Failure (0x80073D02)",
    "symptoms": "Windows 11 최신 업데이트 이후 앱 설치나 업데이트를 시도할 때, 해당 앱이 현재 사용 중이거나 배포 패키지 작업이 잠겨 있어 설치가 중단되는 현상입니다.",
    "symptoms_en": "Occurs after recent Windows 11 updates when attempting to install or update apps, where the system reports the package cannot be installed because it is currently in use or the deployment is locked.",
    "script": "Get-AppXPackage -AllUsers | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\"}",
    "manualSteps": [
      "작업 관리자를 실행하여 실행 중인 모든 스토어 관련 프로세스를 종료합니다.",
      "설정 > 앱 > 설치된 앱에서 Microsoft Store를 찾아 '고급 옵션'의 '복구' 및 '초기화'를 실행합니다.",
      "명령 프롬프트를 관리자 권한으로 열고 'wsreset.exe'를 입력하여 캐시를 초기화합니다.",
      "시스템을 재부팅한 후 스토어를 다시 실행합니다."
    ],
    "manualSteps_en": [
      "Open Task Manager and terminate all store-related processes.",
      "Navigate to Settings > Apps > Installed Apps, find Microsoft Store, and perform 'Repair' or 'Reset' via Advanced options.",
      "Run Command Prompt as administrator and execute 'wsreset.exe' to clear the store cache.",
      "Restart the system and try launching the store again."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting",
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--12000-15999-"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80073D02",
      "스토어 설치 오류",
      "Microsoft Store 배포 실패",
      "Windows 11 앱 업데이트 오류",
      "App deployment error 0x80073D02",
      "Microsoft Store fix"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-04T04:59:20.570Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-04T04:59:20.570Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-20T08:55:34.236+09:00"
  },
  {
    "id": "gh-0x80244017-mw1nd94q",
    "category": "스토어/앱",
    "code": "0x80244017",
    "title": "Microsoft Store 연결 시 프록시 또는 네트워크 통신 오류",
    "title_en": "Microsoft Store Proxy or Network Communication Error (0x80244017)",
    "symptoms": "2024년 이후 누적 업데이트 적용 후, 특정 네트워크 환경이나 프록시 설정 문제로 인해 스토어 서버와 통신하지 못하고 앱 다운로드가 실패하는 증상입니다.",
    "symptoms_en": "Occurs after recent 2024 cumulative updates, where the system fails to communicate with store servers due to proxy or network configuration issues, resulting in download failures.",
    "script": "netsh winhttp reset proxy; ipconfig /flushdns",
    "manualSteps": [
      "설정 > 네트워크 및 인터넷 > 프록시 항목에서 '자동으로 설정 검색'을 켭니다.",
      "명령 프롬프트를 관리자 권한으로 실행한 후 'netsh winhttp reset proxy'를 입력합니다.",
      "DNS 캐시를 지우기 위해 'ipconfig /flushdns' 명령어를 실행합니다.",
      "Windows 업데이트를 통해 최신 네트워크 드라이버가 설치되어 있는지 확인합니다."
    ],
    "manualSteps_en": [
      "Navigate to Settings > Network & internet > Proxy, and enable 'Automatically detect settings'.",
      "Open Command Prompt as administrator and execute 'netsh winhttp reset proxy'.",
      "Execute the command 'ipconfig /flushdns' to clear the local DNS cache.",
      "Check Windows Update to ensure that the latest network drivers are installed."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-error-reference",
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80244017",
      "스토어 네트워크 오류",
      "Microsoft Store 연결 안됨",
      "프록시 오류",
      "Store connection issue",
      "Windows app store error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-04T04:59:20.570Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-04T04:59:20.570Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-20T08:55:34.236+09:00"
  },
  {
    "id": "gh-0xc004c003-mw26cauc",
    "category": "정품인증",
    "code": "0xC004C003",
    "title": "Windows 10/11 정품 인증 오류 0xC004C003 (차단된 제품 키 및 디지털 라이선스 미불합치) 해결 방법",
    "title_en": "How to Fix Windows 10/11 Activation Error 0xC004C003 (Blocked Product Key or License Mismatch)",
    "symptoms": "Windows 10/11 업데이트 후 또는 메인보드 등 주요 하드웨어 변경 후 정품 인증 상태가 해제되며 '이 장치의 제품 키가 차단되었습니다'라는 메시지와 함께 오류 코드 0xC004C003이 발생합니다. 주로 마이크로소프트 서버에서 키가 무효화되었거나 귀속된 디지털 권한(Digital Entitlement)과 현재 설치된 Windows 에디션(Home/Pro)이 일치하지 않을 때 발생합니다.",
    "symptoms_en": "After a Windows 10/11 update or hardware change, Windows activation fails with error code 0xC004C003 and the message 'The product key for this device has been blocked.' This occurs when Microsoft invalidates a key or when there is an edition mismatch between the installed OS and the associated digital entitlement.",
    "script": "Get-CimInstance -ClassName SoftwareLicensingProduct -Filter \"Name like 'Windows%'\" | Where-Object PartialProductKey | Select-Object Name, ApplicationId, LicenseStatus, PartialProductKey",
    "manualSteps": [
      "시작 > 설정 > 시스템 > 정품 인증으로 이동하여 현재 에디션과 인증 상태를 확인합니다.",
      "정품 인증 페이지에서 '문제 해결(Troubleshoot)' 단추를 클릭하여 디지털 라이선스 진단 및 자동으로 라이선스 다시 연결을 시도합니다.",
      "최근 메인보드를 교체한 경우 문제 해결 창 하단의 '최근에 이 장치의 하드웨어를 변경했습니다'를 선택한 후 Microsoft 계정으로 로그인하여 활성화를 이전합니다.",
      "올바른 25자리 정품 키를 보유한 경우 '제품 키 변경'을 클릭하여 키를 다시 입력합니다."
    ],
    "manualSteps_en": [
      "Go to Start > Settings > System > Activation to verify your current edition and activation status.",
      "Click the 'Troubleshoot' button on the Activation page to run automated diagnostics and restore digital license binding.",
      "If you recently replaced the motherboard, select 'I changed hardware on this device recently' at the bottom of the Troubleshooter and sign in with your Microsoft Account.",
      "Select 'Change product key' and re-enter your valid 25-character product key if available."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-server/licensing-and-activation/activation-error-0xc004c003-product-key-blocked"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC004C003",
      "Windows 정품인증 오류",
      "제품키 차단",
      "Windows activation error 0xC004C003",
      "Digital License Mismatch"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-04T13:50:28.836Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-04T13:50:28.836Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0xc004f074-mw26cauc",
    "category": "정품인증",
    "code": "0xC004F074",
    "title": "Windows 10/11 정품 인증 오류 0xC004F074 (KMS 서버 연결 실패 및 시간 동기화 오류) 해결 방법",
    "title_en": "How to Fix Windows 10/11 Activation Error 0xC004F074 (KMS Server Connection or Time Sync Failure)",
    "symptoms": "기업, 학교 또는 조직 네트워크 환경에서 KMS(키 관리 서비스)를 통해 정품 인증을 진행할 때, 클라이언트 PC가 KMS 호스트 서버에 연결하지 못하거나 클라이언트와 KMS 서버 간 시스템 시간이 일치하지 않아 활성화에 실패하며 'Software Licensing Service에서 컴퓨터를 정품 인증할 수 없다고 보고했습니다'라는 경고 메시지가 출력됩니다.",
    "symptoms_en": "Occurs in corporate or academic environments when activating Windows via Key Management Service (KMS) if the KMS server is unreachable or system clocks between client and server differ, showing error 0xC004F074 indicating Software Licensing Service failure.",
    "script": "w32tm /query /status\nGet-Service -Name w32time | Select-Object Status, StartType\nslmgr.vbs /dli",
    "manualSteps": [
      "시작 > 설정 > 시간 및 언어 > 날짜 및 시간으로 이동하여 '지금 동기화'를 눌러 시스템 시간을 정밀하게 일치시킵니다.",
      "사내 네트워크 또는 조직 VPN에 정상 연결되어 있는지 확인하고 DNS 및 TCP 1688 포트 통신이 가능한지 점검합니다.",
      "명령 프롬프트를 관리자 권한으로 실행한 후 slmgr.vbs /skms <KMS서버주소:포트> 명령을 입력하여 올바른 KMS 호스트를 수동으로 지정합니다.",
      "명령 프롬프트에서 slmgr.vbs /ato 명령을 실행하여 KMS 정품 인증을 즉시 재시도합니다."
    ],
    "manualSteps_en": [
      "Navigate to Start > Settings > Time & Language > Date & time and click 'Sync now' to precisely synchronize system time.",
      "Verify connection to your corporate network or VPN and ensure port 1688 (KMS port) and DNS resolution are active.",
      "Open Command Prompt as Administrator and run 'slmgr.vbs /skms <KMS_Server_Address:Port>' to set the correct KMS host manually.",
      "Execute 'slmgr.vbs /ato' in the Command Prompt to force activation against the KMS host."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/licensing-and-activation/error-0xc004f074-activate-windows"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC004F074",
      "KMS 정품인증 오류",
      "Software Licensing Service 오류",
      "KMS activation error 0xC004F074",
      "Windows activation time sync"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-04T13:50:28.836Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-04T13:50:28.836Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-critical-process-died--0x000000ef--mw2qj4dl",
    "category": "시스템/블루스크린",
    "code": "CRITICAL_PROCESS_DIED (0x000000EF)",
    "title": "Windows 10/11 CRITICAL_PROCESS_DIED (0x000000EF) 블루스크린 오류 해결 방법",
    "title_en": "How to Fix CRITICAL_PROCESS_DIED (0x000000EF) Blue Screen Error in Windows 10/11",
    "symptoms": "Windows 10 및 11 시스템 운용 중 주요 백그라운드 필수 프로세스(csrss.exe, svchost.exe 등)가 비정상적으로 종료되면서 'CRITICAL_PROCESS_DIED' 메시지와 함께 블루스크린이 발생하고 시스템이 강제 재부팅됩니다. 최근 Windows 누적 업데이트 후 시스템 핵심 파일 손상, 드라이버 호환성 문제 또는 보안 프로그램 간 충돌로 주로 유발됩니다.",
    "symptoms_en": "The operating system crashes with a 'CRITICAL_PROCESS_DIED' BSOD error (0x000000EF) when a critical background system process (such as csrss.exe or svchost.exe) terminates unexpectedly. This often occurs after recent Windows cumulative updates due to corrupted system files, incompatible device drivers, or third-party security software conflicts.",
    "script": "Write-Host \"[1/2] Checking and repairing system image corruption via DISM...\" -ForegroundColor Cyan\nDISM.exe /Online /Cleanup-Image /RestoreHealth\n\nWrite-Host \"[2/2] Scanning and restoring system file integrity via SFC...\" -ForegroundColor Cyan\nsfc /scannow",
    "manualSteps": [
      "안전 모드(Safe Mode)로 부팅한 후 최근 설치된 타사 드라이버 및 보안 소프트웨어를 제거합니다.",
      "관리자 권한으로 명령 프롬프트(CMD)를 실행하여 'sfc /scannow' 및 'DISM' 명령어로 손상된 시스템 파일을 복구합니다.",
      "장치 관리자에서 그래픽, 칩셋, 저장 장치 드라이버를 최신 버전으로 업데이트하거나 이전 안정 버전으로 롤백합니다.",
      "시스템 복원(System Restore) 기능을 활용하여 블루스크린 오류가 발생하기 전의 정상 작동 시점으로 시스템을 복구합니다."
    ],
    "manualSteps_en": [
      "Boot into Safe Mode and uninstall any recently installed third-party drivers or security software.",
      "Open Command Prompt as administrator and run 'sfc /scannow' and 'DISM' commands to repair corrupted system files.",
      "Open Device Manager to update graphics, chipset, and storage drivers to their latest versions or roll back to a stable version.",
      "Use System Restore to revert the system configuration back to a restore point prior to the error occurrence."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0xef--critical-process-died"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "CRITICAL_PROCESS_DIED",
      "0x000000EF",
      "블루스크린 해결",
      "Windows 11 BSOD",
      "시스템 프로세스 중단",
      "Stop Code 0xEF"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-04T23:15:39.369Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-04T23:15:39.369Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-20T08:55:34.236+09:00"
  },
  {
    "id": "gh-whea-uncorrectable-error--0x00000124--mw2qj4dl",
    "category": "시스템/블루스크린",
    "code": "WHEA_UNCORRECTABLE_ERROR (0x00000124)",
    "title": "Windows 10/11 WHEA_UNCORRECTABLE_ERROR (0x00000124) 블루스크린 오류 해결 방법",
    "title_en": "How to Fix WHEA_UNCORRECTABLE_ERROR (0x00000124) Blue Screen Error in Windows 10/11",
    "symptoms": "Windows 하드웨어 오류 아키텍처(WHEA)에서 복구할 수 없는 하드웨어 에러를 감지하여 'WHEA_UNCORRECTABLE_ERROR (0x00000124)' 블루스크린이 발생합니다. CPU/GPU 과열, 과도한 오버클럭(XMP/EXPO 포함), 구버전 BIOS/UEFI 펌웨어, NVMe SSD 드라이버 불량 또는 전력 공급 불안정이 주 원인입니다.",
    "symptoms_en": "The system abruptly crashes displaying 'WHEA_UNCORRECTABLE_ERROR' (0x00000124) when the Windows Hardware Error Architecture detects an uncorrectable hardware fault. Common triggers include CPU/GPU overheating, aggressive overclocking (XMP/EXPO), outdated BIOS/UEFI firmware, faulty NVMe drivers, or power supply instability.",
    "script": "Get-WinEvent -FilterHashtable @{LogName='System'; ProviderName='Microsoft-Windows-WHEA-Logger'} -ErrorAction SilentlyContinue | Select-Object TimeCreated, Id, Message -First 10",
    "manualSteps": [
      "컴퓨터 재부팅 후 BIOS/UEFI 설정으로 진입하여 CPU 및 메모리 오버클럭(XMP/EXPO) 설정을 해제(Default)합니다.",
      "메인보드 제조사의 공식 지원 페이지에서 최신 BIOS/UEFI 펌웨어 및 메인보드 칩셋 드라이버를 다운로드하여 업데이트합니다.",
      "하드웨어 온도를 점검하고 쿨링 팬 동작 상태 확인, 먼지 제거 및 필요 시 CPU/GPU 서멀 페이스트를 재도포합니다.",
      "Windows 메모리 진단 도구(mdsched.exe)를 실행하여 RAM 메모리의 물리적 고장 유무를 점검합니다."
    ],
    "manualSteps_en": [
      "Reboot into BIOS/UEFI setup and disable all CPU/RAM overclocking configurations (XMP/EXPO) to restore default factory settings.",
      "Visit the motherboard manufacturer's official support website to update to the latest BIOS/UEFI firmware and chipset drivers.",
      "Monitor hardware thermal levels, verify cooling fan operation, clear dust, and reapply thermal paste to the CPU/GPU if overheating occurs.",
      "Run the Windows Memory Diagnostic tool (mdsched.exe) to check for physical hardware failures in RAM modules."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x124---whea-uncorrectable-error"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "WHEA_UNCORRECTABLE_ERROR",
      "0x00000124",
      "하드웨어 블루스크린",
      "BIOS 업데이트",
      "WHEA Logger",
      "BSOD 0x124"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-04T23:15:39.369Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-04T23:15:39.369Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-video-tdr-failure--0x00000116--mw33jiv7",
    "category": "디스플레이/그래픽",
    "code": "VIDEO_TDR_FAILURE (0x00000116)",
    "title": "Windows 10/11 VIDEO_TDR_FAILURE (0x00000116) 블루스크린 오류 해결 방법",
    "title_en": "How to Fix VIDEO_TDR_FAILURE (0x00000116) BSOD Error in Windows 10/11",
    "symptoms": "고사양 게임, 3D 작업 또는 웹 브라우저의 하드웨어 가속 기능 사용 중 화면이 순간적으로 정지된 후 VIDEO_TDR_FAILURE (0x00000116) 블루스크린이 발생합니다. 그래픽 드라이버(nvlddmkm.sys, atikmpag.sys, igdkmd64.sys) 응답 시간이 초과(TDR)하여 Windows가 드라이버를 재설정하지 못할 때 나타납니다.",
    "symptoms_en": "The system crashes with a VIDEO_TDR_FAILURE (0x00000116) BSOD during GPU-intensive games, 3D rendering, or web browsing with hardware acceleration. It occurs when the Timeout Detection and Recovery (TDR) mechanism fails to reset a non-responsive graphics driver (nvlddmkm.sys, atikmpag.sys, igdkmd64.sys).",
    "script": "Write-Host 'Checking Display Device status...' -ForegroundColor Cyan\nGet-PnpDevice -Class 'Display' | Select-Object FriendlyName, Status, InstanceId\n\nWrite-Host 'Checking TDR Delay setting in Registry...' -ForegroundColor Cyan\nGet-ItemProperty -Path 'HKLM:\\\\SYSTEM\\\\CurrentControlSet\\\\Control\\\\GraphicsDrivers' -Name 'TdrDelay' -ErrorAction SilentlyContinue",
    "manualSteps": [
      "DDU(Display Driver Uninstaller)를 사용하여 안전 모드에서 기존 그래픽 드라이버를 완전히 삭제한 후 제조사(NVIDIA, AMD, Intel) 최신 안정 버전 드라이버 재설치",
      "웹 브라우저(Chrome, Edge 등) 및 미디어 재생 프로그램의 '하드웨어 가속' 옵션 비활성화",
      "전원 관리 옵션을 '고성능'으로 설정하고 MSI Afterburner 등의 GPU 오버클럭/언더볼팅 설정을 기본값으로 복구",
      "레지스트리 편집기(regedit)를 실행하여 HKLM\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers 경로로 이동한 뒤 DWORD(32비트) 값 'TdrDelay'를 신규 생성하고 16진수 값 8(초)로 설정"
    ],
    "manualSteps_en": [
      "Completely uninstall the graphics driver in Safe Mode using DDU (Display Driver Uninstaller), then reinstall the latest stable driver from the GPU manufacturer (NVIDIA, AMD, Intel).",
      "Disable 'Hardware Acceleration' in web browsers (Chrome, Edge) and background media applications.",
      "Set Windows Power Options to 'High Performance' and reset any GPU overclocking or undervolting profiles to default.",
      "Open Registry Editor (regedit), navigate to HKLM\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers, create a DWORD (32-bit) named 'TdrDelay', and set its hexadecimal value to 8."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/windows-hardware/drivers/debugger/bug-check-0x116---video-tdr-failure"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "VIDEO_TDR_FAILURE",
      "0x00000116",
      "nvlddmkm.sys",
      "atikmpag.sys",
      "그래픽 드라이버 블루스크린",
      "TDRDelay"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-05T05:19:53.154Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-05T05:19:53.154Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-code-43--graphics-device-error--mw33jiv7",
    "category": "디스플레이/그래픽",
    "code": "Code 43 (Graphics Device Error)",
    "title": "Windows 10/11 그래픽 카드 디바이스 관리자 오류 코드 43 (Code 43) 해결 방법",
    "title_en": "How to Fix Graphics Card Code 43 Error in Windows 10/11 Device Manager",
    "symptoms": "디바이스 관리자의 디스플레이 어댑터 항목에 노란색 경고 표시가 나타나며 '이 장치에서 문제가 보고되었으므로 장치를 중지했습니다. (코드 43)' 메시지가 출력됩니다. 그래픽 카드가 가동되지 않아 해상도가 떨어지거나 외장 GPU를 활용하는 게임 및 멀티 모니터 출력이 불가능해집니다.",
    "symptoms_en": "A yellow exclamation mark appears next to the display adapter in Device Manager with the message 'Windows has stopped this device because it has reported problems. (Code 43)'. The graphics device fails to load, causing resolution degradation, loss of secondary monitor support, and failure in 3D applications.",
    "script": "Write-Host 'Checking Display Adapters with Error Status...' -ForegroundColor Cyan\nGet-PnpDevice -Class 'Display' | Where-Object { $_.Status -ne 'OK' } | Select-Object FriendlyName, Status, Class, InstanceId",
    "manualSteps": [
      "디바이스 관리자(devmgmt.msc)를 실행하여 문제의 그래픽 카드를 우클릭한 뒤 '디바이스 사용 안 함' 후 '디바이스 사용'으로 다시 활성화",
      "제조사 공식 사이트에서 최신 드라이버 패키지를 다운로드한 후 설치 단계에서 '새로 설치(Clean Installation)' 옵션을 선택하여 실행",
      "데스크톱 전원을 차단하고 그래픽 카드를 메인보드 PCIe 슬롯에서 분리 후 먼지를 제거하고 재장착, 8핀/6핀 전원 케이블 결착 상태 확인",
      "메인보드 BIOS/UEFI 버전을 최신으로 업데이트하고 BIOS 설정 메뉴에서 Primary Display Output을 PCIe/PEG로 설정"
    ],
    "manualSteps_en": [
      "Open Device Manager (devmgmt.msc), right-click the affected display adapter, select 'Disable device', wait a few seconds, then select 'Enable device'.",
      "Download the latest driver installer package from the graphics manufacturer's website and select the 'Clean Installation' option during setup.",
      "Power off the PC, remove the graphics card from the PCIe slot, clean contacts, securely re-seat the card, and re-check all 6/8-pin power connectors.",
      "Update the motherboard BIOS/UEFI to the latest version and ensure the Primary Graphics Adapter setting in BIOS is configured to PCIe/PEG."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/install/cm-prob-failed-post-start",
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/install/device-manager-error-messages"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Code 43",
      "코드 43",
      "디바이스 관리자 그래픽 오류",
      "이 장치에서 문제가 보고되었으므로 장치를 중지했습니다",
      "Graphics Driver Code 43",
      "Display Adapter Error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-05T05:19:53.154Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-05T05:19:53.154Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-20T08:55:34.236+09:00"
  },
  {
    "id": "gh-0x80070643-mw3m9k8k",
    "category": "업데이트",
    "code": "0x80070643",
    "title": "Windows 10/11 업데이트 오류 0x80070643 (복구 파티션 용량 부족 및 설치 실패) 해결 방법",
    "title_en": "How to Fix Windows 10/11 Update Error 0x80070643 (WinRE Partition Failure)",
    "symptoms": "Windows 보안 업데이트(KB5034441 등) 설치 시 0x80070643 (ERROR_INSTALL_FAILURE) 오류가 발생하며 업데이트 실패가 반복됩니다. 복구 환경(WinRE) 파티션의 여유 공간 부족 또는 손상된 시스템 파일로 인해 발생합니다.",
    "symptoms_en": "Windows security update installation (such as KB5034441) fails repeatedly with error 0x80070643 (ERROR_INSTALL_FAILURE). This is primarily caused by insufficient free space in the Windows Recovery Environment (WinRE) partition or corrupted servicing files.",
    "script": "if (-not ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {\n    Write-Host \"Please run PowerShell as Administrator.\" -ForegroundColor Red\n    return\n}\nWrite-Host \"[1/4] Checking WinRE Status...\" -ForegroundColor Green\nreagentc /info\n\nWrite-Host \"[2/4] Stopping Windows Update Services...\" -ForegroundColor Yellow\nStop-Service -Name wuauserv -Force -ErrorAction SilentlyContinue\nStop-Service -Name bits -Force -ErrorAction SilentlyContinue\nStop-Service -Name cryptsvc -Force -ErrorAction SilentlyContinue\n\nWrite-Host \"[3/4] Renaming SoftwareDistribution Cache...\" -ForegroundColor Yellow\nif (Test-Path \"C:\\\\Windows\\\\SoftwareDistribution\") {\n    Rename-Item -Path \"C:\\\\Windows\\\\SoftwareDistribution\" -NewName \"SoftwareDistribution.bak\" -Force -ErrorAction SilentlyContinue\n}\n\nWrite-Host \"[4/4] Restarting Update Services...\" -ForegroundColor Green\nStart-Service -Name wuauserv\nStart-Service -Name bits\nStart-Service -Name cryptsvc\n\nWrite-Host \"Completed. Next, run 'sfc /scannow' or resize the WinRE partition if issue persists.\" -ForegroundColor Green",
    "manualSteps": [
      "관리자 권한으로 명령 프롬프트를 실행하고 'reagentc /info'를 입력하여 WinRE 복구 환경 활성화 여부를 확인합니다.",
      "WinRE 파티션 용량 문제인 경우, 'reagentc /disable' 명령을 실행한 후 diskpart를 이용하여 OS 파티션을 일부 축소하고 복구 파티션을 250MB 이상 확장합니다.",
      "Windows Update 서비스(wuauserv, bits, cryptsvc)를 중지하고 C:\\Windows\\SoftwareDistribution 폴더의 이름을 변경하여 캐시를 정돈합니다.",
      "명령 프롬프트에서 'sfc /scannow' 및 'DISM /Online /Cleanup-Image /RestoreHealth'를 실행하여 손상된 시스템 파일을 복구합니다.",
      "컴퓨터를 다시 시작한 후 Windows 업데이트를 재시도합니다."
    ],
    "manualSteps_en": [
      "Open Command Prompt as Administrator and run 'reagentc /info' to check the status of the Windows Recovery Environment.",
      "If the issue is caused by low space on the WinRE partition, disable WinRE via 'reagentc /disable' and use diskpart to shrink the main partition and expand the recovery partition by at least 250MB.",
      "Stop the Windows Update services (wuauserv, bits, cryptsvc) and rename the C:\\Windows\\SoftwareDistribution folder to clear cached update files.",
      "Run 'sfc /scannow' and 'DISM /Online /Cleanup-Image /RestoreHealth' to repair damaged system components.",
      "Reboot the system and retry Windows Update."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-resources"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070643",
      "KB5034441",
      "WinRE 파티션 오류",
      "Windows Update Error 0x80070643",
      "윈도우 업데이트 설치 실패 0x80070643"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-05T14:04:01.076Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-05T14:04:01.076Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0x800f081f-mw3m9k8k",
    "category": "업데이트",
    "code": "0x800f081f",
    "title": "Windows 10/11 누적 업데이트 오류 0x800f081f (CBS_E_SOURCE_MISSING 저장소 손상) 해결 방법",
    "title_en": "How to Fix Windows 10/11 Cumulative Update Error 0x800f081f (Source Files Not Found)",
    "symptoms": "Windows 10/11 누적 업데이트 진행 중 설치가 일정 비율(예: 96%)에서 멈추거나 0x800f081f (CBS_E_SOURCE_MISSING) 오류 코드를 내며 실패합니다. 시스템 파일 저장소(WinSxS) 내 필수 원본 파일이 누락되었거나 손상되었을 때 발생합니다.",
    "symptoms_en": "Windows 10/11 Cumulative Update fails to install, returning error code 0x800f081f (CBS_E_SOURCE_MISSING). This error occurs when the core source files required by the servicing component in WinSxS are missing or corrupted.",
    "script": "if (-not ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {\n    Write-Host \"Please run PowerShell as Administrator.\" -ForegroundColor Red\n    return\n}\nWrite-Host \"[1/3] Cleaning superseded components...\" -ForegroundColor Green\nDism /Online /Cleanup-Image /StartComponentCleanup\n\nWrite-Host \"[2/3] Repairing Component Store via DISM...\" -ForegroundColor Yellow\nDism /Online /Cleanup-Image /RestoreHealth\n\nWrite-Host \"[3/3] Running System File Checker...\" -ForegroundColor Yellow\nsfc /scannow\n\nWrite-Host \"DISM & SFC verification completed. Please reboot your PC and retry Windows Update.\" -ForegroundColor Green",
    "manualSteps": [
      "관리자 권한으로 PowerShell 또는 명령 프롬프트를 실행합니다.",
      "'DISM /Online /Cleanup-Image /StartComponentCleanup' 명령어를 실행하여 대체된 오래된 구성 요소 데이터를 정리합니다.",
      "'DISM /Online /Cleanup-Image /RestoreHealth' 명령어를 입력하여 온라인 Windows 이미지 복구를 진행합니다.",
      "'sfc /scannow' 명령으로 시스템 무결성을 확인하고 손상된 구성 요소를 복구합니다.",
      "업데이트가 지속적으로 실패할 경우 Microsoft Update 카탈로그(catalog.update.microsoft.com)에서 해당 KB 패키지를 직접 다운로드하여 수동 설치합니다."
    ],
    "manualSteps_en": [
      "Open PowerShell or Command Prompt with elevated Administrator privileges.",
      "Execute 'DISM /Online /Cleanup-Image /StartComponentCleanup' to clean superseded component files.",
      "Run 'DISM /Online /Cleanup-Image /RestoreHealth' to repair corrupted servicing stack components online.",
      "Perform 'sfc /scannow' to verify and auto-repair system file integrity.",
      "If the automatic update continues to fail, manually download the standalone KB package from the Microsoft Update Catalog (catalog.update.microsoft.com) and install it."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/installing-updates-features-roles/additional-resources-for-windows-update",
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/installing-updates-features-roles/fix-windows-update-errors"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x800f081f",
      "CBS_E_SOURCE_MISSING",
      "Windows Update 0x800f081f",
      "DISM RestoreHealth",
      "윈도우 업데이트 오류 0x800f081f"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-05T14:04:01.076Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-05T14:04:01.076Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-20T14:15:05.361+09:00"
  },
  {
    "id": "gh-0x80073d05-mw461p9y",
    "category": "스토어/앱",
    "code": "0x80073D05",
    "title": "Windows 스토어 앱 제거 실패 및 재설치 오류 0x80073D05 해결 방법",
    "title_en": "Troubleshooting Windows Store App Removal and Reinstallation Error 0x80073D05",
    "symptoms": "Windows 11 23H2/24H2 업데이트 후, 특정 앱을 제거하거나 재설치할 때 잔여 파일 또는 데이터베이스 잠금으로 인해 발생하는 오류입니다.",
    "symptoms_en": "Occurs when attempting to remove or reinstall an app after Windows 11 23H2/24H2 updates, caused by residual files or database locks.",
    "script": "Get-AppxPackage -AllUsers | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\"}; Get-AppXProvisionedPackage -Online | Foreach {Add-AppxProvisionedPackage -Online -PackagePath $_.PackagePath -PackageId $_.PackageId}",
    "manualSteps": [
      "설정 > 앱 > 설치된 앱에서 해당 앱을 찾아 고급 옵션을 선택합니다.",
      "앱 페이지 내 '초기화' 또는 '복구' 버튼을 클릭하여 데이터를 지웁니다.",
      "파일 탐색기를 열고 C:\\Program Files\\WindowsApps 폴더의 권한을 확인합니다.",
      "PC를 재부팅하고 Microsoft Store를 실행하여 앱을 다시 설치합니다."
    ],
    "manualSteps_en": [
      "Go to Settings > Apps > Installed apps and select 'Advanced options' for the app.",
      "Click 'Reset' or 'Repair' on the app page to clear local data.",
      "Open File Explorer and verify permissions for the C:\\\\Program Files\\\\WindowsApps folder.",
      "Restart the PC and launch the Microsoft Store to reinstall the app."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/windows/win32/appxpkg/troubleshooting",
      "https://learn.microsoft.com/en-us/windows/application-management/apps-in-windows-10"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80073D05",
      "스토어 앱 삭제 오류",
      "Windows 11 앱 초기화",
      "Store App Removal Error",
      "AppxPackage failure"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-05T23:17:46.678Z",
    "updatedAt": "2026-12-14T18:15:57.558+09:00",
    "verifiedAt": "2026-11-05T23:17:46.678Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "id": "gh-0x80070005-mw461p9y",
    "category": "스토어/앱",
    "code": "0x80070005",
    "title": "Windows 스토어 앱 업데이트 차단 및 액세스 거부 오류 (0x80070005)",
    "title_en": "Fixing Windows Store Update Access Denied Error (0x80070005)",
    "symptoms": "Windows 최신 빌드에서 앱을 업데이트하려 할 때 권한 문제로 인해 '액세스가 거부되었습니다' 오류가 발생하며 앱 업데이트가 중단되는 현상입니다.",
    "symptoms_en": "Occurs during app updates in recent Windows builds due to permission conflicts, resulting in an 'Access Denied' message and update failure.",
    "script": "dism /online /cleanup-image /restorehealth; sfc /scannow; Get-AppXPackage *WindowsStore* -AllUsers | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\"}",
    "manualSteps": [
      "시작 메뉴에서 'wsreset.exe'를 입력하여 실행하고 스토어 캐시를 초기화합니다.",
      "Windows 업데이트 서비스가 실행 중인지 확인합니다.",
      "명령 프롬프트를 관리자 권한으로 실행하고 권한 복구 명령어를 수행합니다.",
      "타사 백신 소프트웨어를 일시 중지한 후 업데이트를 다시 시도합니다."
    ],
    "manualSteps_en": [
      "Type 'wsreset.exe' in the Start menu and run it to clear the Store cache.",
      "Ensure the Windows Update service is running.",
      "Run Command Prompt as Administrator and execute recovery commands.",
      "Temporarily disable third-party antivirus software and retry the update."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-resources"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070005",
      "스토어 업데이트 오류",
      "액세스 거부",
      "Store Access Denied",
      "App update error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-05T23:17:46.678Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-05T23:17:46.678Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0x80070490-mw4iyvuy",
    "category": "업데이트",
    "code": "0x80070490",
    "title": "Windows 10/11 누적 업데이트 설치 실패 오류 0x80070490 해결 방법",
    "title_en": "How to Fix Windows 10/11 Cumulative Update Installation Error 0x80070490",
    "symptoms": "Windows 업데이트 진행 시 패키지 설치 단계에서 'ERROR_NOT_FOUND' 상태 코드와 함께 0x80070490 오류가 발생하여 업데이트가 중단됩니다. 시스템 컴포넌트 기반 서비싱(CBS) 매니페스트 레지스트리 키가 손상되었거나 필요한 시스템 구성 요소 파일을 참조할 수 없을 때 발생합니다.",
    "symptoms_en": "Windows Update fails during the installation stage with error code 0x80070490 (ERROR_NOT_FOUND). This issue occurs when Component-Based Servicing (CBS) manifest registry entries are corrupted or when required update files cannot be located.",
    "script": "# Safe Repair Script for Windows Update Error 0x80070490\nWrite-Host 'Stopping Windows Update services...' -ForegroundColor Green\nStop-Service -Name wuauserv, bits, cryptsvc -Force -ErrorAction SilentlyContinue\n\nWrite-Host 'Running DISM Component Store Repair...' -ForegroundColor Green\n& dism.exe /Online /Cleanup-Image /RestoreHealth\n\nWrite-Host 'Running System File Checker...' -ForegroundColor Green\n& sfc /scannow\n\nWrite-Host 'Restarting Windows Update services...' -ForegroundColor Green\nStart-Service -Name wuauserv, bits, cryptsvc -ErrorAction SilentlyContinue\nWrite-Host 'Repair complete. Please reboot and retry Windows Update.' -ForegroundColor Yellow",
    "manualSteps": [
      "관리자 권한으로 Windows PowerShell 또는 명령 프롬프트를 실행합니다.",
      "DISM 도구를 실행하여 시스템 이미지 및 구성 요소 저장소를 복구합니다: dism /online /cleanup-image /restorehealth",
      "시스템 파일 무결성 검사를 실행합니다: sfc /scannow",
      "복구 프로세스가 완료되면 컴퓨터를 재부팅합니다.",
      "설정 > Windows 업데이트로 이동하여 업데이트를 다시 확인하고 설치를 진행합니다."
    ],
    "manualSteps_en": [
      "Open Windows PowerShell or Command Prompt as Administrator.",
      "Run the DISM tool to repair system component store: dism /online /cleanup-image /restorehealth",
      "Run System File Checker to repair corrupted files: sfc /scannow",
      "Restart the computer once the repair processes are complete.",
      "Go to Settings > Windows Update and click Check for updates to retry installation."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-server/installing-updates-features-roles/troubleshoot-windows-update-error-0x80070490"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070490",
      "Windows Update Error 0x80070490",
      "ERROR_NOT_FOUND",
      "CBS Manifest Corruption",
      "Windows 11 업데이트 오류"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-06T05:19:30.250Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-06T05:19:30.250Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0x80246007-mw4iyvuz",
    "category": "업데이트",
    "code": "0x80246007",
    "title": "Windows 10/11 업데이트 다운로드 중단 및 0x80246007 오류 해결 방법",
    "title_en": "Fix Windows 10/11 Update Download Stuck Error 0x80246007",
    "symptoms": "Windows 업데이트 다운로드 진행률이 특정 퍼센트에서 멈추거나 진행되지 않고 0x80246007 오류 메시지를 출력합니다. 배경 지능형 전송 서비스(BITS)가 중지되었거나 BITS 전송 작업 큐가 손상되어 패키지를 정상적으로 받지 못할 때 발생합니다.",
    "symptoms_en": "Windows Update download process gets stuck at a certain percentage and fails with error code 0x80246007. This occurs when the Background Intelligent Transfer Service (BITS) is stopped or its transfer job queue becomes corrupted.",
    "script": "# Safe BITS & Download Cache Reset Script for Error 0x80246007\nWrite-Host 'Configuring BITS Service...' -ForegroundColor Green\nSet-Service -Name BITS -StartupType Automatic -ErrorAction SilentlyContinue\nStart-Service -Name BITS -ErrorAction SilentlyContinue\n\nWrite-Host 'Clearing BITS Transfer Queue...' -ForegroundColor Green\nImport-Module BitsTransfer -ErrorAction SilentlyContinue\nGet-BitsTransfer -AllUsers | Remove-BitsTransfer -ErrorAction SilentlyContinue\n\nWrite-Host 'Resetting Windows Update Download Directory...' -ForegroundColor Green\nStop-Service -Name wuauserv -Force -ErrorAction SilentlyContinue\n$downloadDir = \"$env:SystemRoot\\SoftwareDistribution\\Download\"\nif (Test-Path $downloadDir) {\n    Remove-Item -Path \"$downloadDir\\*\" -Recurse -Force -ErrorAction SilentlyContinue\n}\nStart-Service -Name wuauserv -ErrorAction SilentlyContinue\nWrite-Host 'BITS reset completed. Retry Windows Update now.' -ForegroundColor Yellow",
    "manualSteps": [
      "키보드의 Win + R을 누르고 services.msc를 입력하여 서비스 관리자를 엽니다.",
      "'Background Intelligent Transfer Service (BITS)'를 찾아 두 번 클릭한 후 시작 유형을 '자동'으로 변경하고 '시작' 버튼을 누릅니다.",
      "관리자 권한 PowerShell을 열고 'Get-BitsTransfer | Remove-BitsTransfer'를 실행하여 멈춘 전송 작업을 취소합니다.",
      "Windows Update 서비스(wuauserv)를 일시 중지한 후 C:\\Windows\\SoftwareDistribution\\Download 폴더 내부 파일을 모두 삭제합니다.",
      "서비스를 다시 시작하고 Windows 업데이트를 재시도합니다."
    ],
    "manualSteps_en": [
      "Press Win + R, type services.msc, and press Enter to open Services manager.",
      "Locate 'Background Intelligent Transfer Service (BITS)', set its startup type to 'Automatic', and click 'Start'.",
      "Open PowerShell as Administrator and execute 'Get-BitsTransfer | Remove-BitsTransfer' to clear stalled queue items.",
      "Stop the Windows Update service (wuauserv) and clear all files inside C:\\Windows\\SoftwareDistribution\\Download.",
      "Restart the services and retry Windows Update."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-resources",
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-error-reference"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80246007",
      "Windows Update Error 0x80246007",
      "BITS Service Reset",
      "Windows 업데이트 다운로드 멈춤",
      "SoftwareDistribution Download Clear"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-06T05:19:30.250Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-06T05:19:30.250Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0x00000139-mw4uenly",
    "category": "시스템/블루스크린",
    "code": "0x00000139",
    "title": "Windows 10/11 KERNEL_SECURITY_CHECK_FAILURE (0x00000139) 블루스크린 오류 해결",
    "title_en": "Resolving KERNEL_SECURITY_CHECK_FAILURE (0x00000139) BSOD Error on Windows 10/11",
    "symptoms": "Windows 10/11 최신 누적 업데이트(23H2/24H2) 적용 후 시스템 작업 중이나 고사양 게임/프로그램 실행 시 'KERNEL_SECURITY_CHECK_FAILURE' 문구와 함께 0x00000139 블루스크린이 발생하며 시스템이 강제 재부팅됩니다. 커널 데이터 구조 손상 또는 메모리 무결성(HVCI) 기능과 충돌하는 호환되지 않는 드라이버로 인해 발생합니다.",
    "symptoms_en": "After applying recent cumulative updates on Windows 10/11 (23H2/24H2), a KERNEL_SECURITY_CHECK_FAILURE BSOD (0x00000139) occurs during general operation or under high workloads, forcing a system restart. This is primarily caused by corrupted kernel data structures or driver conflicts with Hypervisor-Protected Code Integrity (HVCI).",
    "script": "Write-Host 'Starting System File Diagnostics and Driver Verification...' -ForegroundColor Green\nsfc /scannow\ndism /online /cleanup-image /restorehealth\nWrite-Host 'Checking Hypervisor-Protected Code Integrity (HVCI) Status...' -ForegroundColor Yellow\nGet-CimInstance -ClassName Win32_DeviceGuard -Namespace root\\Microsoft\\Windows\\DeviceGuard | Select-Object VirtualizationBasedSecurityStatus, SecurityServicesRunning",
    "manualSteps": [
      "안전 모드로 부팅하여 SFC(sfc /scannow) 및 DISM 명령어를 실행하여 손상된 시스템 커널 파일을 복구합니다.",
      "Windows 보안 설정에서 '코어 격리 > 메모리 무결성' 옵션을 토글(꺼짐 후 재부팅 또는 켜짐)하여 드라이버 호환성을 검증합니다.",
      "최근 업데이트된 타사 보안 프로그램, 백신 또는 주요 드라이버(그래픽, 네트워크)를 최신 버전으로 업데이트하거나 제거합니다.",
      "Windows 메모리 진단 도구(mdsched.exe)를 실행하여 RAM의 물리적 불량 여부를 검사합니다."
    ],
    "manualSteps_en": [
      "Boot into Safe Mode and execute SFC (sfc /scannow) and DISM commands to repair corrupted kernel files.",
      "Navigate to Windows Security > Core Isolation > Memory Integrity and toggle the setting to resolve driver incompatibility.",
      "Update or uninstall recently updated third-party antivirus software or major hardware drivers (GPU, Network).",
      "Run Windows Memory Diagnostic (mdsched.exe) to check physical RAM modules for hardware defects."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x139--kernel-security-check-failure"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x00000139",
      "KERNEL_SECURITY_CHECK_FAILURE",
      "블루스크린 0x139",
      "메모리 무결성 블루스크린",
      "Windows 11 BSOD 0x139"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-06T10:39:41.830Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-06T10:39:41.830Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0x0000007b-mw4uenly",
    "category": "시스템/블루스크린",
    "code": "0x0000007B",
    "title": "Windows 10/11 INACCESSIBLE_BOOT_DEVICE (0x0000007B) 부팅 루프 블루스크린 해결",
    "title_en": "Resolving INACCESSIBLE_BOOT_DEVICE (0x0000007B) BSOD Boot Loop Error on Windows 10/11",
    "symptoms": "Windows 부팅 시작 단계에서 'INACCESSIBLE_BOOT_DEVICE' (0x0000007B) 오류 메시지가 표시되며 부팅에 실패하고 무한 재부팅됩니다. 최신 누적/보안 업데이트 설치 후 AHCI/NVMe 스토리지 컨트롤러 드라이버 손상, BCD(부팅 구성 데이터) 오류 또는 드라이버 필터 문제로 시스템 드라이브를 로드하지 못할 때 발생합니다.",
    "symptoms_en": "During system startup, an INACCESSIBLE_BOOT_DEVICE (0x0000007B) BSOD appears, preventing Windows from loading and causing continuous reboot loops. This occurs after Windows updates when storage controller drivers (AHCI/NVMe) are corrupted or BCD/storage filter driver configurations fail.",
    "script": "Write-Host 'Checking Storage Subsystem and Disk Volume Integrity...' -ForegroundColor Green\nGet-PhysicalDisk | Select-Object DeviceId, FriendlyName, OperationalStatus, HealthStatus\nGet-Volume | Select-Object DriveLetter, FileSystemLabel, DriveType, HealthStatus\nWrite-Host 'Verifying System Drive Accessibility...' -ForegroundColor Yellow\nTest-Path 'C:\\Windows\\System32\\drivers\\volsnap.sys'",
    "manualSteps": [
      "전원 재부팅 3회 시도로 Windows 복구 환경(WinRE)에 진입한 후 '문제 해결 > 고급 옵션 > 고급 시작'에서 안전 모드 부팅을 시도합니다.",
      "WinRE 명령 프롬프트에서 'bootrec /fixmbr', 'bootrec /fixboot', 'bootrec /rebuildbcd'를 실행하여 부팅 구성 데이터를 재구축합니다.",
      "메인보드 BIOS/UEFI 설정에 진입하여 SATA/NVMe 컨트롤러 모드가 기존 설치 방식(AHCI 또는 RAID/VMD)과 일치하는지 확인합니다.",
      "WinRE 환경에서 손상된 최신 누적 업데이트를 지우기 위해 DISM 오프라인령(dism /image:C:\\ /cleanup-image /revertpendingactions)을 실행합니다."
    ],
    "manualSteps_en": [
      "Access Windows Recovery Environment (WinRE) after three failed boots and attempt booting into Safe Mode.",
      "Open Command Prompt in WinRE and execute 'bootrec /fixmbr', 'bootrec /fixboot', and 'bootrec /rebuildbcd' to rebuild BCD.",
      "Enter BIOS/UEFI settings and verify SATA/NVMe operation mode matches system setup (AHCI vs. RAID/VMD).",
      "Run offline DISM cleanup command ('dism /image:C:\\ /cleanup-image /revertpendingactions') in WinRE to rollback pending updates."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x7b--inaccessible-boot-device",
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/performance/stop-error-7b-or-inaccessible-boot-device-troubleshooting"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x0000007B",
      "INACCESSIBLE_BOOT_DEVICE",
      "부팅 불가 블루스크린",
      "윈도우11 부팅 루프",
      "NVMe 드라이버 블루스크린"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-06T10:39:41.830Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-06T10:39:41.830Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0x8007001f-mw5160ms",
    "category": "오디오/사운드",
    "code": "0x8007001f",
    "title": "Windows 10/11 오디오 재생 및 드라이버 기능 장애 오류 (0x8007001f)",
    "title_en": "Windows 10/11 Audio Playback and Driver Failure Error (0x8007001f)",
    "symptoms": "Windows 10/11 최신 누적 업데이트 실행 또는 오디오 장치 사용 중 소리가 전혀 출력되지 않으며, 소리 문제 해결사 실행 시 '오디오 서비스를 시작할 수 없음' 또는 '장치가 작동하지 않음' 메시지와 함께 0x8007001f 오류가 발생합니다. 이는 시스템 오디오 하위 시스템과 오디오 드라이버 간의 통신 서비스 실패로 인해 발생합니다.",
    "symptoms_en": "After installing Windows updates or connecting audio devices, sound playback stops completely. Running the Sound Troubleshooter displays error 0x8007001f with messages indicating that audio services failed to initialize or the device is not functioning. This occurs due to communication pipeline failures between the audio driver and the Windows audio subsystem.",
    "script": "Stop-Service -Name \"Audiosrv\" -Force -ErrorAction SilentlyContinue\nStop-Service -Name \"AudioEndpointBuilder\" -Force -ErrorAction SilentlyContinue\nSet-Service -Name \"AudioEndpointBuilder\" -StartupType Automatic\nSet-Service -Name \"Audiosrv\" -StartupType Automatic\nStart-Service -Name \"AudioEndpointBuilder\" -ErrorAction SilentlyContinue\nStart-Service -Name \"Audiosrv\" -ErrorAction SilentlyContinue\nGet-Service -Name \"Audiosrv\", \"AudioEndpointBuilder\" | Select-Object Name, Status, StartType",
    "manualSteps": [
      "Windows 서비스(services.msc)를 실행하여 'Windows Audio' 및 'Windows Audio Endpoint Builder' 서비스의 시작 유형을 '자동'으로 변경하고 재시작합니다.",
      "장치 관리자(devmgmt.msc)를 열고 '사운드, 비디오 및 게임 컨트롤러' 아래의 오디오 드라이버(Realtek/Intel High Definition Audio 등)를 우클릭하여 '장치 제거'를 진행한 후 PC를 재부팅합니다.",
      "설정 > 시스템 > 소리 > 더 보기 소리 설정(Control Panel Sound)에서 기본 재생 장치 속성을 열고 '모든 음향 효과 비활성화(Disable all enhancements)'를 체크합니다.",
      "관리자 권한 명령 프롬프트에서 `sfc /scannow` 및 `DISM /Online /Cleanup-Image /RestoreHealth` 명령어를 실행하여 손상된 오디오 시스템 파일을 복구합니다."
    ],
    "manualSteps_en": [
      "Open Windows Services (services.msc), ensure 'Windows Audio' and 'Windows Audio Endpoint Builder' services are set to 'Automatic', and restart both services.",
      "Open Device Manager (devmgmt.msc), expand 'Sound, video and game controllers', right-click your audio driver (e.g., Realtek or Intel HD Audio), select 'Uninstall device', and reboot your PC.",
      "Go to Settings > System > Sound > More sound settings, open the Properties of your default playback device, and enable 'Disable all enhancements'.",
      "Run `sfc /scannow` and `DISM /Online /Cleanup-Image /RestoreHealth` in an elevated Command Prompt to repair corrupted system audio components."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--0-499-",
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/audio/"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x8007001f",
      "Windows Audio error 0x8007001f",
      "오디오 오류 0x8007001f",
      "사운드 문제 해결 0x8007001f",
      "Audio playback error 0x8007001f"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-06T13:48:56.115Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-06T13:48:56.115Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T08:55:34.236+09:00"
  },
  {
    "id": "gh-error-1068-mw5160ms",
    "category": "오디오/사운드",
    "code": "Error 1068",
    "title": "Windows Audio 서비스 종속성 시작 실패 오류 (Error 1068)",
    "title_en": "Windows Audio Service Dependency Failed to Start Error (Error 1068)",
    "symptoms": "Windows 10/11에서 작업 표시줄의 음량 아이콘에 빨간색 X 표시가 표시되고 소리가 재생되지 않습니다. 서비스(services.msc)에서 'Windows Audio(Audiosrv)' 서비스를 수동으로 시작하려고 시도할 때 '오류 1068: 종속성 서비스나 그룹이 시작될 수 없습니다'라는 오류 메시지가 나타나며 오디오 서비스가 비활성화됩니다.",
    "symptoms_en": "A red 'X' mark appears on the volume icon in the taskbar on Windows 10/11, rendering all sound output non-functional. Attempting to start the 'Windows Audio' (Audiosrv) service manually in services.msc yields 'Error 1068: The dependency service or group failed to start', indicating corrupted service dependencies like AudioEndpointBuilder or RPC.",
    "script": "$services = @(\"RpcSs\", \"DcomLaunch\", \"AudioEndpointBuilder\", \"Audiosrv\")\nforeach ($svc in $services) {\n    Set-Service -Name $svc -StartupType Automatic -ErrorAction SilentlyContinue\n    Start-Service -Name $svc -ErrorAction SilentlyContinue\n    $st = Get-Service -Name $svc -ErrorAction SilentlyContinue\n    Write-Host \"$($svc): $($st.Status)\"\n}",
    "manualSteps": [
      "Windows 서비스(services.msc)를 실행하여 'RPC Endpoint Mapper', 'DCOM Server Process Launcher', 'Windows Audio Endpoint Builder' 서비스가 모두 '실행 중' 및 '자동' 상태인지 확인합니다.",
      "관리자 권한 명령 프롬프트를 열고 `net localgroup Administrators /add localservice` 및 `net localgroup Administrators /add networkservice`를 실행하여 서비스 계정 권한을 복원합니다.",
      "레지스트리 편집기(regedit)에서 `HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Services\\Audiosrv` 경로로 이동하여 `DependOnService` 항목에 `AudioEndpointBuilder`, `RpcSs` 값이 올바르게 지정되어 있는지 점검합니다.",
      "시스템을 재부팅한 후 Windows Audio 서비스가 정상적으로 자동 시작되는지 확인합니다."
    ],
    "manualSteps_en": [
      "Open Windows Services (services.msc) and verify that 'RPC Endpoint Mapper', 'DCOM Server Process Launcher', and 'Windows Audio Endpoint Builder' are all set to 'Automatic' and currently 'Running'.",
      "Open Command Prompt as Administrator and execute `net localgroup Administrators /add localservice` and `net localgroup Administrators /add networkservice` to restore proper service account permissions.",
      "Open Registry Editor (regedit), navigate to `HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Services\\Audiosrv`, and check if `DependOnService` contains `AudioEndpointBuilder` and `RpcSs`.",
      "Restart the computer and verify that the Windows Audio service automatically starts without error."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--1000-1299-",
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/audio/"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Error 1068",
      "Windows Audio Error 1068",
      "오디오 서비스 오류 1068",
      "Audiosrv Error 1068",
      "AudioEndpointBuilder 1068"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-06T13:48:56.115Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-06T13:48:56.115Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T08:55:34.236+09:00"
  },
  {
    "id": "gh-0x00000139--kernel-security-check-failure--mw5kbi0m",
    "category": "시스템/블루스크린",
    "code": "0x00000139 (KERNEL_SECURITY_CHECK_FAILURE)",
    "title": "Windows 11 최신 보안 업데이트 이후 발생하는 커널 보안 검사 실패",
    "title_en": "Kernel Security Check Failure after Windows 11 latest security updates",
    "symptoms": "최신 윈도우 업데이트 후 특정 드라이버나 시스템 파일의 무결성 검증 실패로 인한 블루스크린 발생",
    "symptoms_en": "Blue screen occurrence due to integrity check failure of specific drivers or system files after recent Windows updates",
    "script": "sfc /scannow; DISM /Online /Cleanup-Image /RestoreHealth; driverquery /v",
    "manualSteps": [
      "안전 모드로 부팅합니다.",
      "장치 관리자에서 그래픽 및 네트워크 드라이버를 최신 버전으로 업데이트하거나 롤백합니다.",
      "명령 프롬프트를 관리자 권한으로 실행하고 시스템 파일 검사를 수행합니다.",
      "최근 설치된 타사 보안 소프트웨어를 일시적으로 제거합니다."
    ],
    "manualSteps_en": [
      "Boot into Safe Mode.",
      "Update or roll back Graphics and Network drivers in Device Manager.",
      "Run Command Prompt as administrator and perform system file verification.",
      "Temporarily uninstall recently installed third-party security software."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x139--kernel-security-check-failure"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "블루스크린",
      "커널 보안 오류",
      "0x139 해결",
      "Blue Screen",
      "Kernel Security Check Failure",
      "0x00000139 Fix"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-06T22:45:04.630Z",
    "updatedAt": "2026-11-06T22:45:04.630Z",
    "verifiedAt": "2026-11-06T22:45:04.630Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T07:08:04.520+09:00"
  },
  {
    "id": "gh-0x000000f4--critical-object-termination--mw5kbi0m",
    "category": "시스템/블루스크린",
    "code": "0x000000F4 (CRITICAL_OBJECT_TERMINATION)",
    "title": "Windows 시스템 서비스 비정상 종료 및 블루스크린 발생",
    "title_en": "Critical Object Termination and Blue Screen occurrence",
    "symptoms": "시스템 프로세스에 필요한 중요 데이터 객체가 예기치 않게 종료되어 블루스크린이 발생하는 현상",
    "symptoms_en": "Blue screen caused by the unexpected termination of critical data objects required for system processes",
    "script": "netsh int ip reset; ipconfig /flushdns; Get-AppXPackage -AllUsers | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\"}",
    "manualSteps": [
      "디스크 오류 검사(chkdsk /f /r)를 수행하여 파일 시스템 무결성을 확인합니다.",
      "메모리 진단 도구를 실행하여 RAM 하드웨어 결함 여부를 확인합니다.",
      "시스템 설정에서 빠른 시작 켜기 옵션을 비활성화합니다.",
      "최근 설치된 하드웨어 변경 사항을 되돌립니다."
    ],
    "manualSteps_en": [
      "Run disk error check (chkdsk /f /r) to verify file system integrity.",
      "Run Windows Memory Diagnostic tool to check for RAM hardware defects.",
      "Disable the 'Turn on fast startup' option in System settings.",
      "Revert any recently installed hardware changes."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0xf4--critical-object-termination"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "시스템 중단",
      "블루스크린 0xF4",
      "치명적 오류",
      "Critical Object Termination",
      "BSOD 0x000000F4",
      "System Crash"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-06T22:45:04.630Z",
    "updatedAt": "2026-11-06T22:45:04.630Z",
    "verifiedAt": "2026-11-06T22:45:04.630Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T07:08:04.520+09:00"
  },
  {
    "id": "gh-0x80073d05-mw5xbeoj",
    "category": "스토어/앱",
    "code": "0x80073D05",
    "title": "Microsoft Store 앱 제거 잔여물로 인한 설치 실패 오류",
    "title_en": "Installation Failure due to Remaining Microsoft Store App Fragments",
    "symptoms": "Windows 11/10 최신 업데이트 이후, 이전에 제거한 앱을 다시 설치하려고 할 때 발생하며, 시스템에 남아있는 이전 패키지 폴더와 충돌하여 앱 설치가 차단됨.",
    "symptoms_en": "Occurs after recent Windows 11/10 updates when attempting to reinstall previously removed apps; conflicts with lingering package folders in the system directory block the installation.",
    "script": "Get-AppxPackage -AllUsers | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\"}; Get-AppXProvisionedPackage -online | Foreach {Add-AppxProvisionedPackage -Online -PackageName $_.PackageName}",
    "manualSteps": [
      "Windows 검색창에 'wsreset.exe'를 입력하고 관리자 권한으로 실행합니다.",
      "C:\\Program Files\\WindowsApps 폴더의 소유권을 확인하고 필요 시 접근 권한을 부여합니다.",
      "설정 > 앱 > 설치된 앱에서 문제가 되는 앱을 찾아 '고급 옵션'의 '초기화'를 실행합니다.",
      "시스템을 다시 시작한 후 Microsoft Store에서 다시 설치를 시도합니다."
    ],
    "manualSteps_en": [
      "Type 'wsreset.exe' in the Windows search bar and run as administrator.",
      "Check the ownership of the C:\\\\Program Files\\\\WindowsApps folder and grant access if necessary.",
      "Go to Settings > Apps > Installed Apps, locate the app, and select 'Reset' under 'Advanced options'.",
      "Restart the system and try installing again from the Microsoft Store."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80073D05",
      "스토어 앱 설치 오류",
      "Microsoft Store App Install Error",
      "AppxDeploymentFailure"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-07T04:48:55.315Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-07T04:48:55.315Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0x8007000b-mw5xbeoj",
    "category": "스토어/앱",
    "code": "0x8007000B",
    "title": "Windows 스토어 앱 업데이트 중 잘못된 형식 오류",
    "title_en": "Invalid Format Error during Windows Store App Update",
    "symptoms": "최신 윈도우 환경에서 앱 업데이트 실행 시 라이브러리 파일이 올바르게 로드되지 않거나 패키지 인덱스 불일치로 인해 발생하는 오류입니다.",
    "symptoms_en": "An error occurring during app updates in the latest Windows environment, caused by failure to correctly load library files or package index mismatches.",
    "script": "sfc /scannow; DISM /Online /Cleanup-Image /RestoreHealth; Get-AppXPackage -AllUsers *Microsoft.WindowsStore* | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\"}",
    "manualSteps": [
      "명령 프롬프트를 관리자 권한으로 실행합니다.",
      "위의 스크립트 중 DISM과 SFC 명령어를 순차적으로 입력하여 시스템 파일을 복구합니다.",
      "서비스 창(services.msc)을 열고 'Microsoft Store Install Service'가 실행 중인지 확인합니다.",
      "Windows 업데이트를 최신 상태로 유지하고 스토어 캐시를 삭제합니다."
    ],
    "manualSteps_en": [
      "Run Command Prompt as administrator.",
      "Execute the DISM and SFC commands from the script above sequentially to repair system files.",
      "Open the Services window (services.msc) and verify that the 'Microsoft Store Install Service' is running.",
      "Keep Windows updated and clear the Store cache."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/en-us/windows/using-system-file-checker-in-windows-365e0031-36b1-6031-f804-8fd86e0ef4ca",
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-resources"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x8007000B",
      "스토어 업데이트 오류",
      "Store Update Failed",
      "Invalid Image Format"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-07T04:48:55.315Z",
    "updatedAt": "2026-11-07T04:48:55.315Z",
    "verifiedAt": "2026-11-07T04:48:55.315Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T09:01:10.346+09:00"
  },
  {
    "id": "gh-0x800704cf-mw6du650",
    "category": "네트워크",
    "code": "0x800704cf",
    "title": "네트워크 위치에 액세스할 수 없음 (네트워크 경로를 찾을 수 없음)",
    "title_en": "Network Path Not Found (Error 0x800704cf)",
    "symptoms": "Windows 10/11 업데이트 후 로컬 네트워크 공유 폴더나 NAS에 접근할 때 발생하는 오류로, TCP/IP 스택 또는 네트워크 어댑터 구성이 손상되었을 때 나타납니다.",
    "symptoms_en": "This error occurs when attempting to access local network shares or NAS after recent Windows 10/11 updates, typically caused by corrupted TCP/IP stack or network adapter configurations.",
    "script": "netsh int ip reset; netsh winsock reset; ipconfig /flushdns",
    "manualSteps": [
      "제어판에서 '네트워크 및 공유 센터'를 엽니다.",
      "어댑터 설정 변경을 클릭합니다.",
      "사용 중인 네트워크 어댑터를 마우스 오른쪽 버튼으로 클릭하고 '속성'을 선택합니다.",
      "Microsoft 네트워크용 클라이언트의 체크를 해제했다가 다시 체크하고 확인을 누릅니다."
    ],
    "manualSteps_en": [
      "Open 'Network and Sharing Center' from the Control Panel.",
      "Click on 'Change adapter settings'.",
      "Right-click your network adapter and select 'Properties'.",
      "Uncheck 'Client for Microsoft Networks', click OK, then re-check it and click OK again."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/cannot-access-shared-folder-file-explorer",
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--1000-1299-"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x800704cf 해결",
      "네트워크 경로 찾을 수 없음",
      "0x800704cf fix",
      "Network path not found error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-07T12:31:24.564Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-07T12:31:24.564Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T14:15:05.361+09:00"
  },
  {
    "id": "gh-0x80244010-mw6du651",
    "category": "네트워크",
    "code": "0x80244010",
    "title": "Windows 업데이트 서비스 네트워크 연결 시간 초과",
    "title_en": "Windows Update Network Connection Timeout (0x80244010)",
    "symptoms": "Windows 업데이트를 확인할 때 네트워크 통신이 원활하지 않아 발생하는 오류로, 최근 보안 패치 적용 과정에서 프록시 설정 오류나 캐시 데이터 충돌로 인해 발생합니다.",
    "symptoms_en": "An error that occurs when Windows Update fails to communicate due to connection timeouts, often triggered by proxy misconfigurations or corrupted cache data during recent security patch cycles.",
    "script": "dism /online /cleanup-image /restorehealth; sfc /scannow",
    "manualSteps": [
      "Windows 검색에서 'cmd'를 입력하고 관리자 권한으로 실행합니다.",
      "net stop wuauserv를 입력하여 업데이트 서비스를 중지합니다.",
      "C:\\\\Windows\\\\SoftwareDistribution 폴더의 내용을 삭제합니다.",
      "net start wuauserv를 입력하여 서비스를 다시 시작합니다."
    ],
    "manualSteps_en": [
      "Type 'cmd' in Windows search and run as Administrator.",
      "Type 'net stop wuauserv' to stop the update service.",
      "Delete the contents of the C:\\\\Windows\\\\SoftwareDistribution folder.",
      "Type 'net start wuauserv' to restart the service."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/en-us/windows/troubleshoot-problems-updating-windows-188c2b0f-10a7-d72f-65b8-32d177eb136c"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80244010 해결",
      "Windows 업데이트 오류",
      "0x80244010 fix",
      "Windows update connection timeout"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-07T12:31:24.564Z",
    "updatedAt": "2026-11-07T12:31:24.564Z",
    "verifiedAt": "2026-11-07T12:31:24.564Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T07:08:04.520+09:00"
  },
  {
    "id": "gh-0x800704cf-mw6x1z5b",
    "category": "네트워크",
    "code": "0x800704cf",
    "title": "Windows 10/11 네트워크 위치 연결 실패 오류 0x800704cf 해결 방법",
    "title_en": "How to Fix Windows 10/11 Network Error 0x800704cf (Network Location Cannot Be Reached)",
    "symptoms": "Windows 10/11 환경에서 네트워크 공유 폴더 액세스, Microsoft 계정 로그인, 또는 네트워크 프록시 연결 시 'Error 0x800704cf: 네트워크 위치에 도달할 수 없습니다'라는 오류 메시지가 표시되는 현상입니다. 최근 Windows 보안 업데이트 후 TCP/IP 스택 캐시 손상, Microsoft 네트워크용 클라이언트 바인딩 해제, 또는 가상 네트워크 어댑터 충돌로 인해 발생합니다.",
    "symptoms_en": "Occurs when accessing shared network drives, signing into Microsoft accounts, or using network connections, displaying 'Error 0x800704cf: The network location cannot be reached.' It is commonly caused by TCP/IP stack cache corruption, unbound Client for Microsoft Networks properties, or virtual network adapter conflicts after recent Windows updates.",
    "script": "# PowerShell Network Diagnostic & Reset Script for 0x800704cf\nWrite-Host 'Resetting TCP/IP Stack, Winsock, and Flushing DNS Cache...' -ForegroundColor Cyan\nnetsh winsock reset\nnetsh int ip reset\nipconfig /flushdns\nipconfig /registerdns\nipconfig /release\nipconfig /renew\nGet-NetAdapter | Enable-NetAdapterBinding -ComponentID ms_netbios -ErrorAction SilentlyContinue\nWrite-Host 'Network reset complete. Restart system to apply changes.' -ForegroundColor Green",
    "manualSteps": [
      "제어판 > 네트워크 및 공유 센터 > 어댑터 설정 변경에서 현재 네트워크 속성을 열고 'Microsoft 네트워크용 클라이언트'가 체크되어 있는지 확인합니다.",
      "장치 관리자를 실행한 후 [보기] > [숨겨진 장치 표시]를 선택하여 미사용 네트워크 어댑터 및 문제 있는 가상 어댑터를 제거합니다.",
      "명령 프롬프트를 관리자 권한으로 실행하고 'netsh winsock reset' 및 'netsh int ip reset' 명령을 수행합니다.",
      "자격 증명 관리자(Credential Manager)에 접속하여 저장된 Windows 네트워크 자격 증명 중 오류를 일으키는 대상을 삭제 후 재연결합니다."
    ],
    "manualSteps_en": [
      "Open Control Panel > Network and Sharing Center > Change adapter settings, open Network Properties, and verify 'Client for Microsoft Networks' is checked.",
      "Open Device Manager, select View > Show hidden devices, and remove unused virtual network adapters.",
      "Run Command Prompt as Administrator and execute 'netsh winsock reset' and 'netsh int ip reset'.",
      "Open Credential Manager, navigate to Windows Credentials, and remove outdated network credentials causing authentication conflicts."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/cannot-access-shared-folder-file-explorer",
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--1000-1299-"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x800704cf",
      "네트워크 위치에 도달할 수 없습니다",
      "Network location cannot be reached",
      "Windows 네트워크 오류 0x800704cf",
      "TCP/IP 초기화",
      "Netsh winsock reset"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-07T21:29:21.455Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-07T21:29:21.455Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T14:15:05.361+09:00"
  },
  {
    "id": "gh-0x80072efe-mw6x1z5b",
    "category": "네트워크",
    "code": "0x80072efe",
    "title": "Windows 10/11 네트워크 연결 중단 오류 0x80072efe 해결 방법",
    "title_en": "How to Fix Windows 10/11 Network Connection Aborted Error 0x80072efe",
    "symptoms": "Windows Update 수행 시 또는 Microsoft 온라인 서비스 연결 중 'ERROR_INTERNET_CONNECTION_ABORTED (0x80072efe)' 오류가 나타나며 다운로드가 중단되는 현상입니다. 2024-2025년 최신 Windows 보안 정책 업데이트 이후 TLS 1.2/1.3 암호화 프로토콜 비활성화, WinHTTP 프록시 설정 오염, 또는 Catroot2/SoftwareDistribution 업데이트 캐시 손상으로 서버 통신 연결이 강제 종료되며 발생합니다.",
    "symptoms_en": "Displays 'ERROR_INTERNET_CONNECTION_ABORTED (0x80072efe)' while running Windows Update or connecting to Microsoft server endpoints. The server connection is prematurely aborted due to disabled TLS 1.2/1.3 security protocols, corrupted WinHTTP proxy settings, or corrupted update cache folders following recent Windows updates.",
    "script": "# PowerShell Script to Fix 0x80072efe Connection Aborted Error\nWrite-Host 'Enabling TLS 1.2/1.3 and resetting WinHTTP Proxy...' -ForegroundColor Cyan\n[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 -bor [Net.SecurityProtocolType]::Tls13\nnetsh winhttp reset proxy\nStop-Service -Name wuauserv, cryptSvc, bits, msiserver -Force -ErrorAction SilentlyContinue\nRename-Item -Path 'C:\\Windows\\SoftwareDistribution' -NewName 'SoftwareDistribution.old' -Force -ErrorAction SilentlyContinue\nRename-Item -Path 'C:\\Windows\\System32\\catroot2' -NewName 'catroot2.old' -Force -ErrorAction SilentlyContinue\nStart-Service -Name wuauserv, cryptSvc, bits, msiserver -ErrorAction SilentlyContinue\nWrite-Host 'TLS protocols restored and update components successfully reset.' -ForegroundColor Green",
    "manualSteps": [
      "인터넷 옵션(inetcpl.cpl) 실행 후 [고급] 탭에서 'TLS 1.2 사용' 및 'TLS 1.3 사용' 옵션이 모두 체크되어 있는지 확인하고 적용합니다.",
      "관리자 권한 명령 프롬프트에서 'netsh winhttp reset proxy'를 실행하여 잘못 설정된 WinHTTP 프록시를 초기화합니다.",
      "Windows Update 관련 서비스(wuauserv, cryptSvc, bits)를 중지하고 C:\\Windows\\SoftwareDistribution 및 Catroot2 폴더의 이름을 변경하여 캐시를 재설정합니다.",
      "시스템 파일 검사기 명령어(sfc /scannow 및 DISM /Online /Cleanup-Image /RestoreHealth)를 실행하여 손상된 네트워크 DLL 파일을 복구합니다."
    ],
    "manualSteps_en": [
      "Run 'inetcpl.cpl', go to the Advanced tab, and ensure both 'Use TLS 1.2' and 'Use TLS 1.3' options are checked.",
      "Open Command Prompt as Administrator and run 'netsh winhttp reset proxy' to clear proxy configurations.",
      "Stop Windows Update services (wuauserv, cryptSvc, bits) and rename C:\\Windows\\SoftwareDistribution and Catroot2 folders to rebuild update caches.",
      "Execute System File Checker commands (sfc /scannow and DISM) to repair corrupted network system files."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/en-us/windows/experience/connectivity-networking/fix-ethernet-connection-problems-in-windows",
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/installing-updates-features-roles/windows-update-issues-troubleshooting"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80072efe",
      "ERROR_INTERNET_CONNECTION_ABORTED",
      "Windows Update 네트워크 오류",
      "TLS 1.2 활성화",
      "WinHTTP 프록시 재설정",
      "SoftwareDistribution 초기화"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-07T21:29:21.455Z",
    "updatedAt": "2026-11-07T21:29:21.455Z",
    "verifiedAt": "2026-11-07T21:29:21.455Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-19T07:08:04.520+09:00"
  },
  {
    "id": "gh-0x80073d02-mw7cfs5c",
    "category": "스토어/앱",
    "code": "0x80073D02",
    "title": "Windows 10/11 Microsoft Store 앱 업데이트 오류 0x80073D02 해결 방법",
    "title_en": "How to Fix Microsoft Store App Update Error 0x80073D02 in Windows 10/11",
    "symptoms": "Microsoft Store에서 앱이나 게임을 설치 또는 업데이트할 때 0x80073D02 오류가 발생하며 진행이 중단됩니다. 이 오류는 업데이트하려는 애플리케이션 또는 관련 백그라운드 프로세스가 현재 실행 중이어서 시스템이 앱 패키지 리소스를 수정하거나 교체하지 못할 때 주로 발생합니다.",
    "symptoms_en": "Error 0x80073D02 occurs when installing or updating apps or games from the Microsoft Store, causing installation to fail. This typically happens because the application or its associated background process is currently running, preventing Windows from modifying package resources.",
    "script": "Get-Process -Name 'WinStore.App', 'StoreExperienceHost' -ErrorAction SilentlyContinue | Stop-Process -Force\nStart-Process 'wsreset.exe' -Wait\nGet-AppxPackage -AllUsers *WindowsStore* | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\"}",
    "manualSteps": [
      "작업 관리자(Ctrl + Shift + Esc)를 열고 실행 중인 Microsoft Store 및 관련 앱 백그라운드 프로세스를 찾아 모두 종료합니다.",
      "Win + R 키를 눌러 실행 창을 열고 'wsreset.exe'를 입력한 후 확인을 눌러 Microsoft Store 캐시를 초기화합니다.",
      "설정 > 앱 > 설치된 앱으로 이동하여 'Microsoft Store' 항목의 [고급 옵션]을 클릭한 후 [복구] 및 [초기화]를 실행합니다.",
      "PowerShell을 관리자 권한으로 실행하고 Microsoft Store 패키지 재등록 명령어를 수행한 후 컴퓨터를 재부팅합니다."
    ],
    "manualSteps_en": [
      "Open Task Manager (Ctrl + Shift + Esc) and end any running Microsoft Store and related application background processes.",
      "Press Win + R, type 'wsreset.exe', and press Enter to reset the Microsoft Store cache.",
      "Go to Settings > Apps > Installed apps, find 'Microsoft Store', click 'Advanced options', and select 'Repair' followed by 'Reset'.",
      "Launch PowerShell as Administrator, execute the Microsoft Store package re-registration command, and restart your PC."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80073D02",
      "Microsoft Store 오류",
      "스토어 앱 업데이트 실패",
      "AppX deployment error 0x80073D02",
      "Store app update error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-08T04:39:59.807Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-08T04:39:59.807Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T14:15:05.361+09:00"
  },
  {
    "id": "gh-0x80073d05-mw7cfs5c",
    "category": "스토어/앱",
    "code": "0x80073D05",
    "title": "Windows 10/11 Microsoft Store 패키지 데이터 삭제 실패 오류 0x80073D05 해결 방법",
    "title_en": "How to Fix Microsoft Store App Data Deletion Error 0x80073D05 in Windows 10/11",
    "symptoms": "Microsoft Store에서 앱을 업데이트하거나 재설치할 때 ERROR_DELETING_EXISTING_APPLICATIONDATA_STORE_FAILED(0x80073D05) 오류가 발생하며 다운로드가 실패합니다. 시스템이 이전 앱 패키지의 애플리케이션 데이터 폴더(LocalState/LocalCache)를 삭제하려 할 때 데이터 손상이나 파일 잠금으로 인해 접근이 거부되는 경우 발생합니다.",
    "symptoms_en": "When updating or reinstalling apps from the Microsoft Store, the download fails with error code 0x80073D05 (ERROR_DELETING_EXISTING_APPLICATIONDATA_STORE_FAILED). This occurs when Windows attempts to delete existing application data folders (such as LocalState/LocalCache) from previous installations but encounters corruption or access restrictions.",
    "script": "Stop-Service -Name 'AppXSvc' -Force -ErrorAction SilentlyContinue\n$cachePath = \"$env:LOCALAPPDATA\\Packages\\Microsoft.WindowsStore_8wekyb3d8bbwe\\LocalCache\"\nif (Test-Path $cachePath) { Remove-Item -Path \"$cachePath\\*\" -Recurse -Force -ErrorAction SilentlyContinue }\nStart-Service -Name 'AppXSvc' -ErrorAction SilentlyContinue\nGet-AppxPackage -AllUsers *Microsoft.WindowsStore* | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\"}",
    "manualSteps": [
      "Win + R 키를 눌러 실행 창을 열고 '%localappdata%\\Packages\\Microsoft.WindowsStore_8wekyb3d8bbwe' 경로를 입력합니다.",
      "LocalCache 폴더 내부로 이동하여 포함된 모든 파일과 폴더를 삭제합니다.",
      "서비스 관리자(services.msc)를 열고 'AppX Deployment Service (AppXSvc)' 항목을 찾아 서비스를 다시 시작합니다.",
      "관리자 권한으로 PowerShell을 실행하여 Microsoft Store 앱을 다시 등록하고 스토어를 재열어 다운로드를 재시도합니다."
    ],
    "manualSteps_en": [
      "Press Win + R, type '%localappdata%\\Packages\\Microsoft.WindowsStore_8wekyb3d8bbwe', and press Enter.",
      "Open the 'LocalCache' folder and delete all files and subfolders contained inside it.",
      "Open Services (services.msc), locate 'AppX Deployment Service (AppXSvc)', and restart the service.",
      "Run PowerShell as Administrator, execute the Microsoft Store re-registration script, and retry downloading from the Store."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting",
      "https://learn.microsoft.com/en-us/windows/uwp/packaging/app-capability-declarations"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80073D05",
      "ERROR_DELETING_EXISTING_APPLICATIONDATA_STORE_FAILED",
      "스토어 캐시 삭제 오류",
      "Microsoft Store AppData error",
      "AppX deployment failure 0x80073D05"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-08T04:39:59.807Z",
    "updatedAt": "2026-12-13T09:26:26.124Z",
    "verifiedAt": "2026-11-08T04:39:59.807Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "id": "gh-0xc004c003-mw7txn5j",
    "category": "정품인증",
    "code": "0xC004C003",
    "title": "Windows 10/11 정품 인증 오류 0xC004C003 (제품 키 차단 및 라이선스 유효성 검사 실패) 해결 방법",
    "title_en": "Fix Windows 10/11 Activation Error 0xC004C003 (Product Key Blocked or Invalid License)",
    "symptoms": "Windows 정품 인증 설정 페이지에 '입력한 제품 키가 작동하지 않습니다' 또는 오류 코드 0xC004C003이 표시됩니다. 메인보드 교체 등 주요 하드웨어 변경 후 디지털 라이선스가 정상 연결되지 않거나 마이크로소프트 정품 인증 서버에서 유효하지 않은 라이선스로 인식할 때 발생합니다.",
    "symptoms_en": "The Windows Activation settings page displays 'The product key you entered didn't work' or error code 0xC004C003. This occurs when a digital license fails to re-activate after significant hardware changes (such as a motherboard replacement) or when the activation server flags the product key as invalid.",
    "script": "# PowerShell Diagnostic & Repair Script for Activation Error 0xC004C003\nWrite-Host 'Restarting Software Protection Service (sppsvc)...' -ForegroundColor Cyan\nStop-Service -Name sppsvc -Force -ErrorAction SilentlyContinue\nStart-Service -Name sppsvc\n\nWrite-Host 'Checking BIOS Embedded OEM Product Key...' -ForegroundColor Cyan\n$oemKey = (Get-CimInstance -ClassName SoftwareLicensingService).OA3xOriginalProductKey\n\nif ($oemKey) {\n    Write-Host \"Found embedded OEM Key: $oemKey. Re-applying key...\" -ForegroundColor Green\n    cscript //nologo C:\\Windows\\System32\\slmgr.vbs /ipk $oemKey\n    cscript //nologo C:\\Windows\\System32\\slmgr.vbs /ato\n} else {\n    Write-Host 'No embedded OEM Key found in BIOS. Attempting to force activation refresh...' -ForegroundColor Yellow\n    cscript //nologo C:\\Windows\\System32\\slmgr.vbs /ato\n}",
    "manualSteps": [
      "[설정] > [시스템] > [정품 인증] 메뉴로 이동하여 [문제 해결] 버튼을 실행합니다.",
      "메인보드 등 하드웨어를 변경한 경우 '최근에 이 장치의 하드웨어를 변경했습니다' 링크를 선택하고 기존 Microsoft 계정으로 로그인하여 디지털 라이선스를 재연결합니다.",
      "관리자 권한으로 명령 프롬프트를 열고 `slmgr.vbs /rearm`을 입력한 뒤 PC를 재부팅합니다.",
      "올바른 25자리 Windows 정품 제품 키를 다시 입력하거나 Microsoft 고객 지원을 통해 키 차단 해제를 요청합니다."
    ],
    "manualSteps_en": [
      "Go to [Settings] > [System] > [Activation] and click on the [Troubleshoot] option.",
      "If you recently replaced hardware, select 'I changed hardware on this device recently' and sign in with your linked Microsoft account to re-bind the digital license.",
      "Open Command Prompt as Administrator, execute `slmgr.vbs /rearm`, and restart your computer.",
      "Re-enter a valid 25-character Windows product key or contact Microsoft Support if the product key was incorrectly blocked."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-server/licensing-and-activation/activation-error-0xc004c003-product-key-blocked"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC004C003",
      "Windows 정품인증 0xC004C003",
      "제품 키 차단 오류",
      "Windows 11 activation error 0xC004C003",
      "slmgr rearm 정품인증"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-08T12:49:46.614Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-08T12:49:46.614Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0x803fa067-mw7txn5j",
    "category": "정품인증",
    "code": "0x803FA067",
    "title": "Windows 10/11 Home에서 Pro 에디션 업그레이드 실패 및 오류 0x803FA067 해결 방법",
    "title_en": "Fix Windows 10/11 Activation Error 0x803FA067 (Home to Pro Edition Upgrade Failure)",
    "symptoms": "Windows 10 또는 11 Home 에디션에서 Pro 에디션 라이선스 키를 입력하여 에디션 업그레이드를 시도할 때 'Windows를 게시 버전으로 업데이트할 수 없습니다. 오류 코드 0x803FA067' 메시지가 출력되며 업그레이드가 중단됩니다.",
    "symptoms_en": "When attempting to upgrade from Windows 10/11 Home to Pro edition by entering a product key, the upgrade process fails with the error message 'We couldn't upgrade your copy of Windows. Error code 0x803FA067'.",
    "script": "# PowerShell Script to Bypass Activation Server Check during Home-to-Pro Upgrade\nWrite-Host 'Temporarily disabling active network adapters...' -ForegroundColor Cyan\n$adapters = Get-NetAdapter | Where-Object Status -eq 'Up'\n$adapters | Disable-NetAdapter -Confirm:$false\n\nWrite-Host 'Applying Windows Pro Default Generic Key for Edition Upgrade...' -ForegroundColor Yellow\n$genericProKey = 'VK7JG-NPHTM-C97JM-9MPGT-3V66T'\ncscript //nologo C:\\Windows\\System32\\slmgr.vbs /ipk $genericProKey\n\nWrite-Host 'Re-enabling network adapters...' -ForegroundColor Green\n$adapters | Enable-NetAdapter -Confirm:$false\n\nWrite-Host 'Script completed. Please restart your PC to complete the Pro upgrade, then activate with your digital license/key.' -ForegroundColor Cyan",
    "manualSteps": [
      "네트워크 연결(Wi-Fi 또는 이더넷 케이블)을 일시적으로 완전 해제합니다.",
      "[설정] > [시스템] > [정품 인증] > [제품 키 변경] 메뉴를 클릭합니다.",
      "기본 Pro 업그레이드 전용 범용 키인 `VK7JG-NPHTM-C97JM-9MPGT-3V66T`를 입력하고 업그레이드를 시작합니다.",
      "시스템 재부팅 후 Windows Pro 에디션으로 변경되면 인터넷을 다시 연결합니다.",
      "[제품 키 변경]을 다시 선택하여 구매한 25자리 정품 Windows Pro 키를 입력하고 최종 정품 인증을 완료합니다."
    ],
    "manualSteps_en": [
      "Disconnect your active internet connection (Wi-Fi or Ethernet cable).",
      "Navigate to [Settings] > [System] > [Activation] and click [Change product key].",
      "Enter the generic Windows Pro upgrade key `VK7JG-NPHTM-C97JM-9MPGT-3V66T` and initiate the edition upgrade.",
      "Once the PC restarts and updates to Windows Pro, reconnect to the internet.",
      "Return to Activation settings, click [Change product key], and enter your genuine Windows Pro product key to complete final activation."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/upgrade/windows-edition-upgrades",
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/licensing-and-activation/troubleshoot-activation-error-codes"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x803FA067",
      "Windows Home Pro 업그레이드 오류",
      "Windows 11 Pro 업그레이드 0x803FA067",
      "VK7JG-NPHTM-C97JM-9MPGT-3V66T",
      "Windows activation error 0x803FA067"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-08T12:49:46.614Z",
    "updatedAt": "2026-12-13T09:26:26.124Z",
    "verifiedAt": "2026-11-08T12:49:46.614Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "id": "gh-0x800704ec-mw8d09eu",
    "category": "보안/백신",
    "code": "0x800704ec",
    "title": "Windows 10/11 Windows Defender 실행 차단 오류 0x800704ec 해결 방법",
    "title_en": "How to Fix Windows 10/11 Windows Defender Blocked Error 0x800704ec",
    "symptoms": "Windows 보안(Windows Defender)을 실행하거나 실시간 감시를 활성화하려 할 때 '이 앱은 그룹 정책에 의해 차단되었습니다'라는 메시지와 함께 오류 코드 0x800704ec가 발생합니다. 타사 백신 프로그램 잔재, DisableAntiSpyware 레지스트리 키 설정 손상 또는 그룹 정책 설정 충돌로 인해 보안 기능이 정지되는 현상입니다.",
    "symptoms_en": "Occurs when launching Windows Security/Defender or enabling real-time protection, showing error 0x800704ec ('This app is turned off by group policy'). This is caused by leftover files from third-party antivirus software, corrupted DisableAntiSpyware registry keys, or group policy conflicts.",
    "script": "# PowerShell Repair Script for Defender Error 0x800704ec\n$regPaths = @(\n    'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows Defender',\n    'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows Defender\\Real-Time Protection'\n)\n\nforeach ($path in $regPaths) {\n    if (Test-Path $path) {\n        Remove-ItemProperty -Path $path -Name 'DisableAntiSpyware' -ErrorAction SilentlyContinue\n        Remove-ItemProperty -Path $path -Name 'DisableRealtimeMonitoring' -ErrorAction SilentlyContinue\n        Write-Host \"Removed restriction policy from $path\"\n    }\n}\n\nSet-Service -Name 'WinDefend' -StartupType Automatic -ErrorAction SilentlyContinue\nStart-Service -Name 'WinDefend' -ErrorAction SilentlyContinue\nUpdate-MpSignature -ErrorAction SilentlyContinue\nGet-Service -Name 'WinDefend' | Select-Object Name, Status, StartType",
    "manualSteps": [
      "그룹 정책 에디터(gpedit.msc)를 실행하여 [컴퓨터 구성] > [관리 템플릿] > [Windows 구성 요소] > [Microsoft Defender 바이러스 백신]으로 이동합니다.",
      "'Microsoft Defender 바이러스 백신 끄기' 항목을 두 번 클릭하여 '구성되지 않음' 또는 '사용 안 함'으로 변경한 후 확인을 클릭합니다.",
      "타사 백신 프로그램(McAfee, Avast, Norton 등)이 설치되어 있다면 해당 전용 삭제 툴을 사용하여 완전히 제거합니다.",
      "명령 프롬프트(관리자 권한)를 열고 `gpupdate /force`를 입력하여 그룹 정책을 즉시 새로 고칩니다.",
      "시스템을 재부팅한 후 Windows 보안 앱에서 '지금 켜기'를 눌러 실시간 보호 상태를 확인합니다."
    ],
    "manualSteps_en": [
      "Open Local Group Policy Editor (gpedit.msc) and navigate to [Computer Configuration] > [Administrative Templates] > [Windows Components] > [Microsoft Defender Antivirus].",
      "Double-click 'Turn off Microsoft Defender Antivirus', set it to 'Not Configured' or 'Disabled', and click OK.",
      "If third-party antivirus software (e.g., McAfee, Avast, Norton) is installed, completely uninstall it using its official removal tool.",
      "Open Command Prompt as Administrator and run `gpupdate /force` to refresh policy settings immediately.",
      "Restart the system, open Windows Security, and click 'Turn on' to restore real-time antivirus protection."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-antivirus-windows",
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--1000-1299-"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x800704ec",
      "Windows Defender 0x800704ec",
      "그룹 정책에 의해 차단되었습니다",
      "DisableAntiSpyware",
      "Windows 보안 실행 오류",
      "Defender Realtime Protection Error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-08T21:43:41.478Z",
    "updatedAt": "2026-12-13T09:26:26.124Z",
    "verifiedAt": "2026-11-08T21:43:41.478Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "id": "gh-0x80070424-mw8d09ev",
    "category": "보안/백신",
    "code": "0x80070424",
    "title": "Windows 10/11 보안 센터 및 Defender 서비스 오류 0x80070424 해결 방법",
    "title_en": "How to Fix Windows 10/11 Security Center and Defender Service Error 0x80070424",
    "symptoms": "Windows 보안 센터(Security Center) 서비스 또는 Windows Defender 실시간 보호를 활성화하려고 할 때 '지정된 서비스가 설치된 서비스로 존재하지 않습니다' 메시지와 함께 오류 0x80070424가 출력됩니다. 악성코드 감염 또는 누적 업데이트 손상으로 인해 보안 필수 서비스(WinDefend, wscsvc, mpsvc) 레지스트리가 유실되거나 비활성화되어 발생합니다.",
    "symptoms_en": "Occurs when attempting to start Windows Security Center or Defender real-time protection, displaying error 0x80070424 ('The specified service does not exist as an installed service'). This happens when critical security services (WinDefend, wscsvc, mpsvc) are disabled, corrupted, or removed due to malware or update failures.",
    "script": "# PowerShell Repair Script for Security Service Error 0x80070424\n$secServices = @('wscsvc', 'WinDefend', 'mpsvc', 'SecurityHealthService')\n\nforeach ($serviceName in $secServices) {\n    $svc = Get-Service -Name $serviceName -ErrorAction SilentlyContinue\n    if ($svc) {\n        Set-Service -Name $serviceName -StartupType Automatic -ErrorAction SilentlyContinue\n        if ($svc.Status -ne 'Running') {\n            Start-Service -Name $serviceName -ErrorAction SilentlyContinue\n        }\n        Write-Host \"Service '$serviceName' status: $($svc.Status)\"\n    } else {\n        Write-Warning \"Service '$serviceName' is missing from registry.\"\n    }\n}\n\nWrite-Host \"Running system integrity check...\"\nsfc /scannow\nDISM.exe /Online /Cleanup-Image /RestoreHealth",
    "manualSteps": [
      "Windows Key + R을 누르고 `services.msc`를 입력하여 서비스 관리자를 엽니다.",
      "'Security Center', 'Windows Defender Antivirus Service', 'Windows Defender Firewall' 서비스를 각각 찾아 시작 유형을 '자동'으로 변경하고 서비스를 시작합니다.",
      "서비스가 목록에 아예 없다면 관리자 권한 PowerShell을 실행하여 DISM 복구 명령(`DISM.exe /Online /Cleanup-Image /RestoreHealth`)을 수행합니다.",
      "악성코드 검사를 위해 Microsoft Safety Scanner(MSERT)를 다운로드하여 전체 검사를 진행합니다.",
      "컴퓨터를 다시 시작한 후 Windows 업데이트를 실행하여 보안 플랫폼 최신 패치를 설치합니다."
    ],
    "manualSteps_en": [
      "Press Windows Key + R, type `services.msc`, and press Enter to open Services management.",
      "Locate 'Security Center', 'Windows Defender Antivirus Service', and 'Windows Defender Firewall', set their Startup type to 'Automatic', and start them.",
      "If the services are missing from the list, open PowerShell as administrator and execute DISM repair (`DISM.exe /Online /Cleanup-Image /RestoreHealth`).",
      "Download and run Microsoft Safety Scanner (MSERT) to perform a full system scan and remove any malware blocking security services.",
      "Reboot the PC and run Windows Update to apply the latest Security Health Platform updates."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/answers/questions/2421484/windows-0x80070424"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070424",
      "Windows Defender 0x80070424",
      "지정된 서비스가 설치된 서비스로 존재하지 않습니다",
      "Security Center Service missing",
      "WinDefend service error",
      "Windows 보안 센터 오류 0x80070424"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-08T21:43:41.478Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-08T21:43:41.478Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-code-10--audio-controller--mw8s8p1d",
    "category": "오디오/사운드",
    "code": "Code 10 (Audio Controller)",
    "title": "Windows 10/11 High Definition Audio 컨트롤러 '이 장치를 시작할 수 없습니다 (코드 10)' 오류 해결 방법",
    "title_en": "How to Fix High Definition Audio Controller 'This device cannot start (Code 10)' Error in Windows 10/11",
    "symptoms": "최신 Windows 10/11 누적 업데이트(23H2/24H2) 적용 후 시스템 오디오가 완전히 중단되며, 디바이스 관리자의 'High Definition Audio 컨트롤러' 또는 'Intel Smart Sound Technology(Intel SST)' 항목에 노란색 경고 표시와 함께 '이 장치를 시작할 수 없습니다. (코드 10)' 오류가 발생합니다.",
    "symptoms_en": "After installing recent Windows 10/11 cumulative updates (23H2/24H2), system audio stops working completely. Device Manager displays a yellow exclamation mark on 'High Definition Audio Controller' or 'Intel Smart Sound Technology (Intel SST)' with the error 'This device cannot start. (Code 10)'.",
    "script": "# Audio Services and Driver Hardware Re-enumeration Script\nWrite-Host 'Restarting Windows Audio Services...' -ForegroundColor Green\nGet-Service -Name Audiosrv, AudioEndpointBuilder | Set-Service -StartupType Automatic\nGet-Service -Name Audiosrv, AudioEndpointBuilder | Restart-Service -Force -ErrorAction SilentlyContinue\n\nWrite-Host 'Rescanning Audio Devices and Bus Encoders...' -ForegroundColor Green\npnputil /scan-devices\n\nWrite-Host 'Listing Audio Devices with Warning Status...' -ForegroundColor Yellow\nGet-PnpDevice -Class MEDIA, System | Where-Object { $_.Status -ne 'OK' } | Select-Object FriendlyName, InstanceId, Status | Format-Table -AutoSize",
    "manualSteps": [
      "장치 관리자(devmgmt.msc)를 실행하고 '사운드, 비디오 및 게임 컨트롤러' 및 '시스템 장치' 항목을 확장합니다.",
      "오류가 표시된 'High Definition Audio 컨트롤러' 또는 'Intel Smart Sound Technology' 드라이버를 마우스 오른쪽 버튼으로 클릭 후 [드라이버 업데이트]를 선택합니다.",
      "[내 컴퓨터에서 드라이버 찾기] -> [컴퓨터의 사용 가능한 드라이버 목록에서 직접 선택]을 클릭합니다.",
      "호환 가능한 하드웨어 목록에서 기본 Microsoft 드라이버인 'High Definition Audio 장치'를 선택하여 설치합니다.",
      "시스템을 재부팅하여 오디오 장치 인식을 확인합니다."
    ],
    "manualSteps_en": [
      "Open Device Manager (devmgmt.msc) and expand 'Sound, video and game controllers' as well as 'System devices'.",
      "Right-click the problematic 'High Definition Audio Controller' or 'Intel Smart Sound Technology' entry and select 'Update driver'.",
      "Click 'Browse my computer for drivers' -> 'Let me pick from a list of available drivers on my computer'.",
      "Select the generic Microsoft driver 'High Definition Audio Device' from the compatible hardware list and complete the installation.",
      "Restart the system and check if sound output is restored."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/install/device-manager-error-messages"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "High Definition Audio Code 10",
      "오디오 코드 10",
      "이 장치를 시작할 수 없습니다 코드 10",
      "Intel SST Code 10 fix",
      "Windows 11 사운드 드라이버 오류",
      "Audio Controller Code 10"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-09T04:50:09.216Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-09T04:50:09.216Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0x803f8001-mw9eppew",
    "category": "정품인증",
    "code": "0x803F8001",
    "title": "Windows 정품 인증 시 발생하는 0x803F8001 오류 해결 방법",
    "title_en": "Fixing Windows Activation Error 0x803F8001",
    "symptoms": "Windows 업데이트 이후 라이선스 서버와의 통신 실패로 인해 '이 장치에서 Windows를 정품 인증할 수 없습니다'라는 메시지가 나타나며 정품 인증이 거부됨.",
    "symptoms_en": "After a Windows update, the system fails to communicate with the license server, resulting in 'Unable to activate Windows on this device' despite having a valid digital license.",
    "script": "slmgr /ato; slmgr /dlv",
    "manualSteps": [
      "설정 > 업데이트 및 보안(또는 시스템) > 정품 인증 메뉴로 이동합니다.",
      "문제 해결사 단추를 클릭하여 Windows가 자동으로 라이선스를 다시 확인하도록 합니다.",
      "명령 프롬프트(관리자 권한)에서 'slmgr /rearm' 명령을 실행하여 인증 상태를 초기화합니다.",
      "시스템을 재부팅하고 다시 인증을 시도합니다."
    ],
    "manualSteps_en": [
      "Go to Settings > Update & Security (or System) > Activation.",
      "Click the Troubleshoot button to allow Windows to re-verify the digital license automatically.",
      "Open Command Prompt as Administrator and run 'slmgr /rearm' to reset the activation state.",
      "Restart the system and attempt activation again."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/licensing-and-activation/troubleshoot-activation-error-codes",
      "https://learn.microsoft.com/en-us/windows-server/get-started/activation-error-codes"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Windows 11 정품인증 오류",
      "0x803F8001 해결",
      "Windows 10 라이선스 오류",
      "Activation error 0x803F8001",
      "Fix Windows activation"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-09T15:19:14.408Z",
    "updatedAt": "2026-12-13T09:26:26.124Z",
    "verifiedAt": "2026-11-09T15:19:14.408Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "id": "gh-0x80072f8f-mw9eppew",
    "category": "정품인증",
    "code": "0x80072F8F",
    "title": "네트워크 설정으로 인한 정품 인증 오류 0x80072F8F 수정",
    "title_en": "Fixing Activation Error 0x80072F8F Caused by Network/Date Settings",
    "symptoms": "시스템 시간 불일치 또는 TLS 통신 오류로 인해 Microsoft 인증 서버와 연결할 수 없어 발생하는 오류.",
    "symptoms_en": "An error that occurs when the system time is incorrect or TLS communication fails, preventing connection to Microsoft activation servers.",
    "script": "w32tm /resync; netsh winsock reset",
    "manualSteps": [
      "설정 > 시간 및 언어 > 날짜 및 시간으로 이동하여 '자동으로 시간 설정'을 켭니다.",
      "인터넷 연결이 정상인지 확인하고 프록시 서버 설정을 확인합니다.",
      "명령 프롬프트를 관리자 권한으로 실행한 후 'sfc /scannow'를 입력하여 시스템 파일을 복구합니다.",
      "시스템을 다시 시작한 후 설정에서 제품 키를 다시 입력합니다."
    ],
    "manualSteps_en": [
      "Go to Settings > Time & Language > Date & Time, and ensure 'Set time automatically' is turned on.",
      "Verify your internet connection and check for any active proxy server settings.",
      "Open Command Prompt as Administrator and run 'sfc /scannow' to repair potential system file corruption.",
      "Restart your computer and re-enter the product key in Settings."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/licensing-and-activation/troubleshoot-activation-error-codes",
      "https://learn.microsoft.com/en-us/windows/win32/wininet/wininet-errors"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80072F8F 해결",
      "Windows 정품인증 실패",
      "날짜 오류 인증",
      "Activation error 0x80072F8F",
      "Windows activation date error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-09T15:19:14.408Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-09T15:19:14.408Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T14:15:05.361+09:00"
  },
  {
    "id": "gh-video-tdr-failure--0x00000116--mw9zxtkw",
    "category": "디스플레이/그래픽",
    "code": "VIDEO_TDR_FAILURE (0x00000116)",
    "title": "그래픽 드라이버 응답 중지 및 복구 오류",
    "title_en": "Video TDR Failure (Timeout Detection and Recovery)",
    "symptoms": "Windows 11 23H2/24H2 업데이트 후 그래픽 드라이버가 응답을 멈추고 시스템이 멈추거나 블루스크린이 발생함.",
    "symptoms_en": "Graphics driver stops responding and system hangs or crashes with BSOD after Windows 11 23H2/24H2 updates.",
    "script": "dism /online /cleanup-image /restorehealth; sfc /scannow; Get-PnpDevice -Class Display | Where-Object {$_.Status -eq 'Error'} | Enable-PnpDevice -Confirm:$false",
    "manualSteps": [
      "제어판에서 그래픽 드라이버를 완전히 제거합니다.",
      "제조사(NVIDIA/AMD) 공식 홈페이지에서 최신 드라이버를 다운로드하여 다시 설치합니다.",
      "Windows 설정에서 '하드웨어 가속 GPU 일정 예약' 기능을 끕니다.",
      "장치 관리자에서 디스플레이 어댑터를 마우스 오른쪽 버튼으로 클릭하여 '디바이스 제거' 후 재부팅합니다."
    ],
    "manualSteps_en": [
      "Uninstall the current graphics driver completely via Control Panel.",
      "Download and install the latest driver from the official manufacturer (NVIDIA/AMD) website.",
      "Disable 'Hardware-accelerated GPU scheduling' in Windows Settings.",
      "Right-click the display adapter in Device Manager, select 'Uninstall device', and restart your PC."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/display/timeout-detection-and-recovery",
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x116---video-tdr-failure"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "VIDEO_TDR_FAILURE",
      "그래픽 오류",
      "0x00000116",
      "Display driver timeout",
      "GPU Crash"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-10T01:13:24.992Z",
    "updatedAt": "2026-12-13T09:26:26.124Z",
    "verifiedAt": "2026-11-10T01:13:24.992Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "id": "gh-d3d-device-lost-mw9zxtkw",
    "category": "디스플레이/그래픽",
    "code": "D3D_DEVICE_LOST",
    "title": "DirectX 그래픽 장치 연결 끊김 오류",
    "title_en": "D3D Device Lost Error",
    "symptoms": "최신 Windows 빌드에서 고사양 게임 또는 앱 실행 시 다이렉트X 그래픽 자원이 예기치 않게 손실되어 프로그램이 강제 종료됨.",
    "symptoms_en": "DirectX graphical resources are unexpectedly lost when running high-performance games or apps on recent Windows builds, causing programs to crash.",
    "script": "dism /online /cleanup-image /startcomponentcleanup; dxdiag /t %temp%\\dxdiag.txt; Add-AppxPackage -Register -Path 'C:\\Windows\\SystemApps\\Microsoft.Windows.ContentDeliveryManager_cw5n1h2txyewy\\AppxManifest.xml' -DisableDevelopmentMode",
    "manualSteps": [
      "Windows 키 + R을 누르고 'dxdiag'를 입력하여 DirectX 진단 도구를 실행해 오류를 확인합니다.",
      "DirectX End-User Runtime 웹 설치 관리자를 실행하여 누락된 구성 요소를 복구합니다.",
      "설정 > 시스템 > 디스플레이 > 그래픽에서 해당 앱의 그래픽 성능 기본 설정을 '고성능'으로 변경합니다.",
      "전원 관리 옵션을 '고성능' 모드로 변경하여 그래픽 카드 전원 부족을 방지합니다."
    ],
    "manualSteps_en": [
      "Press Windows Key + R, type 'dxdiag', and run the tool to check for diagnostic errors.",
      "Run the DirectX End-User Runtime Web Installer to repair missing components.",
      "Go to Settings > System > Display > Graphics and set the app's performance preference to 'High performance'.",
      "Change Power Plan to 'High Performance' mode to prevent power drops to the GPU."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/display/timeout-detection-and-recovery"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "D3D_DEVICE_LOST",
      "DirectX 오류",
      "다이렉트X",
      "Graphics card crash",
      "DXGI_ERROR_DEVICE_REMOVED"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-10T01:13:24.992Z",
    "updatedAt": "2026-12-13T09:21:36.848Z",
    "verifiedAt": "2026-11-10T01:13:24.992Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0x800704cf-mwc27fme",
    "category": "네트워크",
    "code": "0x800704CF",
    "title": "Windows 10/11 네트워크 위치 연결 실패 및 0x800704CF 오류 해결",
    "title_en": "Resolving Windows 10/11 Network Location Unreachable Error 0x800704CF",
    "symptoms": "인터넷 브라우징은 정상 작동하지만 Microsoft 계정 로그인, Microsoft Store 앱 동기화 또는 LAN/SMB 네트워크 공유 폴더 접속 시 '오류 0x800704CF: 네트워크 위치에 연결할 수 없습니다' 메시지가 발생합니다. 최신 Windows 10/11 업데이트 이후 네트워크 어댑터 바인딩 손상, TCP/IP 스택 충돌 또는 잔류 프록시 설정으로 인해 발생합니다.",
    "symptoms_en": "Occurs when attempting to sign in to a Microsoft Account, synchronize Store apps, or access local network shares, displaying 'Error 0x800704CF: The network location cannot be reached' despite active internet connectivity. This is triggered by TCP/IP stack corruption, disabled Client for Microsoft Networks adapter bindings, or stale proxy configurations following recent Windows updates.",
    "script": "Write-Output '=== Windows Network Stack & Adapter Binding Diagnostics ==='\n\n# 1. Reset WinHTTP proxy configuration\nWrite-Output 'Resetting WinHTTP proxy to direct connection...'\nnetsh winhttp reset proxy\n\n# 2. Reset Winsock catalog and TCP/IP stack\nWrite-Output 'Resetting Winsock and IP stack...'\nnetsh winsock reset | Out-Null\nnetsh int ip reset | Out-Null\n\n# 3. Flush and register DNS\nWrite-Output 'Flushing and refreshing DNS cache...'\nClear-DnsClientCache\nRegister-DnsClient\n\n# 4. Check Client for Microsoft Networks binding on active network adapters\nWrite-Output 'Checking network adapter client bindings...'\n$activeAdapters = Get-NetAdapter | Where-Object { $_.Status -eq 'Up' }\nforeach ($adapter in $activeAdapters) {\n    $binding = Get-NetAdapterBinding -Name $adapter.Name -ComponentID 'ms_msclient' -ErrorAction SilentlyContinue\n    if ($binding -and -not $binding.Enabled) {\n        Write-Output \"Enabling Client for Microsoft Networks on adapter: $($adapter.Name)\"\n        Enable-NetAdapterBinding -Name $adapter.Name -ComponentID 'ms_msclient'\n    } else {\n        Write-Output \"Adapter $($adapter.Name): Client binding is active or verified.\"\n    }\n}\n\nWrite-Output 'Network remediation completed. Please restart your PC to finalize changes.'",
    "manualSteps": [
      "네트워크 어댑터 설정 열기: 'Win + R' 키를 누른 뒤 'ncpa.cpl'을 입력하고 확인을 클릭합니다.",
      "현재 사용 중인 네트워크 어댑터(이더넷 또는 Wi-Fi)를 우클릭하고 '속성'을 선택합니다.",
      "'Microsoft 네트워크용 클라이언트' 항목이 체크되어 있는지 확인하고, 해제되어 있다면 체크 후 확인을 누릅니다.",
      "Windows 설정 > 네트워크 및 인터넷 > 프록시로 이동하여 '프록시 서버 사용'이 켜져 있는 경우 비활성화합니다.",
      "시스템을 재부팅한 후 Microsoft 계정 로그인 및 네트워크 공유 리소스 접속을 다시 시도합니다."
    ],
    "manualSteps_en": [
      "Open Network Connections by pressing 'Win + R', typing 'ncpa.cpl', and pressing Enter.",
      "Right-click your active network adapter (Ethernet or Wi-Fi) and select 'Properties'.",
      "Ensure 'Client for Microsoft Networks' is checked. If it is unchecked, enable it and click OK.",
      "Navigate to Windows Settings > Network & internet > Proxy, and verify that 'Use a proxy server' is toggled Off.",
      "Restart the system and test Microsoft Account authentication or shared folder connectivity."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--1000-1299-"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x800704CF",
      "네트워크 위치에 연결할 수 없습니다",
      "network location unreachable",
      "Microsoft 계정 네트워크 오류",
      "winsock reset 0x800704cf",
      "Client for Microsoft Networks"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-11T11:52:25.045Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-11T11:52:25.045Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0x80072ee7-mwc27fme",
    "category": "네트워크",
    "code": "0x80072EE7",
    "title": "Windows 10/11 서버 이름 및 주소 확인 실패 오류 0x80072EE7 해결",
    "title_en": "Resolving Windows 10/11 Server Name Resolution Error 0x80072EE7",
    "symptoms": "Windows 업데이트 검색 중단, Microsoft Store 앱 다운로드 오류 또는 특정 도메인 서비스 접근 시 '0x80072EE7: 서버 이름 또는 주소를 확인할 수 없습니다(ERROR_INTERNET_NAME_NOT_RESOLVED)' 오류가 발생합니다. DNS 캐시 손상, 비정상적인 hosts 파일 리디렉션 항목, 또는 IPv6 DNS 확인 우선순위 충돌이 주원인입니다.",
    "symptoms_en": "Windows Update fails to search for patches, Microsoft Store throws download errors, or enterprise domain connections fail with error 0x80072EE7 (ERROR_INTERNET_NAME_NOT_RESOLVED). This is caused by corrupted DNS resolver cache, malicious or stale hosts file mappings, or faulty IPv6 DNS name resolution fallback on Windows 10 and 11.",
    "script": "Write-Output '=== Diagnostics & Repair for Error 0x80072EE7 (DNS Name Resolution) ==='\n\n# 1. Clear DNS Client Cache\nWrite-Output 'Flushing local DNS cache...'\nClear-DnsClientCache\n\n# 2. Inspect Windows hosts file for interfering Microsoft/Update endpoints\n$hostsPath = \"$env:SystemRoot\\System32\\drivers\\etc\\hosts\"\nif (Test-Path $hostsPath) {\n    $hostsContent = Get-Content -Path $hostsPath\n    $blockedDomains = $hostsContent | Where-Object { $_ -match 'microsoft|windowsupdate|msftconnecttest' -and $_ -notmatch '^\\s*#' }\n    if ($blockedDomains) {\n        Write-Warning \"Potentially blocking entries found in hosts file:\"\n        $blockedDomains | ForEach-Object { Write-Warning \" - $_\" }\n        Write-Output \"Note: Please inspect C:\\Windows\\System32\\drivers\\etc\\hosts to remove unauthorized overrides.\"\n    } else {\n        Write-Output 'Hosts file clean: No conflicting Microsoft update entries detected.'\n    }\n}\n\n# 3. Renew IP configuration\nWrite-Output 'Renewing DHCP leases...'\nipconfig /renew | Out-Null\n\n# 4. Test DNS resolution for core Windows Update endpoints\n$testDomains = @('slscr.update.microsoft.com', 'fe3.delivery.mp.microsoft.com')\nforeach ($domain in $testDomains) {\n    try {\n        $result = Resolve-DnsName -Name $domain -ErrorAction Stop\n        Write-Output \"[PASS] Successfully resolved: $domain (IP: $($result.IPAddress | Select-Object -First 1))\"\n    } catch {\n        Write-Warning \"[FAIL] Could not resolve: $domain. Consider configuring public DNS (e.g., 1.1.1.1 / 8.8.8.8).\"\n    }\n}\n\nWrite-Output 'Diagnostic routine completed.'",
    "manualSteps": [
      "hosts 파일 검사: '메모장'을 관리자 권한으로 실행한 후 'C:\\Windows\\System32\\drivers\\etc\\hosts' 파일을 열어 Microsoft 또는 Windows Update 관련 도메인이 리디렉션되어 있는지 확인하고 해당 행을 제거 후 저장합니다.",
      "DNS 서버 수동 변경: Windows 설정 > 네트워크 및 인터넷 > 어댑터 속성(IPv4)에서 기본 설정 DNS를 '1.1.1.1' 또는 '8.8.8.8', 보조 DNS를 '1.0.0.1' 또는 '8.8.4.4'로 지정합니다.",
      "관리자 권한 PowerShell에서 'ipconfig /flushdns' 명령어를 실행하여 오래된 캐시 레코드를 제거합니다.",
      "보안 소프트웨어 또는 VPN 프로그램의 DNS 리디렉션 필터링 기능을 일시 비활성화한 후 Windows 업데이트 또는 Store 다운로드를 재시도합니다."
    ],
    "manualSteps_en": [
      "Inspect the hosts file: Open Notepad as Administrator, load 'C:\\Windows\\System32\\drivers\\etc\\hosts', and verify there are no entries redirecting Microsoft or Windows Update domains; remove them if present.",
      "Configure Public DNS: In Settings > Network & internet > Hardware properties, edit IPv4 DNS settings to use Cloudflare (1.1.1.1 / 1.0.0.1) or Google (8.8.8.8 / 8.8.4.4).",
      "Run 'ipconfig /flushdns' in an elevated PowerShell or Command Prompt to purge corrupt DNS records.",
      "Temporarily disable third-party VPNs, firewalls, or secure DNS interception tools, then retry Windows Update or Microsoft Store operations."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-server/active-directory/workplace-join-fail-error-0x80072ee7",
      "https://learn.microsoft.com/en-us/windows/win32/wininet/wininet-errors"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80072EE7",
      "ERROR_INTERNET_NAME_NOT_RESOLVED",
      "DNS 확인 실패",
      "서버 이름 또는 주소를 확인할 수 없습니다",
      "Windows update 0x80072ee7",
      "Clear-DnsClientCache"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-11T11:52:25.045Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-11T11:52:25.045Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T14:15:05.361+09:00"
  },
  {
    "id": "gh-0x80070103-mwc5zvb2",
    "category": "디스플레이/그래픽",
    "code": "0x80070103",
    "title": "Windows Update를 통한 디스플레이 드라이버 설치 실패",
    "title_en": "Display Driver Installation Failure via Windows Update",
    "symptoms": "Windows 업데이트 시 이미 설치된 디스플레이 드라이버가 최신 버전임에도 불구하고 오류가 발생하며 그래픽 드라이버 업데이트가 루프에 빠지거나 실패함.",
    "symptoms_en": "Windows Update reports an error code 0x80070103 when trying to install a driver that is already present or older than the one installed, causing update loops.",
    "script": "Get-WindowsUpdateLog; wuauclt /resetauthorization /detectnow; DISM.exe /Online /Cleanup-Image /RestoreHealth",
    "manualSteps": [
      "제어판에서 '장치 설치 설정'을 검색하여 '아니요(장치를 수동으로 선택할 수 있음)'를 선택합니다.",
      "장치 관리자를 열고 디스플레이 어댑터를 우클릭하여 '드라이버 업데이트'를 클릭합니다.",
      "제조사 공식 웹사이트에서 제공하는 최신 그래픽 드라이버를 직접 다운로드하여 설치합니다.",
      "Windows 업데이트 문제 해결사를 실행하여 보류 중인 업데이트 캐시를 지웁니다."
    ],
    "manualSteps_en": [
      "Search for 'Device installation settings' in Control Panel and select 'No (your device might not work as expected)'.",
      "Open Device Manager, right-click the display adapter, and select 'Update driver'.",
      "Download and install the latest graphics driver directly from the manufacturer's official website.",
      "Run the Windows Update Troubleshooter to clear the pending update cache."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-error-reference",
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/install/overview-of-the-driver-selection-process"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070103 해결",
      "그래픽 드라이버 업데이트 실패",
      "Windows Update Error 0x80070103",
      "Display Driver Update Failed"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-11T13:38:30.589Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-11T13:38:30.589Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T14:15:05.361+09:00"
  },
  {
    "id": "gh-dwm-exe-crash-mwc5zvb2",
    "category": "디스플레이/그래픽",
    "code": "DWM.EXE_CRASH",
    "title": "데스크톱 창 관리자(DWM) 비정상 종료 및 화면 깜빡임",
    "title_en": "Desktop Window Manager (DWM) Crash and Screen Flickering",
    "symptoms": "최신 24H2 업데이트 환경에서 다중 모니터 사용 시 DWM.exe가 비정상적으로 종료되어 화면이 검게 변하거나 깜빡이는 현상.",
    "symptoms_en": "DWM.exe crashes intermittently in the 24H2 update environment when using multiple monitors, leading to screen flickering or black screens.",
    "script": "sfc /scannow; Get-AppXPackage -AllUsers | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\"}",
    "manualSteps": [
      "작업 관리자(Ctrl+Shift+Esc)를 열고 '데스크톱 창 관리자' 프로세스를 찾아 '작업 끝내기'를 수행하여 프로세스를 재시작합니다.",
      "제어판 > 시스템 > 고급 시스템 설정 > 성능 설정에서 '시각 효과'를 '최적 성능으로 조정'으로 변경합니다.",
      "Windows 설정에서 '고대비 모드'나 '테마'를 기본값으로 재설정합니다.",
      "명령 프롬프트를 관리자 권한으로 실행하고 'sfc /scannow'를 수행하여 시스템 파일을 복구합니다."
    ],
    "manualSteps_en": [
      "Open Task Manager (Ctrl+Shift+Esc), find 'Desktop Window Manager', and select 'End task' to restart the process.",
      "Go to Control Panel > System > Advanced system settings > Performance settings and change 'Visual Effects' to 'Adjust for best performance'.",
      "Reset 'High contrast' or 'Themes' to default in Windows Settings.",
      "Run Command Prompt as Administrator and execute 'sfc /scannow' to repair system files."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/dwm/dwm-overview",
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/display/timeout-detection-and-recovery"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11"
    ],
    "searchKeywords": [
      "DWM.exe 오류",
      "화면 깜빡임",
      "Desktop Window Manager Crash",
      "Screen Flickering Windows 11"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-11T13:38:30.589Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-11T13:38:30.589Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T14:15:05.361+09:00"
  },
  {
    "id": "gh-0x80070643-mwcskvaj",
    "category": "업데이트",
    "code": "0x80070643",
    "title": "Windows 10/11 WinRE 복구 파티션 용량 부족으로 인한 업데이트 실패 오류 0x80070643 해결 방법",
    "title_en": "How to Fix Windows 10/11 Update Error 0x80070643 Caused by Insufficient WinRE Partition Space",
    "symptoms": "Windows 업데이트 실행 시 누적 보안 패치(예: KB5034441, KB5034440 등) 설치 단계에서 '설치 실패 - 0x80070643' 오류 메시지가 발생하며 업데이트가 완료되지 않습니다. 복구 환경(WinRE) 파티션의 여유 공간이 250MB 미만일 때 최신 복구 패키지 이미지를 기록하지 못해 발생합니다.",
    "symptoms_en": "When executing Windows Update, recovery environment updates (e.g., KB5034441, KB5034440) fail during installation with error 0x80070643. This issue occurs when the Windows Recovery Environment (WinRE) partition lacks sufficient free space (minimum 250MB required) to apply the updated recovery image.",
    "script": "Write-Host 'Checking WinRE status...' -ForegroundColor Cyan\nreagentc /info\nWrite-Host 'Listing recovery and system partitions...' -ForegroundColor Cyan\nGet-Partition | Where-Object { $_.Type -eq 'Recovery' -or $_.IsSystem -eq $true } | Format-Table DiskNumber, PartitionNumber, DriveLetter, Size, Type\nWrite-Host 'Stopping Windows Update and Cryptographic services...' -ForegroundColor Cyan\nStop-Service -Name wuauserv, cryptSvc, bits -Force -ErrorAction SilentlyContinue\nStart-Sleep -Seconds 2\nWrite-Host 'Restarting services...' -ForegroundColor Cyan\nStart-Service -Name bits, cryptSvc, wuauserv\nWrite-Host 'Check completed. If WinRE partition is below 250MB free, resize partition per instructions.' -ForegroundColor Green",
    "manualSteps": [
      "관리자 권한으로 명령 프롬프트 또는 PowerShell을 열고 'reagentc /info'를 실행하여 Windows RE 활성화 상태와 파티션 번호를 확인합니다.",
      "복구 파티션 여유 공간 확장을 위해 'reagentc /disable' 명령을 입력하여 WinRE를 임시 비활성화합니다.",
      "디스크 관리(diskmgmt.msc) 또는 diskpart 유틸리티를 실행하여 Windows OS(C:) 파티션을 500MB~1GB 축소한 뒤 복구 파티션 크기를 늘립니다.",
      "'reagentc /enable' 명령을 입력하여 복구 환경을 다시 켜고 시스템 상태를 정상화합니다.",
      "설정 > Windows 업데이트로 이동하여 업데이트 확인을 다시 클릭하고 설치를 완료합니다."
    ],
    "manualSteps_en": [
      "Open Command Prompt or PowerShell as Administrator and run 'reagentc /info' to inspect WinRE status and partition index.",
      "Temporarily disable the recovery environment by running 'reagentc /disable'.",
      "Using Disk Management (diskmgmt.msc) or diskpart, shrink the OS partition (C:) by 500MB-1GB and extend the recovery partition.",
      "Re-enable the recovery environment by executing 'reagentc /enable'.",
      "Go to Settings > Windows Update and click 'Check for updates' to re-attempt the installation."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/windows/release-health/resolved-issues-windows-11-23h2",
      "https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/reagentc-command-line-options"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070643",
      "KB5034441",
      "WinRE update error",
      "Windows Update 0x80070643",
      "윈도우 업데이트 0x80070643",
      "복구 파티션 용량"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-12T00:10:41.898Z",
    "updatedAt": "2026-12-13T08:37:09.430Z",
    "verifiedAt": "2026-11-12T00:10:41.898Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T08:55:34.236+09:00"
  },
  {
    "id": "gh-0x800f0922-mwcskvaj",
    "category": "업데이트",
    "code": "0x800f0922",
    "title": "Windows 10/11 업데이트 96% 롤백 및 설치 실패 오류 0x800f0922 해결 방법",
    "title_en": "How to Fix Windows 10/11 Update Rollback and Installation Failure Error 0x800f0922",
    "symptoms": "누적 업데이트(예: KB5034765 등) 설치가 96%~99%까지 진행된 후 '예기치 않은 오류가 발생했습니다. 변경 내용을 취소하는 중' 메시지와 함께 이전 상태로 롤백되며 0x800f0922 오류가 반환됩니다. C 드라이브 루트의 손상된 숨김 폴더(C:\\$WinREAgent), EFI/시스템 예약 파티션의 공간 부족, 또는 잘못된 Secure Boot 구성으로 인해 발생합니다.",
    "symptoms_en": "During cumulative update installation (such as KB5034765), progress reaches 96% to 99% before rolling back with 'Something didn't go as planned. No need to worry—undoing changes' and logging error code 0x800f0922. This is triggered by leftover corrupted data in the hidden C:\\$WinREAgent folder, depleted EFI system partition space, or Secure Boot validation failures.",
    "script": "Write-Host 'Checking for residual $WinREAgent folder...' -ForegroundColor Cyan\n$agentPath = 'C:\\$WinREAgent'\nif (Test-Path $agentPath) {\n    Write-Host 'Removing $WinREAgent directory...' -ForegroundColor Yellow\n    Remove-Item -Path $agentPath -Recurse -Force -ErrorAction SilentlyContinue\n    Write-Host '$WinREAgent folder deleted successfully.' -ForegroundColor Green\n} else {\n    Write-Host '$WinREAgent folder does not exist.' -ForegroundColor Gray\n}\nWrite-Host 'Stopping Windows Update components...' -ForegroundColor Cyan\nStop-Service -Name wuauserv, cryptSvc, bits -Force -ErrorAction SilentlyContinue\nWrite-Host 'Purging SoftwareDistribution download cache...' -ForegroundColor Cyan\nRemove-Item -Path 'C:\\Windows\\SoftwareDistribution\\Download\\*' -Recurse -Force -ErrorAction SilentlyContinue\nWrite-Host 'Restarting services...' -ForegroundColor Cyan\nStart-Service -Name bits, cryptSvc, wuauserv\nWrite-Host 'Running DISM Component Store cleanup...' -ForegroundColor Cyan\ndism.exe /Online /Cleanup-Image /StartComponentCleanup\nWrite-Host 'Diagnostic and repair routine completed. Please restart and check for updates.' -ForegroundColor Green",
    "manualSteps": [
      "파일 탐색기 보기 설정에서 '숨김 파일 표시'를 활성화하고 C 드라이브 루트에 있는 '$WinREAgent' 폴더를 삭제합니다.",
      "디스크 관리(diskmgmt.msc)를 열어 EFI 시스템 파티션(ESP)의 잔여 공간이 최소 50MB 이상 남아 있는지 확인합니다.",
      "관리자 권한 PowerShell에서 'dism.exe /Online /Cleanup-Image /StartComponentCleanup' 명령을 실행해 중복되거나 손상된 패키지 구성 요소를 정리합니다.",
      "활성화된 타사 방화벽, 안티바이러스 실시간 보호 및 VPN 연결을 일시 중단합니다.",
      "컴퓨터를 재부팅한 후 설정 > Windows 업데이트에서 업데이트를 다시 진행합니다."
    ],
    "manualSteps_en": [
      "Enable 'Hidden items' in File Explorer view options and remove the hidden folder named 'C:\\$WinREAgent'.",
      "Open Disk Management (diskmgmt.msc) and ensure the EFI System Partition has at least 50MB of free disk space.",
      "Execute 'dism.exe /Online /Cleanup-Image /StartComponentCleanup' in an elevated PowerShell to clear corrupted component stores.",
      "Temporarily disconnect third-party antivirus real-time shields and active VPN profiles.",
      "Restart your computer and retry updating from Settings > Windows Update."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-server/installing-updates-features-roles/error-0x800f0922-installing-windows-updates",
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-error-reference"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x800f0922",
      "Windows Update 0x800f0922",
      "$WinREAgent",
      "KB5034765 rollback",
      "윈도우 업데이트 0x800f0922",
      "96% 롤백 오류"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-12T00:10:41.898Z",
    "updatedAt": "2026-12-17T22:17:52.647+09:00",
    "verifiedAt": "2026-11-12T00:10:41.898Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T22:17:52.647+09:00"
  },
  {
    "id": "gh-0x800f0922-mwdnpls9",
    "category": "업데이트",
    "code": "0x800f0922",
    "title": "Windows 업데이트 서비스 패키지 설치 실패 (0x800f0922)",
    "title_en": "Windows Update Service Package Installation Failure (0x800f0922)",
    "symptoms": "Windows 11 23H2/24H2 업데이트 설치 중 시스템 예약 파티션 공간 부족이나 .NET Framework 관련 리소스 충돌로 인해 발생하는 오류입니다.",
    "symptoms_en": "Occurs during Windows 11 23H2/24H2 update installation due to insufficient system reserved partition space or .NET Framework resource conflicts.",
    "script": "dism /online /cleanup-image /restorehealth; sfc /scannow; Get-WindowsCapability -Online -Name NetFx3~~~~ | Add-WindowsCapability -Online",
    "manualSteps": [
      "제어판 > 관리 도구 > 서비스에서 'Windows Update' 서비스를 중지합니다.",
      "C:\\Windows\\SoftwareDistribution 폴더의 내용을 삭제하여 임시 파일을 정리합니다.",
      "시스템 예약 파티션의 용량이 500MB 이상인지 확인하고 디스크 관리 도구를 통해 확보합니다.",
      "컴퓨터를 재시작한 후 업데이트를 다시 시도합니다."
    ],
    "manualSteps_en": [
      "Stop the 'Windows Update' service via Control Panel > Administrative Tools > Services.",
      "Delete the contents of the C:\\Windows\\SoftwareDistribution folder to clear temporary files.",
      "Verify the System Reserved Partition has at least 500MB of free space using Disk Management.",
      "Restart the computer and attempt to update again."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/installing-updates-features-roles/windows-update-issues-troubleshooting",
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-error-reference"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "윈도우 업데이트 오류 0x800f0922",
      "0x800f0922 해결 방법",
      "Windows 11 update error 0x800f0922",
      "0x800f0922 fix"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-12T14:42:10.953Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-12T14:42:10.953Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T22:17:52.647+09:00"
  },
  {
    "id": "gh-0x80073701-mwdnpls9",
    "category": "업데이트",
    "code": "0x80073701",
    "title": "Windows 업데이트 모듈 누락 및 파일 오류 (0x80073701)",
    "title_en": "Windows Update Module Missing and File Corruption (0x80073701)",
    "symptoms": "최신 빌드 업데이트 설치 중 일부 파일이 누락되었거나 데이터가 손상되어 설치 프로세스가 완료되지 못하고 중단되는 현상입니다.",
    "symptoms_en": "The update process fails to complete because some files are missing or corrupted during the installation of recent Windows builds.",
    "script": "dism /online /cleanup-image /startcomponentcleanup; sfc /scannow; net stop wuauserv; net stop bits; del /f /q C:\\Windows\\SoftwareDistribution\\*.*; net start wuauserv; net start bits",
    "manualSteps": [
      "작업 표시줄 검색창에 'Windows 업데이트 문제 해결사'를 입력하여 실행합니다.",
      "PowerShell을 관리자 권한으로 열고 구성 요소 저장소 복구 명령을 입력합니다.",
      "Windows 설정의 복구 옵션을 통해 시스템 파일 검사를 수행합니다.",
      "최신 Windows 업데이트 도우미(Update Assistant)를 사용하여 수동으로 설치를 시도합니다."
    ],
    "manualSteps_en": [
      "Search for 'Windows Update Troubleshooter' in the taskbar and run it.",
      "Open PowerShell as Administrator and run the component store repair command.",
      "Perform a system file check via the Recovery options in Windows Settings.",
      "Manually attempt the update using the latest Windows Update Assistant."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/deployment/fix-windows-update-errors"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "업데이트 오류 0x80073701",
      "윈도우 파일 누락 업데이트 실패",
      "0x80073701 fix",
      "Windows update error 0x80073701"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-12T14:42:10.953Z",
    "updatedAt": "2026-11-12T14:42:10.953Z",
    "verifiedAt": "2026-11-12T14:42:10.953Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T07:08:04.520+09:00"
  },
  {
    "id": "gh-0x80073cf9-mwe67gvt",
    "category": "스토어/앱",
    "code": "0x80073CF9",
    "title": "Microsoft Store 앱 설치 실패 및 패키지 설치 오류",
    "title_en": "Microsoft Store App Installation Failure and Package Install Error",
    "symptoms": "Windows 11 23H2/24H2 업데이트 이후 특정 앱을 설치하거나 업데이트할 때 발생하는 '패키지를 설치할 수 없습니다' 오류로, 주로 앱 설치 경로의 권한 문제나 캐시 손상으로 인해 발생합니다.",
    "symptoms_en": "Occurs after Windows 11 23H2/24H2 updates when attempting to install or update apps, showing 'Package could not be installed'. Usually caused by app installation directory permission issues or cache corruption.",
    "script": "Get-AppxPackage -AllUsers *Microsoft.WindowsStore* | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\"}; Get-AppXPackage | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\"}",
    "manualSteps": [
      "관리자 권한으로 명령 프롬프트를 엽니다.",
      "C:\\Windows 디렉토리 내에 'AUInstallAgent' 폴더가 없는 경우 새로 생성합니다.",
      "설정 > 앱 > 설치된 앱에서 Microsoft Store를 찾아 '고급 옵션'의 '초기화'를 실행합니다.",
      "시스템을 재부팅합니다."
    ],
    "manualSteps_en": [
      "Open Command Prompt as Administrator.",
      "Navigate to C:\\Windows and create a folder named 'AUInstallAgent' if it does not exist.",
      "Go to Settings > Apps > Installed Apps, find Microsoft Store, select Advanced options, and click 'Reset'.",
      "Restart the system."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "스토어 오류",
      "0x80073CF9",
      "앱 설치 불가",
      "Microsoft Store error",
      "App install failed"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-12T23:19:57.496Z",
    "updatedAt": "2026-12-13T09:21:36.848Z",
    "verifiedAt": "2026-11-12T23:19:57.496Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "id": "gh-0x80070005-mwe67gvt",
    "category": "스토어/앱",
    "code": "0x80070005",
    "title": "Windows 스토어 앱 업데이트 시 액세스 거부 오류",
    "title_en": "Access Denied Error during Windows Store App Update",
    "symptoms": "최신 윈도우 빌드에서 스토어 앱이 업데이트되거나 동기화될 때 '액세스 거부됨' 메시지가 나타나며, 사용자 계정의 앱 폴더 읽기/쓰기 권한이 보안 정책에 의해 차단될 때 발생합니다.",
    "symptoms_en": "Appears in recent Windows builds when Store apps attempt to update or sync, triggering an 'Access Denied' message, often caused by security policies blocking read/write access to user AppData folders.",
    "script": "sfc /scannow; DISM /Online /Cleanup-Image /RestoreHealth; wsreset.exe",
    "manualSteps": [
      "키보드의 Win + R 키를 누르고 'wsreset.exe'를 입력하여 캐시를 초기화합니다.",
      "설정 > 개인 정보 및 보안 > Windows 보안에서 '앱 및 브라우저 제어' 설정을 확인합니다.",
      "PowerShell을 관리자 권한으로 실행하고 'Get-AppXPackage -AllUsers | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\"}' 명령어를 실행합니다."
    ],
    "manualSteps_en": [
      "Press Win + R, type 'wsreset.exe', and run to clear the Store cache.",
      "Check 'App & browser control' settings under Settings > Privacy & security > Windows Security.",
      "Run PowerShell as Administrator and execute 'Get-AppXPackage -AllUsers | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\"}'."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting",
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--0-499-"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "액세스 거부",
      "0x80070005",
      "스토어 업데이트 오류",
      "Access Denied",
      "Store Update error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-12T23:19:57.496Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-12T23:19:57.496Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T22:17:52.647+09:00"
  },
  {
    "id": "gh-critical-process-died-mwej41k4",
    "category": "시스템/블루스크린",
    "code": "CRITICAL_PROCESS_DIED",
    "title": "CRITICAL_PROCESS_DIED 블루스크린 오류 해결 방법",
    "title_en": "How to fix CRITICAL_PROCESS_DIED Blue Screen error",
    "symptoms": "Windows 11 23H2/24H2 업데이트 후 시스템이 갑자기 재부팅되며 블루스크린이 발생하는 현상. 중요한 시스템 프로세스가 예기치 않게 종료될 때 발생합니다.",
    "symptoms_en": "The system unexpectedly restarts with a blue screen after Windows 11 23H2/24H2 updates. This occurs when a critical system process terminates unexpectedly.",
    "script": "DISM /Online /Cleanup-Image /RestoreHealth; sfc /scannow; Get-AppXPackage -AllUsers | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\"}",
    "manualSteps": [
      "안전 모드로 부팅하여 최근 설치된 드라이버를 제거합니다.",
      "명령 프롬프트를 관리자 권한으로 실행하여 시스템 파일 검사를 수행합니다.",
      "시스템 복원 지점을 사용하여 오류 발생 이전 시점으로 복구합니다."
    ],
    "manualSteps_en": [
      "Boot into Safe Mode and uninstall recently installed drivers.",
      "Run Command Prompt as Administrator and perform system file verification.",
      "Use System Restore to revert to a point before the error occurred."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0xef--critical-process-died"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "CRITICAL_PROCESS_DIED",
      "블루스크린 해결",
      "시스템 프로세스 오류",
      "Windows 11 Blue Screen",
      "BSOD Fix"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-13T05:21:12.675Z",
    "updatedAt": "2026-11-13T05:21:12.675Z",
    "verifiedAt": "2026-11-13T05:21:12.675Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T07:08:04.520+09:00"
  },
  {
    "id": "gh-0x80070002-mwej41k4",
    "category": "시스템/블루스크린",
    "code": "0x80070002",
    "title": "Windows 시스템 파일 손상 및 업데이트 실패 0x80070002 오류",
    "title_en": "Windows system file corruption and update failure 0x80070002 error",
    "symptoms": "최신 Windows 빌드 업데이트 중 '지정된 파일을 찾을 수 없습니다' 메시지와 함께 설치가 중단되는 증상. 시스템 파일이 누락되거나 손상되어 발생하는 서비스 오류입니다.",
    "symptoms_en": "Installation fails during recent Windows build updates with the message 'The system cannot find the file specified'. This is a service error caused by missing or corrupted system files.",
    "script": "net stop wuauserv; net stop bits; ren C:\\Windows\\SoftwareDistribution SoftwareDistribution.old; net start wuauserv; net start bits",
    "manualSteps": [
      "Windows 업데이트 서비스와 관련된 임시 저장소 폴더 이름을 변경합니다.",
      "시스템의 날짜와 시간 설정이 올바른지 확인합니다.",
      "Windows 업데이트 문제 해결사를 실행하여 자동 수정을 시도합니다."
    ],
    "manualSteps_en": [
      "Rename the temporary storage folder related to the Windows Update service.",
      "Ensure that the system date and time settings are correct.",
      "Run the Windows Update Troubleshooter to attempt automatic repairs."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/installing-updates-features-roles/windows-update-issues-troubleshooting",
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--0-499-"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070002",
      "Windows 업데이트 오류",
      "파일 누락 해결",
      "Update Error 0x80070002",
      "System File Error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-13T05:21:12.675Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-13T05:21:12.675Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T04:50:31.587+09:00"
  },
  {
    "id": "gh-video-tdr-failure--nvlddmkm-sys--mwf1lla5",
    "category": "디스플레이/그래픽",
    "code": "VIDEO_TDR_FAILURE (nvlddmkm.sys)",
    "title": "Windows 11/10 그래픽 드라이버 응답 중단(TDR) 오류",
    "title_en": "Windows 11/10 Graphics Driver Timeout Detection and Recovery (TDR) Error",
    "symptoms": "최신 윈도우 업데이트 후 게임이나 고사양 작업 중 화면이 멈추거나 검은 화면으로 전환된 뒤 'VIDEO_TDR_FAILURE' 블루스크린이 발생함.",
    "symptoms_en": "System freezes or turns black during gaming or graphic-intensive tasks, followed by a BSOD with 'VIDEO_TDR_FAILURE', often caused by outdated or conflicting NVIDIA/AMD display drivers after Windows updates.",
    "script": "dism /online /cleanup-image /restorehealth; sfc /scannow; Get-WmiObject Win32_PnPSignedDriver | Where-Object {$_.DeviceName -like '*Display*'} | Select-Object DeviceName, DriverVersion",
    "manualSteps": [
      "장치 관리자를 열고 디스플레이 어댑터를 선택합니다.",
      "그래픽 드라이버를 우클릭하여 '디바이스 제거'를 선택하고 '드라이버 소프트웨어 삭제'를 체크합니다.",
      "PC를 재부팅하고 그래픽 카드 제조사(NVIDIA/AMD) 공식 홈페이지에서 최신 드라이버를 설치합니다.",
      "Windows 설정에서 '고급 그래픽 설정'의 하드웨어 가속 GPU 일정을 끕니다."
    ],
    "manualSteps_en": [
      "Open Device Manager and expand Display adapters.",
      "Right-click your graphics driver, select 'Uninstall device', and check 'Attempt to remove the driver for this device'.",
      "Restart the PC and download/install the latest drivers from the official manufacturer website (NVIDIA/AMD).",
      "Disable 'Hardware-accelerated GPU scheduling' in Windows Settings > System > Display > Graphics."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/display/tdr-registry-keys"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "VIDEO_TDR_FAILURE 해결",
      "nvlddmkm.sys 오류",
      "그래픽 드라이버 멈춤",
      "TDR error fix",
      "graphics driver timeout",
      "BSOD fix"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-13T13:58:44.477Z",
    "updatedAt": "2026-11-13T13:58:44.477Z",
    "verifiedAt": "2026-11-13T13:58:44.477Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T07:08:04.520+09:00"
  },
  {
    "id": "gh-0x8007010b-mwf1lla5",
    "category": "디스플레이/그래픽",
    "code": "0x8007010B",
    "title": "Windows HDR 및 디스플레이 프로필 동기화 오류",
    "title_en": "Windows HDR and Display Profile Synchronization Error",
    "symptoms": "Windows 11 23H2/24H2 업데이트 이후 HDR 설정 적용 시 색감이 왜곡되거나 디스플레이 프로필이 강제로 초기화되는 현상.",
    "symptoms_en": "Color distortion or display profile resets occur when applying HDR settings following the Windows 11 23H2/24H2 updates, often due to corrupted color management registry entries.",
    "script": "Get-AppxPackage -AllUsers *Microsoft.Windows.ContentDeliveryManager* | Reset-AppxPackage; Set-ItemProperty -Path 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Authentication\\LogonUI\\TestHooks' -Name 'XamlColor' -Value 0",
    "manualSteps": [
      "색 관리(Color Management) 설정에서 모든 사용자 지정 프로필을 제거하고 기본값으로 재설정합니다.",
      "Windows 설정 > 시스템 > 디스플레이 > HDR 항목에서 자동 HDR 기능을 껐다가 다시 켭니다.",
      "명령 프롬프트를 관리자 권한으로 실행하고 'chkdsk /f'를 수행하여 시스템 파일 무결성을 검사합니다.",
      "모니터의 OSD 메뉴에서 공장 초기화를 수행합니다."
    ],
    "manualSteps_en": [
      "Open Color Management, remove custom ICC profiles, and reset to system defaults.",
      "Go to Windows Settings > System > Display > HDR and toggle 'Auto HDR' off and back on.",
      "Run Command Prompt as administrator and execute 'chkdsk /f' to check for file integrity issues.",
      "Perform a factory reset on your monitor using the physical OSD menu buttons."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/direct3darticles/high-dynamic-range"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "HDR 색감 오류",
      "Windows 디스플레이 프로필",
      "0x8007010B 해결",
      "HDR color wash out",
      "display profile reset",
      "Windows 11 HDR fix"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-13T13:58:44.477Z",
    "updatedAt": "2026-12-13T09:21:36.848Z",
    "verifiedAt": "2026-11-13T13:58:44.477Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "id": "gh-0x800f0922-mwflk30d",
    "category": "업데이트",
    "code": "0x800f0922",
    "title": "Windows 업데이트 누적 업데이트 설치 실패 오류 0x800f0922 해결 방법",
    "title_en": "Windows Update Cumulative Update Installation Failure 0x800f0922 Fix",
    "symptoms": "Windows 11/10 업데이트 과정에서 시스템 예약 파티션의 공간이 부족하거나 보안 소프트웨어가 업데이트 프로세스를 차단할 때 발생합니다.",
    "symptoms_en": "Occurs during Windows 11/10 updates when the System Reserved Partition has insufficient space or security software blocks the update process.",
    "script": "dism /online /cleanup-image /restorehealth; sfc /scannow; net stop wuauserv; net stop bits; del /f /s /q %windir%\\SoftwareDistribution\\Download\\*; net start wuauserv; net start bits",
    "manualSteps": [
      "시스템 예약 파티션의 여유 공간이 500MB 이상인지 디스크 관리에서 확인합니다.",
      "타사 백신 프로그램을 일시적으로 비활성화합니다.",
      "설정 > Windows 업데이트에서 업데이트를 다시 시도합니다."
    ],
    "manualSteps_en": [
      "Verify that the System Reserved Partition has at least 500MB of free space in Disk Management.",
      "Temporarily disable third-party antivirus software.",
      "Retry the update in Settings > Windows Update."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/installing-updates-features-roles/windows-update-issues-troubleshooting",
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-error-reference"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Windows 11 업데이트 오류",
      "0x800f0922 해결",
      "시스템 예약 파티션",
      "Update error 0x800f0922",
      "System Reserved Partition"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-13T23:17:26.460Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-13T23:17:26.460Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T04:50:31.587+09:00"
  },
  {
    "id": "gh-0x80070643-mwflk30d",
    "category": "업데이트",
    "code": "0x80070643",
    "title": "Windows 업데이트 설치 오류 0x80070643 (보안 업데이트 및 복구 파티션 문제) 해결",
    "title_en": "Windows Update Error 0x80070643 (Security Updates and Recovery Partition Issues) Fix",
    "symptoms": "최근 윈도우 보안 업데이트(KB5034441 등) 설치 시 복구 파티션(WinRE) 용량이 부족하여 업데이트가 롤백되거나 실패하는 현상입니다.",
    "symptoms_en": "Occurs when security updates (e.g., KB5034441) fail to install because the Windows Recovery Environment (WinRE) partition has insufficient space.",
    "script": "Get-WindowsUpdateLog; Dism /Online /Cleanup-Image /ScanHealth; Dism /Online /Cleanup-Image /RestoreHealth",
    "manualSteps": [
      "명령 프롬프트를 관리자 권한으로 실행합니다.",
      "reagentc /info 명령을 입력하여 현재 WinRE 상태를 확인합니다.",
      "파티션 크기 조정이 필요할 경우 마이크로소프트의 공식 가이드를 따라 복구 파티션을 확장합니다."
    ],
    "manualSteps_en": [
      "Open Command Prompt as Administrator.",
      "Type 'reagentc /info' to check the current WinRE status.",
      "Follow Microsoft's official guide to resize the recovery partition if space is insufficient."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/reagentc-command-line-options"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070643 오류",
      "WinRE 업데이트 실패",
      "복구 파티션 용량",
      "Error 0x80070643",
      "WinRE partition size"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-13T23:17:26.460Z",
    "updatedAt": "2026-12-13T09:21:36.848Z",
    "verifiedAt": "2026-11-13T23:17:26.460Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "id": "gh-0x00000119-mwfy4w3n",
    "category": "디스플레이/그래픽",
    "code": "0x00000119",
    "title": "Windows 10/11 그래픽 드라이버 블루스크린 VIDEO_SCHEDULER_INTERNAL_ERROR (0x00000119) 오류 해결 방법",
    "title_en": "How to Fix VIDEO_SCHEDULER_INTERNAL_ERROR (0x00000119) BSOD in Windows 10/11",
    "symptoms": "DirectX 12 기반 게임 실행, 3D 렌더링 작업, 또는 하드웨어 가속 GPU 일정 예약(HAGS)이 활성화된 상태에서 화면이 일시적으로 멈춘 뒤 VIDEO_SCHEDULER_INTERNAL_ERROR (0x00000119) 블루스크린이 발생합니다. 이는 Windows 그래픽 스케줄러(Watchdog)가 GPU 드라이버의 스케줄링 이상을 감지하고 커널 패닉을 유발할 때 나타납니다.",
    "symptoms_en": "The system encounters a Blue Screen of Death (BSOD) with stop code VIDEO_SCHEDULER_INTERNAL_ERROR (0x00000119) during DirectX 12 gaming, 3D rendering, or when Hardware-Accelerated GPU Scheduling (HAGS) is enabled. It occurs when the Windows display scheduler watchdog detects an anomalous timeout or corruption in the GPU command queue.",
    "script": "# VIDEO_SCHEDULER_INTERNAL_ERROR Diagnostic & System Integrity Script\nWrite-Output 'Checking Graphics Hardware & Driver Info...'\nGet-CimInstance Win32_VideoController | Select-Object Name, DriverVersion, DriverDate, Status | Format-Table -AutoSize\n\nWrite-Output 'Checking DirectX Diagnostic Status...'\ndxdiag /dontskip /whql:off /t \"$env:TEMP\\dxdiag_log.txt\"\nStart-Sleep -Seconds 3\n\nWrite-Output 'Repairing corrupted system components and WDDM dependencies...'\nDISM.exe /Online /Cleanup-Image /RestoreHealth\nsfc /scannow\n\nWrite-Output 'Purging Direct3D Shader Cache...'\n$shaderCachePaths = @(\n    \"$env:LOCALAPPDATA\\D3DSCache\",\n    \"$env:LOCALAPPDATA\\NVIDIA\\DXCache\",\n    \"$env:LOCALAPPDATA\\AMD\\DxCache\"\n)\nforeach ($path in $shaderCachePaths) {\n    if (Test-Path $path) {\n        try {\n            Remove-Item \"$path\\*\" -Recurse -Force -ErrorAction SilentlyContinue\n            Write-Output \"Cleared shader cache: $path\"\n        } catch {\n            Write-Warning \"Could not clear: $path\"\n        }\n    }\n}\nWrite-Output 'Diagnostic and cleanup completed. Please reboot your PC.'",
    "manualSteps": [
      "최신 공식 그래픽 드라이버(NVIDIA, AMD, Intel)를 다운로드한 후, DDU(Display Driver Uninstaller)를 안전 모드에서 실행하여 이전 드라이버 잔여물을 완전히 제거하고 클린 설치합니다.",
      "Windows 설정 > 시스템 > 디스플레이 > 그래픽 > '기본 그래픽 설정 변경'으로 이동하여 '하드웨어 가속 GPU 일정 예약(HAGS)' 옵션을 끔(Off)으로 설정한 뒤 재부팅합니다.",
      "오버클럭 또는 언더볼팅 유틸리티(MSI Afterburner 등)가 실행 중인 경우 설정을 기본값(기본 클럭 및 전압)으로 초기화합니다.",
      "메인보드 BIOS/UEFI 펌웨어를 최신 버전으로 업데이트하여 PCIe 및 ReBAR(Resizable BAR) 호환성을 확보합니다."
    ],
    "manualSteps_en": [
      "Download the latest WHQL graphics driver from NVIDIA, AMD, or Intel, boot into Safe Mode, run Display Driver Uninstaller (DDU) to wipe residual driver files, and perform a clean installation.",
      "Go to Windows Settings > System > Display > Graphics > 'Change default graphics settings', toggle 'Hardware-accelerated GPU scheduling' (HAGS) to Off, and restart the PC.",
      "Reset any GPU overclocking, underclocking, or undervolting profiles (e.g., MSI Afterburner) back to factory default values.",
      "Update your motherboard BIOS/UEFI firmware to ensure stable PCIe link and Resizable BAR compatibility."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x119---video-scheduler-internal-error"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x00000119",
      "VIDEO_SCHEDULER_INTERNAL_ERROR",
      "디스플레이 블루스크린",
      "GPU 스케줄러 오류",
      "HAGS BSOD",
      "DirectX 12 crash"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-14T05:09:32.674Z",
    "updatedAt": "2026-11-14T05:09:32.674Z",
    "verifiedAt": "2026-11-14T05:09:32.674Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T07:08:04.520+09:00"
  },
  {
    "id": "gh-code-43-mwfy4w3n",
    "category": "디스플레이/그래픽",
    "code": "Code 43",
    "title": "Windows 10/11 그래픽 카드 장치 관리자 '이 장치를 중지했습니다 (코드 43)' 오류 해결 방법",
    "title_en": "How to Fix Display Adapter 'Windows has stopped this device (Code 43)' Error in Windows 10/11",
    "symptoms": "장치 관리자의 디스플레이 어댑터 항목에서 그래픽 카드에 노란색 느낌표 경고가 표시되며 속성 창에 '문제가 보고되었기 때문에 이 장치를 중지했습니다. (코드 43)' 오류 메시지가 나타납니다. 모니터 해상도가 기본 저해상도로 고정되고 다중 디스플레이 또는 외장 GPU가 정상 작동하지 않습니다.",
    "symptoms_en": "The graphics card under Display Adapters in Device Manager displays a yellow warning icon with the status 'Windows has stopped this device because it has reported problems. (Code 43)'. The display resolution is locked to fallback standards, and external monitors or discrete GPU hardware fail to function.",
    "script": "# Display Adapter Code 43 Diagnostic and Recovery Script\nWrite-Output 'Checking Display Adapters with Device Manager Errors...'\n$problemGPUs = Get-PnpDevice -Class 'Display' | Where-Object { $_.Status -ne 'OK' }\n\nif ($problemGPUs) {\n    foreach ($gpu in $problemGPUs) {\n        Write-Output \"Found issue on: $($gpu.FriendlyName) (Status: $($gpu.Status), ProblemCode: $($gpu.Problem))\"\n        Write-Output \"Attempting PnP device reset for: $($gpu.InstanceId)...\"\n        Disable-PnpDevice -InstanceId $gpu.InstanceId -Confirm:$false\n        Start-Sleep -Seconds 3\n        Enable-PnpDevice -InstanceId $gpu.InstanceId -Confirm:$false\n    }\n} else {\n    Write-Output 'No display devices currently reporting non-OK status via PnP.'\n}\n\nWrite-Output 'Verifying Windows Fast Startup Configuration...'\n$fastStartupPath = 'HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Power'\n$fastStartupVal = (Get-ItemProperty -Path $fastStartupPath -Name 'HiberbootEnabled' -ErrorAction SilentlyContinue).HiberbootEnabled\n\nif ($fastStartupVal -eq 1) {\n    Write-Output 'Disabling Fast Startup to prevent corrupted PCI power state loading...'\n    Set-ItemProperty -Path $fastStartupPath -Name 'HiberbootEnabled' -Value 0\n    Write-Output 'Fast Startup has been disabled.'\n}\n\nWrite-Output 'Checking graphics driver registration in system repository...'\npnpUtil.exe /enum-drivers | Select-String -Pattern 'Display' -Context 0,2 | Out-String | Write-Output",
    "manualSteps": [
      "빠른 시작 켜기(Fast Startup) 기능으로 인한 전원 상태 복구 오류를 방지하기 위해 제어판 > 전원 옵션 > '전원 단추 작동 설정'에서 '빠른 시작 켜기' 체크를 해제합니다.",
      "장치 관리자에서 노란색 느낌표가 표시된 그래픽 카드를 마우스 우클릭한 후 '디바이스 제거'를 선택(이 디바이스의 드라이버 소프트웨어를 삭제합니다 옵션 선택)하고 시스템을 완전히 종료했다가 다시 켭니다.",
      "노트북 환경(NVIDIA Optimus/AMD Switchable Graphics)인 경우 제조사 웹사이트(Dell, HP, Lenovo, ASUS 등)에서 OEM 인증 통합/외장 그래픽 드라이버를 순서대로 재설치합니다.",
      "데스크톱 PC의 경우 PC 전원을 끄고 파워 케이블을 분리한 후, 그래픽 카드를 PCIe 슬롯에서 분리했다가 재장착하고 8핀/12VHPWR 보조 전원 케이블이 단단히 체결되었는지 확인합니다."
    ],
    "manualSteps_en": [
      "Disable 'Fast Startup' under Control Panel > Power Options > 'Choose what the power buttons do' to prevent corrupt PCIe power-state restorations upon cold boot.",
      "Right-click the problematic graphics adapter in Device Manager, select 'Uninstall device' (checking driver deletion if prompted), perform a complete shutdown, and power on the system.",
      "For hybrid laptops (NVIDIA Optimus / AMD Enduro), reinstall the verified OEM integrated (Intel/AMD) and discrete GPU drivers directly from the laptop manufacturer's support portal.",
      "For desktop computers, power down completely, unplug the AC cable, reseat the graphics card in the PCIe slot, and verify all PCIe/12VHPWR power connectors are firmly locked in place."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/install/cm-prob-failed-post-start",
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/install/device-manager-error-messages"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Code 43",
      "코드 43",
      "이 장치를 중지했습니다",
      "Display Adapter Code 43",
      "그래픽 카드 느낌표",
      "GPU Code 43 Fix"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-14T05:09:32.674Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-14T05:09:32.674Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T04:50:31.587+09:00"
  },
  {
    "id": "gh-0x00000133--dpc-watchdog-violation--mwgeylt1",
    "category": "시스템/블루스크린",
    "code": "0x00000133 (DPC_WATCHDOG_VIOLATION)",
    "title": "Windows 11 최신 업데이트 후 DPC_WATCHDOG_VIOLATION 블루스크린 오류 해결",
    "title_en": "Resolving DPC_WATCHDOG_VIOLATION Blue Screen Error after Windows 11 Latest Updates",
    "symptoms": "Windows 11 최신 업데이트(23H2/24H2) 이후 특정 하드웨어 드라이버나 SSD 펌웨어 충돌로 인해 시스템이 멈추고 DPC_WATCHDOG_VIOLATION 블루스크린이 발생함.",
    "symptoms_en": "System freezes and displays DPC_WATCHDOG_VIOLATION BSOD after recent Windows 11 updates (23H2/24H2) due to driver conflicts or SSD firmware compatibility issues.",
    "script": "dism /online /cleanup-image /restorehealth; sfc /scannow; Get-WindowsDriver -Online -All | Where-Object {$_.Inbox -eq $false} | Select-Object DeviceName, DriverProvider",
    "manualSteps": [
      "안전 모드로 부팅합니다.",
      "장치 관리자를 실행하여 디스플레이 및 SATA AHCI 드라이버를 업데이트하거나 이전 버전으로 되돌립니다.",
      "빠른 시작 켜기 옵션을 제어판 전원 옵션에서 해제합니다.",
      "시스템 파일 검사기를 실행하여 손상된 시스템 파일을 복구합니다."
    ],
    "manualSteps_en": [
      "Boot the system into Safe Mode.",
      "Open Device Manager to update or roll back Display and SATA AHCI controllers.",
      "Disable 'Turn on fast startup' in Control Panel power options.",
      "Run the System File Checker to repair corrupted system files."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x133-dpc-watchdog-violation"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "DPC_WATCHDOG_VIOLATION",
      "블루스크린",
      "드라이버 충돌",
      "BSOD Fix",
      "Windows 11 Crash"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-14T13:00:32.868Z",
    "updatedAt": "2026-11-14T13:00:32.868Z",
    "verifiedAt": "2026-11-14T13:00:32.868Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T07:08:04.520+09:00"
  },
  {
    "id": "gh-critical-process-died--0x000000ef--mwgeylt1",
    "category": "시스템/블루스크린",
    "code": "CRITICAL_PROCESS_DIED (0x000000EF)",
    "title": "Windows 11/10 시스템 파일 무결성 손상으로 인한 CRITICAL_PROCESS_DIED 오류",
    "title_en": "CRITICAL_PROCESS_DIED Error due to System File Integrity Corruption in Windows 11/10",
    "symptoms": "중요한 시스템 프로세스가 예기치 않게 종료되어 재부팅 시 CRITICAL_PROCESS_DIED 블루스크린이 반복 발생하며 정상적인 윈도우 진입이 불가능함.",
    "symptoms_en": "Essential system process terminates unexpectedly, causing recurrent CRITICAL_PROCESS_DIED BSOD during boot and preventing normal system access.",
    "script": "chkdsk C: /f /r /x; dism /online /cleanup-image /checkhealth; sfc /scannow",
    "manualSteps": [
      "Windows 복구 환경(WinRE)에 진입합니다.",
      "명령 프롬프트를 선택하고 chkdsk 명령어를 사용하여 디스크 오류를 검사합니다.",
      "최근 설치된 타사 보안 소프트웨어나 드라이버를 제거합니다.",
      "시스템 복원 지점을 사용하여 오류 이전 상태로 복구합니다."
    ],
    "manualSteps_en": [
      "Enter the Windows Recovery Environment (WinRE).",
      "Select Command Prompt and use the chkdsk command to scan for disk errors.",
      "Uninstall recently installed third-party security software or drivers.",
      "Use System Restore to revert the system to a point before the error occurred."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0xef--critical-process-died"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "CRITICAL_PROCESS_DIED",
      "부팅 오류",
      "시스템 파일 복구",
      "BSOD Loop",
      "System Repair"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-14T13:00:32.868Z",
    "updatedAt": "2026-12-13T09:21:36.848Z",
    "verifiedAt": "2026-11-14T13:00:32.868Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "id": "gh-0x80070005-mwgyegq5",
    "category": "보안/백신",
    "code": "0x80070005",
    "title": "Windows 보안 업데이트 및 앱 설치 시 발생하는 '액세스 거부(Access Denied)' 오류",
    "title_en": "Access Denied error 0x80070005 during Windows Security updates or app installation",
    "symptoms": "Windows 보안 프로그램 또는 앱 업데이트 시 권한 부족으로 인해 설치가 차단되거나 업데이트가 실패하는 현상입니다. 최근 2024년 보안 패치 이후 시스템 파일 보안 정책 강화로 인해 자주 발생합니다.",
    "symptoms_en": "Occurs when security updates or app installations are blocked due to insufficient permissions. Frequently observed after recent 2024 security patch rollouts due to tightened system file access policies.",
    "script": "takeown /f C:\\ProgramData\\Microsoft /r /d y; icacls C:\\ProgramData\\Microsoft /grant *S-1-5-32-544:F /t /c /q; Get-AppXPackage -AllUsers | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\"}",
    "manualSteps": [
      "관리자 권한으로 명령 프롬프트를 실행합니다.",
      "시스템 파일에 대한 전체 권한을 재설정합니다.",
      "Windows 보안 서비스를 다시 시작합니다.",
      "PC를 재부팅하여 업데이트를 다시 진행합니다."
    ],
    "manualSteps_en": [
      "Run Command Prompt as an administrator.",
      "Reset full permissions for system files.",
      "Restart the Windows Security service.",
      "Reboot the PC and retry the update."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/installing-updates-features-roles/troubleshoot-windows-update-error-0x80070005"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Windows 업데이트 오류",
      "액세스 거부",
      "보안 업데이트 실패",
      "Access Denied 0x80070005",
      "Windows Security Update Error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-14T22:04:45.484Z",
    "updatedAt": "2026-12-13T09:21:36.848Z",
    "verifiedAt": "2026-11-14T22:04:45.484Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "id": "gh-0x80070643-mwgyegq5",
    "category": "보안/백신",
    "code": "0x80070643",
    "title": "Windows 보안 관련 업데이트(KB5034441 등) 설치 실패 오류",
    "title_en": "Windows security update installation failure error 0x80070643",
    "symptoms": "복구 파티션(WinRE) 업데이트 공간 부족으로 인해 최신 보안 패치가 적용되지 않는 현상입니다. 2024년 이후 보안 표준 강화로 인해 특정 빌드에서 필수적으로 요구되는 업데이트입니다.",
    "symptoms_en": "Occurs when security patches fail to install due to insufficient space in the Windows Recovery Environment (WinRE) partition. This is a critical requirement for modern security builds as of 2024.",
    "script": "Get-WindowsUpdate -Install -AcceptAll; Dism /Online /Cleanup-Image /RestoreHealth; sfc /scannow",
    "manualSteps": [
      "디스크 관리에서 복구 파티션의 크기를 확인합니다.",
      "Windows 업데이트 문제 해결사를 실행합니다.",
      "필요 시 DISM 도구를 사용하여 시스템 이미지를 복구합니다.",
      "최신 보안 패치를 다시 시도합니다."
    ],
    "manualSteps_en": [
      "Check the size of the recovery partition in Disk Management.",
      "Run the Windows Update Troubleshooter.",
      "Use DISM tools to restore the system image if necessary.",
      "Retry the latest security patch."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-error-reference",
      "https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/reagentc-command-line-options"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070643 해결",
      "Windows 보안 업데이트 실패",
      "복구 파티션 오류",
      "Update Installation Error 0x80070643",
      "WinRE partition issue"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-14T22:04:45.484Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-14T22:04:45.484Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T04:50:31.587+09:00"
  },
  {
    "id": "gh-0x80073cf9-mwhdcv3j",
    "category": "스토어/앱",
    "code": "0x80073CF9",
    "title": "Windows 스토어 앱 설치 실패 및 패키지 등록 오류",
    "title_en": "Windows Store App Installation Failure and Package Registration Error",
    "symptoms": "Windows 11 23H2/24H2 업데이트 이후 특정 앱 설치 시 '0x80073CF9' 오류 발생. 주로 앱 패키지 설치를 위한 대상 폴더인 AUInstallAgent 권한 문제나 캐시 손상으로 인해 발생함.",
    "symptoms_en": "Occurs after Windows 11 23H2/24H2 updates when installing specific apps. Usually caused by insufficient permissions on the AUInstallAgent folder or corruption in the Microsoft Store cache.",
    "script": "if (!(Test-Path -Path 'C:\\Windows\\AUInstallAgent')) { New-Item -Path 'C:\\Windows\\AUInstallAgent' -ItemType Directory }; Get-AppxPackage -AllUsers | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register '$($_.InstallLocation)\\AppXManifest.xml'}",
    "manualSteps": [
      "윈도우 탐색기에서 C:\\Windows 폴더로 이동합니다.",
      "새 폴더를 만들고 이름을 'AUInstallAgent'로 지정합니다.",
      "명령 프롬프트(관리자 권한)를 열고 'wsreset.exe'를 실행하여 스토어 캐시를 초기화합니다.",
      "컴퓨터를 재부팅하고 앱 설치를 다시 시도합니다."
    ],
    "manualSteps_en": [
      "Open File Explorer and navigate to C:\\Windows.",
      "Create a new folder and name it 'AUInstallAgent'.",
      "Open Command Prompt as administrator and run 'wsreset.exe' to clear the store cache.",
      "Restart your computer and attempt the app installation again."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80073CF9",
      "스토어 설치 오류",
      "AUInstallAgent",
      "Store App Error",
      "Package registration failure"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-15T05:03:25.038Z",
    "updatedAt": "2026-12-13T09:21:36.848Z",
    "verifiedAt": "2026-11-15T05:03:25.038Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "id": "gh-0x80070005-mwhdcv3j",
    "category": "스토어/앱",
    "code": "0x80070005",
    "title": "Windows 스토어 앱 업데이트 액세스 거부 오류",
    "title_en": "Windows Store App Update Access Denied Error",
    "symptoms": "Windows 11에서 스토어 앱 업데이트 시 '액세스 거부(Access Denied)' 메시지와 함께 0x80070005 코드가 나타남. 소프트웨어 배포 폴더의 권한 문제로 인해 스토어 서비스가 파일 업데이트에 실패하는 증상.",
    "symptoms_en": "Displays error code 0x80070005 with an 'Access Denied' message when updating Store apps on Windows 11. Caused by permission issues in the SoftwareDistribution folder, preventing the store service from updating files.",
    "script": "Stop-Service -Name wuauserv,bits; Rename-Item -Path 'C:\\Windows\\SoftwareDistribution' -NewName 'SoftwareDistribution.old'; Start-Service -Name wuauserv,bits",
    "manualSteps": [
      "시작 메뉴에서 '서비스'를 검색하여 실행합니다.",
      "Windows Update 서비스를 찾아 마우스 오른쪽 버튼으로 클릭하고 '중지'를 선택합니다.",
      "C:\\Windows\\SoftwareDistribution 폴더로 이동하여 폴더 이름을 'SoftwareDistribution.old'로 변경합니다.",
      "서비스 관리자에서 Windows Update 서비스를 다시 시작합니다."
    ],
    "manualSteps_en": [
      "Search for 'Services' in the Start menu and open it.",
      "Find the Windows Update service, right-click it, and select 'Stop'.",
      "Navigate to C:\\Windows\\SoftwareDistribution and rename the folder to 'SoftwareDistribution.old'.",
      "Restart the Windows Update service in the Services manager."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-resources"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070005",
      "액세스 거부",
      "스토어 업데이트 오류",
      "Access Denied",
      "Store Update Issue"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-15T05:03:25.038Z",
    "updatedAt": "2026-11-15T05:03:25.038Z",
    "verifiedAt": "2026-11-15T05:03:25.038Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T09:01:10.346+09:00"
  },
  {
    "id": "gh-0x000000d1--driver-irql-not-less-or-equal--mwies6lo",
    "category": "시스템/블루스크린",
    "code": "0x000000D1 (DRIVER_IRQL_NOT_LESS_OR_EQUAL)",
    "title": "Windows 10/11 드라이버 IRQL 메모리 충돌 블루스크린 (0x000000D1) 해결 방법",
    "title_en": "Fix Windows 10/11 DRIVER_IRQL_NOT_LESS_OR_EQUAL BSOD (0x000000D1)",
    "symptoms": "최근 Windows 11(23H2/24H2) 및 Windows 10 누적 업데이트 이후 커널 모드 드라이버(ndis.sys, stornvme.sys, tcpip.sys 등)가 높은 IRQL(인터럽트 요청 수준) 상태에서 잘못된 페이지 가능 메모리에 접근할 때 0x000000D1 블루스크린이 발생하며 시스템이 강제 재부팅됩니다. 주로 네트워크 어댑터, NVMe SSD 스토리지 컨트롤러, 구형 보안 솔루션 드라이버와의 호환성 문제로 나타납니다.",
    "symptoms_en": "Following recent Windows 11 (23H2/24H2) and Windows 10 cumulative updates, a 0x000000D1 (DRIVER_IRQL_NOT_LESS_OR_EQUAL) BSOD occurs when a kernel-mode driver (such as ndis.sys, stornvme.sys, or tcpip.sys) attempts to access invalid pageable memory at an improperly high IRQL. This commonly causes unexpected reboots due to conflicts with network adapter, NVMe storage controller, or legacy security software drivers.",
    "script": "Write-Host '=== 0x000000D1 Diagnostic & System Repair ===' -ForegroundColor Cyan\nGet-WinEvent -FilterHashtable @{LogName='System'; Id=1001} -MaxEvents 5 -ErrorAction SilentlyContinue | Select-Object TimeCreated, Message | Format-List\nif (Test-Path 'C:\\Windows\\Minidump') { Get-ChildItem 'C:\\Windows\\Minidump\\*.dmp' | Sort-Object LastWriteTime -Descending | Select-Object -First 5 Name, LastWriteTime }\nWrite-Host 'Checking recent non-Microsoft signed drivers...' -ForegroundColor Yellow\nGet-CimInstance Win32_PnPSignedDriver | Where-Object { $_.DriverProviderName -and $_.DriverProviderName -notmatch 'Microsoft' } | Sort-Object DriverDate -Descending | Select-Object -First 15 DeviceName, DriverProviderName, DriverVersion, DriverDate | Format-Table -AutoSize\nDISM.exe /Online /Cleanup-Image /RestoreHealth\nsfc /scannow",
    "manualSteps": [
      "블루스크린 화면 하단이나 C:\\Windows\\Minidump 덤프 파일에서 오류를 유발한 드라이버 파일명(예: ndis.sys, stornvme.sys, rtwlane.sys 등)을 확인합니다.",
      "안전 모드(네트워킹 사용)로 부팅한 뒤 '장치 관리자'에서 해당 네트워크 어댑터, 저장소 컨트롤러 또는 그래픽 드라이버를 제조사 최신 버전으로 업데이트하거나 최근 업데이트 직후 발생했다면 이전 드라이버로 롤백합니다.",
      "관리자 권한 PowerShell에서 DISM 및 SFC 검사를 실행하여 손상된 커널 시스템 파일을 복구하고, 서드파티 백신이나 VPN 가상 네트워크 드라이버가 충돌하는 경우 일시적으로 제거 후 증상을 확인합니다.",
      "문제가 지속되면 'Windows 메모리 진단(mdsched.exe)'을 실행하여 RAM 하드웨어 오류 여부를 점검하고 BIOS/UEFI 및 칩셋 펌웨어를 최신 상태로 유지합니다."
    ],
    "manualSteps_en": [
      "Identify the faulting driver filename (e.g., ndis.sys, stornvme.sys, rtwlane.sys) from the BSOD screen or minidump logs in C:\\Windows\\Minidump.",
      "Boot into Safe Mode with Networking, open Device Manager, and update the corresponding network adapter, storage controller, or display driver to the latest vendor release—or roll back if the issue began right after an update.",
      "Run DISM and SFC scans in an elevated PowerShell window to repair corrupted system files, and temporarily uninstall conflicting third-party antivirus or VPN virtual adapter drivers to isolate the cause.",
      "If the issue persists, run Windows Memory Diagnostic (mdsched.exe) to rule out RAM faults and update your motherboard BIOS/UEFI and chipset drivers."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0xd1--driver-irql-not-less-or-equal",
      "https://support.microsoft.com/en-us/windows/resolving-blue-screen-errors-in-windows-60b01860-58f2-be66-7516-5c45a66ae3c6"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x000000D1",
      "DRIVER_IRQL_NOT_LESS_OR_EQUAL",
      "블루스크린 드라이버 충돌",
      "ndis.sys 블루스크린",
      "stornvme.sys BSOD",
      "Windows 11 24H2 BSOD"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-15T22:31:05.580Z",
    "updatedAt": "2026-11-15T22:31:05.580Z",
    "verifiedAt": "2026-11-15T22:31:05.580Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T09:01:10.346+09:00"
  },
  {
    "id": "gh-0x0000009f--driver-power-state-failure--mwies6lp",
    "category": "시스템/블루스크린",
    "code": "0x0000009F (DRIVER_POWER_STATE_FAILURE)",
    "title": "Windows 10/11 드라이버 전원 상태 전환 실패 블루스크린 (0x0000009F) 해결",
    "title_en": "Fix Windows 10/11 DRIVER_POWER_STATE_FAILURE BSOD (0x0000009F)",
    "symptoms": "Windows 11(23H2/24H2) 및 Windows 10에서 절전 모드, 최대 절전 모드, 모던 대기(Modern Standby) 진입 및 해제 또는 시스템 종료/재시작 중 특정 드라이버가 전원 상태 변경 요청(IRP)에 제한 시간 내 응답하지 않아 0x0000009F 블루스크린이 발생합니다. 특히 노트북의 하이브리드 GPU, USB-C 도크, Thunderbolt, Wi-Fi 어댑터 드라이버의 전원 관리 호환성 저하가 주요 원인입니다.",
    "symptoms_en": "On Windows 11 (23H2/24H2) and Windows 10, a 0x0000009F (DRIVER_POWER_STATE_FAILURE) BSOD occurs during sleep, hibernation, Modern Standby transitions, or system shutdown when a device driver fails to complete a power IRP request within the timeout window. It is frequently triggered by power-management incompatibilities in hybrid GPU, USB-C dock, Thunderbolt, or Wi-Fi drivers.",
    "script": "Write-Host '=== 0x0000009F Power State Diagnostic & Repair ===' -ForegroundColor Cyan\nGet-WinEvent -FilterHashtable @{LogName='System'; Id=41,1001} -MaxEvents 5 -ErrorAction SilentlyContinue | Select-Object TimeCreated, Id, Message | Format-List\nWrite-Host 'Active Power Requests:' -ForegroundColor Yellow\npowercfg /requests\nWrite-Host 'Devices with Errors:' -ForegroundColor Yellow\nGet-PnpDevice -Status Error | Select-Object Class, FriendlyName, InstanceId | Format-Table -AutoSize\n$reportPath = \"$env:TEMP\\energy-report.html\"\npowercfg /energy /output $reportPath /duration 5\nWrite-Host \"Power efficiency report saved to: $reportPath\" -ForegroundColor Green\nDISM.exe /Online /Cleanup-Image /RestoreHealth\nsfc /scannow",
    "manualSteps": [
      "제어판 > 전원 옵션 > '전원 단추 작동 설정'에서 '빠른 시작 켜기(Fast Startup)'를 해제하여 전원 상태 전환 시 드라이버 교착 현상을 방지합니다.",
      "장치 관리자에서 네트워크 어댑터, USB 루트 허브 및 PCI Express 장치의 속성 > '전원 관리' 탭으로 이동해 '전원을 절약하기 위해 컴퓨터가 이 장치를 끌 수 있음' 옵션을 일시 해제해 원인을 추적합니다.",
      "노트북이나 듀얼 그래픽 환경에서는 내장(Intel/AMD) 및 외장(NVIDIA/AMD) 그래픽 드라이버와 칩셋/Thunderbolt 드라이버를 PC 제조사 또는 칩셋 제조사 최신 버전으로 함께 업데이트합니다.",
      "불필요한 외장 USB-C 허브나 주변기기를 분리한 상태에서 절전 전환이 정상 작동하는지 테스트하고, 생성된 C:\\Users\\<사용자>\\AppData\\Local\\Temp\\energy-report.html 보고서의 오류 항목을 점검합니다."
    ],
    "manualSteps_en": [
      "Open Control Panel > Power Options > Choose what the power buttons do, and disable 'Turn on fast startup' to prevent driver state deadlocks during shutdown and boot.",
      "In Device Manager, open Properties > Power Management for Network adapters and USB Root Hubs, and uncheck 'Allow the computer to turn off this device to save power' to isolate the offending hardware.",
      "Update both integrated (Intel/AMD) and discrete (NVIDIA/AMD) graphics drivers alongside chipset and Thunderbolt drivers to the latest OEM-certified versions.",
      "Disconnect external USB-C docks or peripherals to test sleep transitions, and review the generated energy-report.html in your Temp folder for device power-state errors."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x9f--driver-power-state-failure",
      "https://support.microsoft.com/en-us/windows/resolving-blue-screen-errors-in-windows-60b01860-58f2-be66-7516-5c45a66ae3c6"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x0000009F",
      "DRIVER_POWER_STATE_FAILURE",
      "절전 모드 블루스크린",
      "윈도우11 전원 상태 오류",
      "빠른 시작 해제",
      "BSOD sleep crash"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-15T22:31:05.580Z",
    "updatedAt": "2026-11-15T22:31:05.580Z",
    "verifiedAt": "2026-11-15T22:31:05.580Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T09:01:10.346+09:00"
  },
  {
    "id": "gh-0x8007000e-mwnz4n1u",
    "category": "디스플레이/그래픽",
    "code": "0x8007000E",
    "title": "디스플레이 드라이버 설치 시 \"시스템이 파일을 찾을 수 없습니다\" 오류",
    "title_en": "Display Driver Install Fails with \"The system cannot find the file specified\" Error",
    "symptoms": "Windows 10/11 최신 업데이트(24H2) 후 그래픽 카드 드라이버를 설치하거나 업데이트하려 할 때 \"시스템이 파일을 찾을 수 없습니다\" 메시지가 표시되고 설치가 중단됩니다. 화면이 검은색이거나 해상도가 낮아지는 현상이 동반될 수 있습니다.",
    "symptoms_en": "After the latest Windows 10/11 update (24H2), attempting to install or update a graphics driver shows the message \"The system cannot find the file specified\" and the installation stops. The screen may appear black or the resolution may drop.",
    "script": "Get-WindowsDriver -Online | Where-Object {$_.DeviceName -match \"Display\"} | ForEach-Object {pnputil /delete-driver $_.DeviceID /uninstall /force}\nStart-Process -FilePath \"C:\\Windows\\System32\\sfc.exe\" -ArgumentList \"/scannow\" -Wait\nStart-Process -FilePath \"C:\\Windows\\System32\\DISM.exe\" -ArgumentList \"/Online /Cleanup-Image /RestoreHealth\" -Wait",
    "manualSteps": [
      "1. 관리자 권한으로 PowerShell을 실행하고 위 스크립트를 복사‑붙여넣기합니다.",
      "2. 스크립트가 완료되면 컴퓨터를 재부팅합니다.",
      "3. 그래픽 카드 제조사(예: NVIDIA, AMD, Intel) 웹사이트에서 최신 드라이버를 다운로드하고 설치합니다."
    ],
    "manualSteps_en": [
      "1. Open PowerShell as administrator and paste the script above.",
      "2. After the script finishes, reboot the computer.",
      "3. Download the latest driver from the GPU manufacturer’s website (e.g., NVIDIA, AMD, Intel) and install it."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/install/device-manager-error-messages",
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--0-499-"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x8007000E display driver error",
      "시스템이 파일을 찾을 수 없습니다 드라이버 설치",
      "display driver install failure 2024",
      "Windows 24H2 graphics driver issue",
      "pnputil delete driver display"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-19T19:59:29.970Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-19T19:59:29.970Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T04:50:31.587+09:00"
  },
  {
    "id": "gh-0x8024402f-mwp3rfp5",
    "category": "네트워크",
    "code": "0x8024402f",
    "title": "네트워크 연결 끊김 오류 (0x8024402f)",
    "title_en": "Network Connectivity Disruption Error (0x8024402f)",
    "symptoms": "Windows 10/11에서 ‘네트워크 연결이 끊어졌습니다’ 메시지가 표시되며 인터넷에 접속할 수 없습니다. 이 오류는 DNS 캐시 손상, 라우터 설정 변경, 또는 Windows 네트워크 스택 문제로 인해 발생합니다.",
    "symptoms_en": "In Windows 10/11, the message ‘Network connection has been lost’ appears and the internet becomes unreachable. This error arises from DNS cache corruption, router configuration changes, or issues within the Windows network stack.",
    "script": "ipconfig /flushdns\nnetsh int ip reset\nnetsh winsock reset\nRestart-Computer -Force",
    "manualSteps": [
      "1. 관리자 권한으로 PowerShell을 실행합니다.",
      "2. ‘ipconfig /flushdns’ 명령으로 DNS 캐시를 비웁니다.",
      "3. ‘netsh int ip reset’와 ‘netsh winsock reset’ 명령을 차례로 실행합니다.",
      "4. 컴퓨터를 재시작한 뒤 인터넷 연결을 다시 시도합니다."
    ],
    "manualSteps_en": [
      "1. Open PowerShell as an administrator.",
      "2. Run ‘ipconfig /flushdns’ to clear the DNS cache.",
      "3. Execute ‘netsh int ip reset’ followed by ‘netsh winsock reset’.",
      "4. Restart the PC and test the internet connection again."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-error-reference",
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/installing-updates-features-roles/windows-update-issues-troubleshooting"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x8024402f 네트워크 연결 끊김",
      "0x8024402f network connectivity issue",
      "DNS 캐시 플러시",
      "DNS flush",
      "netsh int ip reset",
      "netsh winsock reset"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-20T14:56:58.168Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-20T14:56:58.168Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T04:50:31.587+09:00"
  },
  {
    "id": "gh-0x8024402e-mwqmysvd",
    "category": "네트워크",
    "code": "0x8024402e",
    "title": "Windows 업데이트 중 네트워크 연결 오류 0x8024402e",
    "title_en": "Windows Update Network Connection Error 0x8024402e",
    "symptoms": "Windows 업데이트를 시도할 때 ‘네트워크 연결이 끊어졌습니다’라는 메시지가 표시되고 업데이트가 진행되지 않습니다. 최신 Windows 11/10/Server 업데이트에서 TLS 1.3 지원 강화와 함께 일부 기업 방화벽 설정이 충돌할 수 있습니다.",
    "symptoms_en": "When attempting a Windows update, a message appears stating ‘Network connection was lost’ and the update does not proceed. In recent Windows 11/10/Server updates, TLS 1.3 enhancements can conflict with certain corporate firewall settings.",
    "script": "$ErrorActionPreference='Stop'; netsh winsock reset; netsh int ip reset; ipconfig /flushdns; Restart-Service wuauserv; Restart-Service bits; Write-Host 'Network stack reset and Windows Update services restarted.'",
    "manualSteps": [
      "네트워크 스택을 초기화하려면 관리자 권한으로 PowerShell을 열고 위 스크립트를 실행합니다.",
      "스크립트 실행 후 컴퓨터를 재부팅합니다.",
      "재부팅 후 Windows 업데이트를 다시 실행해 오류가 해결되었는지 확인합니다."
    ],
    "manualSteps_en": [
      "Open PowerShell with administrator privileges and run the provided script to reset the network stack.",
      "Reboot the computer after the script completes.",
      "After reboot, run Windows Update again to verify the error has been resolved."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/installing-updates-features-roles/fix-windows-update-errors",
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-error-reference"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10",
      "Windows Server"
    ],
    "searchKeywords": [
      "0x8024402e",
      "Windows Update network error",
      "네트워크 연결 끊김",
      "Winsock reset",
      "TLS 1.3 update issue"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-21T16:42:20.712Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-21T16:42:20.712Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T04:50:31.587+09:00"
  },
  {
    "id": "gh-0x8024402d-mwqmysvd",
    "category": "네트워크",
    "code": "0x8024402d",
    "title": "Windows 업데이트 중 네트워크 타임아웃 오류 0x8024402d",
    "title_en": "Windows Update Network Timeout Error 0x8024402d",
    "symptoms": "업데이트 다운로드가 일정 시간 이후에 중단되고 ‘네트워크 타임아웃’ 메시지가 표시됩니다. 최신 Windows 11/10/Server에서는 대용량 업데이트 파일이 TLS 1.3 연결을 통해 전송되면서 방화벽이 연결을 끊는 경우가 있습니다.",
    "symptoms_en": "Update downloads are aborted after a timeout period, displaying a ‘Network timeout’ message. In recent Windows 11/10/Server, large update files transmitted over TLS 1.3 may be dropped by firewalls.",
    "script": "$ErrorActionPreference='Stop'; netsh int ip reset; ipconfig /flushdns; Restart-Service wuauserv; Restart-Service bits; Write-Host 'IP stack reset, DNS cleared, and update services restarted.'",
    "manualSteps": [
      "관리자 권한으로 PowerShell을 열고 스크립트를 실행해 IP 스택을 재설정하고 DNS 캐시를 비웁니다.",
      "스크립트가 완료되면 컴퓨터를 재시작합니다.",
      "재시작 후 Windows 업데이트를 다시 시도해 타임아웃이 사라졌는지 확인합니다."
    ],
    "manualSteps_en": [
      "Open PowerShell as administrator and run the script to reset the IP stack and flush DNS.",
      "Restart the computer after the script finishes.",
      "After reboot, attempt Windows Update again to see if the timeout issue is resolved."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-client/installing-updates-features-roles/windows-update-issues-troubleshooting",
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-error-reference"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10",
      "Windows Server"
    ],
    "searchKeywords": [
      "0x8024402d",
      "Windows Update timeout",
      "네트워크 타임아웃",
      "TLS 1.3 firewall issue",
      "IP stack reset"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-21T16:42:20.712Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-21T16:42:20.712Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T04:50:31.587+09:00"
  },
  {
    "id": "gh-0x8007000d-mwr0eafl",
    "category": "보안/백신",
    "code": "0x8007000d",
    "title": "Windows Defender 서명 파일이 손상되어 '잘못된 데이터' 오류 발생",
    "title_en": "Windows Defender Signature File Corrupted 'Invalid Data' Error",
    "symptoms": "바이러스 정의 파일이 손상되거나 누락되면 Windows Defender가 '잘못된 데이터' 오류를 표시하며 업데이트가 중단됩니다. 이는 최근 Windows 업데이트에서 파일이 덮어쓰기되면서 발생할 수 있습니다.",
    "symptoms_en": "If the virus definition files are corrupted or missing, Windows Defender displays an 'Invalid Data' error and halts the update. This can happen when recent Windows updates overwrite the files.",
    "script": "$defenderPath = \"C:\\\\Windows\\\\System32\\\\Defender\\\\MpCmdRun.exe\"; Start-Process -FilePath $defenderPath -ArgumentList \"/SignatureCleanup\" -Wait; Start-Process -FilePath $defenderPath -ArgumentList \"/SignatureUpdate\" -Wait; Get-MpComputerStatus",
    "manualSteps": [
      "바이러스 정의 파일을 정리하고 새로 다운로드합니다.",
      "명령 프롬프트에서 MpCmdRun.exe를 사용해 /SignatureCleanup 및 /SignatureUpdate 옵션을 실행합니다.",
      "정상적으로 업데이트가 완료되면 Defender 서비스를 재시작합니다."
    ],
    "manualSteps_en": [
      "Clean up and re-download virus definition files.",
      "Run MpCmdRun.exe from an elevated command prompt with the /SignatureCleanup and /SignatureUpdate options.",
      "Once the update completes successfully, restart the Defender service."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/defender-endpoint/command-line-arguments-microsoft-defender-antivirus",
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--0-499-"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10",
      "Windows Server"
    ],
    "searchKeywords": [
      "Windows Defender 0x8007000d",
      "Invalid Data Defender update",
      "Windows 11 security signature corruption",
      "Windows Server Defender signature cleanup"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-21T22:58:18.320Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-21T22:58:18.320Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T04:50:31.587+09:00"
  },
  {
    "id": "gh-0x80070032-mwtr9xyz",
    "category": "네트워크",
    "code": "0x80070032",
    "title": "네트워크 연결이 끊어졌습니다 (0x80070032)",
    "title_en": "Network Connection Lost (0x80070032)",
    "symptoms": "Windows 11/10/Server에서 최신 업데이트 후 Wi‑Fi 또는 Ethernet 연결이 갑자기 끊기고, ‘네트워크 연결이 끊어졌습니다’ 메시지가 표시됩니다. 이는 TCP/IP 스택이 손상되거나 Winsock 카탈로그가 손상된 경우가 많습니다.",
    "symptoms_en": "After the latest update on Windows 11/10/Server, Wi‑Fi or Ethernet connection suddenly drops and the message ‘Network connection lost’ appears. This often occurs when the TCP/IP stack or Winsock catalog is corrupted.",
    "script": "$ErrorActionPreference='Stop';\\n# Reset Winsock and TCP/IP stack\\nnetsh winsock reset catalog\\nnetsh int ip reset resetlog.txt\\n# Restart networking services\\nRestart-Service -Name \"DhcpClient\" -Force\\nRestart-Service -Name \"Dnscache\" -Force\\n# Flush DNS\\nClear-DnsClientCache\\n# Verify connectivity\\nTest-Connection -ComputerName 8.8.8.8 -Count 4",
    "manualSteps": [
      "1. 관리자 권한으로 PowerShell을 실행합니다.",
      "2. 위 스크립트를 복사해 붙여넣고 실행합니다.",
      "3. 컴퓨터를 재부팅한 뒤 인터넷에 연결을 시도합니다."
    ],
    "manualSteps_en": [
      "1. Open PowerShell with administrator privileges.",
      "2. Copy and paste the script above, then run it.",
      "3. Reboot the computer and attempt to connect to the internet."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/winsock/windows-sockets-error-codes-2",
      "https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10",
      "Windows Server"
    ],
    "searchKeywords": [
      "0x80070032 네트워크 끊김",
      "Winsock reset",
      "TCP/IP stack corruption",
      "네트워크 연결 복구",
      "network connection lost 0x80070032"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-23T21:06:17.530Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-23T21:06:17.530Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T04:50:31.587+09:00"
  },
  {
    "id": "gh-0x8024403e-mwtr9xyz",
    "category": "네트워크",
    "code": "0x8024403e",
    "title": "네트워크 연결이 불안정합니다 (0x8024403e)",
    "title_en": "Network Connection Unstable (0x8024403e)",
    "symptoms": "Windows 11/10/Server에서 최신 업데이트 후 VPN, Wi‑Fi, 또는 LAN 연결이 자주 끊기고 재연결이 지연됩니다. 이는 DNS 캐시와 DHCP 설정이 업데이트 중에 손상된 경우가 많습니다.",
    "symptoms_en": "After the latest update on Windows 11/10/Server, VPN, Wi‑Fi, or LAN connections frequently drop and reconnection is delayed. This often occurs when DNS cache and DHCP settings are corrupted during the update.",
    "script": "$ErrorActionPreference='Stop';\\n# Release and renew IP address\\nipconfig /release\\nipconfig /renew\\n# Flush DNS cache\\nClear-DnsClientCache\\n# Reset DHCP client\\nRestart-Service -Name \"DhcpClient\" -Force\\n# Verify connectivity\\nTest-Connection -ComputerName www.microsoft.com -Count 4",
    "manualSteps": [
      "1. 관리자 권한으로 PowerShell을 엽니다.",
      "2. 스크립트를 실행해 IP를 재할당하고 DNS를 초기화합니다.",
      "3. VPN 또는 Wi‑Fi에 다시 연결해 정상 동작을 확인합니다."
    ],
    "manualSteps_en": [
      "1. Open PowerShell as administrator.",
      "2. Run the script to release/renew IP and flush DNS.",
      "3. Reconnect to VPN or Wi‑Fi and verify normal operation."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-error-reference",
      "https://learn.microsoft.com/en-us/windows/win32/winsock/windows-sockets-error-codes-2"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10",
      "Windows Server"
    ],
    "searchKeywords": [
      "0x8024403e 네트워크 불안정",
      "VPN 연결 끊김",
      "DHCP 재할당",
      "network connection unstable 0x8024403e",
      "DNS 캐시 초기화"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-23T21:06:17.530Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-23T21:06:17.530Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T04:50:31.587+09:00"
  },
  {
    "id": "gh-0x8007000a-mwuhr1x8",
    "category": "오디오/사운드",
    "code": "0x8007000a",
    "title": "오디오 드라이버 설치 중 '액세스 거부' 오류",
    "title_en": "Audio Driver Installation Fails with 'Access Denied' Error",
    "symptoms": "Windows 11/10/Server에서 최신 오디오 드라이버를 설치하려 할 때 '액세스 거부' 메시지가 표시되고 설치가 중단됩니다. 이는 최근 업데이트에서 드라이버 서명 검증이 강화되면서 발생합니다.",
    "symptoms_en": "When installing the latest audio driver on Windows 11/10/Server, an 'Access Denied' message appears and the installation stops. This occurs because recent updates have tightened driver signature verification.",
    "script": "$ErrorActionPreference = 'Stop';\\n$driverPath = 'C:\\\\Drivers\\\\AudioDriver.inf';\\nif (Test-Path $driverPath) {\\n  try {\\n    pnputil /add-driver $driverPath /install /forceunsigned\\n  } catch {\\n    Write-Host 'Driver installation failed: $($_.Exception.Message)'\\n  }\\n} else {\\n  Write-Host 'Driver file not found.'\\n}",
    "manualSteps": [
      "시스템을 관리자 권한으로 PowerShell을 실행합니다.",
      "위 스크립트를 복사하여 실행하면 드라이버가 무증명으로 설치됩니다.",
      "설치 후 재부팅하고 사운드 설정에서 장치를 확인합니다."
    ],
    "manualSteps_en": [
      "Run PowerShell with administrator privileges.",
      "Copy and execute the script above to install the driver as unsigned.",
      "Reboot the system and verify the device in Sound settings."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/install/driver-signing",
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/devtest/pnputil-command-syntax"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10",
      "Windows Server"
    ],
    "searchKeywords": [
      "오디오 드라이버 설치 액세스 거부",
      "audio driver access denied 0x8007000a",
      "pnputil unsigned driver install",
      "Windows audio driver signature error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-24T09:27:25.819Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-24T09:27:25.819Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T04:50:31.587+09:00"
  },
  {
    "id": "gh-0x8007000c-mwuhr1x8",
    "category": "오디오/사운드",
    "code": "0x8007000c",
    "title": "오디오 서비스가 시작되지 않음 - '파일을 찾을 수 없습니다' 오류",
    "title_en": "Audio Service Fails to Start - 'File Not Found' Error",
    "symptoms": "Windows 11/10/Server에서 Windows Audio 서비스가 시작되지 않고 '파일을 찾을 수 없습니다' 메시지가 표시됩니다. 이는 최근 업데이트에서 시스템 파일이 손상되거나 잘못된 경로가 설정되면서 발생합니다.",
    "symptoms_en": "The Windows Audio service fails to start on Windows 11/10/Server, showing a 'File Not Found' message. This occurs when system files are corrupted or paths are incorrectly set after recent updates.",
    "script": "$ErrorActionPreference = 'Stop';\\n$service = Get-Service -Name \"AudioSrv\";\\nif ($service.Status -ne 'Running') {\\n  try {\\n    Set-ItemProperty -Path 'HKLM:\\SYSTEM\\CurrentControlSet\\Services\\AudioSrv' -Name 'ImagePath' -Value 'C:\\\\Windows\\\\System32\\\\mmres.dll';\\n    Start-Service -Name \"AudioSrv\"\\n  } catch {\\n    Write-Host 'Service start failed: $($_.Exception.Message)'\\n  }\\n} else {\\n  Write-Host 'Audio service is already running.'\\n}",
    "manualSteps": [
      "관리자 권한으로 PowerShell을 실행합니다.",
      "스크립트를 실행해 서비스 경로를 복구하고 서비스를 시작합니다.",
      "시스템을 재부팅하고 사운드 테스트를 수행합니다."
    ],
    "manualSteps_en": [
      "Open PowerShell as administrator.",
      "Run the script to restore the service path and start the service.",
      "Reboot the system and perform a sound test."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--0-499-"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10",
      "Windows Server"
    ],
    "searchKeywords": [
      "Windows Audio 서비스 시작 실패",
      "audio service file not found 0x8007000c",
      "Windows Audio service path repair",
      "mmres.dll audio service"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-24T09:27:25.819Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-24T09:27:25.819Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T04:50:31.587+09:00"
  },
  {
    "id": "gh-0x8007000f-mwvu0wgq",
    "category": "오디오/사운드",
    "code": "0x8007000f",
    "title": "오디오 장치가 Windows 11/10 업데이트 후 인식되지 않음",
    "title_en": "Audio Device Not Recognized After Windows 11/10 Update",
    "symptoms": "Windows 업데이트 후 사운드 장치가 장치 관리자에 표시되지 않거나 ‘이 장치를 중지했습니다’ 메시지가 나타납니다. 재생이 전혀 없고, 사운드 설정에서 ‘출력 장치’가 비어 있습니다.",
    "symptoms_en": "After a Windows update, the audio device disappears from Device Manager or shows ‘This device has been disabled’. No sound is produced and the output device list is empty.",
    "script": "$ErrorActionPreference = 'Stop';\\n$device = Get-PnpDevice -FriendlyName '*Audio*' | Where-Object {$_.Status -ne 'OK'};\\nif ($device) {\\n  Write-Host 'Re-enabling device...';\\n  Enable-PnpDevice -InstanceId $device.InstanceId -Confirm:$false;\\n  Restart-Service -Name Audiosrv -Force;\\n  Write-Host 'Device re-enabled. Check sound settings.';\\n} else {\\n  Write-Host 'No disabled audio devices found. Running DISM and SFC...';\\n  DISM /Online /Cleanup-Image /RestoreHealth;\\n  sfc /scannow;\\n  Write-Host 'Repair completed. Restart PC if necessary.';\\n}",
    "manualSteps": [
      "장치 관리자에서 사운드 장치를 찾아 ‘이 장치를 중지했습니다’가 표시되면 마우스 오른쪽 버튼으로 ‘사용’ 선택",
      "PowerShell을 관리자 권한으로 실행하고 위 스크립트를 붙여넣어 실행",
      "PC를 재부팅하고 사운드 설정에서 출력 장치가 정상인지 확인"
    ],
    "manualSteps_en": [
      "In Device Manager, right‑click the audio device that shows ‘This device has been disabled’ and select ‘Enable’",
      "Run PowerShell as administrator, paste the script above, and execute it",
      "Reboot the PC and verify the output device appears in Sound settings"
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--0-499-",
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/audio/"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10",
      "Windows Server"
    ],
    "searchKeywords": [
      "오디오 장치 인식 안 됨",
      "audio device not recognized",
      "Windows update audio issue",
      "Disable audio device",
      "Enable audio device PowerShell"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-25T07:58:46.874Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-25T07:58:46.874Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T04:50:31.587+09:00"
  },
  {
    "id": "gh-0x800106ba-mx02y4q5",
    "category": "보안/백신",
    "code": "0x800106ba",
    "title": "Windows Defender 오류 0x800106ba: 바이러스 백신 서비스가 중지됨",
    "title_en": "Windows Defender Error 0x800106ba: Antivirus Service Stopped",
    "symptoms": "Microsoft Defender 바이러스 백신 검사를 시작할 때 오류 0x800106ba가 표시되거나 보호 상태가 활성화되지 않을 수 있습니다. 재부팅 후에도 반복된다면 Defender 서비스가 중지되었거나 다른 백신과의 충돌로 서비스가 정상 실행되지 않는 경우가 있습니다.",
    "symptoms_en": "Starting a Microsoft Defender Antivirus scan may return error 0x800106ba, or protection may remain inactive. If the issue persists after restarting, the Defender service may be stopped or unable to run, sometimes because of a conflict with another antivirus product.",
    "script": "$ErrorActionPreference = 'Continue'\nGet-Service WinDefend, WdNisSvc | Select-Object Name, Status, StartType\nGet-MpComputerStatus | Select-Object AMServiceEnabled, AntivirusEnabled, RealTimeProtectionEnabled, AntivirusSignatureLastUpdated",
    "manualSteps": [
      "PC를 다시 시작한 뒤 Windows 보안 > 바이러스 및 위협 방지에서 상태를 확인합니다.",
      "다른 백신이 설치되어 있다면 해당 제품의 상태를 확인하고, 제거했다면 제조사 제거 도구를 사용해 남은 구성 요소를 정리한 뒤 재부팅합니다.",
      "관리자 PowerShell에서 제공된 진단 스크립트를 실행해 WinDefend 및 WdNisSvc 상태를 확인합니다. 서비스가 조직 정책으로 관리되는 장치라면 관리자에게 문의합니다.",
      "Windows 보안 > 바이러스 및 위협 방지 > 보호 업데이트에서 보안 인텔리전스를 업데이트한 뒤 검사를 다시 실행합니다."
    ],
    "manualSteps_en": [
      "Restart the PC, then check the status under Windows Security > Virus & threat protection.",
      "If another antivirus is installed, check its status. If it was removed, use the vendor's removal tool to clear remaining components, then restart.",
      "Run the supplied diagnostic script in an elevated PowerShell window to inspect WinDefend and WdNisSvc. Contact your administrator if policy manages these services.",
      "Update security intelligence under Windows Security > Virus & threat protection > Protection updates, then run the scan again."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/defender-endpoint/troubleshoot-microsoft-defender-antivirus",
      "https://support.microsoft.com/en-us/windows/stay-protected-with-windows-security-2ae0363d-0ada-c064-8b56-6a39afb6a963"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Defender 0x800106ba 해결",
      "WinDefend 서비스 중지",
      "Microsoft Defender service stopped",
      "0x800106ba Windows 11",
      "0x800106ba Windows 10"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-28T07:19:24.801Z",
    "updatedAt": "2026-11-28T07:19:24.801Z",
    "verifiedAt": "2026-11-28T07:19:24.801Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T09:01:10.346+09:00"
  },
  {
    "id": "gh-0x800706d9-mx02y4q6",
    "category": "보안/백신",
    "code": "0x800706d9",
    "title": "Microsoft Defender 방화벽 오류 0x800706d9: 방화벽 서비스 확인",
    "title_en": "Microsoft Defender Firewall Error 0x800706d9: Check the Firewall Service",
    "symptoms": "Windows 보안에서 방화벽 설정을 열거나 방화벽 프로필을 변경할 때 0x800706d9가 발생할 수 있습니다. Windows Defender Firewall 서비스(MpsSvc)가 중지되었거나 서비스 구성 및 정책이 변경된 경우 방화벽 설정이 적용되지 않을 수 있습니다.",
    "symptoms_en": "Error 0x800706d9 may appear when opening firewall settings in Windows Security or changing a firewall profile. Firewall settings may fail to apply if the Windows Defender Firewall service (MpsSvc) is stopped or its configuration or policy has changed.",
    "script": "$ErrorActionPreference = 'Continue'\nGet-Service MpsSvc, BFE | Select-Object Name, Status, StartType\nGet-NetFirewallProfile | Select-Object Name, Enabled, DefaultInboundAction, DefaultOutboundAction",
    "manualSteps": [
      "관리자 PowerShell에서 제공된 진단 스크립트를 실행해 MpsSvc와 BFE의 상태를 확인합니다.",
      "services.msc를 열어 Base Filtering Engine과 Windows Defender Firewall 서비스의 상태를 확인합니다. 서비스가 조직 정책으로 관리되거나 시작할 수 없다면 임의로 레지스트리 권한을 변경하지 말고 관리자에게 문의합니다.",
      "설정 > 네트워크 및 인터넷 > 고급 네트워크 설정 > Windows 방화벽에서 방화벽 상태를 확인합니다.",
      "타사 방화벽을 사용 중이라면 해당 제품의 설정을 확인하고, 제거 또는 비활성화 후 재부팅해 Windows 방화벽 동작을 다시 시험합니다."
    ],
    "manualSteps_en": [
      "Run the supplied diagnostic script in an elevated PowerShell window to check the status of MpsSvc and BFE.",
      "Open services.msc and inspect Base Filtering Engine and Windows Defender Firewall. If policy manages a service or it will not start, do not change registry permissions blindly; contact your administrator.",
      "Check firewall status under Settings > Network & internet > Advanced network settings > Windows Firewall.",
      "If using a third-party firewall, review its settings. After removing or disabling it, restart and test Windows Firewall again."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/",
      "https://learn.microsoft.com/en-us/powershell/module/netsecurity/get-netfirewallprofile"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "방화벽 0x800706d9 해결",
      "MpsSvc 시작 상태",
      "BFE Windows 방화벽 오류",
      "Windows Firewall error 0x800706d9",
      "Get-NetFirewallProfile 진단"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-28T07:19:24.801Z",
    "updatedAt": "2026-11-28T07:19:24.801Z",
    "verifiedAt": "2026-11-28T07:19:24.801Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T09:01:10.346+09:00"
  },
  {
    "id": "gh-0xc00d36b4-mx0onppj",
    "category": "디스플레이/그래픽",
    "code": "0xC00D36B4",
    "title": "Windows 10/11 화면 녹화·캡처에서 발생하는 지원되지 않는 인코더 오류 (0xC00D36B4)",
    "title_en": "Unsupported Encoder Error During Screen Recording or Capture in Windows 10/11 (0xC00D36B4)",
    "symptoms": "Xbox Game Bar 등으로 화면을 녹화하거나 캡처하는 중 작업이 실패하고 0xC00D36B4가 표시될 수 있습니다. 이 오류는 앱이 요청한 미디어 형식이나 인코더를 사용할 수 없을 때 발생할 수 있으며, 그래픽 드라이버·코덱·캡처 설정이 맞지 않는 경우에도 나타날 수 있습니다.",
    "symptoms_en": "Screen recording or capture through Xbox Game Bar or another app may fail with 0xC00D36B4. The error can occur when the requested media format or encoder is unavailable, including cases involving incompatible capture settings, codecs, or graphics drivers.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output 'Windows edition and build:'\nGet-ComputerInfo | Select-Object WindowsProductName, WindowsVersion, OsBuildNumber\nWrite-Output 'Display adapters:'\nGet-CimInstance Win32_VideoController | Select-Object Name, DriverVersion, Status\nWrite-Output 'Relevant Media Foundation codecs:'\nGet-AppxPackage -AllUsers | Where-Object { $_.Name -match 'HEVC|AV1|VP9|Media' } | Select-Object Name, Version\nWrite-Output 'Recent display and media-related system events:'\nGet-WinEvent -FilterHashtable @{LogName='System'; StartTime=(Get-Date).AddDays(-3)} -ErrorAction SilentlyContinue | Where-Object { $_.ProviderName -match 'Display|Media' } | Select-Object -First 20 TimeCreated, ProviderName, Id, LevelDisplayName, Message",
    "manualSteps": [
      "설정 > 게임 > 캡처에서 녹화 설정을 확인하고, 문제가 계속되면 녹화 품질이나 프레임 속도를 낮춰 다시 시도합니다.",
      "Microsoft Store에서 Xbox Game Bar와 사용 중인 미디어 앱의 업데이트를 확인합니다.",
      "장치 관리자 > 디스플레이 어댑터에서 그래픽 카드 드라이버를 업데이트합니다. 문제가 드라이버 업데이트 직후 시작됐다면 속성 > 드라이버 > 드라이버 롤백을 시도합니다.",
      "다른 캡처 앱에서도 재현되는지 확인하고, 특정 앱에서만 발생하면 해당 앱의 캡처 형식·코덱 설정을 변경하거나 앱을 복구합니다."
    ],
    "manualSteps_en": [
      "Open Settings > Gaming > Captures, check the recording options, and retry with a lower recording quality or frame rate if the failure persists.",
      "Check Microsoft Store for updates to Xbox Game Bar and the media app you are using.",
      "In Device Manager > Display adapters, update the graphics driver. If the issue began immediately after an update, try Properties > Driver > Roll Back Driver.",
      "Test another capture app. If only one app is affected, change its capture format or codec settings, or repair the app."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/medfound/audio-video-playback",
      "https://learn.microsoft.com/en-us/windows/win32/medfound/about-the-media-foundation-sdk"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC00D36B4 화면 녹화 오류",
      "Xbox Game Bar 인코더 오류",
      "Windows 캡처 코덱 문제",
      "0xC00D36B4 screen recording",
      "Windows unsupported encoder error",
      "Media Foundation capture error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-28T17:27:10.655Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-28T17:27:10.655Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T09:42:18.232+09:00"
  },
  {
    "id": "gh-0xc0210000-mx11oty6",
    "category": "디스플레이/그래픽",
    "code": "0xC0210000",
    "title": "Windows 11/10 HDR 동영상 스트리밍에서 DRM 보호 콘텐츠 재생 오류 (0xC0210000)",
    "title_en": "HDR Protected Video Playback Error in Windows 11/10 (0xC0210000)",
    "symptoms": "HDR 동영상 스트리밍 중 화면이 검게 나오거나 재생이 중단되고, 앱에서 0xC0210000을 표시할 수 있습니다. 이 코드는 보호된 미디어 경로의 무결성 검사 실패와 연관되며, 비호환 디스플레이 연결 구성이나 그래픽·보안 구성 요소 문제를 점검해야 합니다.",
    "symptoms_en": "HDR video may show a black screen or stop playing, and an app may report 0xC0210000. This code is associated with an integrity check failure in the protected media path; check display connection compatibility and graphics or security components.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Host 'Windows edition and build:'\nGet-ComputerInfo | Select-Object WindowsProductName, WindowsVersion, OsBuildNumber\nWrite-Host 'Detected display adapters:'\nGet-CimInstance Win32_VideoController | Select-Object Name, DriverVersion, Status, PNPDeviceID\nWrite-Host 'HDR capability and current configuration:'\nGet-CimInstance -Namespace root\\wmi -ClassName WmiMonitorDescriptorMethods -ErrorAction SilentlyContinue | Select-Object InstanceName\nGet-ItemProperty 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\VideoSettings' -ErrorAction SilentlyContinue\nWrite-Host 'Checking protected-media and display-related system files (read-only scan):'\nsfc.exe /verifyonly",
    "manualSteps": [
      "Windows Update에서 Windows 및 선택적 드라이버 업데이트를 확인하고, PC 제조업체 또는 GPU 제조업체의 Windows 10/11용 그래픽 드라이버를 설치합니다.",
      "설정 > 시스템 > 디스플레이 > HDR에서 HDR이 해당 디스플레이에 지원되는지 확인하고, 재생 앱의 HDR 설정을 점검합니다.",
      "외부 화면을 사용하는 경우 호환되는 HDR 디스플레이와 케이블·포트를 사용하고, DRM 보호 콘텐츠 재생 중에는 디스플레이 어댑터·분배기·캡처 장치를 우회해 직접 연결합니다.",
      "앱과 브라우저를 최신 버전으로 업데이트한 뒤 다시 재생합니다. 문제가 계속되면 관리자 권한 터미널에서 DISM /Online /Cleanup-Image /RestoreHealth를 실행하고, 완료 후 sfc /scannow를 실행합니다."
    ],
    "manualSteps_en": [
      "Check Windows Update, including optional driver updates, and install a Windows 10/11 graphics driver from the PC or GPU manufacturer.",
      "Open Settings > System > Display > HDR and confirm HDR is supported for the display; also check the playback app's HDR settings.",
      "For an external screen, use an HDR-compatible display, cable, and port. During protected playback, connect directly and bypass adapters, splitters, or capture devices.",
      "Update the app and browser, then retry playback. If the problem persists, run DISM /Online /Cleanup-Image /RestoreHealth in an elevated terminal, followed by sfc /scannow."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/medfound/audio-video-playback",
      "https://learn.microsoft.com/en-us/windows/win32/medfound/about-the-media-foundation-sdk"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC0210000 보호된 미디어 경로",
      "Windows HDR DRM 검은 화면",
      "0xC0210000 protected media path",
      "Windows HDR protected video playback"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-28T23:31:56.197Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-28T23:31:56.197Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T09:42:18.232+09:00"
  },
  {
    "id": "gh-0x88890008-mx1heokz",
    "category": "오디오/사운드",
    "code": "0x88890008",
    "title": "Windows 10/11 오디오 엔진 초기화 실패 및 장치 형식 불일치 오류 (0x88890008)",
    "title_en": "Windows 10/11 Audio Engine Initialization Failure and Device Format Mismatch (0x88890008)",
    "symptoms": "오디오 앱에서 0x88890008 오류가 표시되거나 재생이 시작되지 않고, 특정 샘플링 속도·채널 형식에서만 소리가 나지 않을 수 있습니다. 이 값은 AUDCLNT_E_UNSUPPORTED_FORMAT에 해당하며, 앱이 요청한 오디오 스트림 형식을 출력 장치나 드라이버가 지원하지 않을 때 발생할 수 있습니다.",
    "symptoms_en": "An audio app may report 0x88890008 or fail to start playback; sound may work at some sample rates or channel formats but not others. The code corresponds to AUDCLNT_E_UNSUPPORTED_FORMAT and can occur when the output device or driver does not support the stream format requested by the app.",
    "script": "$ErrorActionPreference = 'Continue'\n$ErrorCode = '0x88890008'\nWrite-Output \"Diagnostic context: $ErrorCode (AUDCLNT_E_UNSUPPORTED_FORMAT)\"\nGet-PnpDevice -Class AudioEndpoint -ErrorAction SilentlyContinue | Format-Table Status, FriendlyName, InstanceId -AutoSize\nGet-PnpDevice -Class Media -ErrorAction SilentlyContinue | Format-Table Status, FriendlyName, InstanceId -AutoSize\nGet-CimInstance Win32_SoundDevice | Select-Object Name, Status, PNPDeviceID\nGet-WinEvent -FilterHashtable @{ LogName = 'System'; StartTime = (Get-Date).AddDays(-2) } -ErrorAction SilentlyContinue | Where-Object { $_.ProviderName -match 'Audio|Kernel-PnP' -or $_.Message -match 'audio|format' } | Select-Object -First 20 TimeCreated, ProviderName, Id, LevelDisplayName, Message | Format-List\nWrite-Output 'This script only gathers diagnostic information; it makes no system changes.'",
    "manualSteps": [
      "설정 > 시스템 > 소리에서 문제가 생기는 출력 장치를 선택하고, 앱의 출력 장치도 같은 장치로 지정합니다.",
      "제어판 > 소리 > 재생 장치 > 속성 > 고급에서 지원되는 기본 형식(예: 16비트, 48000Hz)을 선택한 뒤 테스트합니다.",
      "같은 고급 탭에서 오디오 향상 기능을 끄고, 공간 음향도 끈 상태로 재생을 확인합니다.",
      "장치 제조사 또는 PC 제조사가 제공하는 해당 모델용 오디오 드라이버를 설치하거나, 문제가 업데이트 직후 시작됐다면 장치 관리자에서 드라이버 롤백을 시도합니다."
    ],
    "manualSteps_en": [
      "In Settings > System > Sound, select the affected output device and set the app to use that same device.",
      "Open Control Panel > Sound > Playback device > Properties > Advanced; select a supported default format, such as 16-bit, 48000 Hz, and test playback.",
      "On the Advanced tab, disable audio enhancements and test with spatial sound turned off.",
      "Install the audio driver supplied for the exact device by its manufacturer, or roll back the driver in Device Manager if the issue began immediately after an update."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/en-us/windows/fix-sound-or-audio-problems-in-windows-73025246-b61c-40fb-671a-2535c7cd56c8"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x88890008 오디오 형식 지원되지 않음",
      "AUDCLNT_E_UNSUPPORTED_FORMAT 해결",
      "Windows 오디오 기본 형식 변경",
      "0x88890008 unsupported audio format",
      "Windows audio device sample rate mismatch"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-29T06:51:59.026Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-11-29T06:51:59.026Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T09:42:18.232+09:00"
  },
  {
    "id": "gh-0xc004f050-mx2540aa-1",
    "category": "정품인증",
    "code": "0xC004F050",
    "title": "Windows 10/11 정품 인증 오류 0xC004F050: 제품 키가 유효하지 않거나 에디션과 맞지 않음",
    "title_en": "Windows 10/11 Activation Error 0xC004F050: Invalid or Edition-Mismatched Product Key",
    "symptoms": "제품 키를 입력하거나 에디션을 업그레이드할 때 0xC004F050이 표시되며 정품 인증이 완료되지 않을 수 있습니다. 입력한 키가 잘못되었거나 설치된 Windows 에디션(Home, Pro 등)과 키의 에디션이 일치하지 않는 경우에 발생합니다.",
    "symptoms_en": "Error 0xC004F050 may appear when entering a product key or upgrading an edition, and activation may not complete. It can occur when the key was entered incorrectly or does not match the installed Windows edition, such as Home or Pro.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output 'Installed Windows edition:'\ndism.exe /Online /Get-CurrentEdition\nWrite-Output 'Current activation status:'\ncscript.exe //Nologo \"$env:windir\\System32\\slmgr.vbs\" /dli",
    "manualSteps": [
      "설정 > 시스템 > 정품 인증(Windows 10에서는 설정 > 업데이트 및 보안 > 정품 인증)에서 설치된 에디션을 확인합니다.",
      "제품 키가 해당 에디션용인지 확인하고, 설정의 제품 키 변경 화면에서 키를 다시 입력합니다.",
      "키를 복사해 붙여넣었다면 앞뒤 공백이나 혼동하기 쉬운 문자가 없는지 확인합니다.",
      "키가 맞는데도 실패하면 정품 인증 페이지의 문제 해결사를 실행하거나 Microsoft 지원에 문의합니다."
    ],
    "manualSteps_en": [
      "Check the installed edition under Settings > System > Activation (Settings > Update & Security > Activation on Windows 10).",
      "Verify that the product key is for that edition, then re-enter it through the Change product key option.",
      "If you pasted the key, check for leading or trailing spaces and look-alike characters.",
      "If the key matches but activation still fails, run the Activation troubleshooter or contact Microsoft Support."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/upgrade/windows-edition-upgrades"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC004F050 정품 인증",
      "제품 키 에디션 불일치",
      "Windows 제품 키 오류",
      "0xC004F050 activation",
      "Windows edition product key mismatch"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-29T17:55:33.121Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-29T17:55:33.121Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0xc004f06c-mx2ixtqm-1",
    "category": "정품인증",
    "code": "0xC004F06C",
    "title": "Windows 정품 인증 시 시스템 시각 불일치로 KMS 유효성 검사가 거부됨 (0xC004F06C)",
    "title_en": "KMS Activation Rejected Because of a System Time Mismatch (0xC004F06C)",
    "symptoms": "조직의 KMS를 사용하는 Windows 10/11 장치에서 정품 인증이 실패하고 0xC004F06C가 표시될 수 있습니다. 장치와 KMS 호스트의 시스템 시각 차이가 커서 인증 요청의 타임스탬프가 유효하지 않다고 판단되는 경우가 원인 중 하나입니다.",
    "symptoms_en": "Windows 10/11 devices using an organization's KMS may fail activation with 0xC004F06C. One cause is a substantial clock difference between the device and the KMS host, making the request timestamp invalid.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output 'Current local and UTC time:'\nGet-Date\n(Get-Date).ToUniversalTime()\nWrite-Output 'Time service status:'\nGet-Service W32Time | Select-Object Name, Status, StartType\nWrite-Output 'Configured time source:'\nw32tm /query /source\nWrite-Output 'Time synchronization status:'\nw32tm /query /status\nWrite-Output 'Configured KMS host, if any:'\nGet-ItemProperty -Path 'HKLM:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\SoftwareProtectionPlatform' -Name KeyManagementServiceName -ErrorAction SilentlyContinue",
    "manualSteps": [
      "설정 > 시간 및 언어 > 날짜 및 시간을 열고 시간대와 날짜·시간이 올바른지 확인합니다.",
      "조직 네트워크 또는 VPN에 연결한 뒤 관리자 권한 명령 프롬프트에서 `w32tm /resync`를 실행합니다. 조직의 시간 서버에 연결할 수 없으면 IT 관리자에게 문의합니다.",
      "설정 > 시스템 > 정품 인증에서 상태를 확인하거나 관리자 권한 명령 프롬프트에서 `slmgr.vbs /ato`를 실행합니다.",
      "계속 실패하면 위 스크립트의 시간 원본과 상태 정보를 조직의 IT 담당자에게 전달해 KMS 호스트 및 시간 동기화를 확인하도록 합니다."
    ],
    "manualSteps_en": [
      "Open Settings > Time & language > Date & time and check the time zone, date, and time.",
      "Connect to the organization network or VPN, then run `w32tm /resync` in an elevated Command Prompt. Contact IT if the organization's time source is unavailable.",
      "Check Settings > System > Activation, or run `slmgr.vbs /ato` in an elevated Command Prompt.",
      "If activation still fails, give the script's time-source and status output to IT so they can check KMS and time synchronization."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-server/get-started/activation-troubleshoot-kms-general",
      "https://learn.microsoft.com/en-us/windows-server/networking/windows-time-service/windows-time-service-tools-and-settings"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC004F06C 정품 인증",
      "KMS 시간 불일치",
      "Windows 시간 동기화 정품 인증",
      "0xC004F06C KMS activation",
      "Windows KMS clock skew"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-30T00:22:35.450Z",
    "updatedAt": "2026-11-30T00:22:35.450Z",
    "verifiedAt": "2026-11-30T00:22:35.450Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T09:01:10.346+09:00"
  },
  {
    "id": "gh-0x887a0005--dxgi-error-device-removed--mx3btjlk-1",
    "category": "디스플레이/그래픽",
    "code": "0x887A0005 (DXGI_ERROR_DEVICE_REMOVED)",
    "title": "Windows 10/11 게임·그래픽 앱 실행 중 DXGI_ERROR_DEVICE_REMOVED (0x887A0005) 발생",
    "title_en": "DXGI_ERROR_DEVICE_REMOVED (0x887A0005) During Games or Graphics Apps on Windows 10/11",
    "symptoms": "게임이나 Direct3D 그래픽 앱이 갑자기 종료되며 DXGI_ERROR_DEVICE_REMOVED 또는 장치 제거 메시지가 표시될 수 있습니다. 그래픽 드라이버가 재설정되거나 GPU가 일시적으로 사용 불가 상태가 되는 경우 발생하며, 앱 로그의 DXGI_ERROR_DEVICE_REMOVED만으로 물리적 그래픽 카드 고장을 단정할 수는 없습니다.",
    "symptoms_en": "A game or Direct3D graphics app may close unexpectedly with DXGI_ERROR_DEVICE_REMOVED. This can occur when the graphics driver resets or the GPU becomes temporarily unavailable; the message alone does not prove a hardware failure.",
    "script": "$ErrorActionPreference = 'Continue'; Write-Output 'Display adapters and status:'; Get-PnpDevice -Class Display | Format-List Status, FriendlyName, InstanceId; Write-Output 'Recent display-driver events:'; Get-WinEvent -FilterHashtable @{LogName='System'; StartTime=(Get-Date).AddDays(-3)} -ErrorAction SilentlyContinue | Where-Object { $_.ProviderName -match 'Display|nvlddmkm|amdkmdag|igfx' -or $_.Id -in 4101,14,17,18 } | Select-Object -First 20 TimeCreated, ProviderName, Id, LevelDisplayName, Message | Format-List",
    "manualSteps": [
      "오류가 특정 게임이나 앱에서만 발생하는지 확인하고, 앱과 Windows를 업데이트한 뒤 다시 실행합니다.",
      "장치 관리자에서 디스플레이 어댑터의 속성과 장치 상태를 확인합니다. 문제가 드라이버 업데이트 직후 시작됐다면 드라이버 롤백을 시도합니다.",
      "PC 제조업체 또는 GPU 제조업체가 해당 모델과 Windows 버전에 제공하는 그래픽 드라이버를 설치합니다. 설치 파일이 신뢰할 수 있는 제조사 출처인지 확인합니다.",
      "오버클럭이나 GPU 튜닝을 적용했다면 기본 설정으로 되돌리고, 외장 GPU가 있는 노트북에서는 제조업체의 전원·그래픽 설정도 확인합니다."
    ],
    "manualSteps_en": [
      "Check whether the issue occurs in only one game or app. Update the app and Windows, then test again.",
      "Check the display adapter and device status in Device Manager. If the problem began after a driver update, try rolling back the driver.",
      "Install a graphics driver supplied for your exact PC or GPU model and Windows version by the PC or GPU manufacturer.",
      "Return GPU overclocking or tuning to default settings. On a laptop with a discrete GPU, also check the manufacturer's power and graphics settings."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/direct3ddxgi/dxgi-error",
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/display/timeout-detection-and-recovery"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "DXGI_ERROR_DEVICE_REMOVED 해결",
      "0x887A0005 게임 종료",
      "그래픽 장치 제거 오류",
      "DXGI_ERROR_DEVICE_REMOVED Windows 11",
      "DXGI_ERROR_DEVICE_REMOVED Windows 10"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-30T13:51:04.204Z",
    "updatedAt": "2026-12-13T09:23:48.565Z",
    "verifiedAt": "2026-11-30T13:51:04.204Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "id": "gh-0xc000009a--status-insufficient-resources--mx4a4ac6-1",
    "category": "디스플레이/그래픽",
    "code": "0xC000009A (STATUS_INSUFFICIENT_RESOURCES)",
    "title": "Windows 10/11 그래픽 앱 실행 중 시스템 리소스 부족 오류 (0xC000009A)",
    "title_en": "System Resource Exhaustion When Launching Graphics Apps (0xC000009A) on Windows 10/11",
    "symptoms": "그래픽 편집기나 3D 앱을 실행할 때 시작에 실패하거나 예기치 않게 종료되고, 이벤트 로그에 0xC000009A 또는 STATUS_INSUFFICIENT_RESOURCES가 기록될 수 있습니다. 사용 가능한 메모리·커밋 한도 부족, 과도한 백그라운드 앱 또는 드라이버·앱의 리소스 누수가 원인일 수 있습니다. 이 상태 코드는 그래픽 전용 오류가 아니라 리소스 부족을 나타내므로, 로그와 메모리 상태를 함께 확인해야 합니다.",
    "symptoms_en": "A graphics editor or 3D application may fail to launch or close unexpectedly, with 0xC000009A or STATUS_INSUFFICIENT_RESOURCES recorded in an event log. Low available memory or commit headroom, excessive background processes, or a driver or application resource leak may contribute. This is a general resource status, not a graphics-specific diagnosis, so check memory conditions and logs together.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output '=== Memory and commit status ==='\nGet-CimInstance Win32_OperatingSystem | Select-Object @{N='FreePhysicalMemoryMB';E={[math]::Round($_.FreePhysicalMemory/1024)}}, @{N='TotalVisibleMemoryMB';E={[math]::Round($_.TotalVisibleMemorySize/1024)}}\nGet-Counter '\\Memory\\% Committed Bytes In Use','\\Memory\\Available MBytes' -ErrorAction SilentlyContinue | Select-Object -ExpandProperty CounterSamples | Select-Object Path, CookedValue\nWrite-Output '=== Recent application errors ==='\nGet-WinEvent -FilterHashtable @{LogName='Application'; StartTime=(Get-Date).AddDays(-3); Level=2} -MaxEvents 30 -ErrorAction SilentlyContinue | Select-Object TimeCreated, ProviderName, Id, Message\nWrite-Output 'Diagnostic only: no settings or files were changed.'",
    "manualSteps": [
      "작업 관리자에서 메모리 사용량이 높은 앱을 확인하고, 저장하지 않은 작업을 먼저 저장한 뒤 불필요한 앱을 닫습니다.",
      "설정 > 시스템 > 정보 > 고급 시스템 설정 > 성능 설정 > 고급 > 가상 메모리에서 페이징 파일이 시스템 관리 크기로 설정되어 있는지 확인합니다. 변경 전 현재 설정을 기록하고, 관리되는 회사 PC라면 관리자에게 문의합니다.",
      "이벤트 뷰어에서 Windows 로그 > 응용 프로그램을 열고 오류 시각의 앱·드라이버 오류를 확인합니다. 오류가 특정 그래픽 앱에 한정되는지 확인합니다.",
      "PC를 다시 시작한 뒤 해당 앱만 실행해 재현 여부를 확인하고, 문제가 지속되면 앱과 그래픽 드라이버를 제조사 또는 PC 제조사의 공식 지원 경로로 업데이트합니다."
    ],
    "manualSteps_en": [
      "Check memory usage in Task Manager. Save open work, then close unnecessary applications.",
      "Open Settings > System > About > Advanced system settings > Performance Settings > Advanced > Virtual memory and check whether the paging file is system managed. Note the existing setting before changing it; consult an administrator on a managed PC.",
      "In Event Viewer, inspect Windows Logs > Application around the failure time for application or driver errors, and determine whether the issue is limited to one graphics app.",
      "Restart the PC and test the app by itself. If the problem persists, update the app and graphics driver through the vendor's or PC manufacturer's official support channel."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--0-499-"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC000009A 그래픽 앱 메모리 부족",
      "STATUS_INSUFFICIENT_RESOURCES Windows",
      "Windows graphics app resource exhaustion",
      "Windows commit limit graphics application",
      "이벤트 뷰어 그래픽 앱 오류"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-01T05:51:05.155Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-12-01T05:51:05.155Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0x000000c2--bad-pool-caller--mx5ixx3k-1",
    "category": "하드웨어/드라이버",
    "code": "0x000000C2 (BAD_POOL_CALLER)",
    "title": "Windows 10/11에서 BAD_POOL_CALLER 블루스크린(0x000000C2): 드라이버의 잘못된 메모리 풀 사용",
    "title_en": "BAD_POOL_CALLER Blue Screen (0x000000C2) in Windows 10/11: Driver Misuse of Memory Pool",
    "symptoms": "시스템이 갑자기 블루스크린과 0x000000C2 중지 코드를 표시하고 재부팅될 수 있습니다. Microsoft 설명에 따르면 커널 모드 드라이버가 잘못된 풀 요청을 수행한 경우 발생하며, 문제가 있는 드라이버나 최근 설치한 하드웨어가 원인일 수 있습니다.",
    "symptoms_en": "Windows may unexpectedly crash with a blue screen and stop code 0x000000C2, then restart. Microsoft documents this bug check as a kernel-mode driver making an invalid pool request; a faulty driver or recently added hardware can be involved.",
    "script": "$ErrorActionPreference = 'Continue'; Write-Output 'Recent bug-check events:'; Get-WinEvent -FilterHashtable @{LogName='System'; Id=1001; StartTime=(Get-Date).AddDays(-14)} -ErrorAction SilentlyContinue | Select-Object -First 10 TimeCreated, Message | Format-List; Write-Output 'Recently installed driver packages:'; Get-WindowsDriver -Online -All | Sort-Object Date -Descending | Select-Object -First 20 ProviderName, ClassName, Date, Driver, OriginalFileName | Format-Table -AutoSize; Write-Output 'Connected problem devices:'; Get-PnpDevice -PresentOnly -ErrorAction SilentlyContinue | Where-Object Status -ne 'OK' | Format-Table Class, FriendlyName, Status, InstanceId -AutoSize",
    "manualSteps": [
      "블루스크린 뒤에도 재발하면 안전 모드로 시작하고, 오류 직전에 추가한 USB 장치나 내부 하드웨어를 분리한 뒤 증상이 사라지는지 확인합니다.",
      "장치 관리자에서 최근 변경한 장치의 드라이버를 이전 버전으로 롤백하거나 제거한 다음, PC 또는 장치 제조업체의 Windows 10/11용 드라이버를 설치합니다.",
      "이벤트 뷰어의 Windows 로그 > 시스템에서 BugCheck 이벤트(이벤트 ID 1001)와 충돌 시각을 확인하고, 가능하면 덤프 파일을 분석해 관련 드라이버를 찾습니다.",
      "문제가 계속되면 Windows 메모리 진단을 실행하고, 오버클럭이나 BIOS 메모리 설정을 기본값으로 되돌린 뒤 재현 여부를 확인합니다."
    ],
    "manualSteps_en": [
      "If crashes recur, boot into Safe Mode and disconnect recently added USB devices or internal hardware to check whether the issue stops.",
      "In Device Manager, roll back or uninstall the recently changed device driver, then install a Windows 10/11-compatible driver from the PC or device manufacturer's website.",
      "In Event Viewer, inspect Windows Logs > System for BugCheck event 1001 around the crash time; analyze the dump file if available to identify the implicated driver.",
      "If the problem persists, run Windows Memory Diagnostic and restore overclocking or BIOS memory settings to their defaults, then check whether the crash recurs."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0xc2--bad-pool-caller",
      "https://support.microsoft.com/en-us/windows/use-the-system-file-checker-tool-to-repair-missing-or-corrupted-system-files-79aa86cb-ca52-166a-92a3-966e85d4094e"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "BAD_POOL_CALLER 0x000000C2 블루스크린",
      "드라이버 잘못된 메모리 풀 호출",
      "BAD_POOL_CALLER bug check Windows",
      "0xC2 minidump driver diagnosis",
      "Windows 11 메모리 풀 오류"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-02T02:45:53.263Z",
    "updatedAt": "2026-12-02T02:45:53.263Z",
    "verifiedAt": "2026-12-02T02:45:53.263Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T09:01:10.346+09:00"
  },
  {
    "id": "gh-0x80070070-mx5iy68u-2",
    "category": "성능/프리징",
    "code": "0x80070070",
    "title": "Windows 10/11에서 디스크 공간 부족으로 인한 성능 저하",
    "title_en": "Windows 10/11 Performance Degradation due to Low Disk Space",
    "symptoms": "Windows 10/11에서 디스크 공간이 부족하여 성능이 저하되고, 응용 프로그램이 느리게 실행됩니다.",
    "symptoms_en": "Windows 10/11 experiences performance degradation due to low disk space, causing applications to run slowly.",
    "script": "Get-ChildItem -Path C:\\Windows\\Temp -Recurse -Force | Remove-Item -Recurse -Force; Get-AppxPackage -AllUsers | Remove-AppxPackage",
    "manualSteps": [
      "디스크 정리 도구를 실행하여 임시 파일을 삭제합니다.",
      "디스크 공간을 확보하기 위해 불필요한 프로그램을 제거합니다.",
      "Windows 업데이트 후 시스템을 재부팅합니다."
    ],
    "manualSteps_en": [
      "Run the Disk Cleanup tool to delete temporary files.",
      "Remove unnecessary programs to free up disk space.",
      "Reboot the system after Windows updates."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/api/errhandlingapi/nf-errhandlingapi-getlasterror"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "디스크 공간 부족",
      "성능 저하",
      "Windows 10",
      "Windows 11",
      "Low Disk Space",
      "Performance Degradation"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-02T02:45:53.263Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-12-02T02:45:53.263Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0x8024001e-mx5iy68u-3",
    "category": "성능/프리징",
    "code": "0x8024001e",
    "title": "Windows 10/11에서 Windows 업데이트 오류로 인한 성능 저하",
    "title_en": "Windows 10/11 Performance Degradation due to Windows Update Errors",
    "symptoms": "Windows 10/11에서 Windows 업데이트 오류로 인해 성능이 저하되고, 시스템이 느리게 실행됩니다.",
    "symptoms_en": "Windows 10/11 experiences performance degradation due to Windows update errors, causing the system to run slowly.",
    "script": "net stop wuauserv; net stop cryptSvc; net stop bits; ren C:\\Windows\\SoftwareDistribution SoftwareDistribution.old; ren C:\\Windows\\System32\\catroot2 catroot2.old; net start wuauserv; net start cryptSvc; net start bits",
    "manualSteps": [
      "Windows 업데이트 서비스를 중지합니다.",
      "소프트웨어 배포 폴더를 rename합니다.",
      "Windows 업데이트 서비스를 재시작합니다."
    ],
    "manualSteps_en": [
      "Stop the Windows Update service.",
      "Rename the SoftwareDistribution folder.",
      "Restart the Windows Update service."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/api/wuapi/nf-wuapi-iupdatesearcher-search",
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-error-reference"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Windows 업데이트 오류",
      "성능 저하",
      "Windows 10",
      "Windows 11",
      "Windows Update Errors",
      "Performance Degradation"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-02T02:45:53.263Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-12-02T02:45:53.263Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T09:42:18.232+09:00"
  },
  {
    "id": "gh-0x8007045d-mx6xrva7-1",
    "category": "파일 시스템/저장소",
    "code": "0x8007045D",
    "title": "Windows 10/11에서 파일 복사·설치 중 I/O 장치 오류 0x8007045D 발생",
    "title_en": "I/O Device Error 0x8007045D During File Copy or Installation on Windows 10/11",
    "symptoms": "파일을 복사하거나 앱·Windows 업데이트를 설치할 때 작업이 중단되고 0x8007045D 또는 'I/O 장치 오류로 인해 요청을 수행할 수 없습니다'가 표시될 수 있습니다. 저장 장치, 연결 케이블·포트 또는 파일 시스템에서 읽기/쓰기 문제가 발생할 때 나타납니다.",
    "symptoms_en": "File copies or app and Windows update installations may stop with 0x8007045D or a message that the request could not be performed because of an I/O device error. The cause can involve the storage device, its cable or port, or file-system read/write problems.",
    "script": "$ErrorActionPreference = 'Continue'\n$drive = (Get-CimInstance Win32_OperatingSystem).SystemDrive\nWrite-Output \"Checking Windows volume $drive (read-only scan)...\"\nchkdsk $drive",
    "manualSteps": [
      "1. 오류가 반복되면 먼저 중요한 파일을 다른 저장 장치에 백업하고, 외장 드라이브라면 케이블과 USB 포트를 바꿔 연결합니다.",
      "2. 관리자 권한 터미널에서 `chkdsk C:`를 실행해 파일 시스템 상태를 확인합니다. 검사 결과 오류가 표시되면 백업 후 `chkdsk C: /f`를 실행하고, 시스템 드라이브를 예약 검사하라는 메시지가 나오면 재부팅합니다.",
      "3. 디스크 관리에서 대상 드라이브가 정상적으로 표시되는지 확인하고, 가능하면 다른 포트나 컴퓨터에서 드라이브를 시험합니다.",
      "4. 오류가 계속되거나 SMART/진단 도구에서 하드웨어 경고가 나오면 해당 드라이브에 쓰기를 최소화하고 제조업체 진단 및 교체 여부를 확인합니다."
    ],
    "manualSteps_en": [
      "1. If the error recurs, back up important files to another device first. For an external drive, try a different cable and USB port.",
      "2. In an elevated terminal, run `chkdsk C:` to inspect the file system. If errors are reported, back up first, then run `chkdsk C: /f`; restart if Windows asks to schedule the system-volume check.",
      "3. Check that the target drive appears normally in Disk Management and, if possible, test it on another port or computer.",
      "4. If the error persists or SMART/diagnostic tools report hardware warnings, minimize writes to the drive and check the manufacturer's diagnostics and replacement guidance."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/chkdsk",
      "https://learn.microsoft.com/en-us/windows-server/storage/disk-management/overview-of-disk-management"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x8007045D I/O 장치 오류",
      "파일 복사 오류 Windows",
      "0x8007045D I/O device error",
      "Windows disk read write error",
      "chkdsk 저장 장치 검사"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-03T02:28:09.496Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-12-03T02:28:09.496Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T09:42:18.232+09:00"
  },
  {
    "id": "gh-0x0000007e--system-thread-exception-not-handled--mx6xt7p0-2",
    "category": "하드웨어/드라이버",
    "code": "0x0000007E (SYSTEM_THREAD_EXCEPTION_NOT_HANDLED)",
    "title": "Windows 10/11에서 SYSTEM_THREAD_EXCEPTION_NOT_HANDLED (0x0000007E) 블루스크린: 드라이버 예외 확인",
    "title_en": "SYSTEM_THREAD_EXCEPTION_NOT_HANDLED (0x0000007E) Blue Screen on Windows 10/11: Investigate Driver Exceptions",
    "symptoms": "시스템 스레드에서 처리되지 않은 예외가 발생하면 Windows가 0x0000007E 중지 코드를 표시하고 재부팅할 수 있습니다. 화면에 특정 드라이버 파일이 표시되거나, 드라이버 설치·업데이트 후 문제가 시작되면 해당 드라이버의 호환성 또는 손상이 원인일 수 있습니다. 코드만으로 원인을 단정할 수는 없습니다.",
    "symptoms_en": "When a system thread raises an unhandled exception, Windows may stop with bug check 0x0000007E and restart. A driver file named on the blue screen, or a problem that began after a driver installation or update, can point to an incompatible or damaged driver. The code alone does not establish the cause.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output 'Recent system bug-check events:'\nGet-WinEvent -FilterHashtable @{LogName='System'; Id=1001} -MaxEvents 10 | Select-Object TimeCreated, ProviderName, Message | Format-List\nWrite-Output 'Present problem devices:'\nGet-PnpDevice -PresentOnly -ErrorAction SilentlyContinue | Where-Object { $_.Status -eq 'Error' -or $_.Problem -ne 0 } | Select-Object Class, FriendlyName, InstanceId, Status, Problem | Format-Table -AutoSize\nWrite-Output 'Recent minidump files (if available):'\nGet-ChildItem -LiteralPath \"$env:SystemRoot\\Minidump\" -Filter '*.dmp' -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 5 FullName, LastWriteTime",
    "manualSteps": [
      "블루스크린에 표시된 드라이버 파일 이름과 발생 시점을 기록하고, 재부팅 후에도 반복되는지 확인합니다.",
      "문제가 특정 드라이버 업데이트 직후 시작됐다면 설정 > Windows 업데이트 > 업데이트 기록 > 업데이트 제거에서 해당 드라이버 업데이트를 제거하거나 장치 관리자에서 드라이버 롤백을 시도합니다.",
      "장치 관리자에서 오류 표시가 있는 장치를 확인하고, PC 또는 장치 제조업체가 제공하는 Windows 10/11용 호환 드라이버를 설치합니다.",
      "안전 모드에서도 문제가 반복되는지 확인합니다. 필요하면 관리자 터미널에서 DISM.exe /Online /Cleanup-Image /RestoreHealth 실행 후 sfc /scannow를 실행하고 재시작합니다."
    ],
    "manualSteps_en": [
      "Record any driver filename shown on the blue screen and when the failure began; check whether it recurs after restarting.",
      "If the issue began immediately after a driver update, try Settings > Windows Update > Update history > Uninstall updates, or roll back the driver in Device Manager.",
      "Check Device Manager for devices marked with an error and install a Windows 10/11-compatible driver from the PC or device manufacturer's support site.",
      "Check whether the issue also occurs in Safe Mode. If appropriate, run DISM.exe /Online /Cleanup-Image /RestoreHealth followed by sfc /scannow in an elevated terminal, then restart."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x7e--system-thread-exception-not-handled",
      "https://support.microsoft.com/en-us/windows/start-your-pc-in-safe-mode-in-windows-92c27cff-db89-8644-1ce4-b3e5e56fe234"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x0000007E 블루스크린",
      "SYSTEM_THREAD_EXCEPTION_NOT_HANDLED 드라이버",
      "Windows 11 드라이버 예외",
      "0x0000007E blue screen",
      "SYSTEM_THREAD_EXCEPTION_NOT_HANDLED driver",
      "Windows 10 minidump troubleshooting"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-03T02:28:09.496Z",
    "updatedAt": "2026-12-03T02:28:09.496Z",
    "verifiedAt": "2026-12-03T02:28:09.496Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T09:01:10.346+09:00"
  },
  {
    "id": "gh-0xc0000374--status-heap-corruption--mx6xv769-3",
    "category": "디스플레이/그래픽",
    "code": "0xC0000374 (STATUS_HEAP_CORRUPTION)",
    "title": "Windows 10/11 그래픽 앱 실행 중 힙 손상 오류 (0xC0000374) 진단",
    "title_en": "Diagnosing Heap Corruption (0xC0000374) in Graphics Apps on Windows 10/11",
    "symptoms": "게임이나 그래픽 앱이 예기치 않게 종료되거나, 응용 프로그램 로그에 예외 코드 0xC0000374가 기록될 수 있습니다. 이 코드는 프로세스 힙 손상을 나타내며, 특정 그래픽 드라이버나 앱의 결함·호환성 문제가 원인일 수 있지만 코드만으로 그래픽 하드웨어 결함을 단정할 수는 없습니다.",
    "symptoms_en": "A game or graphics application may close unexpectedly, with exception code 0xC0000374 recorded in the application log. The code indicates heap corruption in the process; a graphics driver or application defect or compatibility issue may be involved, but the code alone does not establish a graphics hardware fault.",
    "script": "$ErrorActionPreference = 'Continue'\n$since = (Get-Date).AddDays(-7)\n$events = Get-WinEvent -FilterHashtable @{ LogName = 'Application'; StartTime = $since; Id = 1000, 1001 } -ErrorAction SilentlyContinue | Where-Object { $_.Message -match '0xc0000374|c0000374|STATUS_HEAP_CORRUPTION' }\nif ($events) { $events | Select-Object TimeCreated, Id, ProviderName, Message | Format-List } else { 'No matching Application Error or Windows Error Reporting events found in the last 7 days.' }\n'Installed display adapters:'\nGet-PnpDevice -Class Display -ErrorAction SilentlyContinue | Select-Object Status, FriendlyName, InstanceId | Format-Table -AutoSize\n'No system settings or files were changed.'",
    "manualSteps": [
      "이벤트 뷰어에서 Windows 로그 > 응용 프로그램을 열고, 오류 발생 시각의 Application Error 또는 Windows Error Reporting 항목에서 예외 코드와 충돌한 앱을 확인합니다.",
      "문제가 특정 앱에서만 발생하면 해당 앱을 업데이트하고, 앱 설정에서 오버레이·플러그인·모드를 일시적으로 끈 뒤 재현 여부를 확인합니다.",
      "장치 관리자 > 디스플레이 어댑터에서 그래픽 장치의 드라이버 속성을 확인합니다. 문제가 드라이버 업데이트 직후 시작됐다면 드라이버 롤백을 시도하고, 그렇지 않으면 PC 또는 GPU 제조업체가 제공하는 호환 드라이버를 설치합니다.",
      "Windows 업데이트를 적용하고 재부팅한 다음 앱을 다시 시험합니다. 계속되면 이벤트 로그에서 반복적으로 기록되는 충돌 모듈 이름을 확인해 앱 또는 그래픽 드라이버 지원 담당자에게 제공합니다."
    ],
    "manualSteps_en": [
      "Open Event Viewer > Windows Logs > Application and inspect the Application Error or Windows Error Reporting entry at the time of the crash for the exception code and failing application.",
      "If only one application is affected, update it and temporarily disable its overlays, plug-ins, or mods to check whether the crash recurs.",
      "In Device Manager > Display adapters, inspect the graphics device driver. If the issue began after a driver update, try Roll Back Driver; otherwise install a compatible driver supplied by the PC or GPU manufacturer.",
      "Install Windows updates and restart, then test the application again. If the issue persists, note any repeatedly reported faulting module in Event Viewer and provide it to the application or graphics-driver support team."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/gflags-and-pageheap",
      "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-erref/596a1078-e883-4972-9bbc-49e60bebca55"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC0000374 힙 손상 그래픽 앱",
      "Windows 게임 예외 코드 C0000374",
      "0xC0000374 heap corruption graphics app",
      "Windows Event Viewer graphics application crash",
      "디스플레이 드라이버 앱 충돌 진단"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-03T02:28:09.496Z",
    "updatedAt": "2026-12-13T09:23:48.565Z",
    "verifiedAt": "2026-12-03T02:28:09.496Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "category": "파일 시스템/저장소",
    "code": "0x80070079",
    "title": "네트워크 드라이브 파일 복사 중 세마포 시간 초과 오류 0x80070079",
    "title_en": "Semaphore Timeout During Network Drive File Copy (0x80070079)",
    "symptoms": "네트워크 드라이브나 SMB 공유 폴더로 대용량 파일을 복사할 때 작업이 멈추거나 실패하고, Windows에서 세마포 시간 초과 오류 0x80070079를 표시할 수 있습니다. 연결 불안정, 공유 서버 응답 지연 또는 저장 장치의 처리 지연이 원인일 수 있습니다.",
    "symptoms_en": "Copying a large file to a network drive or SMB share may stall or fail with semaphore timeout error 0x80070079. An unstable connection, a delayed file-server response, or storage latency may contribute.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output 'Checking the selected network path without changing files.'\n$path = Read-Host 'Enter the affected UNC path, for example \\\\server\\share'\nif (-not $path.StartsWith('\\\\')) { Write-Error 'Enter a UNC path beginning with \\\\.'; exit 1 }\ntry { Get-Item -LiteralPath $path -ErrorAction Stop | Select-Object FullName,Attributes,LastWriteTime; Get-PSDrive -PSProvider FileSystem | Select-Object Name,Root,Used,Free } catch { Write-Warning $_.Exception.Message }\nWrite-Output 'No files or settings were modified.'",
    "manualSteps": [
      "복사 작업을 취소하고 원본 파일이 로컬에서 정상적으로 열리는지 확인합니다.",
      "공유 폴더 연결을 다시 설정하고, 가능하면 유선 네트워크로 연결한 뒤 대상 공유 폴더에 여유 공간이 있는지 확인합니다.",
      "작은 파일 하나를 복사해 연결을 확인한 다음, 문제가 지속되면 파일을 더 작은 단위로 나누어 복사합니다.",
      "서버 관리자는 SMB 서버와 클라이언트의 연결 상태 및 저장 장치 응답 지연을 확인합니다."
    ],
    "manualSteps_en": [
      "Cancel the copy and confirm that the source file opens correctly from its local location.",
      "Reconnect to the share, use a wired connection if available, and check that the destination has free space.",
      "Test with a small file; if the problem persists, copy the data in smaller batches.",
      "Have the server administrator check the SMB connection and storage response latency."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-server/storage/file-server/troubleshoot/troubleshooting-smb"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-03T18:14:31.293+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1796289271300-0",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "lastLinkCheckAt": "2026-12-18T09:42:18.232+09:00"
  },
  {
    "category": "파일 시스템/저장소",
    "code": "0x800701B1",
    "title": "외장 드라이브 접근·복사 시 장치가 존재하지 않는 오류 0x800701B1",
    "title_en": "A Device Which Does Not Exist Was Specified (0x800701B1)",
    "symptoms": "USB 외장 드라이브나 다른 저장 장치에서 파일을 복사하거나 열 때 작업이 실패하고, 장치가 존재하지 않는다는 메시지와 오류 0x800701B1이 나타날 수 있습니다. 케이블·포트 연결 불량, 전원 부족 또는 장치 연결 끊김이 관련될 수 있습니다.",
    "symptoms_en": "Opening or copying files from a USB external drive or other storage device may fail with error 0x800701B1, stating that a device that does not exist was specified. A faulty cable or port, insufficient power, or a device disconnect may be involved.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output 'Read-only storage-device inventory; no disks will be changed.'\nGet-CimInstance Win32_DiskDrive | Select-Object Model,InterfaceType,Status,Size,PNPDeviceID\nGet-Disk | Select-Object Number,FriendlyName,OperationalStatus,HealthStatus,BusType,IsOffline,IsReadOnly\nWrite-Output 'If a disk is missing or reports errors, reconnect it and check its cable and power. This script does not initialize, format, or repair disks.'",
    "manualSteps": [
      "반복해서 연결을 끊었다 붙이기 전에 가능한 경우 중요한 파일을 다른 정상 드라이브로 복사합니다.",
      "외장 드라이브를 안전하게 제거한 뒤 다른 USB 포트에 직접 연결하고, 허브 대신 별도 전원 공급을 사용해 봅니다.",
      "다른 케이블이나 컴퓨터에서 장치가 인식되는지 확인하고, 디스크 관리에서 용량과 상태를 확인합니다. 초기화 또는 포맷을 제안하면 취소합니다.",
      "장치가 계속 사라지거나 비정상 소리가 나면 사용을 중지하고 제조업체 진단 또는 데이터 복구 지원을 이용합니다."
    ],
    "manualSteps_en": [
      "Before repeatedly reconnecting the drive, copy important files to another healthy drive if possible.",
      "Safely remove the drive, connect it directly to another USB port, and try a powered connection instead of a hub.",
      "Test another cable or computer and inspect the drive’s capacity and status in Disk Management. Cancel any prompt to initialize or format it.",
      "If the device keeps disconnecting or makes unusual noises, stop using it and consult the manufacturer’s diagnostics or a data-recovery service."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-03T18:14:31.293+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1796289271300-1",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "lastLinkCheckAt": "2026-12-18T09:42:18.232+09:00"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0xA (IRQL_NOT_LESS_OR_EQUAL)",
    "title": "Windows 10/11의 IRQL_NOT_LESS_OR_EQUAL 블루스크린(0xA): 드라이버 또는 커널 메모리 접근 문제",
    "title_en": "IRQL_NOT_LESS_OR_EQUAL Blue Screen (0xA) on Windows 10/11: Driver or Kernel Memory Access Issue",
    "symptoms": "블루스크린에 IRQL_NOT_LESS_OR_EQUAL 또는 중지 코드 0xA가 표시되고, 재부팅 후에도 특정 장치나 드라이버 사용 중 문제가 반복될 수 있습니다. 최근 설치한 드라이버, 시스템 서비스 또는 하드웨어가 원인일 수 있습니다.",
    "symptoms_en": "A blue screen displays IRQL_NOT_LESS_OR_EQUAL or stop code 0xA. The issue may recur while using a particular device or driver; a recently installed driver, system service, or hardware component may be involved.",
    "script": "$ErrorActionPreference = 'Continue'\n# Non-destructive diagnostics: collect recent bugcheck events and driver inventory; makes no system changes.\n$since = (Get-Date).AddDays(-7)\n$events = Get-WinEvent -FilterHashtable @{LogName='System'; Id=1001; StartTime=$since} -MaxEvents 20 | Where-Object { $_.Message -match '0x0000000a|0xA\\b|IRQL_NOT_LESS_OR_EQUAL' }\n$drivers = Get-CimInstance Win32_PnPSignedDriver | Select-Object DeviceName, DriverProviderName, DriverVersion, DriverDate, InfName\n$out = Join-Path $env:USERPROFILE 'Desktop\\IRQL-0xA-diagnostics.txt'\n\"Recent matching bugcheck events:\" | Out-File -FilePath $out -Encoding utf8\n$events | Format-List TimeCreated, ProviderName, Message | Out-File -FilePath $out -Append -Encoding utf8\n\"`nSigned device driver inventory:\" | Out-File -FilePath $out -Append -Encoding utf8\n$drivers | Format-Table -AutoSize | Out-String -Width 240 | Out-File -FilePath $out -Append -Encoding utf8\nWrite-Output \"Diagnostics saved to $out\"",
    "manualSteps": [
      "블루스크린에 표시된 중지 코드와 발생 시점을 기록하고, 최근 연결한 장치나 설치·업데이트한 드라이버가 있는지 확인합니다.",
      "안전 모드로 부팅한 뒤 장치 관리자를 열고, 문제가 시작된 시점에 변경된 장치의 드라이버를 롤백하거나 제조업체의 Windows 10/11용 드라이버로 업데이트합니다.",
      "외부 주변 장치를 분리하고 정상 작동 여부를 확인합니다. 문제가 사라지면 장치를 하나씩 다시 연결해 원인을 좁힙니다.",
      "관리자 권한 터미널에서 DISM.exe /Online /Cleanup-Image /RestoreHealth를 실행한 다음 sfc /scannow를 실행하고 PC를 다시 시작합니다."
    ],
    "manualSteps_en": [
      "Record the stop code and when the blue screen occurs; check for devices recently connected and drivers recently installed or updated.",
      "Boot into Safe Mode and open Device Manager. Roll back the driver changed around the time the issue began, or install a Windows 10/11 driver from the device manufacturer's website.",
      "Disconnect external peripherals and check whether the system stabilizes. If it does, reconnect devices one at a time to help identify the cause.",
      "In an elevated Terminal, run DISM.exe /Online /Cleanup-Image /RestoreHealth, then run sfc /scannow and restart the PC."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0xa--irql-not-less-or-equal",
      "https://support.microsoft.com/en-us/windows/start-your-pc-in-safe-mode-in-windows-92c27cff-db89-8644-1ce4-b3e5e56fe234"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-03T18:15:15.430+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1796289315440-0",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T09:01:10.346+09:00"
  },
  {
    "category": "스토어/앱",
    "code": "0x80073C00",
    "title": "Microsoft Store 앱 설치 실패 – 패키지 손상",
    "title_en": "Microsoft Store App Install Failed – Corrupted Package",
    "symptoms": "앱 설치 시 \"Microsoft Store 앱 설치 실패\" 메시지가 표시되고, 설치가 중단됩니다. 설치 로그에 \"Package is corrupted\" 또는 \"Invalid package format\"이 기록됩니다.",
    "symptoms_en": "During app installation, the message \"Microsoft Store App Install Failed\" appears and the installation stops. Installation logs contain \"Package is corrupted\" or \"Invalid package format\".",
    "script": "$ErrorActionPreference = 'Stop';\\n$package = Get-AppxPackage -Name \"Microsoft.WindowsStore\";\\nif ($package) {\\n    $package | Remove-AppxPackage -AllUsers;\\n    Add-AppxPackage -Path \"C:\\\\Windows\\SystemApps\\\\Microsoft.WindowsStore_8wekyb3d8bbwe\\AppxManifest.xml\";\\n}",
    "manualSteps": [
      "시작 메뉴에서 \"설정\" > \"앱\" > \"앱 및 기능\"으로 이동합니다.",
      "Microsoft Store를 찾아 \"고급 옵션\"을 클릭합니다.",
      "\"앱 재설정\" 버튼을 눌러 앱 데이터를 초기화합니다.",
      "PowerShell을 관리자 권한으로 실행하고 위 스크립트를 붙여넣어 실행합니다.",
      "설치가 완료되면 다시 Microsoft Store에서 원하는 앱을 설치해 봅니다."
    ],
    "manualSteps_en": [
      "Open Settings > Apps > Apps & features.",
      "Find Microsoft Store, click Advanced options.",
      "Click Reset to clear app data.",
      "Run PowerShell as administrator and paste the script above.",
      "After installation completes, try installing the desired app again from Microsoft Store."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1796289318828-0",
    "createdAt": "2026-12-03T18:08:29.381+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "lastLinkCheckAt": "2026-12-18T09:42:18.232+09:00"
  },
  {
    "category": "스토어/앱",
    "code": "0x80073C01",
    "title": "Microsoft Store 앱 설치 실패 – 저장 공간 부족",
    "title_en": "Microsoft Store App Install Failed – Insufficient Storage",
    "symptoms": "앱 설치 중 \"Microsoft Store 앱 설치 실패\" 메시지가 뜨며, 로그에 \"Not enough storage space\"가 기록됩니다. 디스크 공간이 부족한 경우에 주로 발생합니다.",
    "symptoms_en": "During app installation, the message \"Microsoft Store App Install Failed\" appears and logs show \"Not enough storage space\". This typically occurs when disk space is insufficient.",
    "script": "$ErrorActionPreference = 'Stop';\\n$drive = Get-PSDrive -PSProvider FileSystem | Where-Object {$_.Free -lt 500MB} | Select-Object -First 1;\\nif ($drive) {\\n    Write-Host \"Free space on $($drive.Name): $($drive.Free) bytes\";\\n    # 사용자에게 불필요한 파일을 삭제하도록 안내합니다.\\n}",
    "manualSteps": [
      "시작 메뉴에서 \"설정\" > \"시스템\" > \"저장소\"로 이동합니다.",
      "현재 드라이브의 사용 가능한 공간을 확인합니다.",
      "불필요한 파일(임시 파일, 휴지통, 오래된 백업)을 삭제하거나 다른 드라이브로 이동합니다.",
      "PowerShell에서 위 스크립트를 실행해 남은 공간을 확인합니다.",
      "공간 확보 후 Microsoft Store에서 앱을 다시 설치합니다."
    ],
    "manualSteps_en": [
      "Open Settings > System > Storage.",
      "Check available space on the current drive.",
      "Delete unnecessary files (temp, recycle bin, old backups) or move them to another drive.",
      "Run the PowerShell script above to verify remaining space.",
      "After freeing space, try installing the app again from Microsoft Store."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting",
      "https://learn.microsoft.com/en-us/windows-server/storage/disk-management/overview-of-disk-management"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1796289318828-1",
    "createdAt": "2026-12-03T18:08:29.381+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "lastLinkCheckAt": "2026-12-18T09:42:18.232+09:00"
  },
  {
    "category": "성능/프리징",
    "code": "0x800705AA (ERROR_NO_SYSTEM_RESOURCES)",
    "title": "Windows 10/11 메모리 압축 비활성화로 인한 메모리 부족과 시스템 멈춤",
    "title_en": "Windows 10/11 low memory and system freezes after memory compression is disabled",
    "symptoms": "메모리 사용량이 높아지면 앱 전환이 느려지거나 응답 없음이 발생하고, 시스템 로그에 0x800705AA가 기록될 수 있습니다. 메모리 압축은 기본적으로 활성화되어 있으며, 이를 끄면 메모리 압박 상황에서 성능이 나빠질 수 있습니다. 이 코드는 메모리 압박의 가능한 원인 중 하나이지, 단독으로 원인을 확정하지는 않습니다.",
    "symptoms_en": "Under high memory use, app switching may slow or apps may stop responding; 0x800705AA may appear in system logs. Memory compression is enabled by default, and disabling it can worsen performance under memory pressure. This code is one possible indicator, not proof of the cause.",
    "script": "$ErrorActionPreference = 'Stop'\ntry {\n  $state = Get-MMAgent\n  if (-not $state.MemoryCompression) {\n    Enable-MMAgent -MemoryCompression\n    Write-Output 'Memory compression was enabled. Restart Windows to apply the change.'\n  } else {\n    Write-Output 'Memory compression is already enabled; no change was made.'\n  }\n} catch {\n  Write-Error \"Could not query or enable memory compression. Run PowerShell as administrator. Details: $($_.Exception.Message)\"\n}",
    "manualSteps": [
      "관리자 권한으로 PowerShell을 열고 `Get-MMAgent`를 실행해 MemoryCompression 상태를 확인합니다.",
      "MemoryCompression이 False라면 `Enable-MMAgent -MemoryCompression`을 실행합니다.",
      "Windows를 다시 시작한 뒤 작업 관리자에서 메모리 사용량과 응답성을 확인합니다.",
      "문제가 계속되면 작업 관리자에서 메모리를 많이 사용하는 앱을 확인하고 불필요한 앱을 종료합니다."
    ],
    "manualSteps_en": [
      "Open PowerShell as administrator and run `Get-MMAgent` to check MemoryCompression.",
      "If MemoryCompression is False, run `Enable-MMAgent -MemoryCompression`.",
      "Restart Windows, then check memory use and responsiveness in Task Manager.",
      "If the issue persists, identify memory-heavy apps in Task Manager and close those you do not need."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/powershell/module/mmagent/get-mmagent",
      "https://learn.microsoft.com/en-us/powershell/module/mmagent/enable-mmagent"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-06T17:29:46.166+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1796545786173-0",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T09:01:10.346+09:00"
  },
  {
    "category": "성능/프리징",
    "code": "0x800700A1 (ERROR_BAD_PATHNAME)",
    "title": "Windows 검색 색인 경로 오류(0x800700A1)로 검색과 파일 탐색이 멈추거나 느려짐",
    "title_en": "Windows Search indexing path error (0x800700A1) causing slow or stalled search and file browsing",
    "symptoms": "검색 결과 로딩이 오래 걸리거나 Windows Search가 색인 위치를 처리하지 못할 수 있습니다. 0x800700A1은 경로가 유효하지 않음을 뜻하지만, 검색 지연의 원인은 색인 손상이나 잘못된 색인 위치일 수도 있습니다. 아래 스크립트는 색인 데이터베이스를 삭제하지 않고 Windows Search 서비스만 다시 시작합니다.",
    "symptoms_en": "Search results may take a long time to load, or Windows Search may fail to process an indexed location. 0x800700A1 means the path is invalid, though slow search can also result from a damaged index or an invalid indexed location. The script below only restarts Windows Search and does not delete the index database.",
    "script": "$ErrorActionPreference = 'Stop'\ntry {\n  $svc = Get-Service -Name WSearch\n  if ($svc.Status -eq 'Running') {\n    Restart-Service -Name WSearch -Force\n  } else {\n    Start-Service -Name WSearch\n  }\n  Write-Output 'Windows Search service was restarted or started.'\n} catch {\n  Write-Error \"Could not restart Windows Search. Run PowerShell as administrator and check the service state. Details: $($_.Exception.Message)\"\n}",
    "manualSteps": [
      "설정에서 개인정보 및 보안 > Windows 검색을 열고 색인 위치와 제외 폴더에 존재하지 않는 경로가 있는지 확인합니다.",
      "관리자 권한 PowerShell에서 `Restart-Service WSearch -Force`를 실행합니다.",
      "설정 > 개인정보 및 보안 > Windows 검색 > 고급 인덱싱 옵션에서 고급을 선택한 뒤 문제 해결의 다시 빌드를 선택합니다. 재색인 중에는 검색이 느릴 수 있습니다.",
      "재색인 후 검색을 시험하고, 문제가 계속되면 Windows Search 문제 해결사를 실행합니다."
    ],
    "manualSteps_en": [
      "Open Settings > Privacy & security > Searching Windows and check for missing paths in indexed locations or excluded folders.",
      "In an elevated PowerShell window, run `Restart-Service WSearch -Force`.",
      "Go to Settings > Privacy & security > Searching Windows > Advanced indexing options; select Advanced, then Rebuild under Troubleshooting. Search may be slower while indexing completes.",
      "Test search after indexing and run the Windows Search troubleshooter if the issue continues."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--0-499-",
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/shell-experience/fix-problems-in-windows-search"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-06T17:29:46.166+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1796545786173-1",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "lastLinkCheckAt": "2026-12-18T09:42:18.232+09:00"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x000000CA (PDC_WATCHDOG_TIMEOUT)",
    "title": "Windows 10/11에서 PDC_WATCHDOG_TIMEOUT(0x000000CA) 블루스크린: 드라이버 응답 시간 초과",
    "title_en": "PDC_WATCHDOG_TIMEOUT (0x000000CA) Blue Screen in Windows 10/11: Driver Response Timeout",
    "symptoms": "PC가 갑자기 재부팅되며 PDC_WATCHDOG_TIMEOUT 또는 0x000000CA가 표시된 블루스크린이 나타납니다. 대기 상태 진입·복귀 중 발생하거나 특정 장치 드라이버를 업데이트한 뒤 반복될 수 있습니다.",
    "symptoms_en": "The PC unexpectedly restarts with a blue screen showing PDC_WATCHDOG_TIMEOUT or 0x000000CA. It may occur while entering or resuming from a low-power state, or recur after a device-driver update.",
    "script": "$ErrorActionPreference = 'Continue'\n# Read-only diagnostics: collect recent bug-check events and installed driver details.\n$since = (Get-Date).AddDays(-7)\nGet-WinEvent -FilterHashtable @{ LogName = 'System'; Id = 1001; StartTime = $since } -ErrorAction SilentlyContinue |\n  Where-Object { $_.Message -match '0x000000ca|PDC_WATCHDOG_TIMEOUT' } |\n  Select-Object TimeCreated, Id, ProviderName, Message |\n  Format-List\nGet-CimInstance Win32_PnPSignedDriver |\n  Sort-Object DriverDate -Descending |\n  Select-Object -First 20 DeviceName, DriverProviderName, DriverVersion, DriverDate, InfName |\n  Format-Table -AutoSize",
    "manualSteps": [
      "Windows 업데이트를 연 뒤 업데이트 기록에서 블루스크린이 시작된 시점과 드라이버 업데이트가 겹치는지 확인합니다.",
      "장치 관리자를 열고 최근 변경된 장치를 찾아 속성 > 드라이버에서 드라이버 롤백을 사용할 수 있으면 선택합니다.",
      "롤백할 수 없다면 PC 또는 장치 제조업체의 공식 지원 페이지에서 해당 Windows 버전에 맞는 드라이버를 설치합니다. 출처가 불분명한 드라이버 사이트는 사용하지 않습니다.",
      "문제가 절전 상태 전환과 관련된 경우, 연결한 주변 장치를 분리하고 한 번에 하나씩 다시 연결해 재현 여부를 확인합니다.",
      "문제가 계속되면 블루스크린 덤프와 시스템 이벤트 로그를 보관하고 PC 제조업체 지원에 문의합니다."
    ],
    "manualSteps_en": [
      "Open Windows Update and check Update history to see whether a driver update coincided with the start of the blue screens.",
      "In Device Manager, locate recently changed devices and select Properties > Driver > Roll Back Driver if that option is available.",
      "If rollback is unavailable, install the driver for your Windows version from the PC or device manufacturer's official support page. Avoid unofficial driver-download sites.",
      "If the issue is associated with power-state transitions, disconnect peripherals and reconnect them one at a time to check whether the issue returns.",
      "If the problem continues, retain the crash dump and System event log and contact the PC manufacturer's support."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/performance/stop-code-error-troubleshooting",
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-code-reference2"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-06T17:30:59.829+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1796545859835-0",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "updatedAt": "2026-12-13T09:23:48.565Z",
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "id": "gh-0x8889000a-mxaq2p03-1",
    "category": "오디오/사운드",
    "code": "0x8889000A",
    "title": "Windows 10/11 오디오 재생 중 WASAPI 버퍼 언더런 오류(0x8889000A) 진단",
    "title_en": "Diagnosing WASAPI Audio Buffer Underruns (0x8889000A) During Playback on Windows 10/11",
    "symptoms": "오디오 재생이 끊기거나 짧은 잡음이 들리고, WASAPI 기반 앱이 AUDCLNT_E_OUT_OF_ORDER 또는 버퍼 언더런 관련 오류를 기록할 수 있습니다. 앱이 실시간 오디오 버퍼를 제때 공급하지 못하거나 드라이버·전원 관리 지연이 발생할 때 나타날 수 있습니다. 이 코드는 특정 원인을 단정하지 않으므로 이벤트와 장치 상태를 함께 확인해야 합니다.",
    "symptoms_en": "Playback may stutter or produce brief clicks, and WASAPI-based applications may report AUDCLNT_E_OUT_OF_ORDER or buffer-underrun-related errors. This can occur when an application does not supply real-time audio buffers promptly or when driver or power-management latency intervenes. The code alone does not prove a single cause, so check event logs and device status.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output 'Recent audio-related events:'\nGet-WinEvent -FilterHashtable @{LogName='System'; StartTime=(Get-Date).AddDays(-3)} -ErrorAction SilentlyContinue | Where-Object { $_.ProviderName -match 'Audio|Kernel-PnP|DriverFrameworks' -or $_.Message -match 'audio|WASAPI|buffer' } | Select-Object -First 30 TimeCreated, ProviderName, Id, LevelDisplayName, Message | Format-List\nWrite-Output 'Present audio endpoint devices:'\nGet-PnpDevice -PresentOnly -ErrorAction SilentlyContinue | Where-Object { $_.Class -eq 'AudioEndpoint' -or $_.Class -eq 'Media' } | Select-Object Status, Class, FriendlyName, InstanceId | Format-Table -AutoSize",
    "manualSteps": [
      "문제가 발생하는 앱을 다시 열어 같은 파일이나 스트림에서 끊김이 반복되는지 확인하고, 다른 앱에서도 재현되는지 비교합니다.",
      "설정 > 시스템 > 소리에서 올바른 출력 장치를 선택하고, 장치 속성의 오디오 향상 기능을 일시적으로 끕니다.",
      "장치 관리자에서 오디오 장치의 드라이버 공급자와 날짜를 확인합니다. 문제가 드라이버 업데이트 직후 시작됐다면 드라이버 속성의 드라이버 롤백을 시도합니다.",
      "오디오 앱의 버퍼 크기 또는 지연 시간 설정을 높여 테스트하고, 노트북에서는 전원 모드를 균형 조정 또는 최고 성능으로 바꿔 재생을 비교합니다."
    ],
    "manualSteps_en": [
      "Reopen the affected application and test the same file or stream; compare whether the issue also occurs in another app.",
      "In Settings > System > Sound, select the intended output device and temporarily turn off audio enhancements in its device properties.",
      "In Device Manager, check the audio device driver provider and date. If the issue began after a driver update, try Roll Back Driver in the driver properties.",
      "Increase the audio application's buffer size or latency setting for a test. On a laptop, compare playback using the Balanced or Best performance power mode."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/en-us/windows/fix-sound-or-audio-problems-in-windows-73025246-b61c-40fb-671a-2535c7cd56c8"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "WASAPI 버퍼 언더런",
      "0x8889000A 오디오 끊김",
      "Windows 오디오 지연 진단",
      "WASAPI buffer underrun",
      "audio playback stutter Windows",
      "audio endpoint event log"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-05T18:04:30.861Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-12-05T18:04:30.861Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T09:42:18.232+09:00"
  },
  {
    "id": "gh-0x8007007e-mxb358k5-1",
    "category": "오디오/사운드",
    "code": "0x8007007E",
    "title": "Windows 10/11 Bluetooth 헤드셋 오디오 연결 실패: Bluetooth 지원 서비스 오류 0x8007007E",
    "title_en": "Windows 10/11 Bluetooth Headset Audio Connection Failure: Bluetooth Support Service Error 0x8007007E",
    "symptoms": "Bluetooth 헤드셋을 연결하거나 오디오 장치로 전환할 때 연결이 실패하고, Bluetooth 관련 구성 요소를 찾을 수 없다는 0x8007007E 오류가 나타날 수 있습니다. 손상되거나 누락된 시스템 구성 요소, 드라이버 또는 Bluetooth 서비스 문제를 점검해야 합니다.",
    "symptoms_en": "Connecting a Bluetooth headset or switching it to an audio device may fail with 0x8007007E, indicating that a required Bluetooth component could not be found. Missing or damaged system components, drivers, or Bluetooth services may be involved.",
    "script": "Write-Host 'Bluetooth service status:'; Get-Service bthserv | Format-List Name,Status,StartType; Write-Host 'Bluetooth devices:'; Get-PnpDevice -Class Bluetooth -ErrorAction SilentlyContinue | Format-Table Status,Class,FriendlyName,InstanceId -AutoSize; Write-Host 'Checking and repairing Windows component files (may take several minutes)...'; DISM.exe /Online /Cleanup-Image /RestoreHealth; sfc.exe /scannow",
    "manualSteps": [
      "설정 > Bluetooth 및 장치에서 Bluetooth를 껐다가 다시 켜고, 헤드셋을 연결 해제한 뒤 다시 페어링합니다.",
      "장치 관리자에서 Bluetooth 어댑터와 헤드셋을 찾아 장치 사용 여부와 오류 상태를 확인합니다. PC 제조업체가 제공한 호환 드라이버가 있으면 설치합니다.",
      "services.msc를 열어 Bluetooth 지원 서비스가 실행 중인지 확인하고, 중지되어 있으면 시작합니다.",
      "관리자 권한 터미널에서 스크립트의 DISM 및 SFC 검사를 실행한 다음 PC를 다시 시작합니다."
    ],
    "manualSteps_en": [
      "In Settings > Bluetooth & devices, toggle Bluetooth off and on, disconnect the headset, and pair it again.",
      "In Device Manager, inspect the Bluetooth adapter and headset for disabled status or device errors. Install a compatible driver from the PC manufacturer if available.",
      "Open services.msc and check that Bluetooth Support Service is running; start it if it is stopped.",
      "Run the script's DISM and SFC checks in an elevated terminal, then restart the PC."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/en-us/windows/fix-bluetooth-problems-in-windows-723e092f-03fa-858b-5c80-131ec3fba75c"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Bluetooth 헤드셋 오류 0x8007007E",
      "Windows Bluetooth 오디오 연결 실패",
      "Bluetooth Support Service error 0x8007007E",
      "Windows Bluetooth headset audio troubleshooting",
      "Bluetooth 드라이버 점검",
      "DISM SFC Bluetooth 문제"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-06T00:10:25.747Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-12-06T00:10:25.747Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T09:42:18.232+09:00"
  },
  {
    "id": "gh-0x80070055-mxb35nh4-2",
    "category": "성능/프리징",
    "code": "0x80070055",
    "title": "Windows 10/11에서 파일 시스템 오류로 인한 성능 저하",
    "title_en": "Windows 10/11 File System Error Causing Performance Degradation",
    "symptoms": "Windows 10/11에서 파일 시스템 오류로 인한 성능 저하로 인해 시스템이 느려지거나 프리징 현상이 발생할 수 있습니다.",
    "symptoms_en": "Windows 10/11 may experience performance degradation or freezing due to file system errors.",
    "script": "Get-ChildItem -Path C:\\\\Windows\\\\System32 -Recurse | Where-Object { $_.Length -gt 1GB } | Remove-Item -Force",
    "manualSteps": [
      "시스템 파일 체커를 실행하여 파일 시스템을 검사합니다.",
      "디스크 청소기를 실행하여 임시 파일과 시스템 파일을 정리합니다.",
      "파일 시스템 오류를 수정하기 위해 체크 디스크를 실행합니다."
    ],
    "manualSteps_en": [
      "Run the System File Checker to inspect the file system.",
      "Run the Disk Cleanup to remove temporary files and system files.",
      "Run the Check Disk to fix file system errors."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/chkdsk"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Windows 10 파일 시스템 오류",
      "Windows 11 성능 저하",
      "파일 시스템 오류 해결",
      "Windows 성능 개선"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-06T00:10:25.747Z",
    "updatedAt": "2026-12-13T09:21:36.848Z",
    "verifiedAt": "2026-12-06T00:10:25.747Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "id": "gh-0x80042306-mxb3775e-3",
    "category": "파일 시스템/저장소",
    "code": "0x80042306",
    "title": "Windows 10/11 시스템 보호에서 VSS 오류 0x80042306: 볼륨 섀도 복사본 공급자 충돌 진단",
    "title_en": "VSS Error 0x80042306 in Windows 10/11 System Protection: Diagnose Shadow Copy Provider Conflicts",
    "symptoms": "시스템 복원 지점을 만들거나 백업을 수행할 때 “섀도 복사본 공급자에 오류가 발생했습니다”라는 메시지와 함께 0x80042306이 표시될 수 있습니다. VSS 공급자 간 충돌이나 공급자 등록·상태 문제로 섀도 복사본 생성이 실패하면 보호된 볼륨의 백업 또는 복원 지점 생성이 중단됩니다.",
    "symptoms_en": "Creating a restore point or running a backup may fail with error 0x80042306 and a message that an error occurred in the shadow copy provider. A conflict between VSS providers, or a provider registration or state problem, can prevent shadow-copy creation and interrupt backups or restore-point creation for protected volumes.",
    "script": "# Read-only VSS and shadow-copy provider diagnostic; does not change system settings or delete snapshots.\n$ErrorActionPreference = 'Continue'\nWrite-Output '=== VSS service ==='\nGet-Service -Name VSS, swprv | Select-Object Name, Status, StartType | Format-Table -AutoSize\nWrite-Output '=== Registered VSS providers ==='\n& \"$env:SystemRoot\\System32\\vssadmin.exe\" list providers\nWrite-Output '=== Shadow-copy storage ==='\n& \"$env:SystemRoot\\System32\\vssadmin.exe\" list shadowstorage\nWrite-Output '=== Recent VSS/VolSnap events ==='\nGet-WinEvent -FilterHashtable @{LogName='System'; ProviderName='VSS','VolSnap'; StartTime=(Get-Date).AddDays(-7)} -MaxEvents 30 -ErrorAction SilentlyContinue | Select-Object TimeCreated, ProviderName, Id, LevelDisplayName, Message | Format-List",
    "manualSteps": [
      "관리자 권한 터미널에서 제공된 진단 스크립트를 실행하고, VSS 공급자 목록 및 최근 VSS/VolSnap 이벤트에서 오류 시각과 관련 공급자를 확인합니다.",
      "타사 백업 또는 디스크 이미징 소프트웨어를 설치·업데이트한 직후 문제가 시작됐다면 해당 제품의 로그와 업데이트를 확인하고, 제품 공급업체의 VSS 호환성 안내를 따릅니다.",
      "서비스에서 Volume Shadow Copy와 Microsoft Software Shadow Copy Provider가 사용 안 함으로 설정되어 있지 않은지 확인합니다. 필요할 때 시작되는 서비스이므로 임의로 시작 유형을 변경하지 않습니다.",
      "시스템 보호에서 복원 지점 생성을 다시 시도합니다. 계속 실패하면 이벤트 뷰어의 Windows 로그 > 시스템에서 같은 시각의 VSS 및 VolSnap 이벤트 ID를 확인합니다.",
      "섀도 복사본이나 섀도 저장소를 삭제하는 명령은 실행하지 마세요. 추가 조치가 필요하면 관련 이벤트와 백업 제품 정보를 Microsoft 또는 제품 공급업체 지원팀에 제공합니다."
    ],
    "manualSteps_en": [
      "Run the supplied diagnostic script in an elevated terminal. Check the VSS provider list and recent VSS/VolSnap events for the failure time and any provider named in the errors.",
      "If the issue began after installing or updating third-party backup or disk-imaging software, check that product's logs and updates and follow its vendor's VSS compatibility guidance.",
      "In Services, verify that Volume Shadow Copy and Microsoft Software Shadow Copy Provider are not disabled. These services are demand-started; do not change their startup types arbitrarily.",
      "Retry restore-point creation in System Protection. If it still fails, inspect the System log in Event Viewer for VSS and VolSnap events at the same time.",
      "Do not run commands that delete shadow copies or shadow storage. If further help is needed, provide the relevant events and backup-product details to Microsoft or the product vendor."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/vssadmin-list-providers"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "VSS 오류 0x80042306",
      "볼륨 섀도 복사본 공급자 오류",
      "Windows 시스템 복원 지점 생성 실패",
      "VSS error 0x80042306",
      "Volume Shadow Copy provider troubleshooting"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-06T00:10:25.747Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-12-06T00:10:25.747Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T09:42:18.232+09:00"
  },
  {
    "id": "gh-0x8007001f-0x20006-mxbj8pj5-1",
    "category": "오디오/사운드",
    "code": "0x8007001F-0x20006",
    "title": "Windows 10/11 기능 업데이트 중 SAFE_OS 단계 오디오 드라이버 호환성 오류 (0x8007001F-0x20006)",
    "title_en": "Audio Driver Compatibility Error During the SAFE_OS Phase of a Windows 10/11 Feature Update (0x8007001F-0x20006)",
    "symptoms": "기능 업데이트가 SAFE_OS 단계의 REPLICATE_OC 작업 중 0x8007001F-0x20006으로 실패하고 이전 Windows 버전으로 되돌아갈 수 있습니다. 연결된 오디오 장치나 호환되지 않는 오디오 드라이버가 업데이트 과정에 영향을 줄 수 있지만, 이 코드는 오디오 문제만을 특정하지는 않습니다.",
    "symptoms_en": "A feature update may fail during the SAFE_OS phase while performing the REPLICATE_OC operation with error 0x8007001F-0x20006, then roll back to the previous Windows version. A connected audio device or incompatible audio driver may affect setup, although this code does not uniquely identify an audio fault.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output 'Audio devices and driver details:'\nGet-PnpDevice -Class AudioEndpoint,Media -ErrorAction SilentlyContinue | Format-Table Status,Class,FriendlyName,InstanceId -AutoSize\nWrite-Output 'Signed audio drivers:'\nGet-CimInstance Win32_PnPSignedDriver | Where-Object { $_.DeviceClass -in @('MEDIA','AudioEndpoint') } | Select-Object DeviceName,Manufacturer,DriverVersion,InfName | Format-Table -AutoSize\nWrite-Output 'Recent Windows setup failure log entries:'\n$log = Join-Path $env:windir 'Panther\\setuperr.log'\nif (Test-Path $log) { Get-Content $log -Tail 80 } else { Write-Output \"Not found: $log\" }",
    "manualSteps": [
      "업데이트를 다시 시도하기 전에 USB 오디오 인터페이스, 헤드셋 도크 등 불필요한 외부 장치를 분리합니다.",
      "PC 또는 오디오 장치 제조업체의 지원 페이지에서 해당 Windows 버전용 최신 오디오 드라이버와 펌웨어를 확인합니다.",
      "장치 관리자에서 오디오 장치의 드라이버 날짜와 버전을 확인하고, 문제가 시작된 시점이 업데이트 또는 드라이버 변경과 일치하면 제조업체의 권장 드라이버로 업데이트하거나 이전 드라이버로 되돌립니다.",
      "재부팅 후 업데이트를 다시 실행합니다. 계속 실패하면 C:\\Windows\\Panther\\setuperr.log와 setupact.log에서 실패한 장치 또는 드라이버를 확인합니다."
    ],
    "manualSteps_en": [
      "Disconnect nonessential external devices, such as USB audio interfaces and headset docks, before retrying the update.",
      "Check the PC or audio-device manufacturer's support page for the latest audio driver and firmware for your Windows version.",
      "In Device Manager, check the audio device's driver date and version. If the failure began after a driver change, update to the manufacturer's recommended driver or roll back the driver.",
      "Restart and retry the update. If it still fails, inspect setuperr.log and setupact.log under C:\\Windows\\Panther for the failing device or driver."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/upgrade/resolution-procedures",
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/audio/"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x8007001F-0x20006 업데이트 실패",
      "SAFE_OS REPLICATE_OC 오디오 드라이버",
      "Windows 기능 업데이트 롤백 오디오",
      "Windows feature update audio driver failure",
      "Panther setuperr.log"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-06T07:41:03.202Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-12-06T07:41:03.202Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T09:42:18.232+09:00"
  },
  {
    "id": "gh-0x80070017-mxbjaogl-2",
    "category": "파일 시스템/저장소",
    "code": "0x80070017",
    "title": "Windows 10/11에서 파일 복사·설치 중 CRC 데이터 오류(0x80070017) 진단",
    "title_en": "Diagnose CRC Data Error 0x80070017 During File Copy or Installation",
    "symptoms": "파일 복사, Windows 설치 또는 백업 중 0x80070017이 표시되고 작업이 중단될 수 있습니다. 이 코드는 데이터의 순환 중복 검사(CRC)가 일치하지 않을 때 발생하며, 손상된 원본 매체나 저장 장치·연결 경로의 읽기 오류가 원인일 수 있습니다.",
    "symptoms_en": "File copying, Windows Setup, or backup may stop with error 0x80070017. The code indicates a cyclic redundancy check (CRC) mismatch, which can result from damaged source media or read errors involving a storage device or connection.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output 'Checking the system volume for file-system errors (online scan; no repair is applied).'\nchkdsk $env:SystemDrive /scan\nWrite-Output 'Checking Windows component-store health.'\nDISM.exe /Online /Cleanup-Image /CheckHealth",
    "manualSteps": [
      "원본 파일을 다른 정상적인 디스크나 매체에서 다시 가져와 같은 작업을 재현해 원본 손상 여부를 구분합니다.",
      "관리자 권한 터미널에서 제공된 스크립트를 실행합니다. CHKDSK 온라인 검사는 파일 시스템을 검사하며 자동 복구를 수행하지 않습니다.",
      "디스크에서 오류가 보고되면 중요한 파일을 먼저 백업하고, 제조업체 저장 장치 진단 도구와 케이블·포트를 확인합니다.",
      "광학 매체나 USB 설치 매체를 사용한다면 다시 만들거나 다른 포트와 매체로 시도합니다. 디스크 복구가 필요하면 백업 후 chkdsk /f 실행을 검토합니다."
    ],
    "manualSteps_en": [
      "Retry the operation using a known-good copy of the source file or installation media to help distinguish source corruption.",
      "Run the supplied script in an elevated terminal. The CHKDSK online scan checks the file system without applying repairs.",
      "If disk errors are reported, back up important files first, then check the drive with its manufacturer’s diagnostic tool and inspect the cable or port.",
      "If using optical or USB installation media, recreate it or try another port and medium. If disk repair is needed, consider chkdsk /f after backing up data."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/chkdsk",
      "https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/repair-a-windows-image"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "CRC 데이터 오류 0x80070017",
      "Windows 파일 복사 CRC 오류",
      "CHKDSK 온라인 검사",
      "CRC data error Windows",
      "0x80070017 file copy",
      "Windows storage read error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-06T07:41:03.202Z",
    "updatedAt": "2026-12-06T07:41:03.202Z",
    "verifiedAt": "2026-12-06T07:41:03.202Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T09:01:10.346+09:00"
  },
  {
    "id": "gh-0x887a0006--dxgi-error-device-hung--mxbjcwi8-3",
    "category": "디스플레이/그래픽",
    "code": "0x887A0006 (DXGI_ERROR_DEVICE_HUNG)",
    "title": "Windows 10/11 그래픽 앱에서 DXGI_ERROR_DEVICE_HUNG (0x887A0006) 발생: GPU 작업 중단 진단",
    "title_en": "DXGI_ERROR_DEVICE_HUNG (0x887A0006) in Windows 10/11 Graphics Apps: Diagnose a Hung GPU Workload",
    "symptoms": "게임이나 Direct3D 앱이 멈추거나 종료되면서 DXGI_ERROR_DEVICE_HUNG 또는 0x887A0006이 기록될 수 있습니다. Microsoft 문서에서 이 코드는 애플리케이션이 잘못된 형식의 그래픽 명령을 보내 GPU가 응답하지 않는 경우를 가리킵니다. 오버클럭, 앱별 렌더링 문제 또는 그래픽 드라이버 문제도 조사 대상이지만, 이 코드만으로 하드웨어 고장을 단정할 수는 없습니다.",
    "symptoms_en": "A game or Direct3D app may freeze or exit with DXGI_ERROR_DEVICE_HUNG or 0x887A0006. Microsoft documents this code as indicating that the application sent badly formed graphics commands and the GPU stopped responding. App-specific rendering problems, overclocking, or a graphics-driver issue may also merit investigation; the code alone does not prove hardware failure.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output '=== Display adapters ==='\nGet-CimInstance Win32_VideoController | Select-Object Name, DriverVersion, DriverDate, Status, PNPDeviceID | Format-List\nWrite-Output '=== Display-related Plug and Play devices with problems ==='\nGet-PnpDevice -Class Display -PresentOnly:$false | Select-Object Status, FriendlyName, InstanceId | Format-Table -AutoSize\nWrite-Output '=== Recent display-driver events (last 7 days) ==='\n$since = (Get-Date).AddDays(-7)\nGet-WinEvent -FilterHashtable @{ LogName = 'System'; ProviderName = 'Display'; StartTime = $since } -ErrorAction SilentlyContinue | Select-Object -First 20 TimeCreated, Id, LevelDisplayName, Message | Format-List\nWrite-Output 'Diagnostic only: no settings or drivers were changed.'",
    "manualSteps": [
      "오류가 특정 게임이나 앱에서만 발생하는지 확인하고, 앱과 Windows를 업데이트한 뒤 같은 작업을 다시 시도합니다.",
      "GPU 또는 VRAM 오버클럭·언더볼트를 사용 중이면 기본값으로 되돌리고 재현 여부를 확인합니다.",
      "장치 관리자에서 디스플레이 어댑터의 드라이버 날짜와 상태를 확인합니다. 문제가 드라이버 업데이트 직후 시작됐다면 드라이버 속성의 드라이버 롤백을 시도합니다.",
      "제조사 또는 PC 제조업체가 제공하는 호환 드라이버를 설치해 테스트합니다. 변경 전 복원 지점을 만들고, 안정적인 드라이버가 확인될 때까지 선택적 그래픽 튜닝을 끕니다.",
      "여러 Direct3D 앱에서 계속 발생하면 앱 로그와 스크립트 진단 결과를 저장하고 GPU 제조업체 또는 PC 지원팀에 문의합니다."
    ],
    "manualSteps_en": [
      "Check whether the error occurs only in one game or app. Update the app and Windows, then retry the same workload.",
      "If the GPU or VRAM is overclocked or undervolted, restore default settings and test again.",
      "In Device Manager, check the display adapter's driver date and status. If the issue began after a driver update, try Roll Back Driver in the driver properties.",
      "Test a compatible driver from the GPU or PC manufacturer. Create a restore point before changing drivers, and disable optional graphics tuning while testing.",
      "If the error continues across multiple Direct3D apps, save the app logs and script diagnostics and contact the GPU or PC manufacturer's support."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/direct3ddxgi/dxgi-error",
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/display/timeout-detection-and-recovery"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "DXGI_ERROR_DEVICE_HUNG 해결",
      "0x887A0006 그래픽 오류",
      "Direct3D GPU 응답 중단",
      "DXGI_ERROR_DEVICE_HUNG Windows 11",
      "DXGI_ERROR_DEVICE_HUNG Windows 10",
      "GPU hung workload troubleshooting"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-06T07:41:03.202Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-12-06T07:41:03.202Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T18:44:24.693+09:00"
  },
  {
    "id": "gh-0xc00d36fa-mxf1kn8z-1",
    "category": "오디오/사운드",
    "code": "0xC00D36FA",
    "title": "Windows 10/11 미디어 재생 오류 0xC00D36FA: 오디오 장치 점유 및 앱 출력 경로 진단",
    "title_en": "Windows 10/11 Media Playback Error 0xC00D36FA: Diagnose Audio Device Contention and App Output Routing",
    "symptoms": "영화 및 TV 같은 미디어 앱에서 재생을 시작할 때 0xC00D36FA가 표시되거나 소리가 나지 않을 수 있습니다. 앱이 오디오 장치를 열지 못하거나 다른 앱이 장치를 점유하는 경우, 또는 앱별 출력 장치 설정이 잘못된 경우에 발생할 수 있습니다.",
    "symptoms_en": "A media app such as Movies & TV may display 0xC00D36FA or play without sound. This can occur when the app cannot open an audio device, another app is using it, or the app is routed to the wrong output device.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output 'Audio endpoint status:'\nGet-PnpDevice -Class AudioEndpoint | Select-Object Status, FriendlyName, InstanceId\nWrite-Output 'Windows audio service status:'\nGet-Service Audiosrv, AudioEndpointBuilder | Select-Object Name, Status, StartType\nWrite-Output 'Default playback devices (if the AudioDeviceCmdlets module is installed):'\nif (Get-Module -ListAvailable -Name AudioDeviceCmdlets) { Get-AudioDevice -List } else { Write-Output 'AudioDeviceCmdlets is not installed; use Settings > System > Sound to inspect the output device.' }",
    "manualSteps": [
      "설정 > 시스템 > 소리에서 원하는 출력 장치를 선택하고 테스트합니다.",
      "설정 > 시스템 > 소리 > 볼륨 믹서에서 문제가 발생하는 앱의 출력 장치가 올바른지 확인한 뒤 앱을 다시 엽니다.",
      "다른 통화·녹음·미디어 앱을 종료해 장치 점유를 해제하고 재생을 다시 시도합니다.",
      "문제가 계속되면 설정 > 앱 > 설치된 앱에서 해당 미디어 앱의 고급 옵션을 열어 복구를 선택합니다."
    ],
    "manualSteps_en": [
      "Open Settings > System > Sound, select the intended output device, and test it.",
      "In Settings > System > Sound > Volume mixer, verify the affected app's output device, then reopen the app.",
      "Close other calling, recording, or media apps to release the device and try playback again.",
      "If the problem persists, open the media app's Advanced options under Settings > Apps > Installed apps and select Repair."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/en-us/windows/fix-sound-or-audio-problems-in-windows-73025246-b61c-40fb-671a-2535c7cd56c8",
      "https://learn.microsoft.com/en-us/windows/win32/medfound/audio-video-playback"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC00D36FA 미디어 재생 오류",
      "Windows 오디오 장치 사용 중",
      "앱별 출력 장치 볼륨 믹서",
      "0xC00D36FA media playback error",
      "Windows app audio output routing"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-08T18:37:27.014Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-12-08T18:37:27.014Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T18:44:24.693+09:00"
  },
  {
    "id": "gh-0xc0000142--status-dll-init-failed--mxf1q3vm-2",
    "category": "디스플레이/그래픽",
    "code": "0xC0000142 (STATUS_DLL_INIT_FAILED)",
    "title": "Windows 10/11 그래픽 앱 시작 시 DLL 초기화 실패(0xC0000142) 진단",
    "title_en": "Diagnosing DLL Initialization Failure (0xC0000142) When a Graphics App Starts",
    "symptoms": "그래픽 편집기나 GPU 가속 앱을 시작할 때 초기화 실패 메시지와 함께 0xC0000142가 표시되거나 앱이 즉시 종료될 수 있습니다. 프로세스 초기화 중 필요한 DLL이 초기화되지 못할 때 발생하며, 손상된 Windows 시스템 파일이나 앱 구성 요소가 원인일 수 있습니다. 이 코드는 그래픽 전용 오류는 아니지만 그래픽 앱 시작 문제에 나타날 수 있습니다.",
    "symptoms_en": "A graphics editor or GPU-accelerated app may show 0xC0000142 during startup or exit immediately. The status indicates that a required DLL failed to initialize during process startup; damaged Windows system files or app components can contribute. This is not a graphics-specific status, but it can occur when launching graphics apps.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output 'Checking Windows image health...'\nDISM.exe /Online /Cleanup-Image /ScanHealth\nWrite-Output 'Checking and repairing protected system files...'\nsfc.exe /scannow",
    "manualSteps": [
      "오류가 특정 그래픽 앱에서만 발생하는지 확인하고, 해당 앱과 Windows를 다시 시작합니다.",
      "관리자 권한 터미널에서 제공된 DISM 및 SFC 진단 스크립트를 실행하고 완료될 때까지 기다립니다.",
      "Windows 업데이트에서 보류 중인 업데이트를 설치한 뒤 PC를 다시 시작합니다.",
      "문제가 한 앱에만 지속되면 설정 > 앱에서 해당 앱의 복구 옵션을 사용하거나 제조업체의 공식 설치 프로그램으로 다시 설치합니다."
    ],
    "manualSteps_en": [
      "Check whether the failure affects only one graphics app, then restart the app and Windows.",
      "Run the supplied DISM and SFC diagnostic script in an elevated terminal and let both checks finish.",
      "Install pending updates in Windows Update, then restart the PC.",
      "If only one app remains affected, use its Repair option in Settings > Apps or reinstall it with the vendor's official installer."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--0-499-"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC0000142 그래픽 앱 시작 오류",
      "DLL 초기화 실패 Windows 해결",
      "0xC0000142 graphics app startup",
      "STATUS_DLL_INIT_FAILED Windows",
      "DISM SFC 앱 실행 오류"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-08T18:37:27.014Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-12-08T18:37:27.014Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T18:44:24.693+09:00"
  },
  {
    "id": "gh-0x80070020-mxe76gtm-1",
    "category": "파일 시스템/저장소",
    "code": "0x80070020",
    "title": "Windows 10/11에서 파일을 사용할 수 없음: 다른 프로세스가 파일을 잠근 오류 0x80070020",
    "title_en": "Windows 10/11 File In Use: Another Process Locked the File (0x80070020)",
    "symptoms": "파일을 복사하거나 이동하거나 이름을 바꿀 때 작업이 실패하고 0x80070020이 표시될 수 있습니다. 다른 프로그램이나 백그라운드 서비스가 해당 파일을 열어 독점적으로 사용 중이면 발생할 수 있습니다. 이 코드는 공유 위반을 나타내며, 그 자체만으로 디스크 손상을 뜻하지는 않습니다.",
    "symptoms_en": "Copying, moving, or renaming a file may fail with 0x80070020 when another application or background service has the file open with an incompatible sharing lock. The code indicates a sharing violation and does not by itself establish that the disk is damaged.",
    "script": "$ErrorActionPreference = 'Continue'\n$path = Read-Host 'Enter the full path of the affected file'\nif (-not (Test-Path -LiteralPath $path -PathType Leaf)) { Write-Error 'File not found; check the path.'; return }\ntry { $stream = [System.IO.File]::Open($path, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]::None); $stream.Dispose(); 'No conflicting open handle was detected at the time of this test.' } catch [System.IO.IOException] { Write-Output ('File access test failed: ' + $_.Exception.Message); Write-Output 'Close applications using the file and retry. This diagnostic does not terminate processes or modify the file.' }",
    "manualSteps": [
      "오류가 발생한 전체 파일 경로를 확인하고, 해당 파일을 사용하는 편집기·동기화 앱·백업 프로그램에서 작업을 저장한 뒤 파일을 닫습니다.",
      "작업 관리자에서 파일을 사용할 만한 앱이 계속 실행 중인지 확인하고, 저장되지 않은 작업이 없는 경우에만 해당 앱을 정상적으로 종료합니다.",
      "OneDrive 등 동기화 또는 백업 작업이 진행 중이면 완료될 때까지 기다린 다음 복사나 이름 변경을 다시 시도합니다.",
      "계속 실패하면 Windows를 재시작한 뒤 다른 프로그램을 열기 전에 작업을 재시도합니다."
    ],
    "manualSteps_en": [
      "Check the affected file's full path and close it in editors, sync clients, or backup applications after saving your work.",
      "Use Task Manager to check for applications that may be using the file; close them normally only after confirming there is no unsaved work.",
      "If a sync or backup operation is running, let it finish and then retry the copy or rename.",
      "If the problem persists, restart Windows and retry before opening other applications."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--0-499-"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070020 공유 위반",
      "파일 다른 프로세스 사용 중",
      "Windows file sharing violation",
      "file locked copy error",
      "Windows 파일 잠금 진단"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-08T04:26:40.108Z",
    "updatedAt": "2026-12-08T04:26:40.108Z",
    "verifiedAt": "2026-12-08T04:26:40.108Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T09:01:10.346+09:00"
  },
  {
    "id": "gh-0x000000ef--critical-process-died--mxe7ahm3-2",
    "category": "성능/프리징",
    "code": "0x000000EF (CRITICAL_PROCESS_DIED)",
    "title": "Windows 10/11에서 CRITICAL_PROCESS_DIED(0xEF) 블루스크린 및 반복 프리징 진단",
    "title_en": "Diagnosing CRITICAL_PROCESS_DIED (0xEF) Blue Screens and Repeated Freezes in Windows 10/11",
    "symptoms": "중요한 Windows 프로세스가 종료되거나 손상되면 0xEF 블루스크린이 발생하고, 재부팅 후에도 멈춤이나 반복 충돌이 이어질 수 있습니다. 시스템 파일 손상, 저장 장치 오류, 드라이버 문제 등이 원인일 수 있으며, 덤프 파일과 시스템 무결성 검사로 범위를 좁힙니다.",
    "symptoms_en": "If a critical Windows process terminates or becomes corrupted, the system may bug-check with 0xEF; freezes or repeated crashes can continue after restart. System-file corruption, storage problems, or driver issues can contribute. Reviewing crash dumps and checking system integrity helps narrow the cause.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Host 'Checking Windows image health...'\nDISM.exe /Online /Cleanup-Image /ScanHealth\nWrite-Host 'Checking protected system files...'\nsfc.exe /scannow\nWrite-Host 'Recent bug-check events:'\nGet-WinEvent -FilterHashtable @{LogName='System'; Id=1001} -MaxEvents 10 -ErrorAction SilentlyContinue | Select-Object TimeCreated, ProviderName, Message | Format-List\nWrite-Host 'Recent bug-check dump files:'\nGet-ChildItem -Path 'C:\\Windows\\Minidump' -Filter '*.dmp' -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 5 FullName, LastWriteTime",
    "manualSteps": [
      "관리자 권한 터미널에서 `DISM.exe /Online /Cleanup-Image /RestoreHealth`를 실행하고 완료될 때까지 기다립니다.",
      "`sfc /scannow`를 실행해 보호된 Windows 시스템 파일을 검사하고 복구합니다.",
      "이벤트 뷰어의 Windows 로그 > 시스템에서 BugCheck 이벤트를 확인하고, `C:\\Windows\\Minidump`의 덤프가 있으면 원인 드라이버나 프로세스를 분석합니다.",
      "최근 설치한 드라이버나 하드웨어를 확인하고, 제조업체의 Windows 10/11용 안정 버전 드라이버로 업데이트하거나 문제가 시작된 직후 설치한 항목을 롤백합니다."
    ],
    "manualSteps_en": [
      "In an elevated terminal, run `DISM.exe /Online /Cleanup-Image /RestoreHealth` and let it finish.",
      "Run `sfc /scannow` to scan and repair protected Windows system files.",
      "Check BugCheck events under Event Viewer > Windows Logs > System; if present, analyze dump files in `C:\\Windows\\Minidump` to identify a likely driver or process.",
      "Review recently installed drivers and hardware. Update to a stable Windows 10/11 driver from the manufacturer, or roll back an item installed just before the crashes began."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0xef--critical-process-died",
      "https://support.microsoft.com/en-us/windows/use-the-system-file-checker-tool-to-repair-missing-or-corrupted-system-files-79aa86cb-ca52-166a-92a3-966e85d4094e"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "CRITICAL_PROCESS_DIED 0xEF 해결",
      "0xEF 블루스크린 덤프 분석",
      "Windows 11 critical process died",
      "Windows 10 system file repair",
      "반복 프리징 BugCheck 진단"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-08T04:26:40.108Z",
    "updatedAt": "2026-12-08T04:26:40.108Z",
    "verifiedAt": "2026-12-08T04:26:40.108Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T09:01:10.346+09:00"
  },
  {
    "id": "gh-0x8007001f-0x3000d-mxe7etz0-3",
    "category": "오디오/사운드",
    "code": "0x8007001F-0x3000D",
    "title": "Windows 10/11 기능 업데이트의 FIRST_BOOT·MIGRATE_DATA 단계에서 발생하는 오디오 드라이버 마이그레이션 실패 (0x8007001F-0x3000D)",
    "title_en": "Audio Driver Migration Failure During the FIRST_BOOT/MIGRATE_DATA Phase of a Windows 10/11 Feature Update (0x8007001F-0x3000D)",
    "symptoms": "Windows 기능 업데이트가 FIRST_BOOT 단계의 MIGRATE_DATA 작업 중 0x8007001F-0x3000D로 롤백될 수 있습니다. 오디오 드라이버나 연결된 주변 장치의 호환성·마이그레이션 문제가 원인 후보이며, 이 코드는 오디오 전용 오류가 아니므로 설치 로그에서 관련 드라이버를 확인해야 합니다.",
    "symptoms_en": "A Windows feature update may roll back with 0x8007001F-0x3000D during the MIGRATE_DATA operation in the FIRST_BOOT phase. Audio-driver or connected-device compatibility and migration problems are possible causes, but this is not an audio-specific code; check setup logs to identify the implicated driver.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output '=== Audio devices and drivers ==='\nGet-PnpDevice -Class Media -ErrorAction SilentlyContinue | Format-Table Status, FriendlyName, InstanceId -AutoSize\nGet-CimInstance Win32_PnPSignedDriver -ErrorAction SilentlyContinue | Where-Object { $_.DeviceClass -eq 'MEDIA' } | Select-Object DeviceName, Manufacturer, DriverVersion, InfName | Format-Table -AutoSize\nWrite-Output '=== Recent Windows setup log references ==='\n$logs = @('C:\\$WINDOWS.~BT\\Sources\\Panther\\setupact.log','C:\\$WINDOWS.~BT\\Sources\\Panther\\setuperr.log')\nforeach ($log in $logs) { if (Test-Path -LiteralPath $log) { Write-Output \"--- $log ---\"; Select-String -LiteralPath $log -Pattern '0x8007001F|0x3000D|audio|media|driver|MIGRATE_DATA' -CaseSensitive:$false | Select-Object -Last 40 } }\nWrite-Output 'Diagnostic only: no drivers, services, or files were changed.'",
    "manualSteps": [
      "관리자 권한 PowerShell에서 제공된 진단 스크립트를 실행하고, Panther 설치 로그에서 실패 시점 전후의 드라이버 이름이나 장치 인스턴스를 확인합니다.",
      "장치 관리자에서 확인된 오디오 장치의 제조사와 모델을 확인한 뒤, PC 또는 오디오 장치 제조사의 Windows 11/10 호환 드라이버를 설치합니다. 임의의 드라이버 제거 도구는 사용하지 않습니다.",
      "USB 헤드셋, 외장 사운드 카드, 도킹 스테이션 등 필수적이지 않은 오디오 주변 장치를 분리하고 다시 업데이트를 시도합니다.",
      "업데이트가 계속 실패하면 Windows 설치 로그를 보존하고, Microsoft 설치 오류 안내에 따라 SetupDiag로 로그를 분석해 실제 차단 드라이버를 특정합니다."
    ],
    "manualSteps_en": [
      "Run the supplied diagnostic script in an elevated PowerShell session. Check the Panther setup logs around the failure for a driver name or device instance.",
      "Identify the audio device model in Device Manager and install a Windows 11/10-compatible driver from the PC or audio-device manufacturer. Avoid third-party driver-removal utilities.",
      "Disconnect nonessential audio peripherals, such as USB headsets, external sound cards, and docking stations, then retry the update.",
      "If setup still fails, preserve the setup logs and use SetupDiag as described in Microsoft's installation-error guidance to identify the actual blocking driver."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/upgrade/resolve-windows-10-upgrade-errors",
      "https://learn.microsoft.com/en-us/windows/deployment/upgrade/setupdiag"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x8007001F-0x3000D 오디오 드라이버",
      "Windows 기능 업데이트 MIGRATE_DATA 실패",
      "FIRST_BOOT 오디오 드라이버 마이그레이션",
      "0x8007001F-0x3000D audio driver",
      "Windows SetupDiag Panther logs audio",
      "Windows feature update driver migration failure"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-08T04:26:40.108Z",
    "updatedAt": "2026-12-08T04:26:40.108Z",
    "verifiedAt": "2026-12-08T04:26:40.108Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T09:01:10.346+09:00"
  },
  {
    "id": "gh-0x00000116--video-tdr-failure--mxdbjzd1-1",
    "category": "하드웨어/드라이버",
    "code": "0x00000116 (VIDEO_TDR_FAILURE)",
    "title": "Windows 10/11에서 VIDEO_TDR_FAILURE(0x116) 블루스크린: 그래픽 드라이버 시간 초과 복구 실패",
    "title_en": "VIDEO_TDR_FAILURE (0x116) Blue Screen in Windows 10/11: Graphics Driver Timeout Recovery Failure",
    "symptoms": "게임이나 GPU를 사용하는 앱 실행 중 화면이 멈추거나 검게 변한 뒤 VIDEO_TDR_FAILURE 블루스크린이 나타날 수 있습니다. Windows의 그래픽 시간 초과 감지 및 복구(TDR)가 GPU 또는 디스플레이 드라이버를 정해진 시간 안에 복구하지 못할 때 발생하며, 드라이버 손상·호환성 문제, 과열 또는 불안정한 GPU 설정이 원인일 수 있습니다.",
    "symptoms_en": "A game or GPU-intensive app may freeze or show a black screen before Windows displays a VIDEO_TDR_FAILURE blue screen. It occurs when Timeout Detection and Recovery (TDR) cannot recover the GPU or display driver in time; driver corruption or incompatibility, overheating, and unstable GPU settings are possible causes.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output '=== Display adapters ==='\nGet-PnpDevice -Class Display -PresentOnly | Format-List Status, FriendlyName, InstanceId\nWrite-Output '=== Recent display-driver events ==='\nGet-WinEvent -FilterHashtable @{LogName='System'; ProviderName='Display'; StartTime=(Get-Date).AddDays(-7)} -ErrorAction SilentlyContinue | Select-Object -First 20 TimeCreated, Id, LevelDisplayName, Message | Format-List\nWrite-Output '=== DirectX diagnostic report ==='\n$report = Join-Path $env:TEMP 'dxdiag-report.txt'\nStart-Process -FilePath \"$env:WINDIR\\System32\\dxdiag.exe\" -ArgumentList \"/t `\"$report`\"\" -Wait\nif (Test-Path $report) { Write-Output \"Diagnostic report: $report\" }",
    "manualSteps": [
      "문제가 시작되기 직전에 그래픽 드라이버를 업데이트했다면 장치 관리자에서 디스플레이 어댑터 속성의 드라이버 탭을 열어 이전 드라이버로 롤백합니다.",
      "PC 또는 GPU 제조업체의 공식 지원 페이지에서 해당 모델과 Windows 버전에 맞는 안정된 그래픽 드라이버를 설치합니다.",
      "GPU 오버클럭·언더볼트 설정을 기본값으로 되돌리고, 팬과 통풍구를 확인해 과열 여부를 점검합니다.",
      "Windows 업데이트를 적용한 뒤 재부팅하고, GPU 사용량이 큰 앱에서 블루스크린이 재발하는지 확인합니다."
    ],
    "manualSteps_en": [
      "If the issue began after a graphics-driver update, open the display adapter's Properties in Device Manager and use the Driver tab to roll back the driver.",
      "Install a stable graphics driver for the exact device model and Windows version from the PC or GPU manufacturer's official support page.",
      "Restore GPU overclock or undervolt settings to their defaults and check fans and vents for overheating.",
      "Install Windows updates, restart, and check whether the blue screen recurs in a GPU-intensive app."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x116---video-tdr-failure",
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/display/timeout-detection-and-recovery"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "VIDEO_TDR_FAILURE 0x116 블루스크린",
      "그래픽 드라이버 시간 초과 복구 실패",
      "VIDEO_TDR_FAILURE Windows 11",
      "VIDEO_TDR_FAILURE Windows 10",
      "TDR graphics driver timeout"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-07T13:37:52.251Z",
    "updatedAt": "2026-12-13T09:23:48.565Z",
    "verifiedAt": "2026-12-07T13:37:52.251Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "id": "gh-0x8889000b-mxdblk58-2",
    "category": "오디오/사운드",
    "code": "0x8889000B",
    "title": "Windows 10/11 WASAPI 오디오 버퍼 작업 대기 오류 (0x8889000B)",
    "title_en": "Windows 10/11 WASAPI Audio Buffer Operation Pending Error (0x8889000B)",
    "symptoms": "오디오 재생 또는 녹음 앱이 멈추거나 소리가 끊기며, WASAPI 클라이언트가 이전 버퍼 작업이 완료되기 전에 추가 버퍼 작업을 요청해 0x8889000B가 발생할 수 있습니다. 배타 모드 스트림, 오디오 엔드포인트 변경, 드라이버 지연 또는 앱의 버퍼 처리 순서 문제와 연관될 수 있습니다.",
    "symptoms_en": "Audio playback or recording apps may hang or stutter, and a WASAPI client may request another buffer operation before the previous one completes, resulting in 0x8889000B. This can be associated with exclusive-mode streams, audio endpoint changes, driver latency, or incorrect buffer-operation ordering in the app.",
    "script": "Restart-Service -Name Audiosrv, AudioEndpointBuilder -Force; Get-Service Audiosrv, AudioEndpointBuilder | Select-Object Name,Status,StartType; Get-PnpDevice -Class MEDIA | Select-Object FriendlyName,Status,InstanceId | Format-Table -AutoSize",
    "manualSteps": [
      "설정 > 시스템 > 소리에서 기본 출력/입력 장치가 올바르게 선택되었는지 확인합니다.",
      "문제가 발생한 오디오 앱을 완전히 종료한 뒤 다시 실행하고, 가능하면 공유 모드로 재생을 시도합니다.",
      "장치 관리자에서 오디오 장치를 제거하지 않고 '드라이버 업데이트' 또는 '장치 사용 안 함/사용'을 통해 드라이버 상태를 점검합니다.",
      "Windows 업데이트와 오디오 드라이버 업데이트를 적용한 뒤 시스템을 재시작합니다.",
      "문제가 지속되면 오디오 엔드포인트 서비스 상태와 장치 인스턴스를 PowerShell 진단 결과와 비교해 확인합니다."
    ],
    "manualSteps_en": [
      "In Settings > System > Sound, verify that the correct output and input devices are selected.",
      "Fully close and reopen the affected audio app, and try playback in shared mode if possible.",
      "In Device Manager, check the audio device driver status using driver update or disable/enable without removing the device.",
      "Apply Windows and audio driver updates, then restart the system.",
      "If the issue persists, compare the PowerShell diagnostic results with the audio endpoint service status and device instances."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/api/audioclient/nf-audioclient-iaudiorenderclient-getbuffer"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x8889000B",
      "WASAPI 버퍼 작업 대기",
      "Windows 11 오디오 끊김",
      "AUDCLNT_E_BUFFER_OPERATION_PENDING",
      "Windows 10 sound stutter",
      "audio endpoint buffer"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-07T13:37:52.251Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-12-07T13:37:52.251Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T18:44:24.693+09:00"
  },
  {
    "id": "gh-0x8889000d-mxdblk59-3",
    "category": "오디오/사운드",
    "code": "0x8889000D",
    "title": "Windows 10/11 WASAPI 배타 모드 허용 안 됨 오류 (0x8889000D)",
    "title_en": "Windows 10/11 WASAPI Exclusive Mode Not Allowed Error (0x8889000D)",
    "symptoms": "오디오 앱이 배타 모드로 스트림을 열려고 할 때 시스템 또는 다른 앱이 해당 엔드포인트의 배타 모드 사용을 허용하지 않아 0x8889000D가 발생할 수 있습니다. 시스템 사운드, 통신 앱, 다른 미디어 플레이어가 장치를 점유 중이거나 배타 모드 설정이 비활성화된 경우에 나타날 수 있습니다.",
    "symptoms_en": "An audio app may receive 0x8889000D when it tries to open a stream in exclusive mode and the system or another app does not allow exclusive-mode access to that endpoint. This can occur when system sounds, communication apps, or another media player are using the device, or when exclusive-mode access is disabled.",
    "script": "Get-Service Audiosrv, AudioEndpointBuilder | Select-Object Name,Status,StartType; Get-PnpDevice -Class MEDIA -Status OK | Select-Object FriendlyName,InstanceId; Write-Host 'Restarting Windows Audio services...'; Restart-Service -Name Audiosrv, AudioEndpointBuilder -Force",
    "manualSteps": [
      "설정 > 시스템 > 소리 > 고급에서 '애플리케이션이 이 장치를 배타적으로 제어하도록 허용' 옵션을 확인합니다.",
      "다른 오디오 앱, 브라우저 탭, 통신 앱을 종료한 뒤 배타 모드 앱을 다시 실행합니다.",
      "소리 제어판에서 기본 장치를 다시 선택하고, 테스트 재생으로 장치가 정상 동작하는지 확인합니다.",
      "오디오 드라이버를 최신 버전으로 업데이트하고 시스템을 재시작합니다.",
      "문제가 계속되면 공유 모드로 전환해 앱이 정상 재생되는지 확인하고, 배타 모드 충돌 원인을 분리합니다."
    ],
    "manualSteps_en": [
      "In Settings > System > Sound > Advanced, check the option that allows applications to take exclusive control of the device.",
      "Close other audio apps, browser tabs, and communication apps, then reopen the exclusive-mode app.",
      "In the Sound control panel, reselect the default device and test playback to confirm normal operation.",
      "Update the audio driver to the latest version and restart the system.",
      "If the issue continues, switch to shared mode to confirm normal playback and isolate the exclusive-mode conflict."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/api/audiosessiontypes/ne-audiosessiontypes-audclnt_sharemode"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x8889000D",
      "WASAPI 배타 모드",
      "exclusive mode not allowed",
      "Windows 11 오디오 앱 오류",
      "AUDCLNT_E_EXCLUSIVE_MODE_NOT_ALLOWED",
      "Windows 10 sound exclusive"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-07T13:37:52.251Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-12-07T13:37:52.251Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T21:30:37.618+09:00"
  },
  {
    "category": "파일 시스템/저장소",
    "code": "0x800700A0",
    "title": "Windows에서 디스크 공간 부족 오류 0x800700A0 진단 및 공간 확보",
    "title_en": "Diagnose and Resolve the Insufficient Disk Space Error 0x800700A0 in Windows",
    "symptoms": "파일을 복사하거나 저장하거나 업데이트를 설치할 때 디스크 공간이 부족하다는 메시지와 함께 0x800700A0이 표시될 수 있습니다. 대상 드라이브의 여유 공간 부족, 임시 파일, 또는 공간을 차지하는 대용량 파일이 원인일 수 있습니다.",
    "symptoms_en": "When copying or saving files, or installing updates, Windows may report insufficient disk space with error 0x800700A0. Possible causes include low free space on the destination drive, temporary files, or large files occupying the drive.",
    "script": "$ErrorActionPreference = 'Continue'\n$drive = $env:SystemDrive\nWrite-Output \"Checking free space on $drive\"\nGet-CimInstance Win32_LogicalDisk -Filter \"DeviceID='$drive'\" | Select-Object DeviceID, @{Name='FreeGB';Expression={[math]::Round($_.FreeSpace / 1GB, 2)}}, @{Name='SizeGB';Expression={[math]::Round($_.Size / 1GB, 2)}}\nWrite-Output 'Temporary-file sizes (no files will be deleted):'\n$paths = @($env:TEMP, \"$env:WINDIR\\Temp\")\nforeach ($path in $paths) {\n  if (Test-Path -LiteralPath $path) {\n    $bytes = (Get-ChildItem -LiteralPath $path -File -Force -Recurse -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum\n    [pscustomobject]@{Path=$path; ApproximateSizeGB=[math]::Round(($bytes / 1GB), 2)}\n  }\n}\nWrite-Output 'This diagnostic script does not delete or modify files.'",
    "manualSteps": [
      "파일 탐색기에서 대상 드라이브의 속성을 열어 사용 가능한 공간을 확인합니다.",
      "설정 > 시스템 > 저장소에서 임시 파일과 저장소 사용량을 확인합니다. 삭제할 항목을 직접 검토한 뒤 필요 없는 항목만 제거합니다.",
      "필요하면 대용량 파일을 다른 드라이브로 옮기거나 앱을 제거해 공간을 확보합니다.",
      "작업을 다시 시도합니다. 대상 드라이브의 파일 시스템 오류가 의심되면 관리자 권한 터미널에서 `chkdsk X: /scan`을 실행하고 X를 해당 드라이브 문자로 바꿉니다."
    ],
    "manualSteps_en": [
      "In File Explorer, open the destination drive's Properties and check the available space.",
      "Go to Settings > System > Storage to review temporary files and storage usage. Inspect the selections and remove only items you no longer need.",
      "If needed, move large files to another drive or uninstall apps to free space.",
      "Retry the operation. If file-system errors are suspected on the destination drive, run `chkdsk X: /scan` in an elevated Terminal, replacing X with the drive letter."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/chkdsk",
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cleanmgr"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-07T18:42:18.681+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1796636539582-0",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T08:55:34.236+09:00",
    "updatedAt": "2026-12-13T08:35:14.542Z"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x000000EA (THREAD_STUCK_IN_DEVICE_DRIVER)",
    "title": "그래픽 장치 드라이버가 응답하지 않아 스레드가 멈춘 경우",
    "title_en": "Thread stuck in device driver due to unresponsive graphics driver",
    "symptoms": "게임이나 영상 재생 중 화면이 멈추거나 블랙스크린이 발생하고, THREAD_STUCK_IN_DEVICE_DRIVER 블루스크린이 나타날 수 있습니다. 그래픽 드라이버가 제시간에 응답하지 못해 커널 스레드가 장치 드라이버 내부에 고착된 상황입니다.",
    "symptoms_en": "The screen may freeze or go black during gaming or video playback, followed by a THREAD_STUCK_IN_DEVICE_DRIVER blue screen. A kernel thread becomes stuck inside the graphics device driver because it did not respond in time.",
    "script": "$ErrorActionPreference='Stop'; Write-Host 'Display devices:'; Get-PnpDevice -Class Display | Select-Object Status,InstanceId,FriendlyName | Format-Table -AutoSize; Write-Host 'Recent display driver events:'; Get-WinEvent -FilterHashtable @{LogName='System'; Id=4101} -MaxEvents 10 -ErrorAction SilentlyContinue | Select-Object TimeCreated,Message; Write-Host 'Scanning for hardware changes...'; pnputil /scan-devices",
    "manualSteps": [
      "Windows 업데이트와 그래픽 드라이버 제조사 업데이트를 확인합니다.",
      "장치 관리자에서 디스플레이 어댑터를 제거한 뒤 재부팅하여 드라이버를 다시 설치합니다.",
      "과열이나 전원 문제를 확인하고 GPU 사용량이 높은 작업을 줄입니다.",
      "Windows 메모리 진단과 시스템 파일 검사를 실행합니다.",
      "문제가 계속되면 안전 모드에서 기본 그래픽 드라이버로 부팅해 원인을 분리합니다."
    ],
    "manualSteps_en": [
      "Check Windows Update and the graphics driver vendor update.",
      "Uninstall the display adapter in Device Manager, reboot, and let Windows reinstall the driver.",
      "Check for overheating or power issues and reduce high GPU workload.",
      "Run Windows Memory Diagnostic and system file checks.",
      "If the issue persists, boot into Safe Mode with the basic graphics driver to isolate the cause."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0xea--thread-stuck-in-device-driver"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-07T18:16:46.262+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1796635008862-0",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T09:01:10.346+09:00"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x00000144 (BUGCODE_USB3_DRIVER)",
    "title": "USB 3.0 드라이버 오류로 인한 블루스크린",
    "title_en": "Blue screen caused by USB 3.0 driver error",
    "symptoms": "USB 3.0 장치 연결, 분리, 절전 복귀 시 시스템이 멈추거나 BUGCODE_USB3_DRIVER 블루스크린이 발생할 수 있습니다. USB 컨트롤러 또는 허브 드라이버의 호환성 문제와 관련될 수 있습니다.",
    "symptoms_en": "The system may freeze or show a BUGCODE_USB3_DRIVER blue screen when connecting, disconnecting, or resuming from sleep with USB 3.0 devices. This can be related to USB controller or hub driver compatibility issues.",
    "script": "$ErrorActionPreference='Stop'; Write-Host 'USB devices with non-OK status:'; Get-PnpDevice -Class USB | Where-Object Status -ne 'OK' | Select-Object Status,InstanceId,FriendlyName | Format-Table -AutoSize; Write-Host 'Recent USB-related events:'; Get-WinEvent -FilterHashtable @{LogName='System'} -MaxEvents 200 -ErrorAction SilentlyContinue | Where-Object Message -match 'USB' | Select-Object -First 10 TimeCreated,Message; Write-Host 'Scanning for hardware changes...'; pnputil /scan-devices",
    "manualSteps": [
      "문제가 발생한 USB 장치를 다른 포트나 다른 케이블로 테스트합니다.",
      "장치 관리자에서 USB 루트 허브와 컨트롤러 드라이버를 업데이트합니다.",
      "USB 선택적 절전 설정을 비활성화합니다.",
      "최신 칩셋 및 USB 컨트롤러 드라이버를 제조사에서 설치합니다.",
      "절전 복귀 문제라면 빠른 시작을 끄고 다시 테스트합니다."
    ],
    "manualSteps_en": [
      "Test the affected USB device on another port or cable.",
      "Update USB root hub and controller drivers in Device Manager.",
      "Disable USB selective suspend.",
      "Install the latest chipset and USB controller drivers from the manufacturer.",
      "If resume-from-sleep is involved, disable Fast Startup and test again."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x144--bugcode-usb3-driver"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-07T18:16:46.562+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1796635009162-1",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T09:01:10.346+09:00"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x0000010E (VIDEO_MEMORY_MANAGEMENT_INTERNAL)",
    "title": "그래픽 메모리 관리 내부 오류로 인한 블루스크린",
    "title_en": "Blue screen from internal video memory management error",
    "symptoms": "그래픽 메모리 할당 또는 해제 과정에서 VIDEO_MEMORY_MANAGEMENT_INTERNAL 블루스크린이 발생할 수 있습니다. 고해상도 게임, 다중 모니터, 오래된 그래픽 드라이버, GPU 메모리 부족과 관련될 수 있습니다.",
    "symptoms_en": "A VIDEO_MEMORY_MANAGEMENT_INTERNAL blue screen can occur during graphics memory allocation or release. It may be related to high-resolution gaming, multiple monitors, outdated graphics drivers, or insufficient GPU memory.",
    "script": "$ErrorActionPreference='Stop'; Write-Host 'Video controllers:'; Get-CimInstance Win32_VideoController | Select-Object Name,DriverVersion,Status,AdapterRAM | Format-Table -AutoSize; Write-Host 'Display devices:'; Get-PnpDevice -Class Display | Select-Object Status,InstanceId,FriendlyName | Format-Table -AutoSize; Write-Host 'Recent display driver events:'; Get-WinEvent -FilterHashtable @{LogName='System'; Id=4101} -MaxEvents 10 -ErrorAction SilentlyContinue | Select-Object TimeCreated,Message; Write-Host 'Scanning for hardware changes...'; pnputil /scan-devices",
    "manualSteps": [
      "그래픽 드라이버를 최신 안정 버전으로 업데이트합니다.",
      "게임이나 앱의 그래픽 설정을 낮추고 다중 모니터 구성을 단순화합니다.",
      "GPU 온도와 전원 공급 상태를 확인합니다.",
      "Windows 업데이트와 선택적 드라이버 업데이트를 설치합니다.",
      "문제가 지속되면 DDU 등으로 드라이버를 정리한 뒤 재설치합니다."
    ],
    "manualSteps_en": [
      "Update the graphics driver to the latest stable version.",
      "Lower in-game or app graphics settings and simplify multi-monitor setups.",
      "Check GPU temperature and power delivery.",
      "Install Windows updates and optional driver updates.",
      "If the issue persists, clean the driver installation and reinstall it."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/windows-hardware/drivers/debugger/bug-check-0x10e---video-memory-management-internal"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-07T18:16:46.562+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1796635009162-2",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "lastLinkCheckAt": "2026-12-18T21:30:37.618+09:00"
  },
  {
    "id": "gh-driver-power-state-failure--0x0000009f--mxcixzgj-1",
    "category": "하드웨어/드라이버",
    "code": "DRIVER_POWER_STATE_FAILURE (0x0000009F)",
    "title": "Windows 10/11 절전·종료 중 DRIVER_POWER_STATE_FAILURE(0x9F): 드라이버 전원 상태 전환 지연",
    "title_en": "DRIVER_POWER_STATE_FAILURE (0x9F) During Sleep or Shutdown: Driver Power-State Transition Delay",
    "symptoms": "절전 모드 진입·복귀, 종료 또는 재시작 중 0x0000009F 블루스크린이 발생합니다. 장치 드라이버가 전원 상태 변경 요청에 제때 응답하지 못하거나 전원 전환 과정에서 장치가 멈추는 경우 나타날 수 있습니다. 최근 설치한 USB·네트워크·저장 장치 드라이버나 연결된 주변 장치가 원인인지 확인하세요.",
    "symptoms_en": "A 0x0000009F bug check occurs during sleep, resume, shutdown, or restart. It can happen when a device driver does not complete a power-state request in time or a device stalls during a power transition. Check recently installed USB, network, or storage drivers and attached peripherals.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Host 'Recent system bug-check events:'\nGet-WinEvent -FilterHashtable @{LogName='System'; Id=1001; StartTime=(Get-Date).AddDays(-14)} -MaxEvents 10 | Select-Object TimeCreated, ProviderName, Message | Format-List\nWrite-Host 'Devices with reported PnP problems:'\nGet-PnpDevice -PresentOnly | Where-Object { $_.Status -ne 'OK' } | Select-Object Status, Class, FriendlyName, InstanceId | Format-Table -AutoSize\nWrite-Host 'Power requests currently preventing sleep:'\npowercfg /requests",
    "manualSteps": [
      "블루스크린이 반복되면 주변 USB 장치와 도킹 스테이션을 분리한 뒤 절전·종료를 다시 시험합니다.",
      "장치 관리자를 열어 최근 변경한 네트워크·USB·저장 장치 드라이버를 확인하고, 해당 장치의 드라이버를 업데이트하거나 문제가 시작된 직후라면 이전 버전으로 롤백합니다.",
      "PC 제조업체의 지원 페이지에서 해당 모델용 칩셋 및 전원 관리 드라이버를 설치합니다. 타사 드라이버 업데이트 프로그램은 사용하지 않습니다.",
      "관리자 권한 터미널에서 powercfg /requests를 실행해 절전을 막는 요청을 확인하고, 결과와 블루스크린 덤프를 함께 기록해 문제가 지속되면 제조업체 지원에 전달합니다."
    ],
    "manualSteps_en": [
      "If the crash repeats, disconnect USB peripherals and docking stations, then test sleep and shutdown again.",
      "In Device Manager, check recently changed network, USB, and storage drivers. Update the affected driver, or roll it back if the issue began immediately after an update.",
      "Install chipset and power-management drivers for the exact PC model from its manufacturer's support page; avoid third-party driver-updater utilities.",
      "Run powercfg /requests in an elevated terminal to inspect sleep blockers. If the crash persists, save the results and the crash dump for the PC manufacturer's support team."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x9f--driver-power-state-failure"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x0000009F 드라이버 전원 상태 실패",
      "절전 모드 블루스크린 드라이버",
      "DRIVER_POWER_STATE_FAILURE sleep",
      "Windows power transition driver timeout",
      "powercfg requests 절전 진단"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-07T00:18:57.140Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-12-07T00:18:57.140Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T21:30:37.618+09:00"
  },
  {
    "id": "gh-0x8889000f-mxcj1xje-2",
    "category": "오디오/사운드",
    "code": "0x8889000F",
    "title": "Windows 10/11 오디오 스트림 형식 지원 오류(0x8889000F): 앱의 샘플링 속도·채널 설정 진단",
    "title_en": "Windows 10/11 Audio Stream Format Not Supported (0x8889000F): Diagnose App Sample Rate and Channel Settings",
    "symptoms": "일부 WASAPI 기반 앱에서 특정 오디오 형식으로 재생을 시작할 때 0x8889000F가 발생하거나 소리가 나지 않을 수 있습니다. 앱이 요청한 샘플링 속도, 비트 깊이 또는 채널 구성을 오디오 엔드포인트가 지원하지 않으면 스트림 초기화가 실패할 수 있습니다. 장치와 드라이버가 실제로 지원하는 형식은 모델마다 다릅니다.",
    "symptoms_en": "Some WASAPI-based apps may report 0x8889000F or produce no sound when starting playback in a particular audio format. Stream initialization can fail when the requested sample rate, bit depth, or channel configuration is unsupported by the audio endpoint. Supported formats vary by device and driver.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output 'Audio endpoints and current PnP status:'\nGet-PnpDevice -Class AudioEndpoint -ErrorAction SilentlyContinue | Format-Table Status, FriendlyName, InstanceId -AutoSize\nWrite-Output 'Available playback devices:'\nGet-CimInstance Win32_SoundDevice -ErrorAction SilentlyContinue | Select-Object Name, Status, PNPDeviceID | Format-List\nWrite-Output 'Open the classic Sound control panel to inspect supported formats; this script makes no changes.'\nStart-Process control.exe -ArgumentList 'mmsys.cpl'",
    "manualSteps": [
      "작업 표시줄의 스피커 아이콘에서 문제가 발생한 출력 장치를 확인하고, 앱이 다른 출력 장치를 선택하지 않았는지 점검합니다.",
      "Win+R을 누르고 mmsys.cpl을 실행한 뒤 재생 탭에서 장치를 선택하고 속성을 엽니다.",
      "고급 탭의 기본 형식에서 다른 장치 지원 형식을 선택해 적용하고, 앱을 완전히 종료한 후 다시 실행합니다. 장치가 제공하지 않는 형식을 임의로 설정하지 않습니다.",
      "앱 자체에 오디오 장치·샘플링 속도 설정이 있으면 Windows 기본 형식과 일치시키고, 문제가 계속되면 PC 제조업체의 오디오 드라이버 업데이트를 확인합니다."
    ],
    "manualSteps_en": [
      "Check which output device is selected from the taskbar speaker menu, and verify that the app is not using a different output.",
      "Press Win+R, run mmsys.cpl, select the playback device, and open its properties.",
      "On the Advanced tab, try another format offered by the device, apply it, and fully restart the app. Do not force a format the device does not support.",
      "If the app has its own device or sample-rate setting, match it to the Windows default format. If the issue persists, check for an audio driver update from the PC manufacturer."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/api/audioclient/nf-audioclient-iaudioclient-isformatsupported"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x8889000F 오디오 형식",
      "WASAPI 형식 지원 오류",
      "오디오 기본 형식 샘플링 속도",
      "0x8889000F audio format",
      "WASAPI unsupported format"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-07T00:18:57.140Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-12-07T00:18:57.140Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T02:46:19.783+09:00"
  },
  {
    "id": "gh-0xc004f034-mxcj3rxj-3",
    "category": "정품인증",
    "code": "0xC004F034",
    "title": "Windows 10/11 정품 인증 오류 0xC004F034: 라이선스 파일 또는 에디션 불일치 진단",
    "title_en": "Windows 10/11 Activation Error 0xC004F034: Diagnose a Missing License File or Edition Mismatch",
    "symptoms": "설정의 정품 인증 페이지에 0xC004F034가 표시되고 Windows가 활성화되지 않을 수 있습니다. 이 오류는 시스템이 정품 인증에 필요한 라이선스를 찾지 못할 때 발생할 수 있으며, 설치된 Windows 에디션과 보유한 디지털 라이선스 또는 제품 키가 일치하는지 확인해야 합니다.",
    "symptoms_en": "Settings may show error 0xC004F034 and Windows may remain unactivated. The error can occur when Windows cannot find a license needed for activation; check that the installed Windows edition matches the digital license or product key.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output 'Installed Windows edition:'\nGet-ItemProperty 'HKLM:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion' | Select-Object ProductName, EditionID, DisplayVersion\nWrite-Output 'Activation status and partial product key:'\n& cscript.exe //Nologo \"$env:windir\\System32\\slmgr.vbs\" /dlv\nWrite-Output 'Run the built-in activation troubleshooter from Settings > System > Activation (Windows 11) or Settings > Update & Security > Activation (Windows 10).'",
    "manualSteps": [
      "설정 > 시스템 > 정품 인증(Windows 11) 또는 설정 > 업데이트 및 보안 > 정품 인증(Windows 10)에서 오류 코드와 정품 인증 상태를 확인합니다.",
      "같은 화면에서 문제 해결을 선택하고 안내를 따릅니다. 문제 해결 옵션이 보이지 않으면 관리자 계정으로 로그인했는지 확인합니다.",
      "설치된 에디션(Home 또는 Pro)이 구매한 라이선스나 디지털 라이선스에 해당하는 에디션과 일치하는지 확인합니다.",
      "온라인 상태에서 다시 정품 인증을 시도합니다. 유효한 라이선스와 에디션이 일치하는데도 실패하면 Microsoft 지원에 문의하고 오류 코드와 구매 증빙을 준비합니다."
    ],
    "manualSteps_en": [
      "Check the activation status and error code in Settings > System > Activation (Windows 11) or Settings > Update & Security > Activation (Windows 10).",
      "Select Troubleshoot on that page and follow the prompts. If the option is unavailable, make sure you are signed in with an administrator account.",
      "Verify that the installed edition (Home or Pro) matches the edition covered by your purchase or digital license.",
      "Retry activation while online. If a valid license and matching edition still fail to activate, contact Microsoft Support with the error code and proof of purchase."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-server/get-started/activation-slmgr-vbs-options"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC004F034 정품 인증 오류",
      "Windows 라이선스 파일 확인",
      "Windows 에디션 라이선스 불일치",
      "0xC004F034 Windows activation error",
      "Windows activation troubleshooter"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-07T00:18:57.140Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-12-07T00:18:57.140Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "id": "gh-0x80070006-mxc5bp14-1",
    "category": "보안/백신",
    "code": "0x80070006",
    "title": "Microsoft Defender 오프라인 검사 실패: 잘못된 핸들 오류 0x80070006",
    "title_en": "Microsoft Defender Offline Scan Fails with Invalid Handle Error 0x80070006",
    "symptoms": "오프라인 검사를 시작할 때 잘못된 핸들 오류가 표시되거나 재부팅 후 검사 환경으로 진입하지 못할 수 있습니다. 예약된 검사 작업이나 Windows 복구 환경(WinRE) 구성 문제와 연관될 수 있습니다. 스크립트는 상태만 진단하며 설정을 변경하지 않습니다.",
    "symptoms_en": "Starting an offline scan may produce an invalid-handle error or fail to enter the scan environment after reboot. The issue can be associated with the scheduled scan task or Windows Recovery Environment (WinRE) configuration. The script only diagnoses status and makes no changes.",
    "script": "$ErrorActionPreference = 'Continue'; Write-Output '--- Defender Offline scan task ---'; Get-ScheduledTask -TaskPath '\\Microsoft\\Windows\\Windows Defender\\' -TaskName 'Windows Defender Cache Maintenance','Windows Defender Cleanup','Windows Defender Scheduled Scan','Windows Defender Verification' | Select-Object TaskName,State; Write-Output '--- WinRE status ---'; reagentc /info; Write-Output '--- Defender status ---'; Get-MpComputerStatus | Select-Object AMServiceEnabled,AntivirusEnabled,RealTimeProtectionEnabled,AntivirusSignatureLastUpdated",
    "manualSteps": [
      "Windows 보안 > 바이러스 및 위협 방지 > 보호 업데이트에서 보안 인텔리전스를 업데이트합니다.",
      "관리자 권한 터미널에서 reagentc /info를 실행해 Windows RE 상태가 Enabled인지 확인합니다. 비활성화 상태라면 조직 정책이나 복구 구성을 확인한 뒤 진행합니다.",
      "Windows 보안 > 바이러스 및 위협 방지 > 검사 옵션에서 Microsoft Defender 오프라인 검사를 다시 실행하고 재부팅 후 결과를 확인합니다.",
      "계속 실패하면 Windows 업데이트를 적용하고, 타사 백신이 설치되어 있다면 해당 제품의 오프라인 검사 충돌 여부를 확인합니다."
    ],
    "manualSteps_en": [
      "In Windows Security, open Virus & threat protection > Protection updates and update security intelligence.",
      "Run reagentc /info in an elevated terminal and check that Windows RE is enabled. If it is disabled, review organizational policy or recovery configuration before proceeding.",
      "In Windows Security, open Virus & threat protection > Scan options, run Microsoft Defender Offline scan again, and check the result after reboot.",
      "If it still fails, install Windows updates and check whether a third-party antivirus product conflicts with the offline scan."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-offline",
      "https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/reagentc-command-line-options"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Defender 오프라인 검사 0x80070006",
      "Windows RE 오프라인 검사 실패",
      "Microsoft Defender Offline scan invalid handle",
      "reagentc Defender scan troubleshooting",
      "Windows 11 오프라인 바이러스 검사",
      "Windows 10 Defender 오프라인 검사 오류"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-06T17:56:33.331Z",
    "updatedAt": "2026-12-06T17:56:33.331Z",
    "verifiedAt": "2026-12-06T17:56:33.331Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T21:31:06.754+09:00"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x800F020B",
    "title": "Windows 10/11 드라이버 업데이트 오류 0x800F020B: 장치 인스턴스가 없어 업데이트를 적용할 수 없음",
    "title_en": "Windows 10/11 driver update error 0x800F020B: The device instance is missing",
    "symptoms": "Windows Update에서 드라이버 업데이트가 실패하고 0x800F020B가 표시될 수 있습니다. 업데이트 대상 하드웨어가 연결되지 않았거나 장치 인스턴스를 찾을 수 없는 경우 발생할 수 있습니다.",
    "symptoms_en": "A driver update may fail in Windows Update with error 0x800F020B. This can occur when the target hardware is disconnected or its device instance cannot be found.",
    "script": "$ErrorActionPreference = 'Stop'\nWrite-Output 'Installed devices with problems:'\nGet-PnpDevice -PresentOnly:$false | Where-Object { $_.Status -eq 'Error' } | Select-Object Class, FriendlyName, InstanceId, Status\nWrite-Output 'Pending Windows Update driver-related events (last 7 days):'\nGet-WinEvent -FilterHashtable @{ LogName = 'System'; StartTime = (Get-Date).AddDays(-7) } -ErrorAction SilentlyContinue | Where-Object { $_.ProviderName -match 'DeviceSetupManager|WindowsUpdateClient' -and $_.Message -match 'driver|device|0x800F020B' } | Select-Object -First 20 TimeCreated, ProviderName, Id, Message",
    "manualSteps": [
      "장치 관리자에서 해당 장치를 확인하고, 업데이트 대상인 USB 장치나 주변기기가 실제로 연결되어 있는지 확인합니다.",
      "장치가 연결되어 있으면 다른 USB 포트에 직접 연결하고 PC를 다시 시작합니다.",
      "설정 > Windows 업데이트 > 업데이트 기록에서 실패한 드라이버 업데이트를 확인한 뒤 업데이트를 다시 시도합니다.",
      "계속 실패하면 장치 제조업체의 공식 지원 페이지에서 해당 Windows 버전용 드라이버를 확인하고, 알 수 없는 드라이버 패키지를 강제로 설치하지 마세요."
    ],
    "manualSteps_en": [
      "In Device Manager, identify the device and confirm that the USB device or peripheral targeted by the update is connected.",
      "If connected, plug it directly into a different USB port and restart the PC.",
      "Review the failed driver update under Settings > Windows Update > Update history, then try the update again.",
      "If it still fails, check the device manufacturer's official support page for a driver for your Windows version; do not force-install an unknown driver package."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-error-reference"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-07T17:42:00.396+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1796632920407-0",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "lastLinkCheckAt": "2026-12-19T02:46:19.783+09:00"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x800F0246",
    "title": "Windows 10/11 드라이버 설치 오류 0x800F0246: 드라이버 패키지에 필요한 파일이 없음",
    "title_en": "Windows 10/11 driver installation error 0x800F0246: A required driver package file is missing",
    "symptoms": "Windows에서 드라이버 패키지를 설치하거나 업데이트할 때 0x800F0246이 발생할 수 있습니다. 손상되었거나 불완전한 패키지, 또는 장치에 맞지 않는 드라이버가 원인일 수 있습니다.",
    "symptoms_en": "Error 0x800F0246 may appear when Windows installs or updates a driver package. A damaged or incomplete package, or a driver that does not match the device, may be responsible.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output 'Checking and repairing Windows component files (no driver packages are removed):'\nDISM.exe /Online /Cleanup-Image /RestoreHealth\nsfc.exe /scannow\nWrite-Output 'Devices currently reporting an error:'\nGet-PnpDevice -PresentOnly | Where-Object { $_.Status -eq 'Error' } | Select-Object Class, FriendlyName, InstanceId, Status",
    "manualSteps": [
      "Windows 업데이트를 일시 중지하고 PC를 다시 시작한 뒤 업데이트를 다시 확인합니다.",
      "장치 관리자에서 문제가 있는 장치의 이름과 하드웨어 ID를 확인해 정확한 모델을 식별합니다.",
      "PC 또는 장치 제조업체의 공식 사이트에서 해당 모델과 Windows 버전에 맞는 드라이버를 내려받아 설치합니다.",
      "계속 실패하면 관리자 권한 터미널에서 DISM /Online /Cleanup-Image /RestoreHealth를 실행한 다음 sfc /scannow를 실행하고 다시 시도합니다."
    ],
    "manualSteps_en": [
      "Pause Windows Update, restart the PC, and check for updates again.",
      "In Device Manager, note the affected device name and hardware IDs to identify the exact model.",
      "Download and install the driver for that model and Windows version from the PC or device manufacturer's official website.",
      "If the failure persists, run DISM /Online /Cleanup-Image /RestoreHealth followed by sfc /scannow in an elevated terminal, then retry."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-error-reference"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-07T17:42:00.396+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1796632920409-1",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "lastLinkCheckAt": "2026-12-19T02:46:19.783+09:00"
  },
  {
    "category": "성능/프리징",
    "code": "0x800700AA (ERROR_BUSY)",
    "title": "Windows 10/11에서 SysMain 서비스 오류 0x800700AA로 발생하는 간헐적 멈춤",
    "title_en": "Intermittent Windows 10/11 freezes associated with SysMain service error 0x800700AA",
    "symptoms": "이벤트 로그에 SysMain 관련 0x800700AA(ERROR_BUSY)가 반복 기록되고, 앱 실행이나 파일 탐색 중 일시적인 멈춤 또는 응답 지연이 나타날 수 있습니다. 이 코드는 리소스가 사용 중임을 뜻하며, 단독으로 원인을 확정하지는 않습니다.",
    "symptoms_en": "Repeated SysMain-related 0x800700AA (ERROR_BUSY) entries may coincide with brief freezes or slow responses when launching apps or browsing files. The code means a resource is busy and does not, by itself, establish the cause.",
    "script": "$ErrorActionPreference = 'Continue'\n$svc = Get-Service -Name SysMain -ErrorAction SilentlyContinue\nif ($svc) {\n  Write-Host \"SysMain status: $($svc.Status); startup type: $((Get-CimInstance Win32_Service -Filter \\\"Name='SysMain'\\\").StartMode)\"\n  Write-Host 'Recent SysMain events:'\n  Get-WinEvent -FilterHashtable @{LogName='System'; ProviderName='Service Control Manager'; StartTime=(Get-Date).AddDays(-7)} -ErrorAction SilentlyContinue | Where-Object { $_.Message -match 'SysMain|Superfetch|0x800700AA' } | Select-Object -First 10 TimeCreated, Id, LevelDisplayName, Message | Format-List\n  if ($svc.Status -eq 'Running') {\n    try { Restart-Service -Name SysMain -ErrorAction Stop; Write-Host 'SysMain restarted.' }\n    catch { Write-Warning \"Could not restart SysMain: $($_.Exception.Message)\" }\n  } else { Write-Host 'SysMain is not running; no service configuration was changed.' }\n} else { Write-Host 'SysMain service is not present on this system.' }\nWrite-Host 'No startup settings or files were changed.'",
    "manualSteps": [
      "메모장 대신 PowerShell을 열고 `Get-Service SysMain`으로 서비스 상태를 확인합니다.",
      "시작 메뉴에서 이벤트 뷰어를 열어 Windows 로그 > 시스템에서 오류가 발생한 시각의 Service Control Manager 항목을 확인합니다.",
      "관리자 PowerShell에서 `Restart-Service SysMain`을 실행해 실행 중인 서비스만 다시 시작합니다. 서비스가 실행 중이 아니라면 이 단계를 건너뜁니다.",
      "작업 관리자에서 디스크 사용량과 응답 지연이 개선되는지 확인합니다. 문제가 반복되면 이벤트 로그의 관련 항목을 기록해 지원을 요청합니다."
    ],
    "manualSteps_en": [
      "Open PowerShell and check the service with `Get-Service SysMain`.",
      "Open Event Viewer and inspect the System log for Service Control Manager entries around the time of the error.",
      "In an elevated PowerShell window, run `Restart-Service SysMain` to restart the service if it is running; skip this step if it is stopped.",
      "Check Task Manager for changes in disk activity and responsiveness. If the issue returns, record the related event log entries for further diagnosis."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--0-499-",
      "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/restart-service"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-topup)",
    "createdAt": "2026-12-07T18:10:12.839+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1796634612847-0",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T21:31:06.754+09:00"
  },
  {
    "id": "gh-0x133--dpc-watchdog-violation--mxfpncsg-1",
    "category": "성능/프리징",
    "code": "0x133 (DPC_WATCHDOG_VIOLATION)",
    "title": "Windows 10/11에서 DPC_WATCHDOG_VIOLATION(0x133) 블루스크린과 간헐적 멈춤 진단",
    "title_en": "Diagnosing DPC_WATCHDOG_VIOLATION (0x133) Blue Screens and Intermittent Hangs in Windows 10/11",
    "symptoms": "게임 실행, 대용량 파일 전송, 절전 복귀 중 시스템이 멈추거나 0x133 블루스크린으로 재부팅될 수 있습니다. 커널이 높은 IRQL에서 실행되는 DPC 또는 ISR 작업이 허용 시간을 초과했음을 나타내며, 저장 장치·스토리지 컨트롤러·기타 드라이버의 지연이 원인일 수 있습니다. 덤프 파일과 이벤트 로그로 원인 드라이버를 확인해야 합니다.",
    "symptoms_en": "The system may hang or reboot with a 0x133 blue screen during gaming, large file transfers, or resume from sleep. The bug check indicates that a DPC or ISR routine at a high IRQL exceeded its allowed time; storage, storage-controller, or other driver latency can be involved. Use crash dumps and event logs to identify the responsible driver.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Host 'Recent system bug-check and storage-controller events:'\nGet-WinEvent -FilterHashtable @{LogName='System'; StartTime=(Get-Date).AddDays(-14)} -ErrorAction SilentlyContinue | Where-Object { $_.Id -in 1001,129,153,157 } | Select-Object -First 30 TimeCreated, Id, ProviderName, Message | Format-List\nWrite-Host 'Available crash dumps:'\nGet-ChildItem -Path \"$env:SystemRoot\\Minidump\" -Filter '*.dmp' -ErrorAction SilentlyContinue | Select-Object LastWriteTime, FullName\nif (Test-Path \"$env:SystemRoot\\MEMORY.DMP\") { Get-Item \"$env:SystemRoot\\MEMORY.DMP\" | Select-Object LastWriteTime, Length, FullName }\nWrite-Host 'Storage devices and driver versions:'\nGet-CimInstance Win32_PnPSignedDriver -ErrorAction SilentlyContinue | Where-Object { $_.DeviceClass -in 'SCSIAdapter','HDC','DiskDrive' } | Select-Object DeviceName, DriverProviderName, DriverVersion, DriverDate | Format-Table -AutoSize",
    "manualSteps": [
      "블루스크린이 다시 발생하면 시간과 작업 내용을 기록하고 C:\\Windows\\Minidump의 덤프 파일을 보존합니다.",
      "이벤트 뷰어에서 Windows 로그 > 시스템을 열어 BugCheck 1001, stornvme/storahci 관련 129 또는 153 이벤트를 확인합니다.",
      "PC 또는 저장 장치 제조업체의 공식 지원 페이지에서 BIOS/UEFI와 스토리지 컨트롤러 드라이버의 호환 업데이트를 확인합니다. 최근 드라이버 변경 직후 시작됐다면 장치 관리자에서 해당 드라이버를 이전 버전으로 롤백합니다.",
      "오버클럭이나 저장 장치 튜닝을 잠시 기본값으로 되돌린 뒤 재현 여부를 확인합니다. 문제 지속 시 덤프 파일을 분석해 지목된 드라이버를 특정하고, 확인되지 않은 드라이버를 무작정 삭제하지 않습니다."
    ],
    "manualSteps_en": [
      "If the blue screen recurs, record the time and activity and preserve the dump files in C:\\Windows\\Minidump.",
      "In Event Viewer, inspect Windows Logs > System for BugCheck 1001 and storage-related events such as 129 or 153 from stornvme or storahci.",
      "Check the PC or storage-device manufacturer's official support page for compatible BIOS/UEFI and storage-controller driver updates. If the issue began after a driver change, use Device Manager to roll back that driver.",
      "Temporarily return overclocking and storage tuning to default settings and test again. If the issue persists, analyze the dump to identify the implicated driver rather than removing drivers indiscriminately."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x133-dpc-watchdog-violation",
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-code-reference2"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "DPC_WATCHDOG_VIOLATION 0x133 해결",
      "0x133 블루스크린 스토리지 드라이버",
      "DPC watchdog violation Windows 11",
      "DPC watchdog violation Windows 10 dump analysis",
      "storahci 129 watchdog freeze"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-09T05:51:23.424Z",
    "updatedAt": "2026-12-09T05:51:23.424Z",
    "verifiedAt": "2026-12-09T05:51:23.424Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T21:31:06.754+09:00"
  },
  {
    "id": "gh-0x80070015-mxfpotsu-2",
    "category": "파일 시스템/저장소",
    "code": "0x80070015",
    "title": "Windows 10/11에서 드라이브 준비 안 됨 오류 0x80070015: 저장소 장치 응답 지연 진단",
    "title_en": "Windows 10/11 Drive Not Ready Error 0x80070015: Storage Device Response Delay Diagnosis",
    "symptoms": "외장 HDD/SSD, USB 메모리, SD 카드 또는 보조 디스크에 접근하거나 파일을 복사할 때 '장치가 준비되지 않았습니다' 메시지와 함께 작업이 실패합니다. 케이블/포트 전원 부족, 절전 복귀 지연, 디스크 초기화 지연, 파일 시스템 손상 또는 저장소 드라이버 문제로 발생할 수 있습니다.",
    "symptoms_en": "Accessing or copying files to an external HDD/SSD, USB flash drive, SD card, or secondary disk fails with a 'device is not ready' message. It can be caused by insufficient cable/port power, delayed wake from sleep, disk initialization delay, file system corruption, or storage driver issues.",
    "script": "Get-PhysicalDisk | Select-Object FriendlyName,MediaType,HealthStatus,OperationalStatus; Get-Disk | Select-Object Number,FriendlyName,OperationalStatus,HealthStatus,PartitionStyle; Get-Volume | Select-Object DriveLetter,FileSystem,HealthStatus,SizeRemaining",
    "manualSteps": [
      "문제가 발생한 드라이브를 안전하게 제거한 뒤 다른 USB 포트 또는 케이블로 다시 연결합니다.",
      "디스크 관리(diskmgmt.msc)에서 해당 디스크가 온라인이고 올바른 드라이브 문자를 가지는지 확인합니다.",
      "장치 관리자에서 저장소 컨트롤러와 디스크 드라이버를 최신 버전으로 업데이트합니다.",
      "관리자 PowerShell에서 chkdsk X: /scan 을 실행해 파일 시스템 오류를 비파괴적으로 검사합니다.",
      "절전/최대 절전 모드 복귀 후에도 반복되면 디스크의 S.M.A.R.T. 상태와 제조사 진단 도구를 확인합니다."
    ],
    "manualSteps_en": [
      "Safely remove the affected drive and reconnect it using a different USB port or cable.",
      "Open Disk Management (diskmgmt.msc) and verify the disk is online and has the correct drive letter.",
      "Update the storage controller and disk drivers to the latest version in Device Manager.",
      "Run chkdsk X: /scan in an elevated PowerShell window to non-destructively check the file system.",
      "If the issue repeats after sleep or hibernation, check the disk S.M.A.R.T. status and the manufacturer's diagnostic tool."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/windows-server/storage/disk-management/overview-of-disk-management"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070015",
      "장치가 준비되지 않았습니다",
      "드라이브 준비 안 됨",
      "Windows 11 저장소 오류",
      "external drive not ready",
      "storage device response delay"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-09T05:51:23.424Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-12-09T05:51:23.424Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T02:46:19.783+09:00"
  },
  {
    "id": "gh-0x8889000c-mxfppmz4-3",
    "category": "오디오/사운드",
    "code": "0x8889000C",
    "title": "Windows 10/11 WASAPI 오디오 버퍼 콜백 스레드 미등록 오류 (0x8889000C)",
    "title_en": "Windows 10/11 WASAPI Audio Buffer Callback Thread Not Registered Error (0x8889000C)",
    "symptoms": "특정 앱에서 WASAPI 스트림의 버퍼 이벤트 또는 콜백 처리를 위해 스레드 등록이 누락된 상태로 오디오 처리를 시도할 때 발생합니다. 증상으로는 해당 앱에서만 소리가 나지 않거나, 오디오 끊김, 앱 충돌, WASAPI 초기화 실패 메시지가 나타날 수 있습니다.",
    "symptoms_en": "This occurs when an application attempts audio processing through a WASAPI stream without registering the thread required for buffer event or callback handling. Symptoms may include no sound only in that app, audio stuttering, app crashes, or WASAPI initialization failure messages.",
    "script": "Get-Service Audiosrv, AudioEndpointBuilder | ForEach-Object { if ($_.Status -ne 'Running') { Start-Service $_.Name } }; Restart-Service Audiosrv -Force; Get-PnpDevice -Class AudioEndpoint | Where-Object { $_.Status -ne 'OK' } | Select-Object Name, Status, InstanceId",
    "manualSteps": [
      "설정 > 시스템 > 소리에서 기본 출력 장치와 볼륨이 올바르게 선택되었는지 확인합니다.",
      "장치 관리자에서 '오디오 입력 및 출력' 및 '사운드, 비디오 및 게임 컨트롤러' 장치의 상태와 드라이버 오류를 확인합니다.",
      "services.msc에서 Windows Audio와 Windows Audio Endpoint Builder 서비스가 실행 중인지 확인합니다.",
      "문제가 발생하는 앱을 관리자 권한으로 실행하고, 앱 내 WASAPI 배타 모드 또는 버퍼 설정을 기본값으로 변경합니다.",
      "관리자 권한 PowerShell에서 sfc /scannow 실행 후 DISM /Online /Cleanup-Image /RestoreHealth를 실행하여 시스템 파일을 점검합니다."
    ],
    "manualSteps_en": [
      "Check that the correct default output device and volume are selected in Settings > System > Sound.",
      "Open Device Manager and verify the status and drivers for Audio inputs and outputs and Sound, video and game controllers.",
      "In services.msc, confirm that Windows Audio and Windows Audio Endpoint Builder services are running.",
      "Run the affected app as administrator and reset its WASAPI exclusive mode or buffer settings to defaults.",
      "Run sfc /scannow, then DISM /Online /Cleanup-Image /RestoreHealth from an elevated PowerShell prompt to check system files."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/api/audioclient/nf-audioclient-iaudioclient-initialize"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x8889000C",
      "AUDCLNT_E_THREAD_NOT_REGISTERED",
      "WASAPI",
      "오디오 버퍼",
      "Windows 11 sound",
      "audio thread registration"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-09T05:51:23.424Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-12-09T05:51:23.424Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T02:46:19.783+09:00"
  },
  {
    "category": "보안/백신",
    "code": "0x80070652",
    "title": "Microsoft Defender 플랫폼 업데이트 설치 충돌 (0x80070652)",
    "title_en": "Microsoft Defender Platform Update Installation Conflict (0x80070652)",
    "symptoms": "Defender 플랫폼 업데이트 설치가 중단되거나 실패하고 0x80070652가 표시될 수 있습니다. 이 Windows Installer 오류는 다른 설치 작업이 진행 중일 때 발생할 수 있습니다.",
    "symptoms_en": "A Defender platform update may stop or fail with error 0x80070652. This Windows Installer error can occur when another installation is already in progress.",
    "script": "$ErrorActionPreference = 'Continue'\nGet-Process msiexec -ErrorAction SilentlyContinue | Select-Object Id, StartTime, ProcessName\nGet-Service WinDefend, wuauserv, bits -ErrorAction SilentlyContinue | Select-Object Name, Status, StartType\nWrite-Output 'Do not terminate an active installer. After pending installations finish and the PC is restarted, check for Defender updates in Windows Security.'",
    "manualSteps": [
      "Windows 업데이트나 다른 설치 프로그램이 진행 중인지 확인하고 완료될 때까지 기다립니다.",
      "설치가 진행 중이지 않은 것을 확인한 뒤 PC를 다시 시작합니다.",
      "Windows 보안 > 바이러스 및 위협 방지 > 보호 업데이트에서 업데이트를 다시 확인합니다.",
      "오류가 반복되면 Windows 업데이트에서 보류 중인 업데이트를 설치하고 다시 시작한 뒤 재시도합니다."
    ],
    "manualSteps_en": [
      "Check whether Windows Update or another installer is running, and let it finish.",
      "After confirming no installation is in progress, restart the PC.",
      "In Windows Security, open Virus & threat protection > Protection updates and check for updates again.",
      "If the error persists, install pending Windows updates, restart, and retry."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/msi/error-codes",
      "https://support.microsoft.com/en-us/windows/stay-protected-with-windows-security-2ae0363d-0ada-c064-8b56-6a39afb6a963"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-09T18:11:42.490+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1796807502500-0",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T21:31:06.754+09:00"
  },
  {
    "category": "오디오/사운드",
    "code": "0x8007001D",
    "title": "Windows 10/11 오디오 장치 드라이버 설치 중 잘못된 데이터 오류 (0x8007001D)",
    "title_en": "Invalid Data Error During Audio Device Driver Installation (0x8007001D)",
    "symptoms": "오디오 장치 드라이버를 설치하거나 업데이트할 때 설치가 실패하면서 “잘못된 데이터” 오류가 표시될 수 있습니다. 다운로드한 드라이버 패키지가 손상되었거나 장치에 맞지 않는 경우를 점검하고, 제조업체 제공 패키지로 다시 설치할 때 참고할 수 있는 오류 코드입니다.",
    "symptoms_en": "An audio-device driver installation or update may fail with an “Invalid data” message. This code can help investigate a damaged or incompatible downloaded driver package and retry installation with a package from the device manufacturer.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output 'Audio devices and current status:'\nGet-PnpDevice -Class Media -ErrorAction SilentlyContinue | Select-Object Status, FriendlyName, InstanceId\nWrite-Output 'Audio-related driver packages currently in the driver store:'\npnputil.exe /enum-drivers | Select-String -Pattern 'Published Name|Original Name|Provider Name|Class Name|Driver Version' -Context 0,1\nWrite-Output 'No drivers were removed or changed. Download a matching replacement from the PC or audio-device manufacturer before making changes.'\n",
    "manualSteps": [
      "장치 관리자에서 사운드, 비디오 및 게임 컨트롤러를 펼치고 문제가 있는 오디오 장치의 이름과 상태를 확인합니다.",
      "PC 또는 오디오 장치 제조업체의 지원 페이지에서 Windows 버전과 장치 모델에 맞는 최신 오디오 드라이버를 다운로드합니다.",
      "설정 > 앱에서 실패한 제조업체 드라이버 설치 프로그램이 남아 있다면 제거한 뒤 PC를 다시 시작합니다.",
      "다운로드한 설치 프로그램을 실행해 드라이버를 설치하고 다시 시작합니다. 문제가 계속되면 장치 관리자에서 해당 장치의 드라이버 업데이트를 시도합니다."
    ],
    "manualSteps_en": [
      "In Device Manager, expand Sound, video and game controllers and check the affected audio device’s name and status.",
      "Download the current audio driver for your Windows version and device model from the PC or audio-device manufacturer’s support page.",
      "If a failed manufacturer driver package appears under Settings > Apps, uninstall it and restart the PC.",
      "Run the downloaded installer and restart. If the issue remains, try updating the device driver through Device Manager."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/en-us/windows/fix-sound-or-audio-problems-in-windows-73025246-b61c-40fb-671a-2535c7cd56c8",
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/install/overview-of-the-driver-selection-process"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-09T18:12:37.806+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1796807557815-0",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T21:31:06.754+09:00"
  },
  {
    "category": "시스템/블루스크린",
    "code": "UNEXPECTED_STORE_EXCEPTION (0x00000154)",
    "title": "Windows 10/11 UNEXPECTED_STORE_EXCEPTION (0x00000154) 블루스크린 진단 및 복구",
    "title_en": "Diagnose and recover from the Windows 10/11 UNEXPECTED_STORE_EXCEPTION (0x00000154) blue screen",
    "symptoms": "작업 중 또는 절전 모드에서 깨어날 때 UNEXPECTED_STORE_EXCEPTION 중지 코드와 함께 PC가 갑자기 다시 시작될 수 있습니다. 저장 장치 오류, 파일 시스템 손상, 저장 장치 드라이버 문제 등이 원인일 수 있으며, 중지 코드만으로 원인이 확정되지는 않습니다.",
    "symptoms_en": "The PC may restart unexpectedly with the UNEXPECTED_STORE_EXCEPTION stop code during use or after waking from sleep. Storage-device faults, file-system corruption, or storage-driver problems can contribute; the stop code alone does not identify the cause.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Host 'Checking the Windows image and protected system files. These commands do not erase personal files.'\nDISM.exe /Online /Cleanup-Image /RestoreHealth\nif ($LASTEXITCODE -ne 0) { Write-Warning \"DISM returned exit code $LASTEXITCODE. Review the output before proceeding.\" }\nsfc.exe /scannow\nif ($LASTEXITCODE -ne 0) { Write-Warning \"SFC returned exit code $LASTEXITCODE. Review the output.\" }\nWrite-Host 'For an online scan of the Windows volume, run: chkdsk.exe C: /scan'\nWrite-Host 'Review storage-device health and back up important files if the blue screen recurs.'",
    "manualSteps": [
      "중요한 파일을 먼저 백업하고, 블루스크린 화면에 표시된 중지 코드와 발생 시점을 기록합니다.",
      "관리자 권한 터미널에서 DISM.exe /Online /Cleanup-Image /RestoreHealth를 실행한 다음 sfc.exe /scannow를 실행합니다.",
      "관리자 권한 터미널에서 chkdsk.exe C: /scan을 실행해 온라인 파일 시스템 검사를 수행합니다. 오류 수정에 재시작이 필요하다는 안내가 나오면 저장 후 안내에 따라 진행합니다.",
      "최근 설치한 저장 장치·칩셋 드라이버나 업데이트 직후 문제가 시작됐다면 장치 관리자 또는 Windows 업데이트에서 해당 드라이버를 업데이트하거나 이전 버전으로 되돌립니다.",
      "문제가 계속되면 제조업체의 저장 장치 진단 도구로 SSD/HDD 상태를 확인하고, 반복되는 블루스크린과 검사 결과를 바탕으로 하드웨어 지원을 요청합니다."
    ],
    "manualSteps_en": [
      "Back up important files, then note the stop code and when the blue screen occurs.",
      "In an elevated terminal, run DISM.exe /Online /Cleanup-Image /RestoreHealth, followed by sfc.exe /scannow.",
      "Run chkdsk.exe C: /scan in an elevated terminal for an online file-system scan. If it reports that a repair requires a restart, save your work and follow its prompt.",
      "If the issue began after a storage or chipset driver installation or update, update or roll back that driver in Device Manager or through Windows Update.",
      "If the blue screen persists, check the SSD/HDD with the device manufacturer's diagnostic utility and contact hardware support with the recurring stop code and scan results."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x154--unexpected-store-exception",
      "https://support.microsoft.com/en-us/windows/using-system-file-checker-in-windows-365e0031-36b1-6031-f804-8fd86e0ef4ca"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-09T18:13:31.219+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1796807611230-0",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T21:31:06.754+09:00"
  },
  {
    "id": "gh-0xc004f015-mxgmi1o9-1",
    "category": "정품인증",
    "code": "0xC004F015",
    "title": "Windows 정품 인증 오류 0xC004F015: 라이선스 파일 손상 또는 누락 진단",
    "title_en": "Windows Activation Error 0xC004F015: Diagnose Missing or Corrupted License Files",
    "symptoms": "정품 인증 또는 slmgr 작업 중 0xC004F015가 표시될 수 있습니다. 이 코드는 소프트웨어 라이선스 서비스가 필요한 라이선스 파일을 찾지 못했거나 해당 파일이 손상된 경우와 관련됩니다. 에디션이나 키 불일치만을 뜻하지는 않으므로 먼저 시스템 파일과 라이선스 서비스 상태를 확인합니다.",
    "symptoms_en": "Error 0xC004F015 may appear during activation or slmgr operations when the Software Licensing Service cannot find required licensing files or those files are corrupted. It does not necessarily indicate an edition or key mismatch, so check system files and licensing-service status first.",
    "script": "$ErrorActionPreference = 'Continue'\nGet-Service sppsvc | Select-Object Name, Status, StartType\nsfc.exe /scannow\nDISM.exe /Online /Cleanup-Image /ScanHealth\nGet-CimInstance SoftwareLicensingProduct | Where-Object { $_.PartialProductKey -and $_.ApplicationID -eq '55c92734-d682-4d71-983e-d6ec3f16059f' } | Select-Object Name, Description, LicenseStatus, PartialProductKey",
    "manualSteps": [
      "설정 > 시스템 > 정품 인증(Windows 10에서는 설정 > 업데이트 및 보안 > 정품 인증)에서 오류 코드와 설치된 에디션을 확인합니다.",
      "관리자 권한 터미널에서 제공된 스크립트를 실행해 SFC 검사, DISM 이미지 검사, Software Protection 서비스 상태를 확인합니다.",
      "SFC가 손상 파일을 복구하지 못하면 DISM.exe /Online /Cleanup-Image /RestoreHealth를 실행한 뒤 sfc /scannow를 다시 실행하고 재부팅합니다.",
      "재부팅 후 정품 인증 설정에서 다시 시도합니다. 계속 실패하면 조직 장치의 경우 관리자에게 문의하고, 개인 장치에서는 Microsoft 정품 인증 지원에 문의합니다."
    ],
    "manualSteps_en": [
      "Open Settings > System > Activation (Settings > Update & Security > Activation on Windows 10) and check the error code and installed edition.",
      "Run the supplied script in an elevated terminal to check system files, the Windows image, and Software Protection service status.",
      "If SFC cannot repair files, run DISM.exe /Online /Cleanup-Image /RestoreHealth, run sfc /scannow again, and restart.",
      "Retry activation after restarting. If it still fails, contact your organization's administrator for a managed device or Microsoft activation support for a personal device."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-server/get-started/activation-error-codes",
      "https://support.microsoft.com/en-us/windows/using-the-system-file-checker-tool-to-repair-missing-or-corrupted-system-files-79aa86cb-ca52-166a-92a3-966e85d4094e"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC004F015 정품 인증",
      "Windows 라이선스 파일 손상",
      "Software Protection Service activation error",
      "0xC004F015 Windows activation",
      "SFC DISM 정품 인증 복구"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-09T21:11:07.324Z",
    "updatedAt": "2026-12-09T21:11:07.324Z",
    "verifiedAt": "2026-12-09T21:11:07.324Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T21:31:06.754+09:00"
  },
  {
    "category": "파일 시스템/저장소",
    "code": "0x80070020",
    "title": "파일 사용 중 오류 0x80070020으로 디스크 검사 또는 파일 작업이 차단됨",
    "title_en": "File-in-use error 0x80070020 blocks disk checks or file operations",
    "symptoms": "파일이나 볼륨이 다른 프로세스에서 사용 중이라는 메시지와 함께 복사, 이동, 백업 또는 디스크 검사 작업이 실패할 수 있습니다. 오류는 공유 위반(Sharing violation)을 나타내며, 재부팅 후에도 특정 파일에서 반복되면 해당 파일을 점유한 앱이나 서비스가 원인일 수 있습니다.",
    "symptoms_en": "Copy, move, backup, or disk-check operations may fail with a message that a file or volume is in use by another process. The code indicates a sharing violation; if it recurs for a particular file after reboot, an application or service may be holding it open.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output 'Checking the system volume without making repairs...'\nchkdsk.exe $env:SystemDrive /scan\nWrite-Output 'This scan does not request offline repairs. Review the output before taking further action.'",
    "manualSteps": [
      "오류가 난 작업과 정확한 파일 또는 드라이브 문자를 기록하고, 해당 파일을 열어 둔 앱을 정상적으로 저장한 뒤 닫습니다.",
      "작업 관리자에서 관련 앱이 남아 있는지 확인합니다. 원인을 모르면 프로세스를 강제 종료하지 말고 PC를 재시작한 뒤 다시 시도합니다.",
      "관리자 권한 터미널에서 `chkdsk C: /scan`을 실행합니다. C: 대신 문제가 있는 볼륨 문자를 사용하며, 이 명령은 온라인 검사를 수행합니다.",
      "오류가 계속되면 Microsoft 안내에 따라 파일을 점유한 프로세스를 식별하고, 필요할 때만 해당 앱의 작업을 종료하거나 앱을 업데이트합니다."
    ],
    "manualSteps_en": [
      "Record the failed operation and the exact file or drive letter. Save and close applications that may have the file open.",
      "Check Task Manager for related applications. If the owner is unclear, do not force-terminate processes; restart the PC and retry.",
      "In an administrator terminal, run `chkdsk C: /scan`, substituting the affected volume letter for C:. This performs an online scan.",
      "If the error persists, use Microsoft's guidance to identify the process holding the file, and close its task or update the application only when appropriate."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/chkdsk"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-10T17:48:23.374+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1796892504474-0",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "lastLinkCheckAt": "2026-12-19T02:46:19.783+09:00"
  },
  {
    "id": "gh-0x8007274c-mxikuxiy-2",
    "category": "네트워크",
    "code": "0x8007274C",
    "title": "Windows 10/11 네트워크 연결에서 원격 호스트 응답 시간 초과 (0x8007274C) 진단",
    "title_en": "Diagnose Remote Host Connection Timeouts (0x8007274C) in Windows 10/11",
    "symptoms": "앱이나 서비스가 원격 서버에 연결할 때 연결 시간이 초과되거나 서버가 응답하지 않는 것처럼 보일 수 있습니다. 이 코드는 Windows 소켓의 연결 시간 초과(WSAETIMEDOUT)를 나타내며, 서버 가용성, 방화벽 또는 네트워크 경로 문제로 발생할 수 있습니다.",
    "symptoms_en": "An app or service may time out while connecting to a remote server, making the server appear unresponsive. This code corresponds to the Winsock connection timeout (WSAETIMEDOUT) and can result from server availability, firewall rules, or a network-path problem.",
    "script": "$ErrorActionPreference = 'Continue'\n$target = Read-Host 'Enter the remote host name or IP address'\n$port = Read-Host 'Enter the TCP port to test (for example, 443)'\nif ($target -and $port -match '^\\d{1,5}$' -and [int]$port -le 65535) {\n  Write-Host \"DNS resolution for $target\"\n  Resolve-DnsName -Name $target -ErrorAction Continue\n  Write-Host \"TCP connectivity to $target on port $port\"\n  Test-NetConnection -ComputerName $target -Port ([int]$port) -InformationLevel Detailed\n} else {\n  Write-Error 'Enter a host name or IP address and a valid TCP port (1-65535).'\n}",
    "manualSteps": [
      "같은 서버와 포트에 다른 기기나 네트워크에서도 연결되는지 확인해 서버 측 장애와 로컬 문제를 구분합니다.",
      "스크립트에서 해당 서비스의 호스트 이름과 실제 포트를 입력하고 DNS 확인 결과 및 TcpTestSucceeded 값을 확인합니다.",
      "TcpTestSucceeded가 False이면 VPN·프록시를 잠시 해제해 비교하고, 조직 방화벽이나 라우터에서 해당 목적지 포트가 차단되는지 관리자에게 확인합니다.",
      "Windows 보안의 방화벽 설정을 점검하되 방화벽을 끄지 말고, 필요한 앱에 대해서만 신뢰할 수 있는 허용 규칙을 사용합니다."
    ],
    "manualSteps_en": [
      "Try the same server and port from another device or network to distinguish a server-side outage from a local issue.",
      "Run the script with the service's host name and actual port; check the DNS results and the TcpTestSucceeded value.",
      "If TcpTestSucceeded is False, compare with VPN or proxy temporarily disconnected, and ask the network administrator whether the destination port is blocked by a firewall or router.",
      "Check Windows Security firewall settings without turning the firewall off; use a trusted allow rule only for the required app."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/winsock/windows-sockets-error-codes-2",
      "https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x8007274C 연결 시간 초과",
      "WSAETIMEDOUT Windows",
      "Test-NetConnection 포트 확인",
      "Windows remote host timeout",
      "TCP connectivity diagnostic"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-11T05:55:58.335Z",
    "updatedAt": "2026-12-11T05:55:58.335Z",
    "verifiedAt": "2026-12-11T05:55:58.335Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T21:31:06.754+09:00"
  },
  {
    "category": "보안/백신",
    "code": "0x800700AA",
    "title": "Microsoft Defender 오프라인 검사 요청 시 다른 프로세스 사용 중 오류 (0x800700AA)",
    "title_en": "Microsoft Defender Offline Scan Fails Because a Resource Is in Use (0x800700AA)",
    "symptoms": "Windows 보안에서 Microsoft Defender 오프라인 검사를 시작할 때 리소스가 사용 중이라는 메시지와 함께 0x800700AA가 나타날 수 있습니다. 검사 요청이 다른 보안 검사나 시스템 작업과 겹칠 때 재시작 후에도 반복될 수 있습니다.",
    "symptoms_en": "Starting a Microsoft Defender Offline scan in Windows Security may return 0x800700AA with a message that a resource is in use. The request can conflict with another security scan or system operation and may recur after a restart.",
    "script": "$ErrorActionPreference = 'Stop'\n$service = Get-Service -Name WinDefend\nif ($service.Status -ne 'Running') { Start-Service -Name WinDefend }\nStart-MpScan -ScanType CustomScan -ScanPath $env:SystemDrive\\\nGet-MpComputerStatus | Select-Object AntivirusEnabled, RealTimeProtectionEnabled, AntivirusSignatureLastUpdated",
    "manualSteps": [
      "열려 있는 다른 백신 검사나 보안 작업이 완료될 때까지 기다립니다.",
      "PC를 다시 시작하고 로그인한 뒤 Windows 보안을 엽니다.",
      "바이러스 및 위협 방지 > 검사 옵션 > Microsoft Defender 오프라인 검사를 선택합니다.",
      "검사 결과가 계속 실패하면 Windows 보안의 보호 업데이트에서 보안 인텔리전스를 업데이트한 뒤 다시 시도합니다."
    ],
    "manualSteps_en": [
      "Wait for any other antivirus scan or security operation to finish.",
      "Restart the PC, sign in, and open Windows Security.",
      "Go to Virus & threat protection > Scan options and select Microsoft Defender Offline scan.",
      "If it still fails, update security intelligence under Protection updates in Windows Security and try again."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-offline"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-topup)",
    "createdAt": "2026-12-10T18:44:23.406+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1796895863417-0",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T21:31:06.754+09:00"
  },
  {
    "id": "gh-0x80070057--e-invalidarg--mxhdq3ph-1",
    "category": "오디오/사운드",
    "code": "0x80070057 (E_INVALIDARG)",
    "title": "Windows 10/11 Bluetooth 오디오 연결에서 잘못된 매개 변수 오류 (0x80070057) 진단",
    "title_en": "Diagnose Invalid Parameter Error (0x80070057) in Windows 10/11 Bluetooth Audio Connections",
    "symptoms": "Bluetooth 헤드셋을 연결하거나 오디오 장치로 전환할 때 연결 또는 재생이 실패하고, 앱이나 장치 로그에 0x80070057이 표시될 수 있습니다. 이 HRESULT는 잘못된 매개 변수를 뜻하며, Bluetooth 장치 제거 후 재페어링과 오디오 장치 상태 확인으로 문제 범위를 좁힐 수 있습니다.",
    "symptoms_en": "Connecting a Bluetooth headset or switching to it as the audio output may fail, with 0x80070057 appearing in an app or device log. This HRESULT indicates an invalid parameter; removing and re-pairing the device and checking audio-device status can help isolate the issue.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Host 'Bluetooth audio-related devices:'\nGet-PnpDevice -Class Bluetooth,Media -PresentOnly | Where-Object { $_.FriendlyName -match 'Bluetooth|Headset|Headphone|Audio' } | Format-Table Status,Class,FriendlyName,InstanceId -AutoSize\nWrite-Host 'Bluetooth and audio service status:'\nGet-Service bthserv,Audiosrv,AudioEndpointBuilder | Format-Table Status,Name,StartType -AutoSize\nWrite-Host 'Recent relevant System events:'\nGet-WinEvent -FilterHashtable @{LogName='System'; StartTime=(Get-Date).AddDays(-2)} -ErrorAction SilentlyContinue | Where-Object { $_.Message -match '0x80070057|Bluetooth|BTH|audio' } | Select-Object -First 10 TimeCreated,Id,ProviderName,Message | Format-List",
    "manualSteps": [
      "설정 > Bluetooth 및 장치에서 문제가 있는 헤드셋을 제거한 뒤 Bluetooth를 껐다 켜고 다시 페어링합니다.",
      "설정 > 시스템 > 소리에서 헤드셋을 출력 장치로 선택하고, 볼륨이 음소거되지 않았는지 확인합니다.",
      "장치 관리자에서 Bluetooth 어댑터와 헤드셋 관련 장치의 상태를 확인합니다. 오류가 있으면 PC 제조업체가 제공하는 호환 드라이버를 설치합니다.",
      "services.msc를 열어 Bluetooth 지원 서비스, Windows Audio, Windows Audio Endpoint Builder가 실행 중인지 확인한 뒤 다시 연결을 시험합니다."
    ],
    "manualSteps_en": [
      "In Settings > Bluetooth & devices, remove the affected headset, toggle Bluetooth off and on, and pair it again.",
      "In Settings > System > Sound, select the headset as the output device and check that it is not muted.",
      "Check the Bluetooth adapter and headset-related devices in Device Manager. If a device shows an error, install a compatible driver from the PC manufacturer.",
      "Open services.msc and check that Bluetooth Support Service, Windows Audio, and Windows Audio Endpoint Builder are running; then test the connection again."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/en-us/windows/fix-bluetooth-problems-in-windows-723e092f-03fa-858b-5c80-131ec3fba75c",
      "https://learn.microsoft.com/en-us/windows/win32/seccrypto/common-hresult-values"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Bluetooth 오디오 0x80070057",
      "Windows 헤드셋 잘못된 매개 변수",
      "Bluetooth headset invalid parameter HRESULT",
      "Windows Bluetooth audio pairing error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-10T09:44:06.716Z",
    "updatedAt": "2026-12-10T09:44:06.716Z",
    "verifiedAt": "2026-12-10T09:44:06.716Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T21:31:06.754+09:00"
  },
  {
    "id": "gh-0x80240016--wu-e-install-not-allowed--mxhdt2pv-2",
    "category": "디스플레이/그래픽",
    "code": "0x80240016 (WU_E_INSTALL_NOT_ALLOWED)",
    "title": "Windows 10/11 디스플레이 드라이버 업데이트 오류 0x80240016: 다른 업데이트 작업 진행 중",
    "title_en": "Windows 10/11 Display Driver Update Error 0x80240016: Another Update Operation Is in Progress",
    "symptoms": "Windows Update에서 디스플레이 드라이버 업데이트가 0x80240016으로 실패하거나 설치 대기 상태에 머물 수 있습니다. 다른 업데이트 설치 또는 재시작이 진행 중인 상태에서 업데이트를 시작하면 발생할 수 있는 Windows Update 오류입니다.",
    "symptoms_en": "A display driver update through Windows Update may fail with 0x80240016 or remain pending. This Windows Update error can occur when another update installation or restart is already in progress.",
    "script": "# Non-destructive diagnostics: inspect update services, pending restart indicators, and recent Windows Update events.\n$services = Get-Service -Name wuauserv,bits,cryptsvc -ErrorAction SilentlyContinue | Select-Object Name,Status,StartType\n$pendingPaths = @('HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\WindowsUpdate\\Auto Update\\RebootRequired','HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Component Based Servicing\\RebootPending')\n$pending = foreach ($path in $pendingPaths) { [pscustomobject]@{ Path = $path; Exists = Test-Path $path } }\n$events = Get-WinEvent -FilterHashtable @{ LogName = 'Microsoft-Windows-WindowsUpdateClient/Operational'; StartTime = (Get-Date).AddDays(-7) } -ErrorAction SilentlyContinue | Where-Object { $_.Message -match '80240016|display|driver' } | Select-Object -First 10 TimeCreated,Id,LevelDisplayName,Message\n[pscustomobject]@{ Services = $services; PendingRestartIndicators = $pending; RecentRelevantEvents = $events } | Format-List",
    "manualSteps": [
      "설정 > Windows 업데이트에서 진행 중인 업데이트가 있는지 확인하고, 설치가 끝나면 PC를 다시 시작합니다.",
      "재부팅 후 Windows 업데이트를 다시 실행하고, 디스플레이 드라이버 업데이트가 계속 실패하는지 확인합니다.",
      "장치 관리자 > 디스플레이 어댑터에서 그래픽 장치를 선택하고 드라이버 업데이트를 시도하거나, PC 제조업체의 지원 페이지에서 해당 모델용 드라이버를 확인합니다.",
      "오류가 반복되면 Windows 업데이트 문제 해결사를 실행하고, 앞서 기록한 업데이트 이벤트 로그에서 실패 시각과 세부 정보를 확인합니다."
    ],
    "manualSteps_en": [
      "Open Settings > Windows Update, check whether an update is already in progress, and restart the PC after it finishes.",
      "Run Windows Update again after restarting and check whether the display driver update still fails.",
      "In Device Manager > Display adapters, try updating the graphics device driver, or check the PC manufacturer's support page for a model-specific driver.",
      "If the error recurs, run the Windows Update troubleshooter and review the update event log for details around the failure time."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-error-reference",
      "https://support.microsoft.com/en-us/windows/fix-windows-update-errors-188c2b0f-10a7-d72f-65b8-32d177eb136c"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "디스플레이 드라이버 업데이트 0x80240016",
      "Windows Update 설치 작업 진행 중 오류",
      "0x80240016 display driver update",
      "WU_E_INSTALL_NOT_ALLOWED Windows",
      "Windows 업데이트 재시작 대기 드라이버"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-10T09:44:06.716Z",
    "updatedAt": "2026-12-10T09:44:06.716Z",
    "verifiedAt": "2026-12-10T09:44:06.716Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T21:31:06.754+09:00"
  },
  {
    "id": "kb-store-0x803f8001",
    "category": "스토어/앱",
    "code": "0x803F8001",
    "title": "Microsoft Store 앱 라이선스 확인 실패 (0x803F8001)",
    "title_en": "Microsoft Store Check Your Account / Game Launch Error (0x803F8001)",
    "symptoms": "Minecraft, Xbox 앱 또는 스토어 앱 실행 시 '현재 계정에서 이 앱을 사용할 수 없습니다' 또는 0x803F8001 오류 코드가 출력됩니다.",
    "symptoms_en": "Minecraft, Xbox app, or Store apps fail to launch with 'Check your account' or error code 0x803F8001.",
    "manualSteps": [
      "Microsoft Store 및 Xbox 앱에서 로그아웃한 뒤 동일한 정품 구매 계정으로 재로그인합니다.",
      "설정 > 시간 및 언어에서 날짜 및 시간과 표준 시간대를 '자동으로 설정'으로 동기화합니다.",
      "Win + R을 누르고 'wsreset.exe'를 실행하여 스토어 캐시를 초기화합니다.",
      "설정 > 앱 > 설치된 앱 > '게임 서비스(Gaming Services)' 고급 옵션에서 '복구' 및 '초기화'를 실행합니다."
    ],
    "manualSteps_en": [
      "Sign out from Microsoft Store and Xbox App, then sign back in with correct account.",
      "Ensure Date & Time and Time Zone are synchronized automatically in Settings.",
      "Run 'wsreset.exe' to clear Microsoft Store cache.",
      "Reset 'Gaming Services' and 'Microsoft Store' in Settings > Apps."
    ],
    "script": "wsreset.exe; Get-AppxPackage *WindowsStore* | Reset-AppxPackage",
    "sourceUrls": [
      "https://support.xbox.com/en-US/help/errors/error-code-0x803F8001"
    ],
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x803F8001",
      "Microsoft Store",
      "스토어",
      "마인크래프트",
      "Xbox",
      "wsreset"
    ],
    "isLatest": true,
    "createdAt": "2026-09-03T07:45:54.488Z",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-19T21:31:06.754+09:00"
  },
  {
    "id": "gh-0x800706ba-mvuh9k8w",
    "category": "오디오/사운드",
    "code": "0x800706BA",
    "title": "Windows 오디오 서비스 응답 없음 및 RPC 서버를 사용할 수 없음 오류 (0x800706BA)",
    "title_en": "Windows Audio Service Unresponsive and RPC Server Unavailable Error (0x800706BA)",
    "symptoms": "Windows 10/11 누적 업데이트 진행 후 작업 표시줄의 음량 아이콘에 빨간색 'X' 표시가 나타나며 사운드가 재생되지 않습니다. Windows Audio 서비스(Audiosrv) 또는 AudioEndpointBuilder 서비스가 예기치 않게 중지되고, 서비스를 수동 시작하려고 할 때 'RPC 서버를 사용할 수 없습니다 (0x800706BA)' 오류 메시지가 발생합니다.",
    "symptoms_en": "After installing Windows 10/11 cumulative updates, a red 'X' appears on the taskbar volume icon and no sound is generated. The Windows Audio service (Audiosrv) or AudioEndpointBuilder service stops unexpectedly, throwing error 0x800706BA (The RPC server is unavailable) when attempting to start them manually.",
    "script": "Get-Service -Name Audiosrv, AudioEndpointBuilder, RpcSs | Set-Service -StartupType Automatic; Restart-Service -Name RpcSs -Force -ErrorAction SilentlyContinue; Restart-Service -Name AudioEndpointBuilder -Force -ErrorAction SilentlyContinue; Restart-Service -Name Audiosrv -Force; Write-Output 'Windows Audio services successfully re-configured and restarted.'",
    "manualSteps": [
      "Win + R 키를 누르고 'services.msc'를 입력하여 서비스 관리자를 엽니다.",
      "'Remote Procedure Call (RPC)', 'Windows Audio Endpoint Builder', 'Windows Audio' 서비스의 상태가 '실행 중'인지 확인합니다.",
      "각 서비스의 속성 창에서 시작 유형을 '자동'으로 변경하고, 중지 상태인 경우 '시작' 버튼을 누릅니다.",
      "설정 변경 후 PC를 다시 시작하여 오디오 출력이 정상화되었는지 확인합니다."
    ],
    "manualSteps_en": [
      "Press Win + R, type 'services.msc', and press Enter to open Services.",
      "Locate 'Remote Procedure Call (RPC)', 'Windows Audio Endpoint Builder', and 'Windows Audio' services.",
      "Open properties for each service, set Startup type to 'Automatic', and click 'Start' if stopped.",
      "Restart your PC after applying changes and verify if audio output is restored."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-server/certificates-and-public-key-infrastructure-pki/error-0x800706ba-certificate-enrollment",
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--1700-3999-"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Windows Audio Service",
      "0x800706BA",
      "RPC Server Unavailable sound",
      "오디오 서비스 응답 없음",
      "사운드 빨간색 X 오류"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-10-30T04:34:07.424Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-10-30T04:34:07.424Z",
    "verificationStatus": "verified",
    "hasBrokenLinks": false,
    "brokenLinks": [],
    "lastLinkCheckAt": "2026-12-19T03:30:46.520+09:00"
  },
  {
    "id": "gh-0x800706ba-mw8s8p1d",
    "category": "오디오/사운드",
    "code": "0x800706BA",
    "title": "Windows 10/11 오디오 서비스 'RPC 서버를 사용할 수 없습니다 (0x800706BA)' 오류 해결 방법",
    "title_en": "How to Fix Windows 10/11 Audio Service 'RPC Server is Unavailable (0x800706BA)' Error",
    "symptoms": "작업 표시줄 오디오 아이콘에 빨간색 X 표시가 나타나며 사운드가 출력되지 않습니다. 오디오 문제 해결사를 실행하거나 음량을 조절할 때 'RPC 서버를 사용할 수 없습니다 (0x800706BA)' 메시지가 출력되며 Windows Audio (Audiosrv) 서비스가 강제 종료되는 현상입니다.",
    "symptoms_en": "A red 'X' mark appears on the taskbar audio icon, preventing any sound playback. Running the Audio Troubleshooter or adjusting volume displays 'The RPC server is unavailable (0x800706BA)' and causes the Windows Audio (Audiosrv) service to terminate.",
    "script": "# Windows Audio RPC Dependent Services Recovery Script\n$audioServices = @('RpcSs', 'DcomLaunch', 'AudioEndpointBuilder', 'Audiosrv')\n\nforeach ($svcName in $audioServices) {\n    $svc = Get-Service -Name $svcName -ErrorAction SilentlyContinue\n    if ($svc) {\n        Set-Service -Name $svcName -StartupType Automatic\n        if ($svc.Status -ne 'Running') {\n            Start-Service -Name $svcName -ErrorAction SilentlyContinue\n            Write-Host \"Started service: $svcName\" -ForegroundColor Green\n        } else {\n            Write-Host \"Service $svcName is already running.\" -ForegroundColor Cyan\n        }\n    }\n}\n\n# Restart AudioEndpointBuilder and Audiosrv to re-establish RPC binding\nRestart-Service -Name AudioEndpointBuilder -Force -ErrorAction SilentlyContinue\nRestart-Service -Name Audiosrv -Force -ErrorAction SilentlyContinue\nWrite-Host 'Audio Services RPC bindings refreshed successfully.' -ForegroundColor Green",
    "manualSteps": [
      "Win + R 키를 누르고 'services.msc'를 입력하여 서비스 관리자를 열어줍니다.",
      "'Remote Procedure Call (RPC)', 'Windows Audio Endpoint Builder', 'Windows Audio' 서비스의 상태가 모두 '실행 중'인지 확인합니다.",
      "해당 서비스들의 시작 유형을 마우스 우클릭 -> 속성에서 [자동]으로 변경합니다.",
      "명령 프롬프트를 관리자 권한으로 실행하고 `netsh winsock reset` 명령을 입력하여 오디오 통신 소켓을 초기화합니다.",
      "PC를 다시 시작한 후 오디오 출력이 정상 작동하는지 확인합니다."
    ],
    "manualSteps_en": [
      "Press Win + R, type 'services.msc', and press Enter to open Services management.",
      "Verify that 'Remote Procedure Call (RPC)', 'Windows Audio Endpoint Builder', and 'Windows Audio' services are all showing 'Running' status.",
      "Right-click each service, select Properties, and set their Startup type to 'Automatic'.",
      "Open Command Prompt as Administrator and run `netsh winsock reset` to clear audio network sockets.",
      "Reboot your computer and confirm that audio playback is restored."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-server/certificates-and-public-key-infrastructure-pki/error-0x800706ba-certificate-enrollment"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "오디오 0x800706BA",
      "RPC 서버를 사용할 수 없습니다 오디오",
      "Audio RPC server unavailable 0x800706BA",
      "Windows Audio service 0x800706BA",
      "Audiosrv RPC error",
      "사운드 RPC 오류"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-11-09T04:50:09.216Z",
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "verifiedAt": "2026-11-09T04:50:09.216Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0xC00000E5 (STATUS_INTERNAL_ERROR)",
    "title": "Windows 10/11에서 장치 드라이버 설치 오류 0xC00000E5: 드라이버 서명 적용 상태 확인",
    "title_en": "Windows 10/11 device driver installation error 0xC00000E5: Check driver-signature enforcement status",
    "symptoms": "장치 드라이버를 설치하거나 로드할 때 0xC00000E5가 표시되고 장치가 작동하지 않을 수 있습니다. 이 상태 코드는 내부 오류를 뜻하며, 단독으로 특정 드라이버 문제를 확정하지는 않습니다. 아래 절차는 시스템 파일을 변경하지 않고 코드와 서명 적용 상태를 확인합니다.",
    "symptoms_en": "When installing or loading a device driver, Windows may report 0xC00000E5 and the device may not work. This status code indicates an internal error and does not, by itself, identify a specific driver fault. The steps below inspect the code and signature-enforcement status without modifying system files.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Host 'Recent System events mentioning 0xC00000E5:'\nGet-WinEvent -FilterHashtable @{ LogName = 'System'; StartTime = (Get-Date).AddDays(-7) } -MaxEvents 500 | Where-Object { $_.Message -match '0xC00000E5|C00000E5' } | Select-Object -First 10 TimeCreated, Id, ProviderName, LevelDisplayName, Message | Format-List\nWrite-Host 'Driver-signature enforcement status:'\nbcdedit /enum '{current}' | Select-String -Pattern 'testsigning|nointegritychecks'\nWrite-Host 'No system settings were changed.'",
    "manualSteps": [
      "시작 버튼을 마우스 오른쪽 버튼으로 클릭하고 장치 관리자를 엽니다. 문제가 있는 장치의 속성에서 장치 상태와 오류 메시지를 확인합니다.",
      "장치 관리자에서 해당 장치를 선택하고 드라이버 탭의 드라이버 업데이트를 실행합니다. 가능하면 Windows Update 또는 장치 제조업체의 공식 지원 페이지에서 제공하는 호환 드라이버를 사용합니다.",
      "관리자 권한 터미널에서 스크립트를 실행해 최근 시스템 이벤트와 현재 부팅 항목의 서명 적용 관련 설정을 확인합니다. 출력만 확인하며 설정은 변경하지 않습니다.",
      "문제가 계속되면 관리자 권한 터미널에서 `sfc /scannow`를 실행하고, 검사 결과에 따라 Windows를 다시 시작합니다. 이벤트 뷰어의 시스템 로그에서 관련 드라이버 공급자와 오류 시각도 확인합니다."
    ],
    "manualSteps_en": [
      "Right-click Start and open Device Manager. Open the affected device's Properties and review its device status and error message.",
      "Select the device in Device Manager and choose Update driver on the Driver tab. Use a compatible driver from Windows Update or the device manufacturer's official support site when available.",
      "Run the script in an elevated terminal to inspect recent System events and signature-enforcement-related settings for the current boot entry. Review the output; the script does not change settings.",
      "If the issue persists, run `sfc /scannow` in an elevated terminal and restart Windows if indicated by the results. Also check the System log in Event Viewer for the driver provider and time of the error."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/install/driver-signing"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-topup)",
    "createdAt": "2026-12-11T17:51:08.320+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1796979070220-0",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T21:31:06.754+09:00"
  },
  {
    "category": "파일 시스템/저장소",
    "code": "0x80070091",
    "title": "폴더가 비어 있지 않아 삭제할 수 없음 (0x80070091)",
    "title_en": "The directory is not empty (0x80070091)",
    "symptoms": "폴더를 삭제하거나 이름을 바꾸는 동안 “디렉터리가 비어 있지 않습니다”라는 메시지가 표시됩니다. 폴더 내용이 보이지 않거나 파일 시스템 메타데이터 문제가 원인일 수 있습니다.",
    "symptoms_en": "Deleting or renaming a folder displays “The directory is not empty.” The folder may appear empty, or file-system metadata may be involved.",
    "script": "$ErrorActionPreference = 'Stop'\n$target = Read-Host 'Enter the affected folder path'\nif (-not (Test-Path -LiteralPath $target -PathType Container)) { throw 'Folder not found.' }\n$drive = [System.IO.Path]::GetPathRoot((Resolve-Path -LiteralPath $target).Path).TrimEnd('\\')\nWrite-Host \"Affected volume: $drive\"\nWrite-Host 'Checking the volume without making repairs...'\nchkdsk $drive\nWrite-Host 'No files were deleted. Review CHKDSK output; back up data before any repair.'",
    "manualSteps": [
      "영향받은 드라이브의 중요한 파일을 다른 저장 장치에 백업합니다.",
      "관리자 권한 터미널에서 `chkdsk X:`를 실행하고 X를 해당 드라이브 문자로 바꿉니다. 이 검사는 수정 옵션 없이 상태를 확인합니다.",
      "오류가 보고되면 백업을 확인한 뒤 관리자 권한으로 `chkdsk X: /f`를 실행합니다. 시스템 드라이브라면 재부팅 시 검사 예약 여부를 묻는 메시지가 표시될 수 있습니다.",
      "검사가 끝난 후 폴더 삭제를 다시 시도하고 문제가 지속되면 드라이브 상태와 파일 시스템 오류를 추가로 확인합니다."
    ],
    "manualSteps_en": [
      "Back up important files from the affected drive to another storage device.",
      "In an administrator terminal, run `chkdsk X:` and replace X with the affected drive letter. This checks the volume without repair options.",
      "If errors are reported, confirm the backup and run `chkdsk X: /f` in an administrator terminal. For the system drive, Windows may offer to schedule the check at restart.",
      "After the check completes, try deleting the folder again; if the problem persists, investigate drive health and file-system errors."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/chkdsk"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-12T17:23:44.875+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797063826875-0",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T21:31:06.754+09:00"
  },
  {
    "id": "gh-0x0000003b--system-service-exception--mxjmsn36-1",
    "category": "시스템/블루스크린",
    "code": "0x0000003B (SYSTEM_SERVICE_EXCEPTION)",
    "title": "Windows 10/11 SYSTEM_SERVICE_EXCEPTION (0x0000003B): 시스템 서비스 예외 블루스크린 진단",
    "title_en": "Windows 10/11 SYSTEM_SERVICE_EXCEPTION (0x0000003B): Diagnose a System Service Exception BSOD",
    "symptoms": "SYSTEM_SERVICE_EXCEPTION 버그 검사 값 0x0000003B로 재부팅되며, 덤프에서 시스템 서비스 실행 중 발생한 예외가 보고될 수 있습니다. 결함 있는 드라이버, 손상된 시스템 메모리 또는 시스템 파일이 원인일 수 있으나, 정지 코드만으로 원인을 단정할 수는 없습니다.",
    "symptoms_en": "Windows restarts with bug check 0x0000003B, and the dump may report an exception raised while a system service was executing. A faulty driver, corrupted system memory, or damaged system files can contribute; the stop code alone does not identify the cause.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output 'Recent system bug-check events:'\nGet-WinEvent -FilterHashtable @{ LogName = 'System'; Id = 1001; StartTime = (Get-Date).AddDays(-14) } -ErrorAction SilentlyContinue | Select-Object -First 10 TimeCreated, ProviderName, Message | Format-List\nWrite-Output 'Checking and repairing Windows component files (DISM, then SFC)...'\nDISM.exe /Online /Cleanup-Image /RestoreHealth\nsfc.exe /scannow\nWrite-Output 'Recent minidump files:'\nGet-ChildItem -Path \"$env:SystemRoot\\Minidump\" -Filter '*.dmp' -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 5 FullName, LastWriteTime",
    "manualSteps": [
      "관리자 권한 터미널에서 스크립트를 실행하고, DISM 및 SFC가 완료될 때까지 기다립니다.",
      "시스템 이벤트 로그에서 버그 검사 이벤트 1001의 시간과 덤프 파일 경로를 확인합니다.",
      "문제 직전 설치되거나 업데이트된 드라이버를 확인하고, PC 또는 장치 제조업체의 지원 페이지에서 해당 모델용 안정 버전으로 업데이트하거나 롤백합니다.",
      "오류가 반복되면 최근 추가한 하드웨어를 분리해 재현 여부를 확인하고, 덤프 분석을 위해 파일과 이벤트 정보를 보관합니다."
    ],
    "manualSteps_en": [
      "Run the script in an elevated terminal and allow DISM and SFC to finish.",
      "Check System event 1001 for the bug-check time and the path to the dump file.",
      "Identify drivers installed or updated shortly before the crashes; update or roll back using a stable version for your PC or device model from its manufacturer's support site.",
      "If the crash recurs, disconnect recently added hardware to test whether the issue reproduces, and keep the dump and event details for analysis."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x3b--system-service-exception"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "SYSTEM_SERVICE_EXCEPTION 0x3B",
      "0x0000003B 블루스크린",
      "Windows 버그 검사 덤프 분석",
      "system service exception driver troubleshooting",
      "DISM SFC 블루스크린 복구"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-11T23:38:47.337Z",
    "updatedAt": "2026-12-11T23:38:47.337Z",
    "verifiedAt": "2026-12-11T23:38:47.337Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T21:31:06.754+09:00"
  },
  {
    "category": "네트워크",
    "code": "0x80070035",
    "title": "Windows 11에서 네트워크 경로를 찾을 수 없음 (0x80070035)",
    "title_en": "Windows 11 Network Path Not Found (0x80070035)",
    "symptoms": "파일 탐색기에서 공유 폴더나 NAS에 접속할 때 “네트워크 경로를 찾을 수 없습니다”라는 메시지가 표시됩니다. IP 주소로는 연결되지만 컴퓨터 이름으로는 연결되지 않거나, Windows 11 업데이트 후 기존 네트워크 공유에 접근할 수 없는 경우가 있습니다. 장치가 같은 네트워크에 있는지, 공유 및 검색 설정과 이름 확인이 정상인지 확인해야 합니다.",
    "symptoms_en": "File Explorer displays “The network path was not found” when you access a shared folder or NAS. The device may be reachable by IP address but not by computer name, or an existing network share may stop working after a Windows 11 update. Check that devices are on the same network and that sharing, discovery, and name resolution are working.",
    "script": "Get-NetConnectionProfile; Get-Service LanmanWorkstation,FDResPub,FDPhost | Select-Object Name,Status,StartType; Test-NetConnection -ComputerName <server-name> -Port 445",
    "manualSteps": [
      "공유 폴더를 제공하는 PC나 NAS가 켜져 있고 같은 네트워크에 연결되어 있는지 확인합니다.",
      "설정에서 네트워크 프로필을 ‘개인 네트워크’로 변경한 뒤, 고급 네트워크 설정의 고급 공유 설정에서 네트워크 검색과 파일 및 프린터 공유를 켭니다.",
      "파일 탐색기 주소창에 \\\\서버이름\\공유이름 대신 \\\\서버IP주소\\공유이름을 입력해 이름 확인 문제인지 확인합니다.",
      "Windows 방화벽에서 파일 및 프린터 공유가 허용되어 있는지 확인합니다. 공용 네트워크에서 방화벽을 끄지는 마세요.",
      "NAS의 SMB 설정과 Windows 자격 증명 관리자에 저장된 계정 정보를 확인하고, 변경 후 다시 연결합니다."
    ],
    "manualSteps_en": [
      "Make sure the PC or NAS hosting the share is powered on and connected to the same network.",
      "Set the network profile to Private, then turn on Network discovery and File and printer sharing under Advanced sharing settings.",
      "Try \\\\server-IP-address\\share-name instead of \\\\server-name\\share-name to check for a name-resolution problem.",
      "Check that File and Printer Sharing is allowed through Windows Firewall. Do not disable the firewall on a public network.",
      "Check the NAS SMB settings and any saved credentials in Credential Manager, then reconnect."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/cannot-access-shared-folder-file-explorer"
    ],
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "isLatest": true,
    "source": "AI Auto-Search",
    "id": "ai-cron-1797063847038-0",
    "createdAt": "2026-12-11T18:18:23.091+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T21:31:06.754+09:00"
  },
  {
    "id": "gh-0xc004e003-mxkjajub-1",
    "category": "정품인증",
    "code": "0xC004E003",
    "title": "Windows 정품 인증 오류 0xC004E003: 라이선스 평가 서비스가 제품 키를 거부함",
    "title_en": "Windows Activation Error 0xC004E003: License Evaluation Service Rejects the Product Key",
    "symptoms": "정품 인증 중 제품 키를 확인할 수 없다는 메시지와 함께 0xC004E003이 표시될 수 있습니다. 라이선스 평가 구성 요소가 키 또는 설치된 Windows 에디션의 사용 조건을 승인하지 못할 때 발생할 수 있습니다. 키와 에디션을 확인하고, 오류가 계속되면 Microsoft 지원에 문의하세요.",
    "symptoms_en": "Activation may show error 0xC004E003 with a message that the product key cannot be validated. It can occur when the licensing evaluation component does not accept the key or the installed Windows edition's license terms. Check the key and edition; contact Microsoft Support if the error persists.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output 'Windows edition and activation status:'\ndism.exe /Online /Get-CurrentEdition\ncscript.exe //Nologo \"$env:windir\\System32\\slmgr.vbs\" /dlv\nWrite-Output 'Licensing service status:'\nGet-Service sppsvc | Select-Object Name, Status, StartType\nWrite-Output 'No settings are changed by this diagnostic.'",
    "manualSteps": [
      "설정 > 시스템 > 정품 인증(Windows 10에서는 설정 > 업데이트 및 보안 > 정품 인증)에서 설치된 에디션과 활성화 상태를 확인합니다.",
      "실행 중인 에디션에 맞는 정품 제품 키인지 확인합니다. 제품 키를 공개 채팅이나 웹사이트에 입력하지 마세요.",
      "인터넷 연결을 확인한 뒤 정품 인증 문제 해결사를 실행합니다. 표시되지 않으면 에디션 및 계정 권한을 확인합니다.",
      "오류가 계속되면 제품 키 증빙과 오류 코드를 준비해 Microsoft 지원 또는 판매처에 문의합니다."
    ],
    "manualSteps_en": [
      "Open Settings > System > Activation (in Windows 10, Settings > Update & Security > Activation) and check the installed edition and activation status.",
      "Verify that the genuine product key matches the installed edition. Do not post the key in public chats or websites.",
      "Check the internet connection and run the Activation troubleshooter. If it is unavailable, verify the edition and account permissions.",
      "If the error persists, contact Microsoft Support or the seller with proof of purchase and the error code."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/licensing-and-activation/troubleshoot-activation-error-codes",
      "https://learn.microsoft.com/en-us/windows-server/get-started/activation-slmgr-vbs-options"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC004E003 정품 인증",
      "라이선스 평가 서비스 오류",
      "Windows 제품 키 확인 실패",
      "0xC004E003 activation",
      "Windows license evaluation error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-12T14:52:24.646Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-12-12T14:52:24.646Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T08:55:34.236+09:00"
  },
  {
    "id": "gh-0xc004f009-mxkjajuc-2",
    "category": "정품인증",
    "code": "0xC004F009",
    "title": "Windows 정품 인증 오류 0xC004F009: 유예 기간 만료 후 라이선스 복구",
    "title_en": "Windows Activation Error 0xC004F009: Recovering a License After the Grace Period Expires",
    "symptoms": "Windows의 정품 인증 유예 기간이 끝난 뒤 0xC004F009가 표시될 수 있습니다. 조직에서 관리하는 볼륨 라이선스 장치라면 조직의 활성화 정책이나 관리 서버에 다시 연결해야 할 수 있고, 개인용 장치라면 올바른 제품 키 또는 디지털 라이선스를 확인해야 합니다.",
    "symptoms_en": "Error 0xC004F009 can appear after Windows activation's grace period has expired. A volume-licensed device managed by an organization may need to reconnect to its activation policy or management server; a personal device should have its correct product key or digital license checked.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output 'Edition and detailed licensing status:'\ndism.exe /Online /Get-CurrentEdition\ncscript.exe //Nologo \"$env:windir\\System32\\slmgr.vbs\" /dlv\nWrite-Output 'Activation-related service status:'\nGet-Service sppsvc | Select-Object Name, Status, StartType\nWrite-Output 'This diagnostic does not install a key or change activation settings.'",
    "manualSteps": [
      "설정의 정품 인증 페이지에서 Windows 에디션, 활성화 상태, 표시된 오류 코드를 확인합니다.",
      "회사 또는 학교 장치라면 조직 네트워크나 VPN에 연결하고, IT 관리자에게 볼륨 라이선스 상태를 확인해 달라고 요청합니다.",
      "개인 장치라면 설치된 에디션에 맞는 정품 키를 확인하거나, 디지털 라이선스에 연결된 Microsoft 계정으로 로그인합니다.",
      "정품 인증 문제 해결사를 실행합니다. 해결되지 않으면 구매 증빙과 진단 결과를 준비해 Microsoft 지원에 문의합니다."
    ],
    "manualSteps_en": [
      "On the Activation settings page, check the Windows edition, activation status, and displayed error code.",
      "For a work or school device, connect to the organization network or VPN and ask IT to check the volume-licensing status.",
      "For a personal device, verify a genuine key for the installed edition or sign in with the Microsoft account associated with its digital license.",
      "Run the Activation troubleshooter. If unresolved, contact Microsoft Support with proof of purchase and diagnostic results."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/licensing-and-activation/troubleshoot-activation-error-codes",
      "https://learn.microsoft.com/en-us/windows-server/get-started/activation-slmgr-vbs-options"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC004F009 정품 인증",
      "정품 인증 유예 기간 만료",
      "볼륨 라이선스 활성화 오류",
      "0xC004F009 activation",
      "Windows activation grace period expired"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-12T14:52:24.646Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-12-12T14:52:24.646Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T08:55:34.236+09:00"
  },
  {
    "id": "gh-0x80071771-mxkjc2pv-3",
    "category": "파일 시스템/저장소",
    "code": "0x80071771",
    "title": "Windows 10/11에서 암호화된 파일을 열 수 없음 (0x80071771): EFS 복구 키와 인증서 확인",
    "title_en": "Cannot Open an Encrypted File in Windows 10/11 (0x80071771): Check the EFS Recovery Key and Certificate",
    "symptoms": "파일을 열거나 복사할 때 “지정된 파일을 해독할 수 없습니다”라는 메시지와 함께 0x80071771이 표시될 수 있습니다. 이 오류는 EFS로 암호화된 파일을 현재 사용자에게 해당하는 인증서와 개인 키 없이 열려고 할 때 발생할 수 있으며, Windows를 다시 설치하거나 사용자 프로필을 바꾸거나 파일을 다른 PC로 옮긴 뒤 나타나기도 합니다. 아래 스크립트는 파일의 EFS 암호화 상태와 현재 사용자의 인증서 목록을 조회할 뿐, 파일을 변경하거나 암호화를 해제하지 않습니다.",
    "symptoms_en": "Opening or copying a file may fail with “The specified file could not be decrypted” and error 0x80071771. This can occur when an EFS-encrypted file is accessed without the certificate and private key associated with the user who encrypted it, including after reinstalling Windows, changing profiles, or moving the file to another PC. The script below only checks the file's EFS status and the current user's certificate store; it does not modify or decrypt files.",
    "script": "$Path = Read-Host 'Enter the full path to the affected file'; if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) { Write-Error 'File not found'; return }; $Item = Get-Item -LiteralPath $Path -Force; [pscustomobject]@{ Path = $Item.FullName; Encrypted = [bool]($Item.Attributes -band [IO.FileAttributes]::Encrypted); EfsCertificates = (Get-ChildItem Cert:\\CurrentUser\\My -ErrorAction SilentlyContinue | Where-Object { $_.EnhancedKeyUsageList.ObjectId.Value -contains '1.3.6.1.4.1.311.10.3.4' } | Select-Object Subject, Thumbprint, HasPrivateKey) } | Format-List",
    "manualSteps": [
      "관리자 권한이 아닌 원래 파일을 암호화한 사용자 계정으로 로그인한 뒤, 파일의 속성 > 고급에서 ‘데이터 보호를 위해 내용을 암호화’가 선택되어 있는지 확인합니다.",
      "암호화에 사용한 계정의 EFS 인증서와 개인 키를 백업해 둔 PFX 파일이 있으면, 인증서 가져오기 마법사에서 현재 사용자 저장소로 가져옵니다. 개인 키가 포함되지 않은 인증서만으로는 파일을 복구할 수 없습니다.",
      "조직 PC라면 도메인 관리자에게 EFS 데이터 복구 에이전트의 복구 인증서 사용 가능 여부를 확인합니다. 개인 PC라면 이전 Windows 설치의 사용자 프로필이나 백업에서 해당 EFS 인증서와 개인 키를 찾습니다.",
      "키를 가져온 뒤 파일을 다시 열어 확인합니다. 복구가 확인되기 전에는 암호화된 원본을 삭제하거나 덮어쓰지 마세요."
    ],
    "manualSteps_en": [
      "Sign in with the original user account that encrypted the file, then check the file's Properties > Advanced to confirm whether “Encrypt contents to secure data” is enabled.",
      "If you have a PFX backup containing the EFS certificate and private key, import it into the Current User certificate store using the Certificate Import Wizard. A certificate without its private key cannot decrypt the file.",
      "On a domain-managed PC, ask the administrator whether an EFS Data Recovery Agent certificate is available. On a personal PC, look in the previous Windows profile or backups for the EFS certificate and private key.",
      "After importing the key, try opening the file again. Do not delete or overwrite the encrypted original until recovery is confirmed."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--6000-8199-",
      "https://learn.microsoft.com/en-us/windows/security/information-protection/bitlocker/bitlocker-recovery-guide-plan"
    ],
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80071771 파일 복호화 오류",
      "EFS 인증서 개인 키 복구",
      "Windows EFS encrypted file recovery",
      "0x80071771 decrypt specified file",
      "EFS PFX 인증서 가져오기"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-12T14:52:24.646Z",
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "verifiedAt": "2026-12-12T14:52:24.646Z",
    "verificationStatus": "verified",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T08:55:34.236+09:00"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0xC1900101",
    "title": "Windows 10/11 기능 업데이트 오류 0xC1900101: 드라이버 호환성 문제",
    "title_en": "Windows 10/11 feature update error 0xC1900101: driver compatibility issue",
    "symptoms": "Windows 기능 업데이트가 설치 도중 실패하거나 이전 버전으로 되돌아가며 0xC1900101이 표시될 수 있습니다. 이 오류 계열은 드라이버 문제와 관련될 수 있으며, 설치 로그에서 실패한 장치나 드라이버를 확인해야 합니다.",
    "symptoms_en": "A Windows feature update may fail during installation or roll back to the previous version with 0xC1900101. This error family can be associated with driver problems; installation logs can help identify the failing device or driver.",
    "script": "$ErrorActionPreference = 'Continue'\n# 비파괴 진단: 설치 로그가 있는 경우 최근 드라이버 관련 오류를 검색합니다.\n$logPaths = @('C:\\$WINDOWS.~BT\\Sources\\Panther\\setuperr.log','C:\\$WINDOWS.~BT\\Sources\\Rollback\\setuperr.log')\nforeach ($path in $logPaths) {\n  if (Test-Path -LiteralPath $path) {\n    Write-Output \"--- $path ---\"\n    Select-String -LiteralPath $path -Pattern '0xC1900101|driver|드라이버' -SimpleMatch:$false | Select-Object -Last 30\n  }\n}",
    "manualSteps": [
      "업데이트를 다시 시도하기 전에 중요한 파일을 백업하고, PC 제조업체의 지원 페이지에서 BIOS/펌웨어 및 Windows 10/11용 드라이버 업데이트를 확인합니다.",
      "장치 관리자를 열어 경고 표시가 있는 장치와 오래되었거나 문제가 있는 드라이버를 확인하고, 필요한 경우 제조업체 제공 드라이버로 업데이트합니다.",
      "프린터, 도킹 스테이션, 외장 드라이브 등 업데이트에 필요하지 않은 외부 장치를 분리한 뒤 기능 업데이트를 다시 실행합니다.",
      "실패가 반복되면 C:\\$WINDOWS.~BT\\Sources\\Panther\\setuperr.log 또는 Rollback 폴더의 로그에서 실패한 드라이버를 확인하고, 해당 장치의 제조업체 지원 절차를 따릅니다."
    ],
    "manualSteps_en": [
      "Back up important files before retrying, then check the PC manufacturer's support page for BIOS/firmware and Windows 10/11 driver updates.",
      "Open Device Manager and check for devices with warning icons or outdated/problematic drivers; update them using the manufacturer's driver when appropriate.",
      "Disconnect nonessential external devices, such as printers, docks, and external drives, and retry the feature update.",
      "If the update fails again, inspect setuperr.log in C:\\$WINDOWS.~BT\\Sources\\Panther or the Rollback folder to identify the failing driver, then follow the device manufacturer's support guidance."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/upgrade/resolution-procedures",
      "https://support.microsoft.com/en-us/windows/troubleshoot-problems-updating-windows-188c2b0f-10a7-d72f-65b8-32d177eb136c"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-topup)",
    "createdAt": "2026-12-12T17:46:31.345+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797065192646-0",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "updatedAt": "2026-12-13T08:34:22.658Z",
    "lastLinkCheckAt": "2026-12-20T08:55:34.236+09:00"
  },
  {
    "category": "스토어/앱",
    "code": "0x80073D19",
    "title": "Microsoft Store 앱 설치 중 사용자 로그오프 상태 오류 0x80073D19 해결 방법",
    "title_en": "Fix Microsoft Store app installation error 0x80073D19 caused by a user logoff state",
    "symptoms": "Microsoft Store에서 앱을 설치하거나 업데이트할 때 0x80073D19가 표시될 수 있습니다. 이 오류는 패키지 배포 작업이 진행되는 동안 사용자가 로그오프된 상태여서 실패했음을 나타냅니다.",
    "symptoms_en": "Microsoft Store may show 0x80073D19 while installing or updating an app. The error indicates that package deployment failed because the user was logged off during the operation.",
    "script": "$ErrorActionPreference = 'Stop'\n# Non-destructive: restart the Store installation service if present, then open Store while the user remains signed in.\n$service = Get-Service -Name InstallService -ErrorAction SilentlyContinue\nif ($service -and $service.Status -ne 'Running') {\n    Start-Service -Name InstallService\n}\nStart-Process 'ms-windows-store:'",
    "manualSteps": [
      "설치 또는 업데이트가 진행되는 동안 현재 Windows 계정에서 로그오프하지 말고 로그인 상태를 유지합니다.",
      "Microsoft Store를 닫았다가 다시 열고, 프로필 아이콘에서 올바른 계정으로 로그인되어 있는지 확인합니다.",
      "라이브러리에서 앱 업데이트를 다시 시도하거나 해당 앱 페이지에서 설치를 다시 선택합니다.",
      "계속 실패하면 Windows를 다시 시작한 뒤 로그인된 상태에서 Store 작업을 재시도합니다."
    ],
    "manualSteps_en": [
      "Stay signed in to the current Windows account while the installation or update is running; do not sign out.",
      "Close and reopen Microsoft Store, then confirm the correct account is signed in from the profile menu.",
      "Retry the update from Library or select Install again on the app's Store page.",
      "If it still fails, restart Windows and retry the Store operation while signed in."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-topup)",
    "createdAt": "2026-12-12T17:47:18.545+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797065240346-0",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T08:55:34.236+09:00"
  },
  {
    "category": "성능/프리징",
    "code": "0x0000009E (USER_MODE_HEALTH_MONITOR)",
    "title": "Windows 10/11 USER_MODE_HEALTH_MONITOR(0x9E) 블루스크린 및 응답 정지 진단",
    "title_en": "Diagnose USER_MODE_HEALTH_MONITOR (0x9E) blue screens and system hangs on Windows 10/11",
    "symptoms": "시스템 응답을 감시하는 사용자 모드 구성 요소가 제한 시간 안에 응답하지 못하면 0x9E 블루스크린이 발생할 수 있습니다. 특정 앱이나 서비스가 멈춘 뒤 시스템 전체가 응답하지 않거나 재부팅되는 경우 관련 덤프와 이벤트 기록을 확인합니다.",
    "symptoms_en": "A 0x9E bug check can occur when a user-mode component monitored for system responsiveness fails to respond within the allowed interval. If the system hangs or restarts after an app or service stops responding, inspect the related dump and event records.",
    "script": "$ErrorActionPreference = 'Continue'\n$since = (Get-Date).AddDays(-7)\nWrite-Output 'Recent bug-check and unexpected-shutdown events:'\nGet-WinEvent -FilterHashtable @{ LogName = 'System'; Id = 1001, 41; StartTime = $since } -MaxEvents 30 | Select-Object TimeCreated, Id, ProviderName, Message | Format-List\nWrite-Output 'Recent application hangs:'\nGet-WinEvent -FilterHashtable @{ LogName = 'Application'; Id = 1002; StartTime = $since } -MaxEvents 20 | Select-Object TimeCreated, Id, ProviderName, Message | Format-List\nWrite-Output 'Existing crash dump files:'\nGet-ChildItem -LiteralPath \"$env:SystemRoot\\Minidump\" -Filter '*.dmp' -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 10 FullName, LastWriteTime, Length\nWrite-Output 'This diagnostic script makes no system changes.'",
    "manualSteps": [
      "관리자 권한 PowerShell에서 제공된 스크립트를 실행하고 블루스크린 시각과 이벤트 1001의 버그 검사 코드 및 매개 변수를 비교합니다.",
      "이벤트 뷰어(eventvwr.msc)에서 Windows 로그 > 시스템을 열어 같은 시각의 오류와 경고를 확인하고, 애플리케이션 로그의 이벤트 1002에서 응답 중지 앱을 확인합니다.",
      "Windows 보안 업데이트와 해당 앱의 업데이트를 설치합니다. 문제가 특정 앱에서 시작됐다면 앱을 업데이트하거나 제거한 뒤 재현 여부를 확인합니다.",
      "문제가 계속되면 덤프 파일을 보존하고, Microsoft 안내에 따라 메모리 덤프 설정과 분석을 확인합니다."
    ],
    "manualSteps_en": [
      "Run the supplied script in an elevated PowerShell window and compare the crash time with the bug-check code and parameters in event 1001.",
      "In Event Viewer (eventvwr.msc), inspect Windows Logs > System for errors and warnings at the same time, and check Application event 1002 for the unresponsive app.",
      "Install Windows security updates and updates for the affected app. If the issue began with one app, update or uninstall it and check whether the hang returns.",
      "If the issue persists, preserve the dump files and follow Microsoft's guidance for configuring and analyzing memory dumps."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x9e--user-mode-health-monitor"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T08:55:34.236+09:00",
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-13T17:30:27.580+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797150627593-0"
  },
  {
    "category": "성능/프리징",
    "code": "0x800705B4 (ERROR_TIMEOUT)",
    "title": "Windows 10/11에서 시간 초과 오류 0x800705B4로 멈춘 작업과 응답 지연 진단",
    "title_en": "Diagnose stalled tasks and sluggish responses caused by timeout error 0x800705B4 on Windows 10/11",
    "symptoms": "작업이 완료되지 않고 응답 없음 상태가 되거나, Windows Update 또는 장치 작업이 시간 초과될 수 있습니다. 이 코드는 시간 초과를 뜻하며 원인 자체를 특정하지는 않습니다.",
    "symptoms_en": "Tasks may remain incomplete or show Not responding, and Windows Update or device operations may time out. This code indicates a timeout but does not identify its underlying cause.",
    "script": "# Read-only diagnostics; does not change system settings.\n$since = (Get-Date).AddDays(-2)\nGet-WinEvent -FilterHashtable @{LogName='System'; StartTime=$since; Level=2,3} -MaxEvents 40 -ErrorAction SilentlyContinue | Select-Object TimeCreated, ProviderName, Id, LevelDisplayName, Message | Format-List\nGet-PSDrive -PSProvider FileSystem | Select-Object Name, @{Name='FreeGB';Expression={[math]::Round($_.Free/1GB,2)}}, @{Name='UsedGB';Expression={[math]::Round($_.Used/1GB,2)}}\nGet-Process | Sort-Object CPU -Descending | Select-Object -First 10 Name, Id, CPU, @{Name='WorkingSetMB';Expression={[math]::Round($_.WorkingSet64/1MB,1)}}",
    "manualSteps": [
      "오류가 발생한 작업과 발생 시각을 기록하고, 작업 관리자에서 CPU·메모리·디스크 사용량이 지속적으로 포화되는지 확인합니다.",
      "이벤트 뷰어(eventvwr.msc)에서 Windows 로그 > 시스템 및 응용 프로그램을 열어 같은 시각의 경고·오류와 관련 프로세스를 확인합니다.",
      "PowerShell에서 제공된 읽기 전용 진단 스크립트를 실행해 최근 시스템 이벤트, 저장 공간, 메모리 사용 상위 프로세스를 살펴봅니다.",
      "Windows와 관련 드라이버를 Windows Update 또는 PC 제조업체의 공식 업데이트 경로로 갱신한 뒤 재부팅하고 같은 작업을 다시 시도합니다."
    ],
    "manualSteps_en": [
      "Record the affected task and time, then check Task Manager for sustained CPU, memory, or disk saturation.",
      "Open Event Viewer (eventvwr.msc), inspect Windows Logs > System and Application, and correlate warnings or errors with the incident time and affected process.",
      "Run the supplied read-only PowerShell diagnostics to review recent system events, free disk space, and processes with high memory use.",
      "Update Windows and relevant drivers through Windows Update or the PC manufacturer's official channel, restart, and retry the task."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--1300-1699-"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-13T17:55:23.980+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797152125480-0",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "updatedAt": "2026-12-13T09:18:12.026Z",
    "lastLinkCheckAt": "2026-12-21T04:23:46.690+09:00"
  },
  {
    "category": "성능/프리징",
    "code": "0x8007000E (E_OUTOFMEMORY)",
    "title": "Windows 10/11에서 메모리 부족 오류 0x8007000E로 앱이 멈추거나 종료되는 문제 진단",
    "title_en": "Diagnose Apps Freezing or Closing Due to Out-of-Memory Error 0x8007000E in Windows 10/11",
    "symptoms": "앱을 실행하거나 대용량 작업을 처리할 때 메모리 부족 오류 0x8007000E가 발생하고, 앱이 응답하지 않거나 종료될 수 있습니다. 가상 메모리 설정이 너무 낮거나 시스템의 메모리 여유가 부족한 경우 나타날 수 있습니다.",
    "symptoms_en": "When launching an app or processing a large workload, out-of-memory error 0x8007000E may occur and the app may stop responding or close. This can happen when virtual memory is configured too low or available system memory is insufficient.",
    "script": "# Read-only diagnostic: reports RAM and page-file settings without changing the system.\\n$os = Get-CimInstance Win32_OperatingSystem\\n$computer = Get-CimInstance Win32_ComputerSystem\\n[pscustomobject]@{\\n  FreePhysicalMemoryMB = [math]::Round($os.FreePhysicalMemory / 1024, 0)\\n  TotalPhysicalMemoryGB = [math]::Round($computer.TotalPhysicalMemory / 1GB, 2)\\n  AutomaticManagedPagefile = $computer.AutomaticManagedPagefile\\n}\\nGet-CimInstance Win32_PageFileUsage | Select-Object Name, AllocatedBaseSize, CurrentUsage, PeakUsage",
    "manualSteps": [
      "저장하지 않은 작업을 먼저 저장하고, 작업 관리자(Ctrl+Shift+Esc)의 프로세스 탭에서 메모리를 많이 사용하는 앱을 확인합니다.",
      "필요하지 않은 앱과 탭을 닫고, 문제가 반복되면 PC를 다시 시작한 뒤 같은 작업을 재현해 봅니다.",
      "시작 메뉴에서 고급 시스템 설정 보기를 열고, 성능의 설정 > 고급 > 가상 메모리에서 현재 페이징 파일 설정을 확인합니다.",
      "시스템 관리 크기 옵션이 꺼져 있다면 드라이브의 여유 공간을 확인한 뒤 시스템 관리 크기로 설정하고 적용합니다. 변경 후 재시작합니다.",
      "문제가 계속되면 Windows 메모리 진단을 실행하고, 오류가 발생한 앱의 업데이트 또는 공급업체 지원을 확인합니다."
    ],
    "manualSteps_en": [
      "Save any unsaved work. In Task Manager (Ctrl+Shift+Esc), check the Processes tab for apps using substantial memory.",
      "Close apps and tabs you do not need. If the issue recurs, restart the PC and try the same workload again.",
      "Open View advanced system settings from Start, then check the paging-file setting under Performance > Settings > Advanced > Virtual memory.",
      "If system-managed sizing is disabled, check that the drive has free space, select system-managed size, apply the change, and restart.",
      "If the problem continues, run Windows Memory Diagnostic and check for updates or support from the affected app's vendor."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--0-499-",
      "https://learn.microsoft.com/en-us/windows/win32/seccrypto/common-hresult-values"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00",
    "source": "Autonomous Cadence Collector (watchdog-topup)",
    "createdAt": "2026-12-13T18:30:54.843+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797154254854-0",
    "updatedAt": "2026-12-14T08:20:19.256Z"
  },
  {
    "category": "시스템/블루스크린",
    "code": "0x000000E6",
    "title": "DRIVER_VERIFIER_DMA_VIOLATION 블루스크린 (0x000000E6)",
    "title_en": "DRIVER_VERIFIER_DMA_VIOLATION Blue Screen (0x000000E6)",
    "symptoms": "DMA(직접 메모리 액세스) 검증 중 드라이버가 잘못된 DMA 작업을 수행하면 발생할 수 있습니다. 블루스크린에 DRIVER_VERIFIER_DMA_VIOLATION이 표시되고, 매개 변수에 따라 위반한 드라이버나 DMA 관련 작업을 추적할 수 있습니다. 드라이버 검증기(Driver Verifier)를 사용하도록 설정한 뒤 재부팅할 때 문제가 나타나기도 합니다.",
    "symptoms_en": "This can occur when a driver performs an invalid DMA operation detected by DMA verification. The blue screen displays DRIVER_VERIFIER_DMA_VIOLATION; its parameters can help identify the driver or DMA operation involved. The problem may appear after Driver Verifier is enabled and the system is restarted.",
    "script": "Write-Host 'Driver Verifier status:'; verifier /querysettings; Write-Host 'Third-party drivers:'; Get-CimInstance Win32_PnPSignedDriver | Where-Object { $_.DriverProviderName -and $_.DriverProviderName -notmatch 'Microsoft' } | Select-Object DeviceName, DriverProviderName, DriverVersion, DriverDate | Format-Table -AutoSize; Write-Host 'Minidump files:'; Get-ChildItem C:\\Windows\\Minidump -Filter *.dmp -ErrorAction SilentlyContinue | Select-Object FullName, LastWriteTime",
    "manualSteps": [
      "블루스크린이 반복되면 안전 모드로 부팅한 뒤 관리자 권한 터미널에서 verifier /reset을 실행하고 재부팅하세요. 이는 Driver Verifier 설정을 초기화하는 단계이며, 원인 드라이버를 고치는 작업은 아닙니다.",
      "C:\\Windows\\Minidump의 최신 덤프를 WinDbg로 열고 !analyze -v를 실행해 매개 변수와 문제 드라이버를 확인하세요.",
      "최근 설치하거나 업데이트한 저장장치·네트워크·칩셋 드라이버 및 펌웨어를 확인하세요. 제조업체의 호환 드라이버로 업데이트하거나, 문제가 시작된 직후라면 이전 버전으로 롤백하세요.",
      "문제가 특정 외부 장치를 연결했을 때 시작되면 해당 장치를 분리하고, 장치 제조업체가 제공하는 펌웨어와 드라이버를 확인하세요."
    ],
    "manualSteps_en": [
      "If the blue screen repeats, boot into Safe Mode, run verifier /reset in an elevated terminal, and restart. This resets Driver Verifier settings; it does not repair the offending driver.",
      "Open the newest dump in C:\\Windows\\Minidump with WinDbg and run !analyze -v to inspect the parameters and identify a possible driver.",
      "Check recently installed or updated storage, network, chipset drivers, and firmware. Install a compatible driver from the device manufacturer or roll back if the issue began after an update.",
      "If the issue began after connecting a particular external device, disconnect it and check the manufacturer's driver and firmware."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0xe6--driver-verifier-dma-violation",
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/devtest/driver-verifier"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797154474483-0",
    "createdAt": "2026-12-13T18:28:36.878+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00",
    "updatedAt": "2026-12-14T16:38:39.435+09:00"
  },
  {
    "id": "gh-0x88890018-mxmdmpr5-1",
    "category": "오디오/사운드",
    "code": "0x88890018",
    "title": "Windows 10/11 오디오 장치 연결 해제 오류 (AUDCLNT_E_DEVICE_INVALIDATED, 0x88890018)",
    "title_en": "Windows 10/11 Audio Device Invalidated Error (AUDCLNT_E_DEVICE_INVALIDATED, 0x88890018)",
    "symptoms": "재생 중 오디오 출력 장치가 연결 해제되거나 기본 장치가 바뀌면 앱이 오디오 스트림을 계속 사용할 수 없어 재생이 멈추거나 장치를 다시 열라는 오류가 발생할 수 있습니다. 장치 전환, USB 오디오 장치 재연결, 드라이버 재시작 후에 나타날 수 있습니다.",
    "symptoms_en": "If an audio endpoint is disconnected or the default device changes during playback, an application may be unable to continue using its audio stream and may stop playback or report that the device must be reopened. This can occur after switching endpoints, reconnecting a USB audio device, or restarting its driver.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Output 'Audio endpoints:'\nGet-PnpDevice -Class AudioEndpoint | Format-Table Status, FriendlyName, InstanceId -AutoSize\nWrite-Output 'Audio services:'\nGet-Service Audiosrv, AudioEndpointBuilder | Format-Table Status, Name, StartType -AutoSize\nWrite-Output 'Default playback endpoint can be reselected in Settings > System > Sound.'",
    "manualSteps": [
      "설정 > 시스템 > 소리에서 현재 출력 장치를 확인하고, 연결된 다른 출력 장치로 전환했다가 원하는 장치를 다시 선택합니다.",
      "USB 또는 Bluetooth 오디오 장치라면 연결을 해제한 뒤 다시 연결하고, Bluetooth 장치는 페어링 상태도 확인합니다.",
      "설정 > 시스템 > 소리 > 문제 해결에서 출력 장치 문제 해결사를 실행합니다.",
      "장치 관리자에서 해당 오디오 장치를 사용 안 함으로 설정한 뒤 다시 사용하도록 설정하거나, PC를 다시 시작합니다."
    ],
    "manualSteps_en": [
      "Open Settings > System > Sound, check the current output device, switch to another available endpoint, then select the intended device again.",
      "For USB or Bluetooth audio, disconnect and reconnect the device; for Bluetooth, also verify that it is paired.",
      "Run the output-device troubleshooter from Settings > System > Sound.",
      "In Device Manager, disable and re-enable the affected audio device, or restart the PC."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/coreaudio/recovering-from-an-invalid-device-error"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00",
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x88890018 오디오 장치 무효화",
      "AUDCLNT_E_DEVICE_INVALIDATED 해결",
      "Windows 출력 장치 연결 해제",
      "0x88890018 audio endpoint invalidated",
      "Windows audio device disconnected during playback"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-13T21:45:52.245Z",
    "updatedAt": "2026-12-14T17:43:00.000+09:00",
    "verifiedAt": "2026-12-14T17:43:00.000+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x800F0923",
    "title": "Windows 10/11 드라이버 호환성 차단 오류 0x800F0923",
    "title_en": "Windows 10/11 Driver Compatibility Block Error 0x800F0923",
    "symptoms": "Windows 업데이트 또는 기능 업데이트가 0x800F0923으로 실패하며, 호환되지 않는 드라이버나 소프트웨어가 업데이트 설치를 막는다는 메시지가 표시될 수 있습니다.",
    "symptoms_en": "A Windows Update or feature update fails with 0x800F0923, sometimes stating that an incompatible driver or software is preventing installation.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Host 'Installed third-party drivers (review before changing anything):'\nGet-CimInstance Win32_PnPSignedDriver | Where-Object { $_.DeviceName -and $_.DriverProviderName -and $_.DriverProviderName -notmatch 'Microsoft' } | Sort-Object DeviceName | Select-Object DeviceName, DriverProviderName, DriverVersion, InfName | Format-Table -AutoSize\nWrite-Host \"`nWindows Update and Setup-related recent events (if available):\"\nGet-WinEvent -FilterHashtable @{LogName='Setup'; StartTime=(Get-Date).AddDays(-14)} -ErrorAction SilentlyContinue | Where-Object { $_.Message -match '0x800F0923|driver|compatib' } | Select-Object -First 20 TimeCreated, Id, ProviderName, Message | Format-List\nWrite-Host 'This diagnostic script makes no system changes. Update or temporarily remove only the confirmed incompatible driver or application.'",
    "manualSteps": [
      "Windows 업데이트의 실패 세부 정보나 Windows 설치 프로그램의 호환성 보고서에서 차단된 드라이버 또는 앱을 확인합니다.",
      "장치 관리자에서 해당 장치를 찾아 제조업체 웹사이트 또는 Windows 업데이트가 제공하는 최신 호환 드라이버를 설치합니다.",
      "최근 설치한 관련 앱이나 드라이버가 원인으로 확인되면 설정 > 앱 또는 장치 관리자에서 제거한 뒤 다시 업데이트를 시도합니다.",
      "계속 실패하면 Microsoft의 Windows 설치 로그 및 오류 코드 안내에 따라 Setup 로그를 확인합니다."
    ],
    "manualSteps_en": [
      "Check Windows Update failure details or the Windows Setup compatibility report to identify the blocking driver or application.",
      "Find the device in Device Manager and install a current compatible driver from its manufacturer or Windows Update.",
      "If a recently installed related app or driver is confirmed as the cause, remove it through Settings > Apps or Device Manager, then retry the update.",
      "If the failure continues, use Microsoft's Windows Setup log and error-code guidance to inspect Setup logs."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/upgrade/setupdiag",
      "https://learn.microsoft.com/en-us/windows/deployment/upgrade/log-files"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00",
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-14T16:40:51.616+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797234052020-0"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x800F024B",
    "title": "Windows 10/11 장치 드라이버 메타데이터 오류 0x800F024B",
    "title_en": "Windows 10/11 Device Driver Metadata Error 0x800F024B",
    "symptoms": "Windows Update에서 특정 장치 드라이버를 설치하지 못하고 0x800F024B를 표시할 수 있습니다. 장치 관리자에 해당 장치의 이전 드라이버가 남아 있거나 업데이트가 반복 실패할 수 있습니다.",
    "symptoms_en": "Windows Update may fail to install a device driver and report 0x800F024B. The device may retain an older driver in Device Manager, or the update may repeatedly fail.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Host 'Devices with reported problems:'\nGet-CimInstance Win32_PnPEntity | Where-Object { $_.ConfigManagerErrorCode -and $_.ConfigManagerErrorCode -ne 0 } | Select-Object Name, PNPDeviceID, ConfigManagerErrorCode | Format-Table -AutoSize\nWrite-Host \"`nRecent Windows Update client events, if available:\"\nGet-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-WindowsUpdateClient/Operational'; StartTime=(Get-Date).AddDays(-14)} -ErrorAction SilentlyContinue | Where-Object { $_.Message -match '0x800F024B|driver|metadata' } | Select-Object -First 20 TimeCreated, Id, Message | Format-List\nWrite-Host 'Diagnostic only: no driver packages or device settings were changed.'",
    "manualSteps": [
      "기록된 오류가 특정 장치에 해당하는지 장치 관리자와 Windows 업데이트 기록에서 확인합니다.",
      "장치 관리자에서 해당 장치의 속성을 열어 장치 상태와 하드웨어 ID를 확인하고, 제조업체 지원 페이지에서 정확한 모델의 Windows 10/11 드라이버를 받습니다.",
      "설정 > Windows 업데이트에서 업데이트를 다시 확인하거나, 신뢰할 수 있는 제조업체 설치 프로그램으로 해당 드라이버를 설치합니다.",
      "문제가 계속되면 장치 관리자에서 드라이버 업데이트 또는 이전 드라이버로 롤백을 시도합니다. 장치 제거 전에는 복구에 필요한 드라이버를 확보합니다."
    ],
    "manualSteps_en": [
      "Use Device Manager and Windows Update history to determine whether the error corresponds to a particular device.",
      "Open the device's Properties in Device Manager, check its status and hardware IDs, and obtain the exact Windows 10/11 driver from the manufacturer's support page.",
      "Check for updates again in Settings > Windows Update, or install the driver using the manufacturer's trusted installer.",
      "If the problem persists, try Update driver or Roll Back Driver in Device Manager. Obtain any needed replacement driver before uninstalling a device."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/install/overview-of-device-and-driver-installation"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00",
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-14T16:40:52.006+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797234052021-1"
  },
  {
    "category": "성능/프리징",
    "code": "0x00000109 (CRITICAL_STRUCTURE_CORRUPTION)",
    "title": "Windows 10/11에서 CRITICAL_STRUCTURE_CORRUPTION(0x109) 블루스크린과 간헐적 프리징 진단",
    "title_en": "Diagnose CRITICAL_STRUCTURE_CORRUPTION (0x109) Blue Screens and Intermittent Freezes on Windows 10/11",
    "symptoms": "시스템 커널 또는 중요 데이터 구조의 손상이 감지되면 0x109 블루스크린이 발생할 수 있습니다. 드라이버나 메모리 손상 등이 원인일 수 있으며, 발생 전 시스템이 멈추거나 응답하지 않을 수 있습니다.",
    "symptoms_en": "A 0x109 bug check can occur when Windows detects corruption of the kernel or a critical data structure. Driver or memory corruption may be involved, and the system may freeze or become unresponsive beforehand.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Host 'Collecting non-destructive diagnostics for bug check 0x109...'\nGet-CimInstance Win32_OperatingSystem | Select-Object Caption, Version, BuildNumber\nGet-WinEvent -FilterHashtable @{LogName='System'; Id=1001} -MaxEvents 10 | Select-Object TimeCreated, ProviderName, Message | Format-List\nGet-WinEvent -FilterHashtable @{LogName='System'; ProviderName='Microsoft-Windows-WHEA-Logger'} -MaxEvents 10 | Select-Object TimeCreated, Id, Message | Format-List\nGet-ChildItem -Path $env:SystemRoot\\Minidump -Filter '*.dmp' -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 5 FullName, LastWriteTime\nWrite-Host 'Diagnostics only: no settings or files were changed.'",
    "manualSteps": [
      "오류가 다시 발생한 뒤 시작 메뉴에서 이벤트 뷰어를 열고 Windows 로그 > 시스템에서 오류 발생 시각의 BugCheck 이벤트(이벤트 ID 1001)를 확인합니다.",
      "C:\\Windows\\Minidump에 생성된 최신 덤프 파일을 확인하고, 신뢰할 수 있는 디버깅 도구로 분석하거나 IT 지원 담당자에게 전달합니다.",
      "최근 설치하거나 업데이트한 타사 드라이버를 확인합니다. 해당 장치 제조업체의 검증된 최신 드라이버가 있으면 설치하고, 문제가 업데이트 직후 시작됐다면 장치 관리자에서 이전 드라이버로 롤백합니다.",
      "Windows 메모리 진단을 실행해 메모리 문제를 점검합니다. 진단 중에는 작업을 저장하고 재시작 안내에 따릅니다.",
      "문제가 계속되면 중요한 파일을 백업한 뒤 덤프 파일, 오류 시각, 최근 드라이버 변경 사항을 함께 기록해 Microsoft 지원 또는 장치 제조업체에 문의합니다."
    ],
    "manualSteps_en": [
      "After the error recurs, open Event Viewer and check Windows Logs > System for the BugCheck event (Event ID 1001) at the time of the crash.",
      "Check for recent dump files in C:\\Windows\\Minidump. Analyze them with a trusted debugging tool or provide them to your IT support team.",
      "Review recently installed or updated third-party drivers. Install a verified current driver from the device manufacturer, or use Device Manager to roll back a driver if the issue began immediately after its update.",
      "Run Windows Memory Diagnostic to check for memory problems. Save your work first and follow the restart prompt.",
      "If the problem persists, back up important files and contact Microsoft Support or the device manufacturer with the dump files, crash times, and recent driver changes."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x109---critical-structure-corruption",
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/sfc"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00",
    "source": "Autonomous Cadence Collector (watchdog-topup)",
    "createdAt": "2026-12-14T17:18:21.596+09:00",
    "updatedAt": "2026-12-14T17:43:00.000+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797236301608-0"
  },
  {
    "category": "시스템/블루스크린",
    "code": "0x0000007E",
    "title": "SYSTEM_THREAD_EXCEPTION_NOT_HANDLED 블루스크린(0x0000007E)",
    "title_en": "SYSTEM_THREAD_EXCEPTION_NOT_HANDLED Blue Screen (0x0000007E)",
    "symptoms": "Windows가 예기치 않은 시스템 스레드 예외를 처리하지 못해 0x0000007E 오류와 함께 블루스크린이 표시되고 재부팅됩니다. 화면에 문제가 된 드라이버 파일명이 함께 나타날 수 있으며, 드라이버 업데이트·하드웨어 변경·시스템 업데이트 이후 발생하는 경우가 있습니다.",
    "symptoms_en": "Windows displays a blue screen with bug check 0x0000007E and restarts after failing to handle a system thread exception. A driver filename may appear on the screen, and the issue can follow a driver update, hardware change, or system update.",
    "script": "Get-CimInstance Win32_PnPSignedDriver | Select-Object DeviceName, DriverVersion, DriverDate, InfName | Sort-Object DriverDate -Descending",
    "manualSteps": [
      "블루스크린에 드라이버 파일명이 표시되면 기록하고, 해당 장치의 제조업체 지원 페이지에서 호환 드라이버를 설치하세요.",
      "Windows가 정상적으로 시작되지 않으면 Windows 복구 환경에서 문제 해결 > 고급 옵션 > 시작 설정 > 다시 시작을 선택한 뒤 안전 모드로 부팅하세요.",
      "최근 설치한 드라이버나 하드웨어를 제거하거나 이전 드라이버로 되돌린 다음 재시작하세요.",
      "관리자 권한 터미널에서 sfc /scannow를 실행하고, 완료 후 DISM /Online /Cleanup-Image /RestoreHealth를 실행하세요.",
      "오류가 계속되면 메모리 진단을 실행하고 덤프 파일을 확인해 충돌을 일으킨 드라이버를 좁히세요."
    ],
    "manualSteps_en": [
      "If the blue screen names a driver file, record it and install a compatible driver from the device manufacturer's support site.",
      "If Windows will not start normally, use Windows Recovery Environment: Troubleshoot > Advanced options > Startup Settings > Restart, then boot into Safe Mode.",
      "Remove the recently installed driver or hardware, or roll the driver back, and restart.",
      "Run sfc /scannow in an elevated terminal, then run DISM /Online /Cleanup-Image /RestoreHealth.",
      "If the error persists, run Windows Memory Diagnostic and inspect crash dumps to identify the offending driver."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x7e--system-thread-exception-not-handled",
      "https://support.microsoft.com/en-us/windows/start-your-pc-in-safe-mode-in-windows-92c27cff-db89-8644-1ce4-b3e5e56fe234"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797239380240-0",
    "createdAt": "2026-12-14T18:05:00.896+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "category": "시스템/블루스크린",
    "code": "0x0000009F",
    "title": "DRIVER_POWER_STATE_FAILURE 전원 상태 드라이버 블루스크린(0x0000009F)",
    "title_en": "DRIVER_POWER_STATE_FAILURE Blue Screen (0x0000009F)",
    "symptoms": "절전 모드 진입·해제, 종료 또는 재시작 중 드라이버가 전원 상태 변경 요청에 제때 응답하지 않아 0x0000009F 블루스크린이 발생할 수 있습니다. 노트북에서 도킹 스테이션, USB 장치, 무선 어댑터 또는 그래픽 드라이버와 관련해 나타나는 경우가 있습니다.",
    "symptoms_en": "A 0x0000009F blue screen can occur during sleep, wake, shutdown, or restart when a driver fails to respond to a power-state transition request in time. On laptops, it may be associated with a dock, USB device, wireless adapter, or graphics driver.",
    "script": "powercfg /a; powercfg /devicequery wake_armed",
    "manualSteps": [
      "최근 연결한 USB 장치나 도킹 스테이션을 분리하고 문제가 재현되는지 확인하세요.",
      "장치 관리자에서 네트워크 어댑터, 그래픽 어댑터, 칩셋 및 USB 컨트롤러 드라이버를 제조업체의 최신 호환 버전으로 업데이트하세요.",
      "문제가 드라이버 업데이트 직후 시작됐다면 장치 관리자에서 해당 장치의 드라이버 롤백을 시도하세요.",
      "장치 관리자에서 해당 장치의 속성 > 전원 관리로 이동해 '전원을 절약하기 위해 컴퓨터가 이 장치를 끌 수 있음' 옵션을 해제하고 테스트하세요.",
      "전원 설정을 기본값으로 복원하려면 관리자 권한 터미널에서 powercfg /restoredefaultschemes를 실행한 뒤 재시작하세요."
    ],
    "manualSteps_en": [
      "Disconnect recently added USB devices or a docking station and check whether the issue recurs.",
      "Update network, graphics, chipset, and USB controller drivers using compatible versions from the device manufacturer's support site.",
      "If the problem began immediately after a driver update, try rolling back that device's driver in Device Manager.",
      "In Device Manager, open the affected device's Properties > Power Management, clear \"Allow the computer to turn off this device to save power,\" and test again.",
      "To restore default power schemes, run powercfg /restoredefaultschemes in an elevated terminal and restart."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x9f--driver-power-state-failure"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797239380240-1",
    "createdAt": "2026-12-14T18:05:00.896+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00"
  },
  {
    "category": "스토어/앱",
    "code": "0x80073D02",
    "title": "Microsoft Store 앱 설치 오류 0x80073D02: 사용 중인 앱을 닫아야 합니다",
    "title_en": "Microsoft Store Install Error 0x80073D02: Close Apps in Use",
    "symptoms": "Microsoft Store에서 앱을 설치하거나 업데이트할 때 0x80073D02가 표시되고 작업이 실패합니다. 오류는 대상 앱이나 관련 프로세스가 실행 중이어서 패키지 파일을 교체할 수 없을 때 발생할 수 있습니다. 앱을 닫은 뒤 다시 시도하거나 재부팅하면 해결되는 경우가 있습니다.",
    "symptoms_en": "Microsoft Store displays 0x80073D02 when an app installation or update fails. The package files may be in use by the app or a related process, preventing Windows from replacing them. Closing the app and retrying, or restarting the device, may resolve the problem.",
    "script": "Get-Process | Where-Object { $_.ProcessName -match 'MicrosoftStore|WinStore|AppInstaller' } | Stop-Process -Force -ErrorAction SilentlyContinue; Start-Sleep -Seconds 2; Start-Process 'ms-windows-store:'",
    "manualSteps": [
      "오류가 난 앱과 Microsoft Store를 모두 닫습니다. 작업 표시줄에서 앱을 닫아도 해결되지 않으면 작업 관리자를 열어 해당 앱의 프로세스를 종료합니다.",
      "PC를 다시 시작한 다음 Microsoft Store를 열고 다운로드 또는 업데이트를 다시 시도합니다.",
      "계속 실패하면 설정 > 앱 > 설치된 앱에서 해당 앱의 고급 옵션을 열고 먼저 복구를 선택합니다. 복구로 해결되지 않을 때만 초기화를 시도합니다.",
      "Microsoft Store의 라이브러리에서 업데이트 확인을 실행합니다."
    ],
    "manualSteps_en": [
      "Close the affected app and Microsoft Store. If needed, open Task Manager and end the affected app's process.",
      "Restart the PC, open Microsoft Store, and retry the download or update.",
      "If it still fails, open Settings > Apps > Installed apps, select the app's Advanced options, and choose Repair. Try Reset only if Repair does not help.",
      "In Microsoft Store, open Library and select Get updates."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797243358315-0",
    "createdAt": "2026-12-14T19:13:17.702+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "updatedAt": "2026-12-14T23:24:28.305+09:00"
  },
  {
    "category": "보안/백신",
    "code": "0x80073D01",
    "title": "Microsoft Store 앱 배포 오류 0x80073D01: 보안 정책이 설치를 차단함",
    "title_en": "Microsoft Store Deployment Error 0x80073D01: A Security Policy Blocks Installation",
    "symptoms": "Microsoft Store 앱을 설치하거나 업데이트할 때 0x80073D01이 발생할 수 있습니다. 조직의 앱 제어 정책, AppLocker 또는 관련 배포 제한이 패키지 설치를 차단하면 나타납니다. 관리되는 PC에서는 정책을 우회하기보다 관리자에게 앱 허용 여부를 확인해야 합니다.",
    "symptoms_en": "Error 0x80073D01 can appear when installing or updating a Microsoft Store app. It may occur when an organization app-control policy, AppLocker, or another deployment restriction blocks the package. On a managed PC, check with the administrator rather than attempting to bypass policy.",
    "script": "Get-AppLockerPolicy -Effective -Xml | Out-File -FilePath \"$env:TEMP\\EffectiveAppLockerPolicy.xml\" -Encoding utf8; Get-WinEvent -FilterHashtable @{ LogName = 'Microsoft-Windows-AppLocker/Packaged app-Deployment'; StartTime = (Get-Date).AddDays(-2) } -ErrorAction SilentlyContinue | Select-Object -First 20 TimeCreated, Id, LevelDisplayName, Message",
    "manualSteps": [
      "PC가 회사나 학교에서 관리되는 경우, 오류가 난 앱의 이름과 발생 시각을 기록해 IT 관리자에게 전달하고 해당 패키지가 허용되는지 확인합니다.",
      "이벤트 뷰어를 열고 응용 프로그램 및 서비스 로그 > Microsoft > Windows > AppLocker > Packaged app-Deployment에서 설치 시각의 차단 이벤트를 확인합니다.",
      "관리자 권한 PowerShell에서 제공된 명령을 실행해 유효 AppLocker 정책을 임시 폴더에 저장하고, 관련 배포 이벤트가 기록됐는지 확인합니다.",
      "개인 PC라면 설정 > 계정 > 회사 또는 학교 액세스에서 알 수 없는 조직 관리 연결이 있는지 확인합니다. 관리 연결을 제거하기 전에는 소유자나 관리자에게 확인합니다.",
      "정책 차단이 확인되면 정책을 임의로 끄지 말고, 앱 배포를 담당하는 관리자에게 허용 규칙을 요청합니다."
    ],
    "manualSteps_en": [
      "If the PC is managed by work or school, give the administrator the app name and failure time and ask whether the package is allowed.",
      "Open Event Viewer and check Applications and Services Logs > Microsoft > Windows > AppLocker > Packaged app-Deployment for a block event at the installation time.",
      "Run the supplied command in an elevated PowerShell window to save the effective AppLocker policy to a temporary file and check for related deployment events.",
      "On a personal PC, check Settings > Accounts > Access work or school for an unfamiliar management connection. Consult its owner before disconnecting it.",
      "If a policy block is confirmed, do not disable the policy yourself; ask the administrator responsible for app deployment to approve the package."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting",
      "https://learn.microsoft.com/en-us/windows/security/application-security/application-control/windows-defender-application-control/applocker/applocker-overview"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797243358316-1",
    "createdAt": "2026-12-14T19:13:17.702+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00"
  },
  {
    "category": "시스템/블루스크린",
    "code": "0x0000007B",
    "title": "INACCESSIBLE_BOOT_DEVICE 블루스크린: 부팅 장치 레지스트리 설정 및 저장소 드라이버 문제",
    "title_en": "INACCESSIBLE_BOOT_DEVICE Blue Screen: Boot Registry and Storage Driver Issues",
    "symptoms": "Windows 업데이트, BIOS/UEFI 설정 변경 또는 저장소 드라이버 변경 후 시작 과정에서 INACCESSIBLE_BOOT_DEVICE 블루스크린이 나타나고 재부팅이 반복될 수 있습니다. Windows가 시스템 드라이브에 접근하지 못하는 원인에는 부팅에 필요한 저장소 드라이버 설정 또는 레지스트리의 부팅 서비스 구성 문제가 포함됩니다. 레지스트리를 잘못 수정하면 부팅이 더 어려워질 수 있으므로 복구 환경에서 먼저 시스템 복원을 고려하세요.",
    "symptoms_en": "After a Windows update, BIOS/UEFI change, or storage-driver change, Windows may show an INACCESSIBLE_BOOT_DEVICE blue screen during startup and repeatedly reboot. Windows can lose access to the system drive when boot-critical storage-driver settings or registry service configuration are incorrect. Incorrect registry edits can make booting harder, so consider System Restore from the recovery environment first.",
    "script": "Write-Output \"Run this only after Windows starts successfully. Check storage-controller service configuration before making changes: reg query HKLM\\SYSTEM\\CurrentControlSet\\Services\\storahci /v Start; reg query HKLM\\SYSTEM\\CurrentControlSet\\Services\\iaStorV /v Start; reg query HKLM\\SYSTEM\\CurrentControlSet\\Services\\stornvme /v Start\"",
    "manualSteps": [
      "Windows 복구 환경에 진입해 문제 해결 > 고급 옵션 > 시스템 복원을 선택하고 문제가 생기기 전 복원 지점이 있는지 확인합니다.",
      "최근 BIOS/UEFI에서 SATA 모드(AHCI/RAID)를 변경했다면, Windows 설치 당시 사용하던 모드로 되돌립니다. 변경 전 설정을 모른다면 임의로 전환하지 마세요.",
      "안전 모드 또는 복구 환경에서 최근 설치한 저장소 컨트롤러·칩셋 드라이버나 업데이트를 제거하거나 제조사에서 제공하는 호환 드라이버로 복구합니다.",
      "Windows가 부팅된 뒤에만 관리자 권한 터미널에서 storahci, iaStorV, stornvme 서비스의 레지스트리 값을 확인합니다. 임의로 Start 값을 바꾸지 말고 장치 모델과 드라이버 공급업체 지침을 확인하세요.",
      "레지스트리 편집이 필요하다면 먼저 복원 지점과 레지스트리 백업을 만들고, 변경 전 값을 기록합니다. 부팅이 되지 않는 상태에서 오프라인 레지스트리를 직접 수정하는 작업은 숙련된 지원 담당자에게 맡기는 편이 안전합니다."
    ],
    "manualSteps_en": [
      "Enter the Windows Recovery Environment and choose Troubleshoot > Advanced options > System Restore to check for a restore point from before the issue began.",
      "If you recently changed the SATA mode (AHCI/RAID) in BIOS/UEFI, restore the mode used when Windows was installed. Do not switch modes arbitrarily if you do not know the original setting.",
      "In Safe Mode or the recovery environment, remove a recently installed storage-controller or chipset driver or update, or restore a compatible driver from the device manufacturer.",
      "Only after Windows boots, use an elevated terminal to inspect the storahci, iaStorV, and stornvme service registry values. Do not change Start values arbitrarily; check the device model and driver vendor guidance.",
      "Before any registry edit, create a restore point and registry backup and record the original values. Offline registry edits on a system that cannot boot are better handled by a qualified support technician."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/performance/stop-error-7b-or-inaccessible-boot-device-troubleshooting"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797243358316-2",
    "createdAt": "2026-12-14T19:14:33.943+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00"
  },
  {
    "category": "업데이트",
    "code": "0x8024200B",
    "title": "WSUS 업데이트 설치 실패 0x8024200B: 업데이트 파일 다운로드 및 배포 확인",
    "title_en": "WSUS Update Installation Failure 0x8024200B: Check Update Download and Deployment",
    "symptoms": "기업 환경에서 WSUS를 통해 업데이트를 배포할 때 설치가 실패하고 Windows Update 기록에 0x8024200B가 표시될 수 있습니다. 여러 장치에서 같은 업데이트가 반복 실패하거나, 클라이언트의 Windows Update 로그에 다운로드·설치 작업이 중단된 흔적이 나타날 수 있습니다. 프록시, WSUS 동기화 상태, 업데이트 파일 또는 클라이언트의 로컬 다운로드 캐시를 함께 점검해야 합니다.",
    "symptoms_en": "In enterprise environments, updates deployed through WSUS may fail to install and show 0x8024200B in Windows Update history. The same update may repeatedly fail across multiple devices, or Windows Update logs may show interrupted download or installation activity. Check proxy access, WSUS synchronization, update files, and the client’s local download cache.",
    "script": "Get-WindowsUpdateLog -LogPath \"$env:TEMP\\WindowsUpdate.log\"; Get-Service wuauserv,bits,cryptsvc | Select-Object Name,Status,StartType; Get-ChildItem \"$env:windir\\SoftwareDistribution\\Download\" -Force | Select-Object -First 10 Name,LastWriteTime",
    "manualSteps": [
      "먼저 같은 업데이트가 여러 장치에서 실패하는지 확인합니다. 여러 장치에 공통으로 나타나면 WSUS 동기화, 업데이트 승인 상태, 프록시·방화벽의 Microsoft 업데이트 관련 연결을 점검합니다.",
      "영향받는 클라이언트에서 관리자 권한 PowerShell을 열고 Get-WindowsUpdateLog를 실행해 로그를 생성합니다. 실패 시각 전후의 오류와 해당 업데이트의 KB 번호를 확인합니다.",
      "WSUS 콘솔에서 업데이트가 동기화 및 승인되었는지, 배포 대상 컴퓨터 그룹에 적용되었는지 확인합니다. WSUS 서버의 동기화 오류와 디스크 공간도 점검합니다.",
      "단일 클라이언트 문제로 좁혀지면 업데이트 서비스를 중지한 뒤 SoftwareDistribution 다운로드 캐시를 초기화하고 서비스를 다시 시작합니다. 이 작업은 로컬 다운로드 캐시만 재생성하며 WSUS 승인 설정을 변경하지 않습니다.",
      "캐시 초기화 후 업데이트 검색을 다시 실행합니다. 계속 실패하면 Windows Update 로그와 WSUS 서버 로그를 함께 비교해 프록시 차단, 손상된 콘텐츠 또는 클라이언트별 설치 문제를 구분합니다."
    ],
    "manualSteps_en": [
      "Check whether the same update fails on multiple devices. If it does, investigate WSUS synchronization and approval, plus proxy or firewall access to Microsoft Update endpoints.",
      "On an affected client, open an elevated PowerShell session and run Get-WindowsUpdateLog to generate a readable log. Review the error around the failure time and note the update’s KB number.",
      "In the WSUS console, verify that the update is synchronized, approved, and targeted to the affected computer group. Also check WSUS synchronization errors and available disk space.",
      "If the issue is isolated to one client, stop the update services, clear the local SoftwareDistribution download cache, and restart the services. This rebuilds the local download cache without changing WSUS approvals.",
      "Search for updates again. If the failure continues, compare Windows Update and WSUS server logs to distinguish proxy blocking, damaged content, and a client-specific installation problem."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-logs",
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/installing-updates-features-roles/fix-windows-update-errors"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797243358317-3",
    "createdAt": "2026-12-14T19:15:54.189+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-14T23:24:28.305+09:00",
    "updatedAt": "2026-12-14T23:24:28.305+09:00"
  },
  {
    "id": "gh-0xc02625a0-mxnd4z5b-2",
    "category": "디스플레이/그래픽",
    "code": "0xC02625A0",
    "title": "Windows 10/11 외부 디스플레이 연결 시 모니터 연결 문제(0xC02625A0) 진단",
    "title_en": "Diagnose External Display Connection Issues (0xC02625A0) in Windows 10/11",
    "symptoms": "디스플레이 구성 변경 중 0xC02625A0이 나타나거나 외부 모니터가 감지되지 않을 수 있습니다. 이 코드는 디스플레이 구성 API의 오류 값으로, 해당 오류만으로 원인을 특정할 수는 없습니다. 케이블·도크·어댑터 연결, 지원되지 않는 해상도나 주사율, 그래픽 드라이버 문제가 관련될 수 있습니다.",
    "symptoms_en": "Error 0xC02625A0 may appear during a display-configuration change, or an external monitor may not be detected. This is a display-configuration API error value and does not, by itself, identify the cause. A cable, dock, or adapter connection, an unsupported resolution or refresh rate, or a graphics-driver issue may be involved.",
    "script": "$ErrorActionPreference = 'Continue'; Write-Output 'Connected display devices:'; Get-PnpDevice -Class Monitor -PresentOnly | Format-Table Status, FriendlyName, InstanceId -AutoSize; Write-Output 'Display adapters:'; Get-PnpDevice -Class Display -PresentOnly | Format-Table Status, FriendlyName, InstanceId -AutoSize; Write-Output 'Recent display-related errors in System log:'; Get-WinEvent -FilterHashtable @{LogName='System'; StartTime=(Get-Date).AddDays(-7)} -ErrorAction SilentlyContinue | Where-Object { $_.ProviderName -match 'Display|DxgKrnl|Kernel-PnP' -and $_.Level -le 3 } | Select-Object -First 20 TimeCreated, ProviderName, Id, LevelDisplayName, Message | Format-List",
    "manualSteps": [
      "모니터 전원을 확인하고 케이블을 양쪽에서 다시 연결합니다. 도크나 어댑터를 사용 중이면 우회 연결도 시험합니다.",
      "Win+P를 누르고 확장 또는 복제를 선택한 뒤, 설정 > 시스템 > 디스플레이에서 감지(Detect)를 선택합니다.",
      "설정 > 시스템 > 디스플레이 > 고급 디스플레이에서 모니터가 지원하는 해상도와 주사율을 선택합니다.",
      "장치 관리자에서 디스플레이 어댑터의 드라이버 상태를 확인합니다. 문제가 업데이트 직후 시작됐다면 드라이버 롤백을 검토하고, 그렇지 않다면 PC 제조업체가 제공하는 호환 드라이버를 설치합니다."
    ],
    "manualSteps_en": [
      "Check monitor power and reseat the cable at both ends. If using a dock or adapter, test a direct connection.",
      "Press Win+P and select Extend or Duplicate, then go to Settings > System > Display and select Detect.",
      "Under Settings > System > Display > Advanced display, select a resolution and refresh rate supported by the monitor.",
      "Check the display adapter's driver status in Device Manager. If the issue began after an update, consider rolling back the driver; otherwise install a compatible driver from the PC manufacturer's support site."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddvdeo/"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T09:28:21.743+09:00",
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0xC02625A0 외부 모니터",
      "Windows 디스플레이 감지 안 됨",
      "external monitor not detected Windows",
      "display configuration error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-14T14:17:43.975Z",
    "updatedAt": "2026-12-14T14:17:43.975Z",
    "verifiedAt": "2026-12-14T14:17:43.975Z",
    "verificationStatus": "verified"
  },
  {
    "id": "gh-0x88890019--audclnt-e-resources-invalidated--mxnd62yo-3",
    "category": "오디오/사운드",
    "code": "0x88890019 (AUDCLNT_E_RESOURCES_INVALIDATED)",
    "title": "Windows 10/11 오디오 장치 리소스 무효화 오류 (0x88890019) 진단 및 복구",
    "title_en": "Diagnose and Recover from Audio Device Resources Invalidated (0x88890019) in Windows 10/11",
    "symptoms": "앱이 오디오 스트림을 열거나 재생하는 도중 0x88890019를 반환하거나 소리가 끊길 수 있습니다. 이 코드는 오디오 클라이언트가 사용하던 장치 리소스가 무효화되었음을 나타내며, 출력 장치 변경, 장치의 연결·재연결, 또는 오디오 엔드포인트 재구성 뒤에 발생할 수 있습니다. 아래 스크립트는 오디오 장치와 관련 서비스를 확인하고, 확인을 요청한 경우에만 Windows 오디오 서비스를 다시 시작합니다.",
    "symptoms_en": "An app may return 0x88890019 while opening or playing an audio stream, or audio may stop unexpectedly. The code indicates that resources used by the audio client were invalidated, which can happen after an output-device change, a device disconnect/reconnect, or audio-endpoint reconfiguration. The script below checks audio devices and related services, and restarts the Windows audio services only when you explicitly confirm.",
    "script": "$ErrorActionPreference = 'Continue'\nWrite-Host 'Audio endpoint status:'\nGet-PnpDevice -Class AudioEndpoint -ErrorAction SilentlyContinue | Format-Table Status, FriendlyName, InstanceId -AutoSize\nWrite-Host \"`nSound device status:\"\nGet-PnpDevice -Class Sound,Media -ErrorAction SilentlyContinue | Format-Table Status, FriendlyName, InstanceId -AutoSize\nWrite-Host \"`nAudio services:\"\nGet-Service Audiosrv,AudioEndpointBuilder -ErrorAction SilentlyContinue | Format-Table Status, Name, DisplayName -AutoSize\n$answer = Read-Host 'Restart Windows audio services now? This can briefly interrupt sound. Type Y to continue'\nif ($answer -eq 'Y') {\n    Restart-Service -Name Audiosrv -Force -ErrorAction Stop\n    Write-Host 'Windows Audio service restarted. Audio Endpoint Builder was left running.'\n} else {\n    Write-Host 'No services were changed.'\n}",
    "manualSteps": [
      "앱에서 재생을 중지한 뒤 Windows 설정 > 시스템 > 소리에서 현재 출력 장치를 확인하고, 다른 장치로 바꿨다가 원하는 장치로 다시 선택합니다.",
      "USB 또는 Bluetooth 오디오 장치라면 연결을 다시 설정하고, 설정 > 시스템 > 소리에서 해당 장치가 출력 장치로 선택되어 있는지 확인합니다.",
      "앱을 완전히 종료한 후 다시 실행해 새 오디오 스트림을 생성합니다. 문제가 특정 앱에서만 발생하면 해당 앱의 오디오 출력 장치 설정도 확인합니다.",
      "관리자 권한 PowerShell에서 스크립트를 실행해 장치 상태와 오디오 서비스를 확인합니다. 서비스 재시작 확인은 재생이 잠시 끊길 수 있으므로 필요할 때만 Y를 입력합니다.",
      "문제가 계속되면 장치 관리자의 오디오 장치 속성에서 드라이버 상태를 확인하고, PC 또는 오디오 장치 제조업체가 제공하는 호환 드라이버를 설치한 뒤 재부팅합니다."
    ],
    "manualSteps_en": [
      "Stop playback, then open Settings > System > Sound and check the selected output device. Switch to another device and then select the intended device again.",
      "For USB or Bluetooth audio, reconnect the device and verify that it is selected as the output under Settings > System > Sound.",
      "Fully close and reopen the app so it creates a new audio stream. If only one app is affected, also check that app's audio-output-device setting.",
      "Run the script in an elevated PowerShell window to inspect device status and audio services. Enter Y only if you want to restart the service; playback may be interrupted briefly.",
      "If the problem persists, check the audio device's status in Device Manager, install a compatible driver from the PC or audio-device manufacturer, and restart Windows."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/en-us/windows/hardware/audio/fix-sound-or-audio-problems-in-windows"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-14T14:17:43.975Z",
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x88890019 오디오 리소스 무효화",
      "Windows 오디오 장치 변경 재생 중단",
      "AUDCLNT_E_RESOURCES_INVALIDATED",
      "Windows audio resources invalidated",
      "WASAPI 0x88890019",
      "Windows 11 오디오 엔드포인트 재구성"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-14T14:17:43.975Z",
    "updatedAt": "2026-12-14T14:17:43.975Z",
    "verifiedAt": "2026-12-14T14:17:43.975Z",
    "verificationStatus": "verified"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x0000001E",
    "title": "Windows 10/11 KMODE_EXCEPTION_NOT_HANDLED(0x1E): 드라이버가 잘못된 커널 메모리를 참조할 때",
    "title_en": "Windows 10/11 KMODE_EXCEPTION_NOT_HANDLED (0x1E): Driver referencing invalid kernel memory",
    "symptoms": "특정 드라이버나 하드웨어 초기화/사용 중 블루스크린과 함께 0x0000001E가 표시되고, 이벤트 뷰어에 실패한 드라이버 모듈 이름이 남을 수 있습니다. 부팅은 되지만 특정 장치 사용 시 반복 발생하거나, 절전 복귀 후 재부팅되는 증상이 나타날 수 있습니다.",
    "symptoms_en": "A blue screen may show 0x0000001E (KMODE_EXCEPTION_NOT_HANDLED) when a driver or hardware component accesses invalid kernel memory. Event Viewer may name a failing driver module; the issue can recur when using a specific device or after resume from sleep.",
    "script": "$log = \"$env:SystemRoot\\System32\\Winevt\\Logs\\System.evtx\"\nif (Test-Path $log) {\n  Get-WinEvent -FilterHashtable @{LogName='System'; Id=1001,7031,7043} -MaxEvents 20 -ErrorAction SilentlyContinue | Select-Object TimeCreated, Id, ProviderName, Message | Format-List\n} else { Write-Host 'System log not found' }\nGet-CimInstance Win32_PnPSignedDriver | Where-Object { $_.DeviceName -or $_.Driver } | Select-Object DeviceName, Driver, DriverVersion, InfName | Sort-Object DeviceName | Format-Table -AutoSize",
    "manualSteps": [
      "이벤트 뷰어에서 시스템 로그를 열고 0x0000001E 블루스크린 발생 시각 전후의 오류/경고 항목을 확인해 실패한 드라이버 또는 장치 이름을 찾습니다.",
      "장치 관리자에서 해당 장치에 느낌표가 있으면 드라이버를 제조사 공식 사이트에서 최신 버전으로 다시 설치하거나, 문제가 시작된 시점 이전 버전으로 롤백합니다.",
      "최근 설치한 드라이버, 펌웨어, 가상 드라이버, 보안/백업 소프트웨어를 제거하고 재부팅해 증상이 사라지는지 확인합니다.",
      "메모리 진단 도구와 디스크 상태 확인을 실행해 하드웨어 이상 가능성을 배제합니다.",
      "문제가 특정 장치에서만 반복되면 해당 장치를 분리하거나 다른 슬롯/포트에서 테스트하고, 필요하면 시스템 복원 또는 안전 모드에서 드라이버 상태를 점검합니다."
    ],
    "manualSteps_en": [
      "Open Event Viewer, review System log entries around the 0x0000001E blue-screen time, and identify the failing driver or device name.",
      "In Device Manager, if the device has a warning, reinstall the latest driver from the manufacturer's official site or roll back to a version before the issue started.",
      "Remove recently installed drivers, firmware, virtual drivers, security, or backup software, then reboot and test whether the issue persists.",
      "Run memory diagnostics and check disk health to rule out hardware problems.",
      "If the issue repeats with one device, disconnect it or test another slot/port; use System Restore or Safe Mode to inspect driver state if needed."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x1e--kmode-exception-not-handled"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T19:39:16.629+09:00",
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-17T19:39:16.629+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797503961814-0"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x0000007F",
    "title": "Windows 10/11 UNEXPECTED_KERNEL_MODE_TRAP(0x7F): CPU/드라이버 예외 처리 실패",
    "title_en": "Windows 10/11 UNEXPECTED_KERNEL_MODE_TRAP (0x7F): CPU or driver exception handling failure",
    "symptoms": "부팅 중 또는 특정 하드웨어 작업 중 블루스크린과 0x0000007F가 표시될 수 있으며, 이벤트 로그에 프로세서 예외나 드라이버 관련 오류가 남을 수 있습니다. 과열, 불안정한 CPU/메모리, 잘못된 드라이버, 가상화/보안 기능 충돌과 함께 반복될 수 있습니다.",
    "symptoms_en": "A blue screen may show 0x0000007F (UNEXPECTED_KERNEL_MODE_TRAP) during boot or while using specific hardware. Event logs may contain processor or driver-related errors; recurrence can be linked to overheating, unstable CPU/memory, faulty drivers, or conflicts with virtualization/security features.",
    "script": "$os = Get-CimInstance Win32_OperatingSystem\nWrite-Host \"OS: $($os.Caption) $($os.Version)\"\nGet-CimInstance Win32_Processor | Select-Object Name, MaxClockSpeed, CurrentClockSpeed | Format-Table -AutoSize\nGet-CimInstance Win32_PhysicalMemory | Select-Object DeviceLocator, Capacity, Speed, Manufacturer, PartNumber | Format-Table -AutoSize\nGet-CimInstance Win32_VideoController | Select-Object Name, DriverVersion, VideoProcessor | Format-Table -AutoSize",
    "manualSteps": [
      "이벤트 뷰어 시스템 로그에서 0x0000007F 발생 시각의 버그체크 코드와 실패한 모듈/프로세서 관련 항목을 확인합니다.",
      "CPU와 메모리 온도를 확인하고, 먼지 제거 및 팬/쿨러 상태를 점검합니다. 과도한 오버클럭이나 XMP/EXPO 설정이 있으면 기본값으로 되돌려 테스트합니다.",
      "칩셋, CPU, 저장장치, 그래픽 드라이버를 제조사 공식 최신 버전으로 업데이트하고 최근 변경 사항을 되돌립니다.",
      "Windows 메모리 진단과 디스크 검사를 실행해 메모리/저장장치 오류를 확인합니다.",
      "안전 모드에서 증상이 없으면 드라이버나 최근 소프트웨어를 제거하고, 반복되면 하드웨어 점검 및 시스템 복원 또는 클린 부팅으로 원인을 좁힙니다."
    ],
    "manualSteps_en": [
      "In Event Viewer System log, check the bug-check code and any failed module or processor-related entries around the 0x0000007F occurrence.",
      "Check CPU and memory temperatures, clean dust, and verify fans/coolers. Reset overclocking or XMP/EXPO to defaults for testing.",
      "Update chipset, CPU, storage, and graphics drivers from official manufacturer sources, and revert recent changes.",
      "Run Windows Memory Diagnostic and disk checks to identify memory or storage errors.",
      "If the issue is absent in Safe Mode, remove recent drivers or software; if it persists, perform hardware checks, System Restore, or a clean boot to isolate the cause."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/windows-hardware/drivers/debugger/bug-check-0x7f--unexpected-kernel-mode-trap"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T19:39:21.795+09:00",
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-17T19:39:21.795+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797503961815-1"
  },
  {
    "category": "보안/백신",
    "code": "0x800706B7",
    "title": "Microsoft Defender 바이러스 백신 정의 업데이트 실패 0x800706B7: 보안 인텔리전스 다운로드/설치 차단",
    "title_en": "Microsoft Defender Antivirus definition update failed with 0x800706B7: security intelligence download/install blocked",
    "symptoms": "Windows 보안 > 바이러스 및 위협 방지에서 정의 업데이트 시 0x800706B7 오류가 반복되고, Defender 정의 파일이 갱신되지 않아 보호 수준이 오래된 상태로 유지됩니다. 업데이트 기록에는 실패가 표시되며, 수동 검사나 실시간 보호는 정상처럼 보일 수 있습니다.",
    "symptoms_en": "Windows Security > Virus & threat protection repeatedly shows 0x800706B7 when updating definitions, and Defender definitions do not refresh, leaving protection outdated. Update history shows failure, while manual scans or real-time protection may appear normal.",
    "script": "$ErrorActionPreference = 'Stop'\ntry {\n  $svc = Get-Service -Name WinDefend -ErrorAction Stop\n  if ($svc.Status -ne 'Running') { Start-Service -Name WinDefend }\n  $mp = Get-MpComputerStatus\n  Write-Host ('AMRunningMode: ' + $mp.AMRunningMode)\n  Write-Host ('AntivirusEnabled: ' + $mp.AntivirusEnabled)\n  Write-Host ('DefinitionsVersion: ' + $mp.AntivirusSignatureVersion)\n  Write-Host ('DefinitionsLastUpdated: ' + $mp.AntivirusSignatureLastUpdated)\n  Update-MpSignature -Force\n  $mp2 = Get-MpComputerStatus\n  Write-Host ('UpdatedDefinitionsVersion: ' + $mp2.AntivirusSignatureVersion)\n  Write-Host ('UpdatedDefinitionsLastUpdated: ' + $mp2.AntivirusSignatureLastUpdated)\n} catch {\n  Write-Host ('Defender update/recovery failed: ' + $_.Exception.Message)\n  exit 1\n}",
    "manualSteps": [
      "관리자 권한 PowerShell에서 현재 Defender 상태와 정의 버전을 확인한 뒤 Update-MpSignature -Force로 정의 업데이트를 강제 실행합니다.",
      "업데이트가 실패하면 services.msc에서 Windows Defender 서비스(WinDefend) 상태가 실행 중인지 확인하고, 필요 시 중지 후 다시 시작합니다.",
      "Windows 보안 > 바이러스 및 위협 방지 > 보호 업데이트에서 업데이트 확인 및 정의 업데이트를 다시 실행하고, 실패 시 Windows 업데이트에서 최신 업데이트를 설치합니다.",
      "타사 백신/보안 프로그램이 Defender를 비활성화하거나 업데이트를 가로채는지 확인하고, 해당 제품의 보호 기능을 잠시 끄거나 제거 후 재시도합니다.",
      "그래도 실패하면 네트워크 프록시/방화벽이 정의 서버 접근을 막는지 확인하고, 관리자 명령 프롬프트에서 netsh advfirewall reset 및 네트워크 설정 초기화 후 Defender 정의 업데이트를 다시 시도합니다."
    ],
    "manualSteps_en": [
      "In an elevated PowerShell, check the current Defender status and definition version, then force a definition update with Update-MpSignature -Force.",
      "If the update fails, open services.msc, verify that the Windows Defender service (WinDefend) is running, and restart it if necessary.",
      "In Windows Security > Virus & threat protection > Protection updates, check for updates and update definitions again; if it still fails, install the latest available Windows updates.",
      "Check whether a third-party antivirus/security product is disabling Defender or intercepting updates; temporarily disable or remove that product and retry.",
      "If it still fails, verify that proxies/firewalls are not blocking definition server access, then run netsh advfirewall reset and reset network settings from an elevated command prompt, and retry the Defender definition update."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-antivirus-updates"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T19:39:31.920+09:00",
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-17T19:39:31.920+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797503971931-0"
  },
  {
    "category": "네트워크",
    "code": "0x80072EFD",
    "title": "네트워크 공유 및 원격 접속 연결 시간 초과 오류 (0x80072EFD)",
    "title_en": "Network Share and Remote Connection Timeout Error (0x80072EFD)",
    "symptoms": "네트워크 공유 폴더에 접근하거나 원격 데스크톱 또는 파일 복사 작업을 시도할 때 연결이 일정 시간 후 끊기며 '작업 시간 초과' 또는 '네트워크 경로를 찾을 수 없습니다' 메시지가 표시됩니다. 다른 기기에서는 정상 접속되는데 특정 PC에서만 발생하며, 방화벽이나 VPN을 잠시 끄면 일시적으로 연결되는 경우가 있습니다. 대용량 파일 전송 중 연결이 자주 끊기고 이벤트 뷰어에 네트워크 관련 경고가 남을 수 있습니다.",
    "symptoms_en": "Accessing a network share, remote desktop, or large file copies may hang and then fail with a timeout or 'network path not found' message. The issue may occur only on one PC while other devices connect fine, and temporarily disabling firewall or VPN can make it work. Connections drop during large transfers, and Event Viewer may show related network warnings.",
    "script": "Get-NetAdapter | Enable-NetAdapterChecksumOffload -IPv4 -IPv6 -ErrorAction SilentlyContinue; Set-NetFirewallProfile -Profile Domain,Public,Private -Enabled False; Restart-NetAdapter -Name (Get-NetAdapter | Where-Object Status -eq 'Up' | Select-Object -First 1).Name",
    "manualSteps": [
      "문제 발생 PC와 대상 공유 서버 모두에서 네트워크 어댑터의 속도 및 이중 설정이 동일한지 확인합니다.",
      "Windows 방화벽 및 서드파티 보안 프로그램의 파일 및 프린터 공유 규칙을 일시적으로 허용해 재현 여부를 확인합니다.",
      "공유 대상 포트(일반적으로 445, 139)와 라우터/스위치의 연결 상태를 점검하고, 가능하면 다른 케이블과 포트를 사용합니다.",
      "이벤트 뷰어에서 시스템 및 네트워크 관련 로그를 확인해 시간 초과 시점의 연결 실패 원인을 파악합니다.",
      "문제가 지속되면 네트워크 스택을 초기화하고 공유 접속을 다시 시도합니다."
    ],
    "manualSteps_en": [
      "Check that the network adapter speed and duplex settings match on the affected PC and the target share server.",
      "Temporarily allow file and printer sharing rules in Windows Firewall and third-party security software to see if the issue reproduces.",
      "Verify the ports used by the share (typically 445 and 139) and check router/switch connectivity; try another cable and port if possible.",
      "Review System and network-related logs in Event Viewer around the timeout to identify the connection failure cause.",
      "If the issue persists, reset the network stack and retry the share connection."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/cannot-access-shared-folder-file-explorer",
      "https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797504715295-0",
    "createdAt": "2026-12-17T19:44:37.899+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T15:49:28.913+09:00",
    "updatedAt": "2026-12-20T15:49:28.913+09:00"
  },
  {
    "category": "업데이트",
    "code": "0x80240017",
    "title": "Windows 업데이트 메타데이터 다운로드 실패 (0x80240017)",
    "title_en": "Windows Update Metadata Download Failure (0x80240017)",
    "symptoms": "Windows 업데이트 확인 시 업데이트 목록을 받지 못하고 '업데이트를 확인할 수 없습니다' 또는 유사한 오류가 표시되며, 특정 업데이트만 실패하는 것이 아니라 전체 검색이 중단되는 경우가 있습니다. 네트워크 연결은 정상이고 다른 웹사이트는 열리지만 Microsoft 업데이트 서버와의 메타데이터 교환 단계에서 실패합니다. 반복 시도 후에도 같은 오류가 지속되며, 업데이트 기록에는 실패 항목만 남을 수 있습니다.",
    "symptoms_en": "When checking for updates, Windows may fail to retrieve update metadata and show a message such as 'We couldn't check for updates', with the entire scan stopping rather than one update failing. Internet access works and other sites load, but metadata exchange with Microsoft update servers fails. The same error may persist after repeated attempts, and update history may show only failed entries.",
    "script": "Get-Service wuauserv, bits, cryptsvc | Select-Object Name,Status,StartType; netsh winsock reset; Restart-Service wuauserv -Force",
    "manualSteps": [
      "Windows 업데이트 서비스를 재시작하고, 필요한 경우 BITS 및 암호화 서비스도 함께 시작합니다.",
      "네트워크 프록시 설정이 Microsoft 업데이트 서버에 접근하도록 올바르게 구성되었는지 확인합니다.",
      "날짜, 시간 및 시간대 설정이 자동인지 확인하고 시스템 시계를 동기화합니다.",
      "Windows Update 문제 해결사를 실행한 후 업데이트를 다시 확인합니다.",
      "계속 실패하면 소프트웨어 배포 폴더를 안전하게 정리한 뒤 업데이트 확인을 다시 수행합니다."
    ],
    "manualSteps_en": [
      "Restart the Windows Update service and, if needed, start BITS and the Cryptographic Services as well.",
      "Verify that proxy settings correctly allow access to Microsoft update servers.",
      "Ensure date, time, and time zone are set automatically and synchronize the system clock.",
      "Run the Windows Update troubleshooter and then check for updates again.",
      "If it still fails, safely clear the SoftwareDistribution folder and retry checking for updates."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/ko-kr/clipchamp/exporting-from-clipchamp-troubleshooting",
      "https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-troubleshooting"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797504720915-1",
    "createdAt": "2026-12-17T19:44:37.899+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T08:55:34.236+09:00",
    "updatedAt": "2026-12-20T08:55:34.236+09:00"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x800706BE",
    "title": "0x800706BE 원격 절차 호출 실패 및 하드웨어/드라이버 관련 오류",
    "title_en": "0x800706BE RPC Failure and Hardware/Driver-Related Error",
    "symptoms": "원격 관리, 서비스 제어, 또는 네트워크 기반 장치 관리 작업 중 0x800706BE 오류가 발생하며, 원격 서비스에서 명령을 실행하지 못하거나 작업이 중단될 수 있습니다. 로컬에서는 정상이지만 원격 대상에서만 실패하는 경우가 많고, RPC 관련 서비스나 네트워크 드라이버, 방화벽 설정 변경 후 증상이 나타날 수 있습니다. 시스템 로그에는 원격 호출 실패 또는 서비스 통신 오류 관련 항목이 기록될 수 있으며, 반복 시도 시 작업이 계속 실패할 수 있습니다.",
    "symptoms_en": "Remote management, service control, or network-based device management tasks may fail with 0x800706BE, preventing commands from executing on a remote service or causing operations to abort. The issue may be local-normal but remote-only, and may appear after changes to RPC-related services, network drivers, or firewall settings. System logs may record remote call failures or service communication errors, and repeated attempts may continue to fail.",
    "script": "Get-Service RpcSs, RpcEptMapper, DcomLaunch | Select-Object Name, Status, StartType; Get-WinEvent -FilterHashtable @{LogName='System'; Level=1,2,3} -MaxEvents 80 | Where-Object { $_.Message -match 'RPC|remote|0x800706BE' } | Select-Object TimeCreated, Id, ProviderName, Message | Format-List",
    "manualSteps": [
      "원격 대상과 클라이언트에서 RPC 관련 서비스(RPC, RPC Endpoint Mapper, DCOM Server Process Launcher)가 실행 중인지 확인하고 필요 시 재시작합니다.",
      "방화벽에서 RPC 및 원격 관리 관련 규칙이 허용되어 있는지 확인하고, 네트워크 프로필(공용/사설)이 적절한지 점검합니다.",
      "네트워크 어댑터 드라이버와 원격 접속에 사용되는 하드웨어(스위치, 라우터, 원격 서버)의 상태를 확인하고, 다른 경로/기기에서 재현되는지 테스트합니다.",
      "원격 서비스 이름과 대상 상태를 확인하고, 필요 시 로컬에서 동일 작업을 수행해 원격 통신 문제인지 서비스 문제인지 구분합니다.",
      "계속 실패하면 이벤트 로그를 자세히 검토하고, 원격 서버/클라이언트의 업데이트와 보안 소프트웨어를 점검한 뒤 필요 시 네트워크 구성을 초기화해 테스트합니다."
    ],
    "manualSteps_en": [
      "On the remote target and client, verify that RPC-related services (RPC, RPC Endpoint Mapper, DCOM Server Process Launcher) are running and restart them if needed.",
      "Confirm firewall rules allow RPC and remote management traffic, and check that the network profile (public/private) is appropriate.",
      "Check the network adapter driver and the hardware used for remote access (switch, router, remote server), and test whether the issue reproduces from another path/device.",
      "Verify the remote service name and target state; run the same operation locally to distinguish remote communication issues from service issues.",
      "If it persists, review event logs in detail, check updates and security software on both ends, and consider resetting network configuration for testing if needed."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/troubleshoot/windows-server/system-management-components/unable-view-roles-features-error-code-0x800706be"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797504725852-2",
    "createdAt": "2026-12-17T19:47:02.331+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T19:52:09.355+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "시스템/블루스크린",
    "code": "0xC000021A",
    "title": "레거시 로그인 셸 손상으로 인한 Windows 로그인 실패 (0xC000021A)",
    "title_en": "Windows Login Failure Due to Legacy Shell Corruption (0xC000021A)",
    "symptoms": "레거시 호환성 문제로 구형 로그인 셸이나 구형 인증 구성 요소가 최신 Windows 11/10에서 제대로 로드되지 않아 로그인 화면에서 멈추거나 '로그온할 수 없습니다' 메시지와 함께 0xC000021A 오류가 발생합니다. 최신 계정으로 로그인해도 이전 프로필의 셸 초기화 실패로 데스크톱 진입 전에 재부팅되거나 검은 화면이 유지될 수 있습니다.",
    "symptoms_en": "Legacy compatibility issues prevent the old logon shell or legacy authentication component from loading correctly on modern Windows 11/10, causing the sign-in screen to hang or showing a logon failure with 0xC000021A. Even after signing in with a current account, the desktop may not load because the old profile shell initialization fails, resulting in a reboot or a black screen.",
    "script": "powershell -Command \"Get-WinEvent -LogName System -MaxEvents 200 | Where-Object { $_.Id -eq 1000 -or $_.Id -eq 1001 } | Format-Table TimeCreated, Id, ProviderName, Message -AutoSize; Get-ItemProperty 'HKLM:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon' | Select-Object Shell, Userinit, System\"",
    "manualSteps": [
      "안전 모드로 부팅한 뒤 이전 로그인 셸 또는 구형 인증 구성 요소가 손상되었는지 이벤트 뷰어의 시스템 로그에서 확인합니다.",
      "레거시 앱 호환 모드로 실행하던 로그인 관련 도구가 있다면 제거하고, 최신 Windows에서 지원되는 인증 및 셸 구성 요소로 교체합니다.",
      "시스템 파일 검사기를 실행해 손상된 시스템 파일을 복구하고, 필요하면 이전 정상 프로필로 로그인해 새 프로필을 생성합니다.",
      "로그인 후 구형 셸 설정을 최신 기본값으로 되돌리고, 재부팅하여 로그인 및 데스크톱 진입이 정상인지 확인합니다."
    ],
    "manualSteps_en": [
      "Boot into Safe Mode and check the System event log for damage to the previous logon shell or legacy authentication components.",
      "Remove any login-related tool running in legacy app compatibility mode and replace it with authentication and shell components supported by modern Windows.",
      "Run the System File Checker to repair corrupted system files, and if needed sign in with a previously working profile to create a new profile.",
      "After sign-in, reset legacy shell settings to the current defaults and reboot to verify that sign-in and desktop access work normally."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0xc000021a--winlogin-fatal-error"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797504729356-3",
    "createdAt": "2026-12-17T19:48:09.423+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T19:52:13.056+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "파일 시스템/저장소",
    "code": "0x80070534",
    "title": "레거시 NTFS 권한 상속과 최신 Windows의 하드 링크/대체 데이터 스트림 충돌로 인한 파일 복사 실패 (0x80070534)",
    "title_en": "File Copy Failure Due to Legacy NTFS ACL Inheritance and Hard Link/ADS Conflicts on Modern Windows (0x80070534)",
    "symptoms": "오래된 NAS나 Windows XP/7 시절 백업에서 복원한 파일을 최신 Windows 10/11로 복사하거나 이동할 때 0x80070534 오류가 발생합니다. 특히 네트워크 공유에서 로컬 드라이브로 대량 복사 시 일부 파일만 실패하며, '액세스가 거부되었습니다' 또는 '파일을 만들 수 없습니다' 메시지가 함께 나타납니다. 레거시 ACL(액세스 제어 목록)이 남아 있거나 하드 링크, 대체 데이터 스트림(ADS)이 포함된 파일에서 충돌이 발생하며, 관리자 권한으로도 해결되지 않는 경우가 있습니다. 디스크 공간은 충분한데도 특정 폴더에서만 반복적으로 실패합니다.",
    "symptoms_en": "When copying or moving files restored from an old NAS or Windows XP/7 backup to a modern Windows 10/11 system, error 0x80070534 occurs. Only some files fail during bulk copies from a network share to a local drive, often accompanied by 'Access is denied' or 'The file cannot be created' messages. Conflicts arise from leftover legacy ACLs, hard links, or alternate data streams (ADS) in specific files, and this may persist even when running as administrator. Disk space is sufficient, but failures repeat only in certain folders.",
    "script": "Get-ChildItem -LiteralPath 'D:\\LegacyBackup' -Recurse -File | ForEach-Object { $acl = Get-Acl -LiteralPath $_.FullName; if ($acl.Access | Where-Object { $_.IdentityReference -like '*BUILTIN*Users*' -or $_.IdentityReference -like '*NT AUTHORITY*SYSTEM*' }) { Write-Host \"Suspicious ACL: $($_.FullName)\" } }",
    "manualSteps": [
      "실패한 파일과 폴더의 경로를 정확히 기록하고, 원본이 레거시 백업에서 복원된 것인지 확인합니다.",
      "해당 폴더의 속성 > 보안 > 고급에서 상속된 권한을 확인하고, '상속 사용 안 함' 후 필요한 권한만 명시적으로 부여합니다.",
      "대체 데이터 스트림 여부를 확인하기 위해 명령 프롬프트에서 dir /r 명령으로 파일 목록을 점검합니다.",
      "하드 링크가 의심되면 원본과 대상 경로를 다른 볼륨으로 복사한 뒤 다시 시도합니다.",
      "복사는 Robocopy를 사용해 /COPY:DAT /DCOPY:DAT /R:1 /W:1 옵션으로 메타데이터 충돌을 줄이고 재시도합니다.",
      "해결 후에도 실패하면 파일을 새 폴더에 다시 복사하고, 원본 백업 무결성을 검사합니다."
    ],
    "manualSteps_en": [
      "Record the exact paths of failed files and folders, and confirm whether the source came from a legacy backup.",
      "In folder Properties > Security > Advanced, review inherited permissions, disable inheritance, and grant only required permissions explicitly.",
      "Check for alternate data streams by running dir /r in Command Prompt and reviewing the file list.",
      "If hard links are suspected, copy the source and destination to different volumes and retry.",
      "Use Robocopy with /COPY:DAT /DCOPY:DAT /R:1 /W:1 to reduce metadata conflicts and retry.",
      "If it still fails, copy files into a new folder and verify the integrity of the original backup."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/fileio/file-security-and-access-rights",
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797504733058-4",
    "createdAt": "2026-12-17T19:49:21.956+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T19:52:13.138+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x00000111",
    "title": "드라이버 초기화 실패와 하드웨어 스택 오류로 인한 부팅 지연 (0x00000111)",
    "title_en": "Driver Initialization Failure and Hardware Stack Error Causing Boot Delays (0x00000111)",
    "symptoms": "기업 환경에서 여러 GPU·NIC·스토리지 드라이버가 동시에 로드될 때 부팅이 수 분간 멈추거나, 특정 드라이버 업데이트 후 이벤트 로그에 드라이버 초기화 실패가 반복 기록됩니다. 사용자 입장에서는 로그인 화면 진입 지연, 네트워크 드라이브 연결 실패, 간헐적 블루스크린이 함께 나타나며, 서버 재부팅 후 일부 서비스만 정상 동작하는 경우가 있습니다.",
    "symptoms_en": "In enterprise environments, boot may stall for several minutes when multiple GPU, NIC, and storage drivers load simultaneously, or driver initialization failures repeat in Event Viewer after a driver update. Users see delayed login, network drive connection failures, and intermittent blue screens; after a server reboot, only some services may work correctly.",
    "script": "Get-WinEvent -FilterHashtable @{LogName='System'; Id=4101,4102,4110,4111} -MaxEvents 50 | Format-List TimeCreated,Id,ProviderName,Message\npnputil /enum-drivers\nGet-CimInstance Win32_PnPSignedDriver | Where-Object {$_.DeviceName -match 'GPU|Network|Storage'} | Select-Object DeviceName,DriverVersion,DriverProviderName | Format-Table -AutoSize",
    "manualSteps": [
      "이벤트 뷰어에서 시스템 로그의 드라이버 초기화 관련 이벤트 ID를 확인하고, 실패한 장치 이름과 드라이버 버전을 기록합니다.",
      "장치 관리자에서 해당 장치의 드라이버 속성을 열어 롤백 가능 여부와 현재 서명 상태를 확인합니다.",
      "문제가 발생한 드라이버만 이전 버전으로 롤백하고, 재부팅 후 부팅 시간과 네트워크·스토리지 연결 상태를 확인합니다.",
      "기업 표준 드라이버 패키지로 통일할 경우, 테스트 그룹에서 먼저 적용한 뒤 배포 도구로 전체 서버에 확장합니다.",
      "부팅 지연이 지속되면 안전 모드에서 드라이버 로드 순서를 점검하고, 하드웨어 펌웨어 및 전원/냉각 상태를 함께 확인합니다."
    ],
    "manualSteps_en": [
      "Check System events for driver initialization event IDs and record the failing device name and driver version.",
      "In Device Manager, open the device properties and check rollback availability and current signature status.",
      "Roll back only the affected driver to the previous version, reboot, and verify boot time plus network and storage connectivity.",
      "When standardizing on a corporate driver package, test in a pilot group first, then deploy to all servers with your management tool.",
      "If boot delays persist, check driver load order in safe mode and verify hardware firmware, power, and cooling status."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797504733140-5",
    "createdAt": "2026-12-17T19:50:32.487+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T19:52:16.442+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x0000001F",
    "title": "커널 예외 오류로 인한 다중 드라이버 환경의 예기치 않은 재시작 (0x0000001F)",
    "title_en": "Kernel Exception Error Causing Unexpected Restarts in Multi-Driver Environments (0x0000001F)",
    "symptoms": "기업용 데스크톱과 서버에서 커널 예외 오류가 발생하며, 특히 스토리지·네트워크·보안 드라이버가 동시에 동작할 때 예기치 않은 재시작이 나타납니다. 증상은 갑작스러운 화면 꺼짐, 이벤트 로그의 오류 기록, 응용 프로그램 데이터 손실 등으로 다양합니다. 드라이버 업데이트, 가상화 확장 기능 변경, 또는 하드웨어 전원 관리 설정 변경 후 발생하는 경우가 있습니다.",
    "symptoms_en": "Enterprise desktops and servers experience kernel exception errors and unexpected restarts, especially when storage, network, and security drivers run together. Symptoms include sudden screen blackout, Event Viewer errors, and application data loss. It often appears after driver updates, virtualization extension changes, or hardware power-management settings changes.",
    "script": "Get-WinEvent -FilterHashtable @{LogName='System'; Id=1001,1018} -MaxEvents 50 | Format-List TimeCreated,Id,ProviderName,Message\nGet-CimInstance Win32_DeviceGuard | Select-Object VirtualizationBasedSecurityStatus,SecurityServicesRunning\npowercfg /a",
    "manualSteps": [
      "이벤트 로그에서 커널 예외의 발생 시각과 관련 모듈·드라이버를 확인하고, 최근 시스템 변경 이력을 대조합니다.",
      "문제가 발생한 시점의 드라이버와 펌웨어 버전을 기록한 뒤, 검증된 이전 구성으로 되돌립니다.",
      "가상화 확장 기능이나 전원 관리 설정을 변경한 경우 기본값으로 복원하고 재부팅 후 재현 여부를 확인합니다.",
      "하드웨어 진단 및 메모리 테스트를 수행하고, 서버라면 원격 관리 콘솔에서 전원·팬·온도 상태를 확인합니다.",
      "수정 후에도 재시작이 반복되면 최소 드라이버 구성으로 부팅해 원인을 분리하고, 벤더 지원팀에 로그와 구성 정보를 전달합니다."
    ],
    "manualSteps_en": [
      "Check Event Viewer for the kernel exception time and related modules or drivers, then compare with recent system change history.",
      "Record the driver and firmware versions at the time of failure, then revert to a validated prior configuration.",
      "If virtualization extensions or power-management settings were changed, restore defaults and reboot to check reproduction.",
      "Run hardware and memory diagnostics; for servers, check power, fan, and temperature status via the remote management console.",
      "If restarts continue, boot with a minimal driver set to isolate the cause and send logs and configuration details to the vendor support team."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x7f--unexpected-kernel-mode-trap"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797504736443-6",
    "createdAt": "2026-12-17T19:50:32.487+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T19:52:20.451+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "보안/백신",
    "code": "0x800706B5",
    "title": "Windows Defender 정의 업데이트 실패 및 레거시 호환 문제로 인한 보안 기능 중단",
    "title_en": "Windows Defender Definition Update Failure Due to Legacy Compatibility Issues",
    "symptoms": "Windows 보안의 바이러스 및 위협 방지에서 정의 업데이트 시 0x800706B5 오류가 반복되며, 오래된 서드파티 백신이나 구형 보안 도구가 함께 설치된 경우 실시간 보호가 비활성화되거나 정의 파일이 갱신되지 않습니다. 작업 관리자에서 보안 관련 서비스가 간헐적으로 중지되고, 보호 기능이 '사용 안 함'으로 표시되는 경우가 있습니다.",
    "symptoms_en": "Windows Security repeatedly fails to update virus definitions with 0x800706B5, especially when older third-party antivirus or legacy security tools are installed. Real-time protection may be disabled or definition files may not refresh, and security-related services can intermittently stop.",
    "script": "Get-MpComputerStatus | Select-Object AMServiceEnabled, AntivirusEnabled, RealTimeProtectionEnabled, AntivirusSignatureVersion, AntivirusSignatureLastUpdated; Get-Service WinDefend, WdNisSvc, MpSvc | Select-Object Name, Status, StartType",
    "manualSteps": [
      "Windows 보안 > 바이러스 및 위협 방지 > 보호 업데이트에서 정의 업데이트 상태를 확인합니다.",
      "설정 > 앱 > 설치된 앱에서 구형 서드파티 보안 프로그램을 제거하고 재부팅합니다.",
      "관리자 권한 PowerShell에서 Get-MpComputerStatus로 실시간 보호 및 정의 버전을 확인합니다.",
      "Windows 보안 > 설정 > 바이러스 및 위협 방지 설정 > 고급 설정에서 레거시 호환 관련 옵션이 있으면 최신 Windows 버전과 호환되는 구성으로 조정합니다.",
      "문제 지속 시 Microsoft Update 카탈로그에서 최신 Windows 보안 플랫폼 업데이트를 설치하고 재부팅합니다."
    ],
    "manualSteps_en": [
      "Check Windows Security > Virus & threat protection > Protection updates for definition update status.",
      "Remove older third-party security software from Settings > Apps > Installed apps and reboot.",
      "Run an elevated PowerShell and check real-time protection and definition version with Get-MpComputerStatus.",
      "In Windows Security > Settings > Virus & threat protection settings > Advanced settings, adjust legacy compatibility-related options if present to match the current Windows version.",
      "If the issue persists, install the latest Windows security platform update from the Microsoft Update Catalog and reboot."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-antivirus-updates"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797505125313-0",
    "createdAt": "2026-12-17T19:58:07.286+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T19:58:50.079+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x8007064A",
    "title": "구형 드라이버와 최신 Windows 간 호환 문제로 인한 장치 설치 실패",
    "title_en": "Device Installation Failure Due to Legacy Driver Compatibility with Modern Windows",
    "symptoms": "새 또는 구형 하드웨어를 연결하면 장치 관리자에 오류 표시가 생기고, 드라이버 설치 시 0x8007064A 오류가 나타날 수 있습니다. 특히 오래된 USB, 프린터, 스캐너 또는 산업용 장치 드라이버가 최신 Windows의 보안 및 드라이버 서명 요구 사항과 충돌하여 설치가 중단되거나 장치가 인식되지 않을 수 있습니다.",
    "symptoms_en": "Connecting older or new hardware may show an error in Device Manager and trigger 0x8007064A during driver installation. Legacy USB, printer, scanner, or industrial device drivers may conflict with modern Windows security and driver signing requirements, causing installation to stop or the device to be unrecognized.",
    "script": "Get-PnpDevice | Where-Object { $_.Status -ne 'OK' } | Select-Object FriendlyName, InstanceId, Status, Problem; pnputil /enum-drivers",
    "manualSteps": [
      "장치 관리자에서 문제가 있는 장치의 속성 > 일반 및 드라이버 탭에서 오류 코드와 드라이버 상태를 확인합니다.",
      "제조사 공식 사이트에서 Windows 11 또는 최신 Windows 10용 호환 드라이버를 받아 설치합니다.",
      "구형 드라이버를 제거해야 하는 경우 장치 관리자에서 장치를 제거한 후 하드웨어를 다시 연결합니다.",
      "관리자 권한 PowerShell에서 Get-PnpDevice와 pnputil /enum-drivers로 드라이버 패키지 및 장치 상태를 확인합니다.",
      "서명되지 않은 구형 드라이버가 필요한 경우 조직의 보안 정책에 따라 제한적으로 테스트하고, 가능하면 최신 호환 드라이버로 대체합니다."
    ],
    "manualSteps_en": [
      "In Device Manager, check the device's General and Driver tabs for the error code and driver status.",
      "Download and install compatible drivers for Windows 11 or the latest Windows 10 from the manufacturer's official site.",
      "If needed, remove the device in Device Manager to uninstall the old driver, then reconnect the hardware.",
      "Run Get-PnpDevice and pnputil /enum-drivers from an elevated PowerShell to check device and driver package status.",
      "If an unsigned legacy driver is required, test only under organizational security policy and prefer a modern compatible driver when possible."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/install/"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797505130081-1",
    "createdAt": "2026-12-17T19:58:07.286+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T19:58:54.112+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "정품인증",
    "code": "0xC004F012",
    "title": "볼륨 라이선스 KMS 호스트 구성 오류로 인한 정품 인증 실패 (0xC004F012)",
    "title_en": "Volume License KMS Host Configuration Failure Causing Activation Error (0xC004F012)",
    "symptoms": "기업 환경에서 볼륨 라이선스 클라이언트가 KMS 호스트에 연결되지 않아 정품 인증이 반복적으로 실패합니다. 이벤트 뷰어에 KMS 관련 오류가 기록되고, 설정 앱의 정품 인증 상태가 '정품 인증되지 않음'으로 표시되며, 일부 관리 도구가 라이선스 상태를 확인할 때 오류를 반환합니다. KMS 호스트 측 서비스나 방화벽, DNS SRV 레코드 구성 문제로 인해 클라이언트가 KMS 서버를 찾지 못하는 경우가 많습니다.",
    "symptoms_en": "In enterprise environments, volume license clients repeatedly fail activation because they cannot reach the KMS host. Event Viewer logs KMS-related errors, Settings shows Windows as not activated, and management tools may report errors when checking license status. Common causes include KMS host service issues, firewall blocking, or missing/incorrect DNS SRV records.",
    "script": "Get-CimInstance -ClassName SoftwareLicensingProduct -Filter \"PartialProductKey IS NOT NULL\" | Select-Object Name, Description, LicenseStatus, GracePeriodRemaining | Format-Table -AutoSize; slmgr /dlv",
    "manualSteps": [
      "설정 > 시스템 > 정품 인증에서 현재 인증 상태와 오류 코드를 확인합니다.",
      "관리자 권한 PowerShell에서 SoftwareLicensingProduct 정보를 조회해 라이선스 상태와 유예 기간을 확인합니다.",
      "KMS 호스트의 KMS 서비스가 실행 중인지 확인하고, 클라이언트에서 KMS 서버 주소가 올바른지 점검합니다.",
      "DNS SRV 레코드(_vlmcs._tcp)가 올바른 KMS 호스트를 가리키는지 확인하고, 필요한 경우 slmgr /skms로 KMS 서버를 명시적으로 지정합니다.",
      "방화벽에서 KMS 통신에 필요한 포트가 허용되는지 확인한 뒤 다시 정품 인증을 시도합니다.",
      "인증 후에도 실패하면 이벤트 뷰어와 KMS 호스트 로그를 비교해 연결 또는 라이선스 발급 문제를 추적합니다."
    ],
    "manualSteps_en": [
      "Check Settings > System > Activation for the current activation status and error code.",
      "Run an elevated PowerShell command to inspect SoftwareLicensingProduct details, including license status and grace period.",
      "Verify that the KMS host's KMS service is running and that clients point to the correct KMS server.",
      "Check the DNS SRV record (_vlmcs._tcp) resolves to the correct KMS host; if needed, explicitly set the KMS server with slmgr /skms.",
      "Confirm firewall rules allow the required KMS traffic, then retry activation.",
      "If activation still fails, compare Event Viewer and KMS host logs to isolate connectivity or licensing issuance issues."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-server/get-started/kms-client-activation-keys",
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/licensing-and-activation/troubleshoot-activation-error-codes"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797505602120-0",
    "createdAt": "2026-12-17T19:59:15.612+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T15:49:28.913+09:00",
    "updatedAt": "2026-12-20T15:49:28.913+09:00"
  },
  {
    "category": "정품인증",
    "code": "0xC004F038",
    "title": "KMS 인증 유예 기간 만료로 인한 대량 정품 인증 실패 (0xC004F038)",
    "title_en": "Mass Activation Failure Due to KMS Grace Period Expiration (0xC004F038)",
    "symptoms": "기업 환경의 여러 Windows 클라이언트에서 정품 인증 유예 기간이 만료되어 인증 오류가 발생합니다. 사용자가 데스크톱에서 정품 인증 알림을 확인하고, 일부 응용 프로그램이 라이선스 관련 경고를 표시하며, 관리 콘솔에서는 해당 장치들이 비인증 상태로 집계됩니다. KMS 서버와의 통신 자체는 정상일 수 있으나, 클라이언트가 주기적으로 KMS를 갱신하지 못해 유예 기간이 소진된 경우가 있습니다.",
    "symptoms_en": "Multiple Windows clients in an enterprise environment report activation errors after activation grace periods expire. Users see activation notifications, some applications show license-related warnings, and management consoles count the devices as unactivated. KMS connectivity may be normal, but clients have not renewed activation periodically and the grace period has been exhausted.",
    "script": "Get-CimInstance -ClassName SoftwareLicensingProduct -Filter \"PartialProductKey IS NOT NULL\" | Select-Object Name, LicenseStatus, GracePeriodRemaining | Sort-Object GracePeriodRemaining | Format-Table -AutoSize; slmgr /xpr",
    "manualSteps": [
      "관리 콘솔에서 비인증 또는 유예 기간 만료 장치 목록을 수집합니다.",
      "각 클라이언트에서 slmgr /xpr와 라이선스 상태 조회로 남은 유예 기간을 확인합니다.",
      "KMS 서버 연결과 시간 동기화 상태를 확인하고, 클라이언트가 올바른 KMS 호스트를 사용하는지 점검합니다.",
      "KMS 호스트의 라이선스 발급 가능 수량과 활성화 상태를 확인합니다.",
      "필요 시 클라이언트를 다시 KMS에 연결하고 정품 인증을 재실행해 유예 기간을 갱신합니다.",
      "대량 배포 환경에서는 인증 스크립트와 모니터링 알림을 구성해 재발 여부를 추적합니다."
    ],
    "manualSteps_en": [
      "Collect a list of unactivated or grace-period-expired devices from the management console.",
      "On each client, use slmgr /xpr and license status queries to check remaining grace period.",
      "Verify KMS server connectivity and time synchronization, and confirm clients use the correct KMS host.",
      "Check the KMS host's available activation capacity and activation status.",
      "If needed, re-point clients to KMS and rerun activation to refresh the grace period.",
      "In large deployments, configure activation scripts and monitoring alerts to track recurrence."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/licensing-and-activation/troubleshoot-activation-error-codes"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797505607359-1",
    "createdAt": "2026-12-17T19:59:15.612+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T20:06:51.148+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "정품인증",
    "code": "0xC004C051",
    "title": "기업용 정품 인증 서버에서 라이선스 키 활성화 거부 (0xC004C051)",
    "title_en": "Enterprise Activation Server Rejects License Key Activation (0xC004C051)",
    "symptoms": "조직에서 배포한 볼륨 라이선스 또는 기업 인증 시나리오에서 키 활성화 요청이 서버에서 거부되어 정품 인증이 실패합니다. 사용자는 정품 인증 오류를 확인하고, IT 담당자는 키 유효성, 라이선스 수량, 서버 연결 상태를 점검해야 합니다. 특정 장치나 배포 배치에서만 실패하는 경우 키 사용 한도 초과나 서버 측 정책 문제가 원인일 수 있습니다.",
    "symptoms_en": "In organization-deployed volume licensing or enterprise activation scenarios, the key activation request is rejected by the server and activation fails. Users see an activation error, while IT staff must verify key validity, license quantity, and server connectivity. If failures occur only on certain devices or deployment batches, causes may include key usage limits or server-side policy issues.",
    "script": "Get-CimInstance -ClassName SoftwareLicensingProduct -Filter \"PartialProductKey IS NOT NULL\" | Select-Object Name, Description, LicenseStatus | Format-Table -AutoSize; slmgr /dlv",
    "manualSteps": [
      "정품 인증 오류 화면에서 정확한 오류 코드와 키 관련 메시지를 기록합니다.",
      "관리자 권한 PowerShell에서 라이선스 제품 정보와 상태를 조회해 실패 지점을 확인합니다.",
      "사용 중인 라이선스 키가 유효하고 해당 Windows 버전과 호환되는지 확인합니다.",
      "라이선스 서버의 연결 상태와 남은 활성화 수량 또는 사용 한도를 확인합니다.",
      "필요 시 키를 다시 활성화하거나 대체 키로 배포하고, 실패 장치 목록을 수집합니다.",
      "서버 측 정책 및 감사 로그를 확인해 거부 사유가 키 한도, 정책, 또는 통신 문제인지 판별합니다."
    ],
    "manualSteps_en": [
      "Record the exact error code and key-related message from the activation error screen.",
      "Run an elevated PowerShell command to inspect license product details and status to identify the failure point.",
      "Confirm the license key is valid and compatible with the Windows edition in use.",
      "Check license server connectivity and remaining activation capacity or usage limits.",
      "If needed, reactivate the key or deploy an alternate key, and collect a list of failed devices.",
      "Review server-side policy and audit logs to determine whether rejection is due to key limits, policy, or connectivity."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/deployment/deploy-enterprise-licenses"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797505611148-2",
    "createdAt": "2026-12-17T19:59:15.612+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T18:44:24.693+09:00",
    "updatedAt": "2026-12-18T18:44:24.693+09:00"
  },
  {
    "category": "스토어/앱",
    "code": "0x80073CF0",
    "title": "레거시 Win32 앱의 Microsoft Store 설치 실패 (0x80073CF0)",
    "title_en": "Legacy Win32 App Installation Failure in Microsoft Store (0x80073CF0)",
    "symptoms": "Microsoft Store에서 구형 Win32 데스크톱 앱이나 패키징된 레거시 앱을 설치하려 하면 설치가 중간에 중단되고 0x80073CF0 오류가 표시됩니다. 앱 목록은 정상적으로 보이지만 설치 진행률이 멈춘 뒤 실패하며, 기존 설치 폴더나 AppData 하위 캐시에는 일부 파일이 남아 있는 경우가 있습니다. 최신 Windows 11에서는 앱 실행 시 호환성 경고가 함께 나타나거나, 설치 후 바로 실행되지 않고 '이 앱은 PC에서 실행할 수 없습니다' 메시지가 뜰 수 있습니다.",
    "symptoms_en": "Installing a legacy Win32 desktop app or packaged legacy app from Microsoft Store stalls and fails with 0x80073CF0. The app may appear in the store, but installation progress stops and then fails, sometimes leaving partial files in the install folder or AppData cache. On newer Windows 11 builds the app may show a compatibility warning or fail to launch with a message that the app cannot run on this PC.",
    "script": "Get-AppxPackage -ErrorAction SilentlyContinue | Where-Object { $_.Name -match 'Legacy|Desktop' } | Select-Object Name, PackageFullName, Status\nGet-ChildItem -Path \"$env:LOCALAPPDATA\\Packages\" -Directory -ErrorAction SilentlyContinue | Select-Object Name",
    "manualSteps": [
      "설정 > 앱 > 설치된 앱에서 해당 레거시 앱의 기존 항목을 제거하고, 필요하면 C:\\Program Files 및 C:\\Users\\<사용자>\\AppData\\Local의 관련 폴더를 정리합니다.",
      "Microsoft Store 앱을 열고 라이브러리 > 앱 업데이트를 확인한 뒤, Store 캐시를 초기화하기 위해 wsreset.exe를 실행합니다.",
      "문제 앱을 다시 설치하고, 설치 중 오류가 반복되면 관리자 권한 PowerShell에서 Appx 배포 및 관련 서비스 상태를 확인합니다.",
      "레거시 앱은 Store 설치 대신 공식 배포처의 설치 파일을 사용하고, Windows 호환성 모드로 실행해 봅니다.",
      "설치 후에도 실행이 안 되면 이벤트 뷰어의 앱 및 서비스 로그에서 배포 실패 원인을 확인하고, 최신 Windows 누적 업데이트를 적용합니다."
    ],
    "manualSteps_en": [
      "In Settings > Apps > Installed apps, remove the existing entry for the legacy app and, if needed, clean related folders under C:\\Program Files and C:\\Users\\<user>\\AppData\\Local.",
      "Open Microsoft Store, check Library > Get updates, then reset the Store cache by running wsreset.exe.",
      "Reinstall the problem app; if the error persists, open an elevated PowerShell and check Appx deployment and related service status.",
      "For legacy apps, prefer the official vendor installer and run the app in Windows compatibility mode.",
      "If it still fails to launch, check Event Viewer under App and Service logs for deployment errors and apply the latest Windows cumulative update."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797505618508-3",
    "createdAt": "2026-12-17T20:00:34.417+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T20:07:02.653+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "스토어/앱",
    "code": "0x80131700",
    "title": "레거시 COM 기반 앱의 Store 앱 의존성 충돌 (0x80131700)",
    "title_en": "Legacy COM App Dependency Conflict with Store Apps (0x80131700)",
    "symptoms": "오래된 COM/ActiveX 기반 업무용 앱을 실행하거나 Store에서 배포된 구성 요소와 함께 사용할 때 0x80131700 오류가 발생할 수 있습니다. 앱 시작 시 'COM 예외' 또는 '호출이 잘못되었습니다' 오류가 표시되고, 특정 기능만 실패하며 나머지는 정상 동작하는 경우가 많습니다. Store 앱 업데이트 후 레지스트리 등록이나 어셈블리 참조가 바뀌어 레거시 앱이 의존하던 구성 요소를 찾지 못하는 상황이 대표적입니다.",
    "symptoms_en": "Older COM/ActiveX-based business apps may fail with 0x80131700 when launched or used alongside components distributed as Store apps. The app may show a COM exception or 'call was rejected' error at startup, with only certain features failing while others work. After a Store app update, registry registration or assembly references may change, causing the legacy app to miss a dependency it previously relied on.",
    "script": "Get-ChildItem -Path \"HKLM:\\SOFTWARE\\Classes\", \"HKCU:\\SOFTWARE\\Classes\" -ErrorAction SilentlyContinue | Where-Object { $_.PSChildName -match 'COM|ActiveX' } | Select-Object PSPath\nGet-AppxPackage -ErrorAction SilentlyContinue | Select-Object Name, Version, Status",
    "manualSteps": [
      "문제가 되는 레거시 앱의 이벤트 뷰어 세부 정보를 확인해 실패한 COM 클래스 또는 프로바이더 이름을 식별합니다.",
      "해당 구성 요소의 등록 상태를 확인하고, 필요하면 공식 배포처에서 제공하는 재배포 패키지를 관리자 권한으로 설치합니다.",
      "Store 앱과 레거시 앱이 같은 구성 요소를 중복 사용하는 경우, Store 앱 버전을 이전 안정 버전으로 되돌리거나 레거시 앱 호환 설정을 조정합니다.",
      "앱을 관리자 권한으로 실행해 권한 문제인지 확인하고, 그래도 실패하면 시스템 복원 지점으로 되돌린 뒤 최근 Store 업데이트를 제거합니다.",
      "해결 후 앱을 재부팅하고, 핵심 기능과 COM 기반 작업을 다시 테스트해 정상 동작을 확인합니다."
    ],
    "manualSteps_en": [
      "Check Event Viewer details for the failing legacy app to identify the COM class or provider that failed.",
      "Verify registration for that component and, if needed, install the official redistributable package as administrator.",
      "If the Store app and legacy app share a component, roll the Store app back to a previous stable version or adjust the legacy app compatibility settings.",
      "Run the app as administrator to rule out permissions; if it still fails, restore a system restore point and remove the recent Store update.",
      "After fixing, reboot and retest core features and COM-based operations to confirm normal behavior."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/com/structure-of-com-error-codes"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797505622654-4",
    "createdAt": "2026-12-17T20:00:34.417+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T02:46:19.783+09:00",
    "updatedAt": "2026-12-19T02:46:19.783+09:00"
  },
  {
    "category": "파일 시스템/저장소",
    "code": "0x800704DD",
    "title": "기업 백업 작업에서 0x800704DD 볼륨 섀도 복사본 공간 부족 오류",
    "title_en": "0x800704DD Volume Shadow Copy Space Exhaustion During Enterprise Backup",
    "symptoms": "기업 백업 또는 이미지 백업 작업이 0x800704DD 오류로 중단되며, 볼륨 섀도 복사본 저장 공간이 부족했다는 메시지가 표시될 수 있습니다. 백업 대상 공유는 정상이고 일반 파일 쓰기도 가능하지만, 스냅샷 기반 백업이나 이전 버전 보기에서 실패가 집중됩니다. 서버나 클라이언트의 섀도 복사본 저장 영역이 가득 차면 백업 스케줄이 반복적으로 실패할 수 있습니다.",
    "symptoms_en": "Enterprise or image backup jobs fail with 0x800704DD, possibly indicating insufficient volume shadow copy storage. File writes and the backup share may work normally, but snapshot-based backups and previous versions fail. When shadow copy storage fills, backup schedules may repeatedly fail.",
    "script": "vssadmin list shadowstorage; vssadmin list shadows /for=C:; Get-WmiObject -Class Win32_ShadowStorage | Select-Object Volume,ShadowCopyFreeSpace,MaxSpace",
    "manualSteps": [
      "백업 로그에서 실패한 볼륨과 시각, 그리고 섀도 복사본 관련 메시지를 확인합니다.",
      "vssadmin list shadowstorage로 각 볼륨의 섀도 복사본 최대 크기와 여유 공간을 확인합니다.",
      "오래된 섀도 복사본을 정리하거나 저장 영역 크기를 조정하되, 복원 지점이 필요한 경우 보존 정책을 먼저 검토합니다.",
      "백업 대상 경로와 사용자 권한, 백신 검사 제외 설정을 확인하고 백업 소프트웨어를 최신 상태로 유지합니다.",
      "정리 후 소규모 백업 테스트로 성공을 확인한 뒤 전체 스케줄을 재개합니다."
    ],
    "manualSteps_en": [
      "Check backup logs for the failed volume, time, and shadow copy-related messages.",
      "Use vssadmin list shadowstorage to review maximum size and free space per volume.",
      "Remove old shadow copies or adjust storage size, reviewing retention policy first if restore points are needed.",
      "Verify backup paths, user permissions, antivirus exclusions, and keep backup software updated.",
      "After cleanup, run a small backup test and then resume the full schedule."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/vssadmin"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797505626819-5",
    "createdAt": "2026-12-17T20:01:45.266+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T20:07:07.170+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "네트워크",
    "code": "0x800704CD",
    "title": "네트워크 드라이브 매핑 실패 및 인증 오류 (0x800704CD)",
    "title_en": "Network Drive Mapping Failure and Authentication Error (0x800704CD)",
    "symptoms": "탐색기에서 네트워크 드라이브를 매핑하거나 스크립트/배치 파일에서 net use를 실행할 때 '지정된 네트워크 이름을 더 이상 사용할 수 없습니다' 또는 자격 증명 오류가 발생합니다. 매핑은 성공한 것처럼 보이지만 탐색에서 연결이 끊겨 보이고, 절전 복귀 후 다시 연결되지 않는 경우가 있습니다. 저장된 자격 증명이 오래된 서버 계정 정보와 충돌할 때 자주 나타납니다.",
    "symptoms_en": "Mapping a network drive in Explorer or running net use in a script/batch file fails with 'The network name no longer available' or credential errors. The mapping may appear successful but the connection drops in Explorer, and it often fails to reconnect after sleep. This commonly occurs when saved credentials conflict with outdated server account information.",
    "script": "net use; cmdkey /list; cmdkey /delete:<서버이름>; net use <드라이브문자>: /delete /y",
    "manualSteps": [
      "현재 연결된 네트워크 드라이브와 저장된 자격 증명을 확인합니다.",
      "오래된 자격 증명을 지우고 서버 계정 정보를 다시 입력합니다.",
      "기존 매핑을 삭제한 뒤 새 자격 증명으로 다시 매핑합니다.",
      "절전/최대 절전 후 자동 재연결이 필요하면 로그온 시 다시 연결 옵션을 설정하고 네트워크 상태 변화를 확인합니다.",
      "계속 실패하면 서버 측 공유 권한과 SMB 서명/암호화 요구 사항을 확인하고, 가능하면 IP로 접속해 이름 확인 문제를 배제합니다."
    ],
    "manualSteps_en": [
      "Check current network drive connections and saved credentials.",
      "Remove outdated credentials and re-enter the server account information.",
      "Delete the existing mapping and remap it with new credentials.",
      "If automatic reconnection after sleep/hibernate is needed, enable reconnect at sign-in and check for network state changes.",
      "If it still fails, check server-side share permissions and SMB signing/encryption requirements, and try connecting by IP to rule out name resolution."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/answers/troubleshoot/windows-client/networking/connect-to-network-drive"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797505627172-6",
    "createdAt": "2026-12-17T20:03:04.235+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T21:21:43.213+09:00",
    "updatedAt": "2026-12-19T21:21:43.213+09:00"
  },
  {
    "category": "업데이트",
    "code": "0x80240034",
    "title": "Windows 11 업데이트 다운로드 중 0x80240034 오류로 설치가 중단됨",
    "title_en": "Windows 11 Update Fails with 0x80240034 During Download and Installation",
    "symptoms": "Windows 11에서 누적 업데이트를 받을 때 다운로드 단계에서 잠시 진행되다가 갑자기 0x80240034 오류가 표시되며 설치가 중단됩니다. 업데이트 기록에는 실패가 남고, 다시 시도해도 같은 지점에서 멈추는 경우가 많습니다. 네트워크는 정상으로 보이고 다른 웹 브라우징은 문제없이 되는 경우가 흔합니다.",
    "symptoms_en": "On Windows 11, a cumulative update begins downloading and then stalls or fails with 0x80240034 before installation completes. Update history shows a failed attempt, and retrying often stops at the same point. Internet access may appear fine in browsers, so the failure is often specific to the Windows Update delivery or servicing stack.",
    "script": "Get-WindowsUpdateLog | Out-File $env:USERPROFILE\\Desktop\\WindowsUpdate.log -Encoding UTF8; Get-CimInstance -ClassName Win32_QuickFixEngineering | Select-Object -First 10",
    "manualSteps": [
      "설정 > Windows 업데이트 > 업데이트 기록에서 실패한 업데이트와 오류 코드를 확인합니다.",
      "디스크 여유 공간이 시스템 드라이브에 최소 20GB 이상 있는지 확인합니다.",
      "Windows Update 문제 해결사를 실행한 뒤 컴퓨터를 다시 시작합니다.",
      "서비스 앱에서 Windows Update 서비스를 재시작하고 업데이트를 다시 시도합니다.",
      "계속 실패하면 Microsoft Update 카탈로그에서 해당 누적 업데이트 패키지를 직접 받아 설치합니다."
    ],
    "manualSteps_en": [
      "Go to Settings > Windows Update > Update history and check the failed update and error code.",
      "Ensure the system drive has at least 20 GB of free space.",
      "Run the Windows Update troubleshooter, then restart the computer.",
      "Restart the Windows Update service in Services and try the update again.",
      "If it still fails, download the specific cumulative update package from the Microsoft Update Catalog and install it manually."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/installing-updates-features-roles/fix-windows-update-errors"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797505632409-7",
    "createdAt": "2026-12-17T20:04:14.175+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T20:07:16.782+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "정품인증",
    "code": "0xC004F069",
    "title": "KMS 클라이언트 구성 누락으로 인한 정품 인증 실패 (0xC004F069)",
    "title_en": "Windows Activation Failure 0xC004F069 Due to Missing KMS Client Configuration",
    "symptoms": "Windows 10/11에서 정품 인증 상태 확인 시 '정품 인증되지 않음'으로 표시되고, 설정 > 시스템 > 정품 인증에 '이 디바이스의 정품 인증을 위해 KMS 서버 주소를 찾을 수 없습니다' 또는 'KMS 클라이언트가 구성되지 않았습니다' 메시지가 나타납니다. slmgr /dlv 실행 시 KMS 관련 채널 정보가 비어 있거나 부분적이며, 기업/학교 네트워크에서 도메인 조인 후 KMS 호스트에 연결되지 않아 인증이 반복적으로 실패합니다. 볼륨 라이선스 미디어를 사용하는데 KMS 클라이언트 키가 제대로 등록되지 않은 경우 흔히 발생합니다.",
    "symptoms_en": "Windows 10/11 shows as not activated, with Settings > System > Activation reporting that the KMS server address cannot be found or that the KMS client is not configured. Running slmgr /dlv shows incomplete or missing KMS channel information. Common after domain join in enterprise/school networks where the KMS host cannot be reached, or when volume-license media was installed without the proper KMS client key. Activation repeatedly fails.",
    "script": "slmgr /dlv\nslmgr /ato\n",
    "manualSteps": [
      "설정 > 시스템 > 정품 인증에서 현재 인증 상태와 오류 메시지를 확인합니다.",
      "관리자 권한 명령 프롬프트에서 slmgr /dlv를 실행해 라이선스 채널과 KMS 클라이언트 구성 여부를 확인합니다.",
      "조직 IT 관리자에게 KMS 호스트 이름/포트와 올바른 KMS 클라이언트 키 설치 여부를 확인합니다.",
      "필요하면 관리자 권한 명령 프롬프트에서 slmgr /ipk <올바른_KMS_클라이언트_키>로 키를 다시 설치합니다.",
      "네트워크 연결과 DNS(서버 이름 확인)를 확인한 뒤 slmgr /ato로 인증을 다시 시도합니다.",
      "인증 후에도 실패하면 slmgr /rearm 후 재시도하고, 반복될 경우 IT 지원팀에 라이선스 이벤트 로그를 전달합니다."
    ],
    "manualSteps_en": [
      "Check Settings > System > Activation for the current activation status and error message.",
      "Run slmgr /dlv from an elevated Command Prompt to inspect the license channel and KMS client configuration.",
      "Confirm the KMS host name/port and whether the correct KMS client key is installed with your IT administrator.",
      "If needed, run slmgr /ipk <correct_KMS_client_key> from an elevated Command Prompt to reinstall the KMS client key.",
      "Verify network connectivity and DNS resolution for the server name, then run slmgr /ato to retry activation.",
      "If activation still fails, run slmgr /rearm and retry; escalate with license event logs if the issue persists."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/licensing-and-activation/troubleshoot-activation-error-codes",
      "https://learn.microsoft.com/en-us/windows-server/get-started/activation-slmgr-vbs-options"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797505636784-8",
    "createdAt": "2026-12-17T20:05:21.919+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T15:49:28.913+09:00",
    "updatedAt": "2026-12-20T15:49:28.913+09:00"
  },
  {
    "category": "정품인증",
    "code": "0xC004F039",
    "title": "정품 인증 서버 응답 지연으로 인한 일시적 인증 실패 (0xC004F039)",
    "title_en": "Windows Activation Error 0xC004F039 Caused by Activation Server Timeout",
    "symptoms": "정품 인증 시도 중 '정품 인증 서버에 연결할 수 없습니다' 또는 일시적 오류가 표시되고, 인터넷은 정상인데 인증만 실패합니다. slmgr /ato 실행 후 잠시 뒤 재시도하면 성공하는 경우가 있으며, 프록시/방화벽 환경에서 Microsoft 인증 엔드포인트 접근이 제한될 때 반복됩니다. 인증 상태는 '인증 대기' 또는 '정품 인증되지 않음'으로 바뀔 수 있습니다.",
    "symptoms_en": "Activation attempts report that the activation server cannot be reached or a transient error occurs, while general internet access works. slmgr /ato may succeed on retry, and the issue recurs behind proxies or firewalls that block Microsoft activation endpoints. Activation state may show as pending or not activated.",
    "script": "# Windows Licensing & Software Protection Service Diagnostic Script\r\n# Target: Clear License Cache & Restart Software Protection Service (sppsvc)\r\n\r\nWrite-Host \"[1/3] Restarting Software Protection Service...\" -ForegroundColor Cyan\r\nRestart-Service -Name \"sppsvc\" -Force -ErrorAction SilentlyContinue\r\n\r\nWrite-Host \"[2/3] Querying Current Licensing Status...\" -ForegroundColor Cyan\r\ncscript.exe //NoLogo \"$env:SystemRoot\\System32\\slmgr.vbs\" /dli\r\n\r\nWrite-Host \"[3/3] Re-arm License State...\" -ForegroundColor Cyan\r\ncscript.exe //NoLogo \"$env:SystemRoot\\System32\\slmgr.vbs\" /ato\r\n\r\nWrite-Host \"[+] Windows activation diagnostic complete.\" -ForegroundColor Green",
    "manualSteps": [
      "설정 > 시스템 > 정품 인증에서 현재 상태를 확인합니다.",
      "관리자 권한 명령 프롬프트에서 slmgr /ato를 실행하고 결과를 확인합니다.",
      "몇 분 후 다시 slmgr /ato를 실행해 일시적 서버 지연인지 확인합니다.",
      "프록시 사용 시 시스템 프록시 설정이 Microsoft 인증 엔드포인트에 접근 가능한지 확인합니다.",
      "방화벽/보안 소프트웨어에서 Windows 정품 인증 관련 통신을 일시적으로 허용해 재시도합니다.",
      "계속 실패하면 PC 재부팅 후 slmgr /ato를 다시 실행하고, 반복되면 Microsoft 지원 또는 조직 IT에 문의합니다."
    ],
    "manualSteps_en": [
      "Check the current status in Settings > System > Activation.",
      "Run slmgr /ato from an elevated Command Prompt and review the result.",
      "Wait a few minutes and run slmgr /ato again to determine whether the failure is transient server delay.",
      "If a proxy is used, verify that system proxy settings allow access to Microsoft activation endpoints.",
      "Temporarily allow Windows activation-related traffic through firewall/security software and retry.",
      "If it continues, reboot and run slmgr /ato again; contact Microsoft support or IT if the issue repeats."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/licensing-and-activation/troubleshoot-activation-error-codes",
      "https://learn.microsoft.com/en-us/windows/deployment/volume-activation/activate-using-active-directory-based-activation-client"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797505641344-9",
    "createdAt": "2026-12-17T20:05:21.919+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T15:49:28.913+09:00",
    "updatedAt": "2026-12-20T15:49:28.913+09:00"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x1000007E",
    "title": "레거시 드라이버와 최신 Windows 간 호환성 문제로 인한 시스템 오류(0x1000007E)",
    "title_en": "Legacy Driver Compatibility with Modern Windows Causing SYSTEM_THREAD_EXCEPTION_NOT_HANDLED (0x1000007E)",
    "symptoms": "구형 하드웨어나 오래된 드라이버(예: 오래된 사운드 카드, 프린터, 구형 네트워크 어댑터, 레거시 저장장치 컨트롤러)를 최신 Windows 10/11에 연결하면 부팅 직후 또는 특정 장치 사용 시 블루스크린과 함께 0x1000007E 오류가 발생할 수 있습니다. 증상은 시스템 멈춤, 예기치 않은 재부팅, 특정 장치 인식 실패, 이벤트 뷰어에 드라이버 관련 오류 기록, 게임이나 구형 애플리케이션 실행 시 갑작스러운 종료 등으로 나타납니다. 특히 레거시 소프트웨어와 구형 주변기기를 함께 사용할 때 간헐적으로 발생하여 원인 파악이 어려울 수 있습니다.",
    "symptoms_en": "Connecting older hardware or outdated drivers (such as legacy sound cards, printers, old network adapters, or legacy storage controllers) to modern Windows 10/11 can trigger a blue screen with 0x1000007E during boot or when a specific device is used. Symptoms include system hangs, unexpected reboots, failure to recognize certain devices, driver-related errors in Event Viewer, and sudden shutdowns when running games or legacy applications. The issue may be intermittent when legacy software and older peripherals are used together, making diagnosis difficult.",
    "script": "Get-WinEvent -FilterHashtable @{LogName='System'; Id=1001,1000,4101,4102} -MaxEvents 50 | Select-Object TimeCreated, Id, ProviderName, Message | Format-List",
    "manualSteps": [
      "이벤트 뷰어에서 시스템 로그를 열어 0x1000007E 발생 시각과 관련된 드라이버 또는 장치 이름을 확인합니다.",
      "문제가 되는 레거시 장치의 제조사 웹사이트에서 최신 Windows 10/11 호환 드라이버가 있는지 확인하고, 있으면 설치합니다.",
      "최신 드라이버가 없으면 해당 장치를 사용하지 않을 때는 장치 관리자에서 사용 안 함으로 설정하거나, 가능하면 최신 하드웨어로 교체합니다.",
      "드라이버 롤백이 가능한 경우 장치 관리자에서 이전 드라이버 버전으로 되돌립니다.",
      "호환성 문제를 줄이기 위해 Windows 업데이트를 적용하고, 필요 시 시스템 복원 지점으로 되돌립니다.",
      "구형 장치를 계속 사용해야 한다면 레거시 지원 모드나 호환 모드에서 애플리케이션을 실행하고, 안정적인지 모니터링합니다."
    ],
    "manualSteps_en": [
      "Open Event Viewer and check the System log around the time of the 0x1000007E error to identify the driver or device involved.",
      "Check the manufacturer's website for the legacy device for a Windows 10/11-compatible driver and install it if available.",
      "If no updated driver exists, disable the device in Device Manager when it is not needed, or consider replacing it with modern hardware.",
      "If a driver rollback is available, revert to the previous driver version in Device Manager.",
      "Apply Windows updates and, if needed, restore to a system restore point to reduce compatibility issues.",
      "If the legacy device must remain in use, run applications in compatibility mode and monitor stability."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/install/"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797507563494-0",
    "createdAt": "2026-12-17T20:10:07.278+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T20:39:23.908+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "성능/프리징",
    "code": "0x800706FD",
    "title": "Microsoft Store 앱 설치 중 성능 저하 및 프리징 (0x800706FD)",
    "title_en": "Performance Degradation and Freezing During Microsoft Store App Installation (0x800706FD)",
    "symptoms": "Microsoft Store에서 앱을 설치하거나 업데이트할 때 다운로드 단계가 비정상적으로 느려지고, 설치 관리자 창이 몇 분간 응답하지 않는 현상이 발생합니다. 작업 관리자에서는 AppInstaller 또는 WSAppInstall 관련 프로세스의 CPU와 디스크 사용률이 일시적으로 치솟았다가 다시 떨어지며, 시스템 전체가 잠깐 멈추는 듯한 체감을 줍니다. 설치 완료 후에도 앱이 첫 실행 시 로딩이 길고 창 전환이 둔해질 수 있습니다.",
    "symptoms_en": "When installing or updating an app from the Microsoft Store, the download phase becomes unusually slow and the installer window appears unresponsive for several minutes. Task Manager shows temporary spikes in CPU and disk usage for AppInstaller or WSAppInstall-related processes, followed by a brief system-wide stall. After installation, the app may still take a long time to launch and window switching can feel sluggish.",
    "script": "Get-AppxPackage -AllUsers | Where-Object { $_.Status -ne 'Ok' } | Select-Object Name, Status, InstallLocation\nGet-AppxPackage -AllUsers | ForEach-Object { if ($_.Status -ne 'Ok') { Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\" -ErrorAction Continue } }",
    "manualSteps": [
      "설정 > 시스템 > 저장소에서 임시 파일과 다운로드 폴더의 Store 관련 캐시를 정리한 뒤, 디스크 여유 공간이 충분한지 확인합니다.",
      "관리자 권한 PowerShell에서 AppX Deployment Service 관련 서비스를 재시작하고, 문제가 되는 앱만 다시 설치를 시도합니다.",
      "설치 중에는 다른 대용량 다운로드나 백그라운드 인덱싱을 잠시 중단하고, 프리징이 반복되면 설치를 재시작하기 전에 현재 설치 상태를 확인합니다.",
      "계속 실패하면 앱을 제거한 뒤 Store에서 다시 설치하고, 첫 실행 시 초기 캐시 생성이 끝날 때까지 기다립니다."
    ],
    "manualSteps_en": [
      "Go to Settings > System > Storage, clear temporary files and Store-related cache in the Downloads folder, and confirm there is enough free disk space.",
      "In an elevated PowerShell, restart the AppX Deployment Service-related services and retry installing only the affected app.",
      "Pause other large downloads or background indexing during installation; if freezing repeats, check the current installation state before restarting the install.",
      "If it continues, uninstall the app, reinstall it from the Store, and wait for initial cache creation on first launch."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/msix/app-installer/troubleshoot-appinstaller-issues",
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/performance/windows-based-computer-freeze-troubleshooting"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797507563909-1",
    "createdAt": "2026-12-17T20:11:21.751+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T15:49:28.913+09:00",
    "updatedAt": "2026-12-20T15:49:28.913+09:00"
  },
  {
    "category": "스토어/앱",
    "code": "0x80073D98",
    "title": "Store 앱 배포/실행 중 패키지 서명 검증 실패와 앱 멈춤 (0x80073D98)",
    "title_en": "Store App Deployment/Launch Failure Due to Package Signature Validation Error (0x80073D98)",
    "symptoms": "Microsoft Store에서 배포된 앱이나 사이드로드된 앱 패키지가 설치 또는 첫 실행 단계에서 중단되며, 앱이 시작되자마자 창이 닫히거나 응답 없이 멈출 수 있습니다. 이벤트 뷰어에는 앱 패키지 배포 또는 서명 검증 관련 경고가 남을 수 있고, 같은 앱이 다른 사용자 계정에서는 정상 실행되는 경우도 있습니다. 시스템 성능 저하는 뚜렷하지 않을 수 있지만 앱 전환 시 짧은 프리징이 발생할 수 있습니다.",
    "symptoms_en": "Apps distributed through the Microsoft Store or sideloaded package may stop during installation or first launch, closing immediately or becoming unresponsive. Event Viewer may show warnings related to app package deployment or signature validation, and the same app may run correctly under another user account. System performance may not be clearly affected, but brief freezes can occur when switching to the app.",
    "script": "Get-AppxPackage -All | Where-Object { $_.Status -ne 'Ok' } | Select-Object Name, PackageFullName, Status\nGet-AppxPackage -All | ForEach-Object { if ($_.Status -ne 'Ok') { Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\" -ErrorAction Continue } }",
    "manualSteps": [
      "설정 > 앱 > 설치된 앱에서 문제가 되는 앱을 제거했다가 Store 또는 신뢰할 수 있는 원본에서 다시 설치합니다.",
      "이벤트 뷰어에서 애플리케이션 및 Microsoft-Windows-AppXDeployment 관련 로그를 확인해 서명 또는 패키지 손상 단서를 찾습니다.",
      "사이드로드한 경우 신뢰할 수 있는 출처의 패키지인지 확인하고, 실행 정책 및 앱 설치 허용 설정이 현재 사용자 또는 시스템 설정과 맞는지 점검합니다.",
      "재설치 후에도 실행이 멈추면 새 사용자 계정에서 테스트하여 프로필 손상 여부를 구분하고, 필요하면 시스템 파일 및 앱 패키지 재등록을 진행합니다."
    ],
    "manualSteps_en": [
      "In Settings > Apps > Installed apps, remove the affected app and reinstall it from the Store or a trusted source.",
      "Check Application and Microsoft-Windows-AppXDeployment logs in Event Viewer for signature or package corruption clues.",
      "For sideloading, verify the package comes from a trusted source and check that app installation and execution policy settings match the current user or system configuration.",
      "If launch still fails after reinstall, test in a new user account to rule out profile corruption, then run system file and app package re-registration steps if needed."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/how-to-troubleshoot-app-package-signature-errors"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797507575653-2",
    "createdAt": "2026-12-17T20:11:21.751+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T20:39:37.112+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "성능/프리징",
    "code": "0x80070670",
    "title": "Windows Update 구성 중 성능 저하 및 프리징 (0x80070670)",
    "title_en": "Windows Update Configuration Hangs and Freezes with Performance Degradation (0x80070670)",
    "symptoms": "Windows Update가 '업데이트 구성 중' 단계에서 수십 분 이상 멈춤. CPU 사용률이 100%에 근접하거나 디스크 활동이 간헐적으로 치솟았다가 다시 0으로 떨어지며, 탐색기와 입력 반응이 눈에 띄게 느려짐. 재부팅 후 일부 업데이트가 '설치 실패'로 남고, 같은 오류가 반복될 수 있음. 시스템 복원 지점은 정상이나 업데이트 서비스 재시작 후에도 증상이 지속되는 경우가 있음.",
    "symptoms_en": "Windows Update stalls at 'Working on updates' or 'Configuring updates' for tens of minutes. CPU usage approaches 100% or disk activity spikes intermittently before dropping to zero, and Explorer or input response becomes noticeably sluggish. After reboot, some updates remain marked as failed and the same error may recur. System Restore points are intact, but symptoms can persist even after restarting update services.",
    "script": "Get-Service wuauserv, bits, msiserver | Select Name,Status,StartType\nGet-ItemProperty 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\WindowsUpdate\\Services' -ErrorAction SilentlyContinue\nGet-WinEvent -LogName 'System' -MaxEvents 200 | Where-Object { $_.ProviderName -match 'WindowsUpdateClient|Service Control Manager' } | Select TimeCreated,Id,LevelDisplayName,Message | Format-List",
    "manualSteps": [
      "먼저 전원 연결과 안정적인 네트워크를 확인한 뒤, 설정 > Windows 업데이트 > 업데이트 기록에서 실패한 업데이트의 정확한 KB 번호와 오류 코드를 기록합니다.",
      "서비스(services.msc)에서 Windows Update, Background Intelligent Transfer Service, Windows Installer를 순서대로 중지한 뒤 C:\\Windows\\SoftwareDistribution 폴더를 SoftwareDistribution_old로 이름 변경합니다.",
      "같은 순서로 서비스를 자동 시작으로 다시 시작하고, Windows Update 문제 해결사를 실행한 후 수동 업데이트를 다시 시도합니다.",
      "프리징이 지속되면 안전 모드에서 업데이트를 시도하거나, 디스크 여유 공간(시스템 드라이브 최소 15~20GB)과 RAM/가상 메모리 설정을 확인합니다.",
      "반복되면 최신 누적 업데이트와 드라이버(특히 저장 장치 및 칩셋)를 적용하고, 이벤트 뷰어의 System 및 WindowsUpdateClient 로그를 수집해 지원팀에 전달합니다."
    ],
    "manualSteps_en": [
      "Confirm power and a stable network connection, then open Settings > Windows Update > Update history and record the exact KB number and error code for the failed update.",
      "In services.msc, stop Windows Update, Background Intelligent Transfer Service, and Windows Installer in order, then rename C:\\Windows\\SoftwareDistribution to SoftwareDistribution_old.",
      "Restart those services as Automatic, run the Windows Update troubleshooter, and try a manual update again.",
      "If freezing persists, try the update in Safe Mode and check free disk space (at least 15-20GB on the system drive) plus RAM/pagefile settings.",
      "If it repeats, install the latest cumulative update and drivers (especially storage and chipset), then collect System and WindowsUpdateClient event logs for support."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/windows/deployment/update/"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797507577114-3",
    "createdAt": "2026-12-17T20:13:04.050+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T20:39:37.439+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "성능/프리징",
    "code": "0x80070429",
    "title": "백그라운드 앱 및 시작 프로그램 충돌로 인한 시스템 프리징과 성능 저하 (0x80070429)",
    "title_en": "System Freezing and Performance Degradation Caused by Background App and Startup Program Conflicts (0x80070429)",
    "symptoms": "특정 시점(부팅 직후, 앱 전환 시, 백업/인덱싱 작업 중)에 화면이 수 초에서 수 분간 멈추거나 입력 지연이 급격히 심해짐. 작업 관리자에서 여러 백그라운드 프로세스의 CPU/디스크 사용률이 동시에 치솟고, 일부 앱은 '응답 없음' 상태가 됨. 안전 모드에서는 증상이 줄어들지만 정상 부팅에서는 재발하며, 최근 설치한 앱이나 드라이버 업데이트와 시간적으로 연관되는 경우가 있음.",
    "symptoms_en": "The screen freezes for seconds to minutes or input latency spikes sharply at specific times (right after boot, when switching apps, or during backup/indexing). Task Manager shows multiple background processes with simultaneous high CPU/disk usage, and some apps become 'Not Responding'. Symptoms lessen in Safe Mode but return on normal boot, often correlating with a recently installed app or driver update.",
    "script": "Get-CimInstance Win32_StartupCommand | Select Name,Command,Location,User | Format-Table -AutoSize\nGet-Process | Sort-Object CPU -Descending | Select -First 15 Name,Id,CPU,WorkingSet,PagedMemorySize | Format-Table -AutoSize\nGet-Service | Where-Object { $_.Status -eq 'Running' -and $_.StartType -ne 'Disabled' } | Select Name,DisplayName,Status | Sort Name | Format-Table -AutoSize",
    "manualSteps": [
      "작업 관리자 > 시작 앱에서 최근 설치한 앱과 불필요한 시작 프로그램을 사용 안 함으로 설정하고, 재부팅 후 증상이 줄어드는지 확인합니다.",
      "설정 > 개인 정보 및 보안 > 백그라운드 앱에서 불필요한 앱의 백그라운드 활동을 제한하고, 인덱싱/백업/동기화 작업이 겹치는 시간대를 피합니다.",
      "이벤트 뷰어 > Windows 로그 > 시스템에서 프리징 시점의 오류/경고(특히 Application, Service Control Manager, Disk)를 확인하고, 신뢰할 수 없는 최근 설치 항목을 제거합니다.",
      "클린 부팅으로 타사 서비스 영향을 배제한 뒤, 문제가 사라지면 서비스를 절반씩 다시 켜서 원인을 좁힙니다.",
      "해결 후 최신 누적 업데이트와 그래픽/저장 장치/칩셋 드라이버를 적용하고, 메모리 진단 및 디스크 상태(건강/오류)를 점검합니다."
    ],
    "manualSteps_en": [
      "In Task Manager > Startup apps, disable recently installed and unnecessary startup programs, reboot, and check whether symptoms decrease.",
      "In Settings > Privacy & security > Background apps, limit background activity for unnecessary apps and avoid overlapping indexing/backup/sync windows.",
      "In Event Viewer > Windows Logs > System, check errors/warnings around the freeze (Application, Service Control Manager, Disk) and remove untrusted recent installs.",
      "Use a clean boot to rule out third-party services; once symptoms disappear, re-enable services in halves to isolate the cause.",
      "After fixing, apply the latest cumulative update and graphics/storage/chipset drivers, and run memory diagnostics and disk health/error checks."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/windows/security/"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797507577440-4",
    "createdAt": "2026-12-17T20:13:04.050+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T20:39:38.171+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "성능/프리징",
    "code": "0x80070780",
    "title": "네트워크 드라이브 접근 시 시스템 프리징과 성능 저하 (0x80070780)",
    "title_en": "System Freezing and Performance Degradation When Accessing Network Drives (0x80070780)",
    "symptoms": "탐색기에서 네트워크 드라이브나 공유 폴더를 열거나 파일을 복사할 때 응답이 멈추며, 작업 표시줄/데스크톱이 일시적으로 얼어붙는 느낌이 듦. 해당 공유에 접근이 실패하면 '현재 위치를 사용할 수 없습니다' 또는 경로 오류가 표시되고, 재시도 시 간헐적으로 성공하기도 함. 서버 측 지연이나 인증 문제가 있을 때 증상이 심해지며, 로컬 드라이브는 정상인 경우가 많음.",
    "symptoms_en": "Opening a network drive or shared folder in Explorer or copying files causes unresponsiveness, with the taskbar/desktop appearing temporarily frozen. If access to the share fails, 'You can't currently access this location' or a path error appears, and retries may intermittently succeed. Symptoms worsen with server-side latency or authentication issues, while local drives often remain normal.",
    "script": "Get-SmbConnection | Select ServerName,ShareName,Dialect,NumOpens,SecondsSinceLastActivity | Format-Table -AutoSize\nGet-SmbMapping | Select LocalPath,RemotePath,Status,DisconnectedTime | Format-Table -AutoSize\nGet-ChildItem -LiteralPath '\\\\server\\share' -ErrorAction Stop | Select -First 10 FullName,Length,LastWriteTime | Format-Table -AutoSize",
    "manualSteps": [
      "네트워크 드라이브 연결을 해제하고 다시 연결하며, 자격 증명을 다시 입력해 인증 문제를 배제합니다.",
      "공유 서버와의 네트워크 지연/패킷 손실을 확인하고(핑/트레이스트), VPN이나 프록시를 사용 중이면 잠시 해제해 비교합니다.",
      "탐색기 > 옵션 > 보기에서 '폴더 창 항상 표시' 등 불필요한 네트워크 탐색 옵션을 줄이고, 오프라인 파일/동기화 클라이언트 충돌을 확인합니다.",
      "SMB 클라이언트/서버 관련 서비스와 네트워크 어댑터 드라이버를 최신 상태로 유지하고, 가능하면 다른 스위치/케이블 또는 유선 연결로 테스트합니다.",
      "반복되면 서버 공유 권한과 SMB 서명/암호화 설정을 점검하고, 이벤트 뷰어의 System 및 SMB 관련 로그와 네트워크 추적을 수집해 관리자에게 전달합니다."
    ],
    "manualSteps_en": [
      "Disconnect and reconnect the network drive, re-entering credentials to rule out authentication issues.",
      "Check network latency/packet loss to the share server (ping/tracert) and temporarily disable VPN or proxy to compare.",
      "In Explorer > Options > View, reduce unnecessary network browsing options and check conflicts with Offline Files/sync clients.",
      "Keep SMB client/server-related services and network adapter drivers current, and test with another switch/cable or a wired connection if possible.",
      "If it persists, review share permissions and SMB signing/encryption settings, and collect System/SMB-related event logs and network traces for the administrator."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/answers/questions/2836117/0x80070780"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797507578171-5",
    "createdAt": "2026-12-17T20:13:04.050+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T20:39:40.824+09:00",
    "verificationStatus": "verified"
  },
  {
    "id": "gh-0x88890006-mxrl3vd3-1",
    "category": "오디오/사운드",
    "code": "0x88890006",
    "title": "Windows 10/11 오디오 끝점 초기화 실패: AUDCLNT_E_NOT_INITIALIZED (0x88890006) — 오디오 엔진과 엔드포인트 간 초기화 불일치 진단 및 복구",
    "title_en": "Windows 10/11 Audio Endpoint Initialization Failure: AUDCLNT_E_NOT_INITIALIZED (0x88890006) — Diagnosing and Repairing Audio Engine/Endpoint Initialization Mismatch",
    "symptoms": "오디오 장치가 목록에 보이지만 재생/녹음 시 소리가 나지 않거나, 앱이 '오디오 장치를 사용할 수 없습니다' 오류를 표시합니다. 이벤트 뷰어에 오디오 엔드포인트 관련 초기화 실패 기록이 남고, 특정 앱(브라우저, 게임, 회의 앱)에서만 실패하거나 모든 앱에서 동시에 실패할 수 있습니다. 오디오 서비스나 엔드포인트 빌더는 실행 중인데도 끝점 상태가 비정상(일시 중지/사용 안 함)으로 남는 경우가 있습니다.",
    "symptoms_en": "Audio devices appear in the device list but produce no sound during playback or recording, or apps report that the audio device is unavailable. Event Viewer may show audio endpoint initialization failures, and the failure may affect only certain apps (browsers, games, meeting apps) or all apps at once. The Windows Audio and Audio Endpoint Builder services may appear running while endpoint state remains abnormal (paused/disabled).",
    "script": "Get-PnpDevice -Class AudioEndpoint, Media -Status Error, Unknown, Deactivated -ErrorAction SilentlyContinue | Select-Object Status, Class, FriendlyName, InstanceId | Format-Table -AutoSize\nGet-Service -Name Audiosrv, AudioEndpointBuilder | Select-Object Name, Status, StartType\nGet-ItemProperty -Path 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\MMDevices\\Audio\\Render' -ErrorAction SilentlyContinue | Select-Object PSChildName\nGet-ItemProperty -Path 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\MMDevices\\Audio\\Capture' -ErrorAction SilentlyContinue | Select-Object PSChildName",
    "manualSteps": [
      "설정 > 시스템 > 소리에서 출력/입력 장치를 확인하고, 사용 중인 장치를 '기본 장치'로 설정한 뒤 장치를 사용 안 함/사용으로 다시 전환해 끝점 상태를 새로 고칩니다.",
      "관리자 권한 PowerShell에서 오디오 서비스와 엔드포인트 빌더를 재시작합니다: Restart-Service -Name Audiosrv, AudioEndpointBuilder (필요 시 Stop-Service 후 Start-Service).",
      "이벤트 뷰어 > Windows 로그 > 시스템에서 오디오/엔드포인트 관련 오류 시간을 확인하고, 문제가 발생한 앱과 장치(내장/블루투스/USB)를 분리해 재현 범위를 좁힙니다.",
      "장치 관리자에서 오디오 입력/출력 및 사운드, 비디오 및 게임 컨트롤러의 해당 장치에 대해 '드라이버 업데이트'와 '장치 제거(드라이버 삭제 체크)' 후 재부팅하여 재검출을 유도합니다.",
      "복구 후에도 지속되면 시스템 파일/이미지 무결성 검사를 실행합니다: sfc /scannow 및 DISM /Online /Cleanup-Image /RestoreHealth, 이후 재부팅하여 오디오 테스트를 반복합니다."
    ],
    "manualSteps_en": [
      "In Settings > System > Sound, verify the output/input device, set the active device as default, then toggle the device Disable/Enable to refresh the endpoint state.",
      "Restart audio services from an elevated PowerShell: Restart-Service -Name Audiosrv, AudioEndpointBuilder (stop then start if required).",
      "Check Event Viewer > Windows Logs > System for audio/endpoint errors around the failure time, and isolate whether the issue affects all apps or only specific apps and specific devices (internal, Bluetooth, USB).",
      "In Device Manager, update the driver for the relevant audio input/output and sound, video and game controllers devices, and if needed uninstall the device (check delete driver) and reboot to force re-detection.",
      "If it persists, run integrity repairs: sfc /scannow and DISM /Online /Cleanup-Image /RestoreHealth, then reboot and repeat audio tests."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/windows/win32/api/audioclient/nf-audioclient-iaudioclient-initialize"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T13:15:13.060Z",
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "AUDCLNT_E_NOT_INITIALIZED",
      "오디오 끝점 초기화 실패",
      "오디오 서비스 재시작",
      "Windows 오디오 장치 소리 안 남",
      "audio endpoint initialization error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-17T13:15:13.060Z",
    "updatedAt": "2026-12-17T13:15:13.060Z",
    "verifiedAt": "2026-12-17T13:15:13.060Z",
    "verificationStatus": "verified"
  },
  {
    "id": "gh-0x88890007-mxrl3vkw-2",
    "category": "오디오/사운드",
    "code": "0x88890007",
    "title": "Windows 10/11 오디오 끝점 사용 불가: AUDCLNT_E_DEVICE_INVALIDATED (0x88890007) — 장치 재열거/출력 경로 변경 후 오디오 스트림 복구",
    "title_en": "Windows 10/11 Audio Endpoint Unavailable: AUDCLNT_E_DEVICE_INVALIDATED (0x88890007) — Recovering Audio Streams After Device Re-enumeration or Output Path Change",
    "symptoms": "오디오 장치를 뽑았다 꽂거나 블루투스 연결/해제, 절전 복귀, 출력 장치 변경 직후 재생이 끊기거나 '오디오 장치가 더 이상 사용할 수 없습니다' 오류가 발생합니다. 앱은 이미 열린 스트림을 계속 사용하려다 실패하고, 장치를 다시 선택해도 일부 앱은 재시작 전까지 소리가 복구되지 않습니다. 이벤트 로그에 장치 제거/재구성 관련 경고가 남을 수 있습니다.",
    "symptoms_en": "Audio stops or fails after unplugging/replugging, Bluetooth connect/disconnect, sleep/resume, or changing the output device, often with errors stating the audio device is no longer available. Apps keep using an already-open stream and fail until restarted; selecting the device again may not restore sound in some apps. Event logs may show device removal/reconfiguration warnings.",
    "script": "Get-PnpDevice -Class AudioEndpoint, Media -Status OK, Error, Unknown | Select-Object Status, Class, FriendlyName, InstanceId | Format-Table -AutoSize\nGet-Service -Name Audiosrv, AudioEndpointBuilder | Select-Object Name, Status\nGet-ChildItem 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\MMDevices\\Audio\\Render' -ErrorAction SilentlyContinue | ForEach-Object { Get-ItemProperty $_.PSPath -ErrorAction SilentlyContinue | Select-Object PSChildName, @{n='Enabled';e={$_.Properties['{a45c254e-df1c-4efd-8020-67d146a850e0},2}'}}",
    "manualSteps": [
      "문제 발생 시 출력/입력 장치를 다른 장치로 변경했다가 원래 장치로 다시 선택해 새 스트림을 생성하게 합니다.",
      "블루투스/USB 오디오인 경우 연결을 해제하고 재연결하며, 필요 시 장치 관리자에서 해당 오디오 장치를 사용 안 함/사용으로 전환해 재열거를 유도합니다.",
      "오디오 서비스와 엔드포인트 빌더를 재시작한 뒤 앱을 완전히 종료하고 다시 실행해 기존 무효 스트림을 정리합니다.",
      "절전/최대 절전 복귀 후 반복되면 전원 관리에서 해당 오디오/USB 장치의 '전원 절약을 위해 이 장치를 끌 수 있음' 옵션을 확인하고 조정합니다.",
      "지속되면 드라이버 재설치(장치 제거 후 재부팅)와 함께 sfc /scannow 및 DISM /Online /Cleanup-Image /RestoreHealth를 실행합니다."
    ],
    "manualSteps_en": [
      "When it occurs, switch the output/input device to another device and back to the original device so a new stream is created.",
      "For Bluetooth/USB audio, disconnect and reconnect; if needed, disable/enable the audio device in Device Manager to force re-enumeration.",
      "Restart the audio and endpoint builder services, fully close and reopen the app to clear stale invalid streams.",
      "If it recurs after sleep/hibernate, check power management options for the audio/USB device (allow the computer to turn off this device to save power) and adjust as needed.",
      "If persistent, reinstall the driver (uninstall device and reboot) and run sfc /scannow and DISM /Online /Cleanup-Image /RestoreHealth."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/coreaudio/recovering-from-an-invalid-device-error"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T13:15:13.060Z",
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "AUDCLNT_E_DEVICE_INVALIDATED",
      "오디오 장치 무효화",
      "블루투스 오디오 끊김",
      "오디오 스트림 재시작",
      "audio device invalidated fix"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-17T13:15:13.060Z",
    "updatedAt": "2026-12-17T13:15:13.060Z",
    "verifiedAt": "2026-12-17T13:15:13.060Z",
    "verificationStatus": "verified"
  },
  {
    "id": "gh-0x88890005-mxrl3xvi-3",
    "category": "오디오/사운드",
    "code": "0x88890005",
    "title": "Windows 10/11 오디오 끝점 접근 거부/초기화 권한 문제: AUDCLNT_E_ACCESSDENIED (0x88890005) — 앱 권한·세션·독점 모드 충돌 진단 및 복구",
    "title_en": "Windows 10/11 Audio Endpoint Access Denied: AUDCLNT_E_ACCESSDENIED (0x88890005) — Diagnosing App Permissions, Session, and Exclusive-Mode Conflicts",
    "symptoms": "특정 앱에서만 오디오가 열리지 않거나 '액세스가 거부되었습니다' 관련 오류가 발생하며, 다른 앱은 정상일 수 있습니다. 독점 모드(배타적 모드)를 사용하는 앱/드라이버가 끝점을 점유한 경우 새 스트림이 실패할 수 있고, 사용자 세션/서비스 세션 불일치나 권한 설정 문제로도 발생할 수 있습니다. 시스템 전체 소리가 정상인데 특정 앱에서만 실패하는 패턴이 흔합니다.",
    "symptoms_en": "Only specific apps fail to open audio or report access-denied-related errors while other apps work fine. An app or driver using exclusive mode may hold the endpoint, causing new stream requests to fail; session/permission mismatches or service-session issues can also contribute. A common pattern is system audio working normally but one app failing.",
    "script": "Get-PnpDevice -Class AudioEndpoint -Status OK | Select-Object FriendlyName, InstanceId | Format-Table -AutoSize\nGet-Service -Name Audiosrv, AudioEndpointBuilder | Select-Object Name, Status, StartType\nGet-Process | Where-Object { $_.Name -match 'chrome|msedge|discord|vlc|spotify' } | Select-Object Name, Id, SessionId",
    "manualSteps": [
      "문제가 되는 앱을 종료하고, 다른 앱(예: 기본 미디어 플레이어)으로 시스템 오디오가 정상인지 확인해 앱 문제인지 시스템 문제인지 구분합니다.",
      "해당 앱의 오디오 출력 설정을 다른 장치로 변경하거나, 앱의 독점 모드/배타적 모드 옵션이 있으면 해제합니다.",
      "오디오 서비스와 엔드포인트 빌더를 재시작하고, 필요 시 로그오프/로그온 또는 재부팅으로 세션과 장치 접근 권한을 새로 만듭니다.",
      "장치 관리자에서 오디오 장치의 독점 모드 관련 설정을 확인하고, 동시에 오디오를 사용하는 앱 수를 줄여 충돌을 제거합니다.",
      "지속되면 드라이버 재설치와 sfc /scannow 및 DISM /Online /Cleanup-Image /RestoreHealth를 실행하고, 앱 업데이트/재설치도 함께 확인합니다."
    ],
    "manualSteps_en": [
      "Close the affected app and test system audio with another app (e.g., the default media player) to determine whether the issue is app-specific or system-wide.",
      "Change the app's output device to another device, and disable any exclusive/exclusive-mode option in the app if available.",
      "Restart the audio and endpoint builder services, then sign out/sign in or reboot to refresh session and device access permissions.",
      "Check exclusive-mode-related settings for the audio device in Device Manager and reduce the number of apps using audio simultaneously to eliminate conflicts.",
      "If persistent, reinstall the driver and run sfc /scannow and DISM /Online /Cleanup-Image /RestoreHealth, and also check for app updates/reinstall."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/access-denied-access-smb-file-share"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-17T13:15:13.060Z",
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "AUDCLNT_E_ACCESSDENIED",
      "오디오 액세스 거부",
      "독점 모드 오디오 충돌",
      "특정 앱 소리 안 남",
      "audio access denied fix"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-17T13:15:13.060Z",
    "updatedAt": "2026-12-17T13:15:13.060Z",
    "verifiedAt": "2026-12-17T13:15:13.060Z",
    "verificationStatus": "verified"
  },
  {
    "category": "스토어/앱",
    "code": "0x80131500",
    "title": "Store 앱 업데이트 중 인증/라이선스 확인 실패 (0x80131500)",
    "title_en": "Store app update fails during license or authentication check (0x80131500)",
    "symptoms": "Microsoft Store에서 이미 설치된 앱의 업데이트를 진행할 때 다운로드가 거의 끝난 뒤 오류가 발생하며 업데이트가 취소됩니다. '앱을 업데이트할 수 없습니다' 또는 '라이선스 확인에 실패했습니다' 같은 메시지가 표시되고, 앱은 이전 버전으로 계속 실행됩니다. Store 앱 자체는 열리지만 내 라이브러리에서 업데이트 버튼이 비활성화되거나 실패할 수 있습니다. 계정 전환, Store 캐시 초기화, 시간 설정 변경을 시도해도 해결되지 않으면 앱 라이선스 토큰과 사용자 프로필 간 불일치가 원인일 수 있습니다.",
    "symptoms_en": "Updating an already installed app in Microsoft Store fails near the end of the download and the update is canceled. Messages such as 'We couldn't update the app' or 'License check failed' may appear, while the app continues running the previous version. The Store may still open, but the update button in Library is disabled or fails. If account switching, Store cache reset, and time settings do not help, the cause may be a mismatch between the app license token and the user profile.",
    "script": "Get-AppxPackage | Where-Object { $_.Name -match '<앱이름>' } | Select-Object Name, PackageFullName, Version, Status\nGet-AppxPackage | ForEach-Object { Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\" -ErrorAction Continue }",
    "manualSteps": [
      "Store에 로그인한 계정이 앱을 구매한 계정과 일치하는지 확인하고, 필요하면 로그아웃 후 다시 로그인합니다.",
      "설정 > 시간 및 언어 > 날짜 및 시간에서 자동 시간 설정과 자동 시간대 설정이 켜져 있는지 확인합니다.",
      "실행(Win+R)에 wsreset.exe를 입력해 Store 캐시를 초기화하고 Store를 다시 엽니다.",
      "관리자 권한 PowerShell에서 문제 앱의 패키지 상태를 확인하고, 필요 시 해당 패키지를 다시 등록합니다.",
      "설정 > 앱 > 설치된 앱에서 해당 앱의 이전 버전을 제거한 뒤 Store에서 최신 버전을 다시 설치합니다.",
      "회사 또는 학교 계정으로 로그인한 경우 조직 정책 때문에 업데이트가 차단될 수 있으므로 관리자에게 라이선스 및 앱 배포 정책을 확인합니다.",
      "재부팅 후 Store > 라이브러리 > 업데이트 받기에서 다시 업데이트를 시도합니다."
    ],
    "manualSteps_en": [
      "Confirm that the account signed into the Store matches the account that purchased the app, and sign out and back in if needed.",
      "Enable automatic time and automatic time zone settings under Settings > Time & language > Date & time.",
      "Reset the Store cache by running wsreset.exe from Run (Win+R) and reopen the Store.",
      "Check the package status of the affected app in an elevated PowerShell and re-register the package if required.",
      "Remove the previous version of the app under Settings > Apps > Installed apps, then install the latest version from the Store.",
      "If signed in with a work or school account, check with the administrator whether organizational policy is blocking updates or app deployment.",
      "Restart and try updating again from Store > Library > Get updates."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/ko-kr/internet-explorer/internet-explorer-help"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797573818757-0",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T21:31:06.754+09:00",
    "createdAt": "2026-12-18T15:03:42.743+09:00",
    "updatedAt": "2026-12-19T21:31:06.754+09:00"
  },
  {
    "category": "보안/백신",
    "code": "0x8007067A",
    "title": "Microsoft Defender 바이러스 백신 정의 업데이트 실패 0x8007067A: 보안 인텔리전스 다운로드/설치 차단",
    "title_en": "Microsoft Defender Antivirus definition update fails with 0x8007067A: security intelligence download/install blocked",
    "symptoms": "Windows 보안 > 바이러스 및 위협 방지에서 정의 업데이트 시 0x8007067A 오류가 반복되고, Defender 정의 파일이 갱신되지 않아 보호 수준이 오래된 상태로 유지됩니다. 업데이트 서비스나 네트워크 프록시/보안 소프트웨어 간섭으로 다운로드가 중단되는 경우가 있습니다.",
    "symptoms_en": "Windows Security > Virus & threat protection shows repeated 0x8007067A errors when updating definitions, and Defender signatures remain outdated. The update may be interrupted by service, proxy, or third-party security software interference.",
    "script": "$ErrorActionPreference = 'Stop'\ntry {\n  $svc = Get-Service -Name 'WinDefend' -ErrorAction SilentlyContinue\n  if ($svc) { Start-Service -Name 'WinDefend' }\n  $mp = Get-MpComputerStatus\n  Write-Host \"AMRunningMode: $($mp.AMRunningMode)\"\n  Write-Host \"AntivirusSignatureVersion: $($mp.AntivirusSignatureVersion)\"\n  Write-Host \"AntivirusSignatureLastUpdated: $($mp.AntivirusSignatureLastUpdated)\"\n  $result = Update-MpSignature -Force\n  Write-Host \"Update-MpSignature result: $result\"\n} catch {\n  Write-Host \"Error: $($_.Exception.Message)\"\n  exit 1\n}",
    "manualSteps": [
      "Windows 보안 > 바이러스 및 위협 방지 > 보호 업데이트에서 정의 업데이트 상태를 확인하고, 0x8007067A가 반복되는지 기록합니다.",
      "관리자 권한 PowerShell에서 WinDefend 서비스 상태를 확인하고, 중지된 경우 시작한 뒤 Update-MpSignature -Force로 정의를 다시 업데이트합니다.",
      "프록시/방화벽 또는 타사 백신/보안 프로그램이 Microsoft Defender 정의 업데이트 트래픽을 차단하지 않는지 확인하고, 필요하면 일시적으로 비활성화한 뒤 재시도합니다.",
      "업데이트가 계속 실패하면 Windows 업데이트 문제 해결사를 실행하고, Defender 플랫폼/정의 관련 서비스 재시작 후 다시 업데이트를 시도합니다.",
      "정의가 정상 갱신되면 보호 상태와 마지막 업데이트 시간을 확인하고, 재발 시 네트워크 관리자 또는 Microsoft 지원에 오류 코드와 함께 문의합니다."
    ],
    "manualSteps_en": [
      "In Windows Security > Virus & threat protection > Protection updates, check the definition update status and record whether 0x8007067A repeats.",
      "In an elevated PowerShell, check the WinDefend service status, start it if stopped, then run Update-MpSignature -Force to refresh definitions.",
      "Check whether a proxy, firewall, or third-party antivirus/security product is blocking Microsoft Defender definition update traffic; temporarily disable it if needed and retry.",
      "If updates keep failing, run the Windows Update troubleshooter, restart Defender-related services, and try updating again.",
      "After definitions update successfully, verify protection status and last update time; if it recurs, contact network administrators or Microsoft support with the error code."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-antivirus-updates"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T15:06:04.419+09:00",
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-18T15:06:04.419+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797573966318-0"
  },
  {
    "category": "성능/프리징",
    "code": "0x8007001E",
    "title": "레거시 앱 호환성 문제로 인한 성능 저하 및 프리징 (0x8007001E)",
    "title_en": "Legacy App Compatibility Issues Causing Performance Degradation and Freezing (0x8007001E)",
    "symptoms": "Windows 10/11에서 오래된 레거시 애플리케이션(예: 구형 회계 프로그램, 산업용 제어 소프트웨어, 오래된 설치 관리자)을 실행할 때 시스템 전체 성능이 급격히 저하되고 화면 멈춤 또는 프리징이 발생합니다. 작업 관리자에서 해당 프로세스의 CPU/디스크 사용률이 비정상적으로 높거나, 응답 없음 상태가 반복되며, 이벤트 뷰어에 애플리케이션 오류 또는 호환성 관련 경고가 기록됩니다. 네트워크 드라이브나 구형 하드웨어 드라이버와 결합된 경우 지연이 더 심해질 수 있습니다.",
    "symptoms_en": "On Windows 10/11, running older legacy applications (e.g., legacy accounting software, industrial control software, or old installers) can cause a sudden system-wide performance drop, screen freezes, or hangs. Task Manager may show abnormally high CPU/disk usage for the process, the app may repeatedly report not responding, and Event Viewer may log application or compatibility warnings. Delays can worsen when combined with network drives or older hardware drivers.",
    "script": "Get-WinEvent -FilterHashtable @{LogName='Application'; Level=1,2,3} -MaxEvents 100 | Where-Object { $_.Message -match 'legacy|compat|0x8007001E' } | Select-Object TimeCreated, Id, ProviderName, Message | Format-List",
    "manualSteps": [
      "문제가 발생하는 레거시 앱을 확인하고, 해당 앱의 버전과 사용 중인 Windows 버전을 기록합니다.",
      "호환성 문제 해결사를 실행합니다: 설정 > 시스템 > 문제 해결 > 기타 문제 해결사 > 프로그램 호환성 > 실행.",
      "앱 실행 파일 속성 > 호환성 탭에서 '호환 모드에서 이 프로그램 실행'을 선택하고 이전 Windows 버전(예: Windows 7)을 지정한 후 '전체 화면 최적화 사용 안 함'도 함께 시도합니다.",
      "앱을 관리자 권한으로 실행하고, 가능하면 최신 버전 또는 벤더가 제공하는 Windows 11용 업데이트/패치가 있는지 확인합니다.",
      "이벤트 뷰어에서 애플리케이션 및 시스템 로그를 확인해 오류 시각과 관련 드라이버/서비스를 파악하고, 필요 시 해당 레거시 앱을 사용하는 동안 성능 모니터로 CPU, 디스크, 메모리 사용량을 기록합니다.",
      "문제가 지속되면 앱을 가상 머신 또는 호환성 전용 Windows 환경에서 실행하고, 시스템 복원 지점으로 롤백하거나 최근 업데이트/드라이버 변경을 되돌립니다."
    ],
    "manualSteps_en": [
      "Identify the legacy application that triggers the issue and record its version along with the Windows version in use.",
      "Run the Program Compatibility Troubleshooter: Settings > System > Troubleshoot > Other troubleshooters > Program Compatibility > Run.",
      "In the app executable Properties > Compatibility tab, enable 'Run this program in compatibility mode for' and select an older Windows version (e.g., Windows 7), then also try disabling fullscreen optimizations.",
      "Run the app as administrator and check whether the vendor provides a Windows 11-compatible update or patch.",
      "Use Event Viewer to check Application and System logs around the failure times and identify related drivers or services; if needed, use Performance Monitor to track CPU, disk, and memory usage while the legacy app is running.",
      "If the issue persists, run the app in a virtual machine or a dedicated compatibility Windows environment, and consider rolling back with a system restore point or reverting recent updates/driver changes."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/performance/windows-based-computer-freeze-troubleshooting",
      "https://learn.microsoft.com/en-us/defender-endpoint/tune-performance-defender-antivirus"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797574474404-0",
    "createdAt": "2026-12-18T15:11:13.403+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T15:49:28.913+09:00",
    "updatedAt": "2026-12-20T15:49:28.913+09:00"
  },
  {
    "category": "시스템/블루스크린",
    "code": "0x000001A",
    "title": "MEMORY_MANAGEMENT 블루스크린(0x000001A) — 희귀 메모리 관리 손상 원인 추적",
    "title_en": "MEMORY_MANAGEMENT Blue Screen (0x000001A): Rare Memory Corruption Troubleshooting",
    "symptoms": "부팅 직후나 유휴 상태에서 예고 없이 0x000001A 블루스크린이 발생하며, 'MEMORY_MANAGEMENT' 문구가 표시됩니다. 특정 프로그램 실행, 대용량 파일 복사, 절전 복귀 후 재발하는 경우가 많고, 이벤트 뷰어에는 WHEA나 디스크 오류 없이 메모리 관련 경고만 남기도 합니다. 반복되면 시스템 파일이 손상된 것처럼 앱 오류가 동반될 수 있습니다.",
    "symptoms_en": "The PC unexpectedly bluescreens with 0x000001A and the message MEMORY_MANAGEMENT, often during boot, idle, large file copies, or after resume from sleep. Recurrence may correlate with specific apps or memory-heavy workloads, and Event Viewer may show only memory-related warnings without clear WHEA or disk errors. Repeated crashes can cause secondary application errors that look like corrupted system files.",
    "script": "powershell -Command \"Get-WinEvent -FilterHashtable @{LogName='System'; Level=1,2,3; StartTime=(Get-Date).AddDays(-7)} | Where-Object {$_.ProviderName -match 'BugCheck|Kernel-PnP|Memory'} | Select-Object -First 50 TimeCreated, Id, ProviderName, Message | Format-List; Get-CimInstance Win32_OperatingSystem | Select-Object LastBootUpTime, TotalVisibleMemorySize, FreePhysicalMemory; Get-CimInstance Win32_PnPSignedDriver | Where-Object {$_.DeviceName -match 'GPU|Storage|Network'} | Select-Object DeviceName, DriverVersion, DriverDate | Format-Table -AutoSize\"",
    "manualSteps": [
      "먼저 안전 모드로 부팅해 동일한 증상이 재현되는지 확인합니다. 안전 모드에서 발생하지 않으면 서드파티 드라이버나 시작 프로그램 충돌 가능성을 우선 점검합니다.",
      "이벤트 뷰어에서 Windows 로그 > 시스템을 열고 버그 검사(버그체크) 기록과 최근 메모리 관련 경고를 확인한 뒤, 발생 시각과 실행한 작업을 메모합니다.",
      "Windows 메모리 진단 도구를 실행하거나 MemTest86으로 최소 2회 이상 메모리 테스트를 수행해 불량 메모리 여부를 확인합니다. 테스트 중 오류가 나오면 RAM 슬롯/모듈을 하나씩 교체해 원인을 좁힙니다.",
      "시스템 파일과 디스크 무결성을 점검합니다. 관리자 권한 명령 프롬프트에서 sfc /scannow 실행 후 DISM /Online /Cleanup-Image /RestoreHealth를 순서대로 실행합니다.",
      "최근 설치한 드라이버, 가상 메모리 도구, 오버클럭/엑스퍼트 튜닝 설정을 되돌리고, BIOS/UEFI와 칩셋·스토리지·GPU 드라이버를 제조사 최신 안정 버전으로 업데이트합니다.",
      "위 조치 후에도 반복되면 메모리 진단 결과와 드라이버 롤백 이력을 바탕으로 하드웨어 점검을 요청하고, 가능하면 기본 BIOS 설정으로 복원해 테스트합니다."
    ],
    "manualSteps_en": [
      "Boot into Safe Mode and check whether the same symptom reproduces. If it does not occur in Safe Mode, prioritize third-party drivers and startup conflicts.",
      "Open Event Viewer > Windows Logs > System, review BugCheck records and recent memory-related warnings, and note the timestamps and actions being performed when each crash occurs.",
      "Run the Windows Memory Diagnostic or MemTest86 for at least two full passes. If errors appear, test RAM modules one at a time or in different slots to isolate the fault.",
      "Check system file and disk integrity: run sfc /scannow from an elevated Command Prompt, then run DISM /Online /Cleanup-Image /RestoreHealth.",
      "Roll back recent drivers, overclocking or tuning tools, and memory optimization utilities; update BIOS/UEFI and chipset, storage, and GPU drivers to stable vendor-provided versions.",
      "If crashes persist, use the memory test results and driver rollback history to request hardware diagnostics, and test with BIOS/UEFI defaults restored."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x1a--memory-management"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797574487459-1",
    "createdAt": "2026-12-18T15:14:32.818+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T15:14:51.877+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "보안/백신",
    "code": "0x8007065A",
    "title": "Windows Defender 실시간 보호 및 앱 배포 차단으로 인한 스토어 앱 실행 오류 (0x8007065A)",
    "title_en": "Windows Defender Real-Time Protection Blocking Store App Launch and Deployment (0x8007065A)",
    "symptoms": "Microsoft Store에서 앱을 설치하거나 실행하려 할 때 0x8007065A 오류가 발생하며, Defender의 실시간 보호 또는 제어된 폴더 액세스 기능이 앱 배포 패키지나 실행 파일을 차단하는 증상이 나타납니다. 설치 중에는 '앱을 시작할 수 없습니다' 또는 '액세스가 거부되었습니다' 메시지가 표시되고, 이벤트 뷰어에는 Defender가 특정 파일이나 프로세스를 차단했다는 기록이 남을 수 있습니다. 보안 정책을 관리하는 기업 환경에서는 그룹 정책으로 인해 앱 실행이 계속 막힐 수 있습니다.",
    "symptoms_en": "Installing or launching an app from the Microsoft Store fails with 0x8007065A, and Windows Defender real-time protection or Controlled Folder Access blocks the deployment package or executable. Installation may show 'The app cannot be started' or 'Access is denied', and Event Viewer may record Defender blocking a file or process. In managed enterprise environments, group policy can continue to block app launch.",
    "script": "Get-MpComputerStatus | Select-Object AMRunningMode, RealTimeProtectionEnabled, AntivirusEnabled\nGet-MpPreference | Select-Object EnableControlledFolderAccess, ExclusionPath, ExclusionProcess\nGet-MpThreatDetection | Select-Object -First 10",
    "manualSteps": [
      "설정 > 개인 정보 및 보안 > Windows 보안 > 바이러스 및 위협 방지 > 설정 관리로 이동해 실시간 보호 상태를 확인합니다.",
      "이벤트 뷰어에서 응용 프로그램 및 서비스 로그 > Microsoft > Windows > Windows Defender > Operational을 열어 차단된 앱과 경로를 확인합니다.",
      "신뢰하는 앱 설치 경로가 있다면 Windows 보안의 제외 항목에 해당 폴더나 프로세스를 추가하고 다시 설치를 시도합니다.",
      "제어된 폴더 액세스가 켜져 있으면 신뢰할 수 있는 앱의 액세스를 허용하거나, 조직 정책인 경우 관리자에게 예외 적용을 요청합니다.",
      "문제가 지속되면 Defender 정의를 업데이트하고 앱을 다시 설치한 뒤, 정책 변경 여부를 확인합니다."
    ],
    "manualSteps_en": [
      "Go to Settings > Privacy & security > Windows Security > Virus & threat protection > Manage settings and check real-time protection status.",
      "Open Event Viewer and check Applications and Services Logs > Microsoft > Windows > Windows Defender > Operational for the blocked app and path.",
      "If the trusted app installation path is known, add that folder or process to Windows Security exclusions and retry installation.",
      "If Controlled Folder Access is enabled, allow the trusted app or, for organizational policy, request an exception from the administrator.",
      "If the issue persists, update Defender definitions, reinstall the app, and verify policy changes."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-security-center-antivirus"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797574797033-0",
    "createdAt": "2026-12-18T15:17:46.566+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T15:20:02.170+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "스토어/앱",
    "code": "0x80073D06",
    "title": "Microsoft Store 앱 설치 실패: 기업 환경에서 앱 패키지 서명/신뢰 체인 검증 오류 (0x80073D06)",
    "title_en": "Microsoft Store app installation failure: app package signature/trust chain validation error in enterprise environments (0x80073D06)",
    "symptoms": "Microsoft Store 또는 기업 배포 도구(SCCM/Intune 등)를 통해 앱을 설치하려 할 때 0x80073D06 오류가 발생하며 설치가 중단됩니다. 앱 다운로드 자체는 일부 진행된 것처럼 보일 수 있지만, 최종 패키지 검증 단계에서 실패합니다. 기업 환경에서 그룹 정책, 프록시, TLS 검사, 루트 인증서 배포, AppLocker/WDAC, 또는 Store 앱 허용 목록 설정이 개입된 경우 특히 발생하기 쉽습니다. 이벤트 뷰어에 AppX Deployment Service 또는 Windows Installer 관련 오류가 남을 수 있고, 사용자 계정에는 앱이 표시되지 않거나 설치 후 실행이 차단될 수 있습니다.",
    "symptoms_en": "Installing an app from the Microsoft Store or an enterprise deployment tool (such as SCCM or Intune) fails with 0x80073D06 and the installation stops. Download may appear to start or partially complete, but final package validation fails. This is more likely in enterprise environments where Group Policy, proxies, TLS inspection, root certificate deployment, AppLocker/WDAC, or Store app allowlists are involved. Event Viewer may show AppX Deployment Service or Windows Installer errors, and the app may not appear for the user or may be blocked after installation.",
    "script": "Get-AppxPackage -ErrorAction SilentlyContinue | Where-Object { $_.Name -match 'YourAppName' } | Select-Object Name, Version, Status, InstallLocation\nGet-AppxPackageError -LogFile $env:LOCALAPPDATA\\Packages\\Microsoft.WindowsStore_8wekyb3d8bbwe\\LocalState\\log.txt -ErrorAction SilentlyContinue\nGet-WinEvent -LogName 'Microsoft-Windows-AppXDeploymentServer/Operational' -MaxEvents 50 -ErrorAction SilentlyContinue | Select-Object TimeCreated, Id, LevelDisplayName, Message",
    "manualSteps": [
      "기업 정책 및 프록시/TLS 검사 설정을 확인합니다. Microsoft Store 및 앱 배포에 필요한 엔드포인트가 허용되어 있는지, TLS 검사가 패키지 서명 검증을 방해하지 않는지 IT 담당자와 확인합니다.",
      "신뢰할 수 있는 루트 및 중간 인증서가 최신으로 배포되어 있는지 확인하고, 필요한 경우 기업 인증서 저장소에 올바른 신뢰 체인이 구성되어 있는지 점검합니다.",
      "문제 사용자/디바이스에서 Microsoft Store 앱을 제거하고, 회사 포털 또는 승인된 배포 도구를 통해 다시 배포합니다. 로컬 캐시가 의심되면 Store 앱 재설정을 시도합니다.",
      "AppLocker/WDAC 및 앱 허용 목록 정책이 해당 앱과 필수 종속 구성 요소를 허용하는지 확인합니다. 정책 적용 후 재부팅하고 다시 설치를 시도합니다.",
      "이벤트 뷰어의 AppX Deployment Server 및 Windows Installer 로그에서 실패한 패키지, 서명/신뢰 오류, 경로 또는 권한 문제를 확인한 뒤 IT 지원팀에 로그와 함께 보고합니다."
    ],
    "manualSteps_en": [
      "Check enterprise policy and proxy/TLS inspection settings. Confirm with IT that endpoints required by the Microsoft Store and app deployment are allowed and that TLS inspection is not interfering with package signature validation.",
      "Verify that trusted root and intermediate certificates are up to date and that the correct trust chain is configured in the enterprise certificate store if required.",
      "Remove the problematic Microsoft Store app for the affected user/device, then redeploy it through the company portal or approved deployment tool. If local cache is suspected, try resetting the Store app.",
      "Confirm that AppLocker/WDAC and app allowlist policies permit the app and required dependent components. Reboot after policy changes and retry installation.",
      "Check the AppX Deployment Server and Windows Installer logs in Event Viewer for the failed package, signature/trust errors, or path/permission issues, then report them to IT support with the logs."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797575383946-0",
    "createdAt": "2026-12-18T15:27:34.262+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T15:29:46.937+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "업데이트",
    "code": "0x8024402C",
    "title": "Windows Update 연결 실패(0x8024402C) 및 업데이트 서비스 응답 없음",
    "title_en": "Windows Update Connection Failure (0x8024402C) and Update Service Not Responding",
    "symptoms": "Windows 업데이트 확인 또는 다운로드 단계에서 0x8024402C 오류가 발생하며 업데이트가 진행되지 않습니다. 설정 앱의 업데이트 화면에 오류 코드가 표시되고, Windows Update 서비스가 중지되었거나 응답하지 않는 것처럼 보일 수 있습니다. 네트워크 연결은 정상으로 보이지만 업데이트 서버와의 인증/연결 단계에서 실패하며, 일부 경우 업데이트 기록에는 실패 항목만 남고 재시도해도 동일한 코드가 반복됩니다.",
    "symptoms_en": "Windows Update fails during check or download with error 0x8024402C, and updates do not proceed. The Settings app may show the error code, and the Windows Update service may appear stopped or unresponsive. Connectivity seems fine, but the update server authentication/connection step fails; repeated retries often produce the same code, and the update history may only show a failed entry.",
    "script": "Get-Service -Name wuauserv, bits, cryptsvc, msiserver | Select-Object Name, Status, StartType\nGet-ItemProperty -Path 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\WindowsUpdate\\Services' -ErrorAction SilentlyContinue\n",
    "manualSteps": [
      "설정 > Windows 업데이트 > 업데이트 기록에서 0x8024402C가 발생한 시점과 실패한 작업을 확인합니다.",
      "Windows Update 서비스, BITS, 암호 보호 서비스, Windows Installer 서비스가 실행 중인지 확인하고, 중지되어 있으면 시작 유형을 '수동' 또는 '자동'으로 설정한 뒤 서비스를 재시작합니다.",
      "인터넷 연결이 정상인지 확인하고, VPN·프록시·보안 프로그램이 업데이트 서버 연결을 차단하지 않는지 잠시 해제하여 재시도합니다.",
      "관리자 권한 PowerShell에서 Windows Update 관련 구성 요소를 재초기화한 후 다시 업데이트를 확인합니다.",
      "문제가 계속되면 Microsoft Update 카탈로그에서 해당 누적 업데이트를 직접 설치하거나, 시스템 파일 검사 및 디스크 오류 검사를 실행합니다."
    ],
    "manualSteps_en": [
      "Go to Settings > Windows Update > Update history and check the failed update and the time 0x8024402C occurred.",
      "Check whether the Windows Update, BITS, Cryptographic Services, and Windows Installer services are running; if stopped, set their startup type to Manual or Automatic and restart them.",
      "Verify internet connectivity, then temporarily disable VPN, proxy, or security software that might block update server connections and retry.",
      "Run an elevated PowerShell command to reinitialize Windows Update components, then check for updates again.",
      "If the issue persists, install the relevant cumulative update directly from the Microsoft Update Catalog, or run system file and disk integrity checks."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/windows/deployment/update/"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797575966106-0",
    "createdAt": "2026-12-18T15:37:11.175+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T15:39:28.020+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "시스템/블루스크린",
    "code": "0x0000007A",
    "title": "KERNEL_STACK_INPAGE_ERROR 블루스크린과 레지스트리 서비스 키 손상",
    "title_en": "KERNEL_STACK_INPAGE_ERROR BSOD Caused by Corrupted Registry Service Keys",
    "symptoms": "부팅 직후 또는 시스템 업데이트·드라이버 설치 중 무작위로 블루스크린이 발생하며 오류 코드는 0x0000007A(KERNEL_STACK_INPAGE_ERROR)로 표시됩니다. 이벤트 뷰어에 디스크 읽기 오류, 레지스트리 하이브 로드 실패, 또는 'A device error occurred' 관련 기록이 남을 수 있습니다. 특정 프로그램 실행 시 시스템이 잠시 멈추거나 재부팅되며, 안전 모드에서는 증상이 덜 나타나는 경우도 있습니다.",
    "symptoms_en": "Random blue screens occur during boot, system updates, or driver installation, showing 0x0000007A (KERNEL_STACK_INPAGE_ERROR). Event Viewer may contain disk read errors, registry hive load failures, or 'A device error occurred' entries. The system may hang or reboot when launching certain programs, and symptoms may be less frequent in Safe Mode.",
    "script": "powershell -Command \"Get-WinEvent -FilterHashtable @{LogName='System'; Id=7,51,55,153} -MaxEvents 30 | Format-List TimeCreated,Id,ProviderName,Message\"",
    "manualSteps": [
      "먼저 중요한 데이터를 백업하고, 가능하면 안전 모드로 부팅해 증상이 재현되는지 확인합니다.",
      "이벤트 뷰어에서 시스템 로그의 디스크 오류, 레지스트리 관련 경고, 부팅 실패 기록을 확인해 원인 드라이브나 서비스를 좁힙니다.",
      "관리자 권한 PowerShell에서 chkdsk C: /f /r를 실행해 디스크 파일 시스템과 불량 섹터를 점검합니다. 재부팅이 필요할 수 있습니다.",
      "sfc /scannow와 DISM /Online /Cleanup-Image /RestoreHealth를 순서대로 실행해 시스템 파일과 구성 요소를 복구합니다.",
      "레지스트리 하이브 손상이 의심되면 시스템 복원 지점을 사용하거나, 복구 환경에서 레지스트리 백업을 만든 뒤 문제 있는 서비스 키를 복원합니다. 직접 편집 전 반드시 전체 레지스트리 백업을 생성합니다.",
      "최근 설치한 드라이버나 업데이트를 제거하고, 저장장치 펌웨어와 케이블 연결을 점검한 뒤 다시 부팅해 재발 여부를 확인합니다."
    ],
    "manualSteps_en": [
      "Back up important data first, then boot into Safe Mode if possible and check whether the issue reproduces.",
      "Open Event Viewer and review System logs for disk errors, registry-related warnings, and boot failures to narrow down the affected drive or service.",
      "Run chkdsk C: /f /r from an elevated PowerShell to check the file system and bad sectors; a restart may be required.",
      "Run sfc /scannow and then DISM /Online /Cleanup-Image /RestoreHealth to repair system files and components.",
      "If registry hive corruption is suspected, use a System Restore point or, from recovery environment, back up the registry and restore the affected service key after creating a full registry backup. Edit the registry only after backing it up.",
      "Remove recently installed drivers or updates, check storage firmware and cable connections, then reboot and verify whether the issue returns."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/windows/win32/sysinfo/",
      "https://www.microsoft.com/en-us/wdsi/Error/404?aspxerrorpath=/en-us/wdsi/support"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797576282106-0",
    "createdAt": "2026-12-18T15:40:34.653+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T15:44:48.949+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "업데이트",
    "code": "0x8007064B",
    "title": "Windows 업데이트 설치 실패 (0x8007064B) - 레지스트리 서비스 등록 및 권한 손상",
    "title_en": "Windows Update Installation Failure (0x8007064B) - Corrupted Registry Service Registration and Permissions",
    "symptoms": "Windows 업데이트 확인 또는 설치 단계에서 0x8007064B 오류가 발생하며 업데이트가 진행되지 않습니다. 업데이트 기록에는 설치가 실패한 항목으로 표시되고, 서비스 콘솔에서 Windows Update 관련 서비스의 시작 유형이나 등록 정보가 비정상적으로 보일 수 있습니다. 일부 시스템에서는 업데이트 후 재부팅이 반복되거나 설치 관리자가 중간에 멈추는 증상이 나타납니다. 사용자 계정 로그인은 정상이지만 업데이트 구성 요소 레지스트리 키의 권한이나 서비스 등록이 손상되어 설치 파이프라인이 실패하는 경우가 있습니다.",
    "symptoms_en": "Windows Update fails during check or installation with error 0x8007064B, and updates do not proceed. The update history may show the update as failed, and the Services console may show abnormal startup type or registration for Windows Update-related services. On some systems, updates may repeatedly trigger a reboot or the installer may stall midway. Sign-in to the user account works normally, but damaged permissions or service registration in update-component registry keys can cause the installation pipeline to fail.",
    "script": "Get-Service -Name *wu* | Select-Object Name,Status,StartType\nGet-ItemProperty -Path 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\WindowsUpdate\\Services' -ErrorAction SilentlyContinue\n",
    "manualSteps": [
      "관리자 권한으로 PowerShell을 열고 현재 Windows Update 관련 서비스 상태와 시작 유형을 확인합니다.",
      "설정에서 Windows 업데이트 기록을 열어 0x8007064B가 발생한 정확한 업데이트와 실패 단계를 확인합니다.",
      "Windows 업데이트 문제 해결사를 실행한 후, 필요하면 소프트웨어 배포 폴더를 안전하게 초기화하고 Windows Update 서비스를 재시작합니다.",
      "레지스트리 편집기에서 Windows 업데이트 관련 서비스 등록 키의 권한과 소유권을 확인한 뒤, 시스템 기본 권한으로 복원합니다. 변경 전 반드시 레지스트리를 백업합니다.",
      "업데이트를 다시 시도하고, 실패하면 최신 누적 업데이트와 서비스 스택 업데이트를 설치한 후 재부팅합니다."
    ],
    "manualSteps_en": [
      "Open PowerShell as an administrator and check the status and startup type of Windows Update-related services.",
      "In Settings, open Windows Update history to identify the exact update and failure stage associated with 0x8007064B.",
      "Run the Windows Update troubleshooter, then safely reset the SoftwareDistribution folder if needed and restart the Windows Update service.",
      "In Registry Editor, check permissions and ownership on Windows Update service registration keys and restore default system permissions. Back up the registry before making changes.",
      "Retry the update; if it still fails, install the latest cumulative update and servicing stack update, then reboot."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/windows/deployment/update/"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797576288954-1",
    "createdAt": "2026-12-18T15:43:46.823+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T15:44:49.243+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "스토어/앱",
    "code": "0x80073CF7",
    "title": "Microsoft Store 앱 설치 실패 (0x80073CF7) - 앱 패키지 등록/배포 오류",
    "title_en": "Microsoft Store app installation failure (0x80073CF7) - app package registration/deployment error",
    "symptoms": "Microsoft Store에서 앱을 설치하거나 업데이트할 때 0x80073CF7 오류가 발생하며 설치가 중단됩니다. 앱 목록에는 설치 중으로 표시되다가 사라지거나, 설치 후 앱이 실행되지 않고 '앱을 열 수 없습니다' 메시지가 나타날 수 있습니다. Store 캐시나 앱 패키지 등록 상태가 손상되었을 때 자주 발생하며, 다른 앱 설치는 정상인데 특정 앱에서만 실패하는 경우도 있습니다.",
    "symptoms_en": "Installing or updating an app from Microsoft Store fails with 0x80073CF7 and the installation stops. The app may remain stuck as installing and then disappear from the list, or the app may launch only to show an 'app can't be opened' message. This often occurs when the Store cache or app package registration state is corrupted, and it may affect only a specific app while other installs succeed.",
    "script": "Get-AppxPackage -AllUsers | Where-Object { $_.Status -ne 'Ok' } | Select-Object Name, PackageFullName, Status\n\nGet-AppxPackage -AllUsers | ForEach-Object { Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\" -ErrorAction Continue }",
    "manualSteps": [
      "설정 > 시스템 > 문제 해결 > 기타 문제 해결사에서 'Windows 스토어 앱' 문제 해결사를 실행해 자동 복구를 시도합니다.",
      "PowerShell을 관리자 권한으로 열고 Store 캐시를 초기화한 뒤 앱을 다시 설치합니다: wsreset.exe 실행 후 Store를 다시 엽니다.",
      "관리자 PowerShell에서 앱 등록 상태를 확인하고, 실패한 앱의 패키지 등록 명령을 다시 실행합니다. 패키지 전체 이름은 Get-AppxPackage *앱이름* 으로 확인합니다.",
      "디스크 여유 공간을 확인하고, C: 드라이브의 Windows SoftwareDistribution 및 Store 관련 임시 폴더를 정리한 뒤 재부팅합니다.",
      "그래도 실패하면 앱을 제거하고 다른 출처(예: 공식 개발자 사이트)에서 설치 가능한 앱인지 확인한 후, Store 앱 업데이트와 .NET 및 Visual C++ 런타임 구성 요소를 최신 상태로 유지합니다."
    ],
    "manualSteps_en": [
      "Run the Windows Store Apps troubleshooter under Settings > System > Troubleshoot > Other troubleshooters and attempt automatic repair.",
      "Open an elevated PowerShell prompt, reset the Store cache with wsreset.exe, then reopen the Store and retry the installation.",
      "In an elevated PowerShell, check app registration status and re-register the failed app package. Get the full package name with Get-AppxPackage *appname*.",
      "Check free disk space, clear Windows SoftwareDistribution and Store-related temporary folders on C:, then restart.",
      "If it still fails, remove and reinstall the app, verify whether the app is available from another official source, and keep Store apps, .NET, and Visual C++ runtimes up to date."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797576876834-0",
    "createdAt": "2026-12-18T15:50:19.861+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T15:54:41.041+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "스토어/앱",
    "code": "0x80073CF4",
    "title": "Microsoft Store 앱 배포/실행 실패 (0x80073CF4) - 앱 패키지 서명 또는 배포 경로 손상",
    "title_en": "Microsoft Store app deployment/launch failure (0x80073CF4) - corrupted app package signature or deployment path",
    "symptoms": "Microsoft Store에서 앱을 설치하거나 이미 설치된 앱을 실행할 때 0x80073CF4 오류가 발생합니다. 앱은 설치 목록에 남아 있지만 실행 시 즉시 종료되거나 '앱을 시작할 수 없습니다' 메시지가 표시됩니다. Store의 업데이트/라이브러리 탭에서 해당 앱 항목이 회색으로 표시되거나 재설치 버튼이 비활성화될 수 있습니다. 경우에 따라 앱 캐시나 임시 배포 폴더에 손상된 패키지 참조가 남아 다른 앱 실행에도 영향을 줄 수 있습니다.",
    "symptoms_en": "Installing an app from Microsoft Store or launching an already installed app fails with 0x80073CF4. The app may remain in the installed apps list but exits immediately or shows an 'app cannot be started' message. The app entry in Store updates/library may appear grayed out or the reinstall button may be disabled. In some cases, a corrupted package reference in the app cache or temporary deployment folder can affect launching other apps as well.",
    "script": "Get-AppxPackage | Where-Object { $_.Status -ne 'Ok' } | Select-Object Name, PackageFullName, Status\nGet-AppxPackage * | ForEach-Object { Add-AppxPackage -DisableDevelopmentMode -Register \"$($_.InstallLocation)\\AppXManifest.xml\" -ErrorAction Continue }",
    "manualSteps": [
      "설정 > 앱 > 설치된 앱에서 문제가 되는 앱을 찾아 제거했다가 Microsoft Store에서 다시 설치합니다.",
      "PowerShell을 관리자 권한으로 열고 Get-AppxPackage로 해당 앱의 Status가 Ok인지 확인합니다.",
      "Store 앱 캐시를 초기화하기 위해 실행(Win+R)에서 wsreset.exe를 실행하고 잠시 기다린 뒤 Store를 다시 엽니다.",
      "문제 앱의 패키지 등록 상태를 확인하려면 관리자 PowerShell에서 Get-AppxPackage *앱이름* | Select-Object Name, PackageFullName, Status를 실행합니다.",
      "상태가 Ok가 아니면 해당 앱의 설치 경로를 확인한 뒤 Add-AppxPackage -Register로 매니페스트를 다시 등록합니다. 경로는 실제 설치 위치에 맞게 수정해야 합니다.",
      "재부팅 후 앱을 실행하고, 여전히 실패하면 Windows 업데이트와 Store 관련 구성 요소를 최신 상태로 만든 뒤 다시 시도합니다."
    ],
    "manualSteps_en": [
      "In Settings > Apps > Installed apps, find the affected app, uninstall it, then reinstall it from Microsoft Store.",
      "Open PowerShell as administrator and check the app's Status with Get-AppxPackage.",
      "Reset the Store cache by running wsreset.exe from Run (Win+R), wait, then reopen Store.",
      "Check the package registration status for the affected app in an administrator PowerShell using Get-AppxPackage *appname* | Select-Object Name, PackageFullName, Status.",
      "If the status is not Ok, locate the app's installation path and re-register its manifest with Add-AppxPackage -Register. Adjust the path to match the actual installation location.",
      "Reboot and launch the app. If it still fails, update Windows and Store components, then try again."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/msix/app-installer/troubleshoot-appinstaller-issues"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797576881044-1",
    "createdAt": "2026-12-18T15:53:31.538+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T15:49:28.913+09:00",
    "updatedAt": "2026-12-20T15:49:28.913+09:00"
  },
  {
    "category": "스토어/앱",
    "code": "0x80073CFB",
    "title": "레거시 Win32 앱 Microsoft Store 설치 실패 (0x80073CFB) - 최신 Windows의 앱 호환성 및 패키지 서명 충돌",
    "title_en": "Legacy Win32 App Microsoft Store Installation Failure (0x80073CFB) - App Compatibility and Package Signature Conflicts on Modern Windows",
    "symptoms": "Microsoft Store에서 오래된 Win32 또는 레거시 데스크톱 앱을 설치하거나 업데이트할 때 0x80073CFB 오류가 발생하며 설치가 중간에 중단됩니다. 앱 설치 진행률이 특정 단계에서 멈추고, 이벤트 뷰어에 앱 배포 또는 패키지 등록 관련 오류가 기록됩니다. 기존 앱 데이터가 남아 있거나 이전 버전의 앱 캐시가 존재할 경우 같은 오류가 반복될 수 있으며, 일부 앱은 설치 후에도 실행되지 않거나 호환 모드에서 비정상 종료될 수 있습니다.",
    "symptoms_en": "Installing or updating an older Win32 or legacy desktop app from the Microsoft Store fails with 0x80073CFB and the installation stops partway through. The progress bar stalls at a specific stage, and Event Viewer may record app deployment or package registration errors. The error can repeat when leftover app data or an older app cache exists, and some installed apps may fail to launch or exit abnormally in compatibility mode.",
    "script": "Get-AppxPackage -ErrorAction SilentlyContinue | Where-Object { $_.Name -match 'Legacy|Desktop' } | Select-Object Name, Version, Status\nGet-AppxPackageError -All | Select-Object -First 20\nGet-WinEvent -LogName 'Microsoft-Windows-AppXDeploymentServer/Operational' -MaxEvents 30 | Select-Object TimeCreated, Id, LevelDisplayName, Message",
    "manualSteps": [
      "설정 > 앱 > 설치된 앱에서 문제가 되는 레거시 앱을 찾아 제거하고, 남은 앱 데이터 폴더가 있으면 백업 후 정리합니다.",
      "Windows 업데이트에서 최신 누적 업데이트와 서비스 스택 업데이트를 설치한 뒤 재부팅합니다.",
      "PowerShell을 관리자 권한으로 열고 Get-AppxPackage 및 Get-AppxPackageError로 실패한 패키지 정보를 확인합니다.",
      "wsreset.exe를 실행해 Store 캐시를 초기화하고, Microsoft Store 앱에서 해당 앱을 다시 설치합니다.",
      "앱이 오래된 Win32 형식이면 Store 설치 대신 공식 배포처의 설치 파일을 사용하고, 필요 시 호환 모드 및 관리자 권한으로 실행합니다.",
      "이벤트 뷰어의 AppX 배포 및 애플리케이션 로그에서 서명, 경로, 권한 관련 오류를 확인한 뒤 해당 항목을 기준으로 추가 조치를 진행합니다."
    ],
    "manualSteps_en": [
      "In Settings > Apps > Installed apps, find the problematic legacy app, uninstall it, and back up or clean any remaining app data folders.",
      "Install the latest cumulative update and servicing stack update from Windows Update, then restart.",
      "Open PowerShell as an administrator and use Get-AppxPackage and Get-AppxPackageError to inspect the failed package information.",
      "Run wsreset.exe to reset the Store cache, then try installing the app again from the Microsoft Store.",
      "If the app is an older Win32 package, use the installer from the official vendor instead, and run it in compatibility mode or as administrator if needed.",
      "Check the AppX deployment and application logs in Event Viewer for signature, path, or permission errors, and proceed based on those specific entries."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797577476979-0",
    "createdAt": "2026-12-18T16:03:37.815+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T15:49:28.913+09:00",
    "updatedAt": "2026-12-20T15:49:28.913+09:00"
  },
  {
    "category": "스토어/앱",
    "code": "0x80073D5C",
    "title": "Microsoft Store 앱 다운로드 실패 (0x80073D5C) - 패키지 콘텐츠 캐시 손상 및 AppX 배포 서비스 충돌",
    "title_en": "Microsoft Store App Download Failure (0x80073D5C) - Corrupted Package Content Cache and AppX Deployment Service Conflict",
    "symptoms": "Microsoft Store에서 앱을 설치하거나 업데이트할 때 진행이 잠시 되다가 갑자기 0x80073D5C 오류가 발생하며 설치가 중단됩니다. Store 앱 자체는 열리지만 '다운로드' 단계에서 멈추고, 설정 > 앱 > 설치된 앱에서는 해당 앱이 '준비되지 않음' 또는 '설치 실패'로 표시됩니다. 일부 앱은 이전 버전이 실행되지만 새 버전은 시작되지 않으며, %LOCALAPPDATA%\\Packages 아래의 임시 캐시 폴더에 임시 파일이 남아 있는 경우가 있습니다. Windows 업데이트나 다른 앱 설치는 정상일 수 있어 Store 앱 설치에만 국한되는 특징이 있습니다.",
    "symptoms_en": "When installing or updating an app in Microsoft Store, progress stalls briefly and then fails with 0x80073D5C, aborting the installation. The Store app still opens, but the app stops at the 'Download' stage, and Settings > Apps > Installed apps shows the app as 'not ready' or 'installation failed'. Some apps may still run their previous version while the new version will not start, and temporary files may remain under the %LOCALAPPDATA%\\Packages cache folder. Windows Update or other app installs may work normally, making the issue specific to Store app installation.",
    "script": "Get-AppxPackage | Where-Object { $_.Status -ne 'Ok' } | Select-Object Name, PackageFullName, Status\nGet-AppxPackage -AllUsers | Where-Object { $_.InstallLocation -like '*WindowsApps*' } | Select-Object Name, Status",
    "manualSteps": [
      "설정 > 시스템 > 문제 해결 > 기타 문제 해결사에서 'Windows 스토어 앱' 문제 해결사를 실행한 뒤 다시 시도합니다.",
      "PowerShell을 관리자 권한으로 열고 Get-AppxPackage | Where-Object { $_.Status -ne 'Ok' } | Select-Object Name, PackageFullName, Status 를 실행해 비정상 패키지 상태를 확인합니다.",
      "Store 앱에서 설정 > 앱 > 설치된 앱 > 해당 앱 > 고급 옵션 > 초기화 또는 복구 를 선택한 뒤 다시 설치를 시도합니다.",
      "서비스(services.msc)에서 'Application Deployment (AppXSvc)'와 'Windows Store Install Service (Winstore)'가 자동 시작으로 실행 중인지 확인하고, 중지된 경우 시작한 뒤 Store 캐시를 초기화합니다.",
      "임시 캐시 정리를 위해 %LOCALAPPDATA%\\Packages 폴더의 해당 앱 하위 임시 폴더를 백업 후 삭제하고, 디스크 여유 공간이 최소 10GB 이상인지 확인합니다.",
      "그래도 실패하면 설정 > 앱 > 설치된 앱에서 해당 앱을 제거한 뒤 Store에서 다시 설치하고, 필요 시 Windows 업데이트로 시스템 구성 요소를 최신 상태로 유지합니다."
    ],
    "manualSteps_en": [
      "Run the Windows Store Apps troubleshooter under Settings > System > Troubleshoot > Other troubleshooters, then retry the installation.",
      "Open PowerShell as administrator and run Get-AppxPackage | Where-Object { $_.Status -ne 'Ok' } | Select-Object Name, PackageFullName, Status to check for non-OK package states.",
      "In the Store app, go to Settings > Apps > Installed apps > select the app > Advanced options > Repair or Reset, then try installing again.",
      "Open services.msc and verify that Application Deployment (AppXSvc) and Windows Store Install Service (Winstore) are set to automatic and running; if stopped, start them and reset the Store cache.",
      "Back up and delete temporary folders for the app under %LOCALAPPDATA%\\Packages, and ensure at least 10 GB of free disk space is available.",
      "If the issue persists, uninstall the app from Settings > Apps > Installed apps, reinstall it from the Store, and update Windows components if needed."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/msix/app-installer/troubleshoot-appinstaller-issues"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797577749020-0",
    "createdAt": "2026-12-18T16:08:01.227+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T15:49:28.913+09:00",
    "updatedAt": "2026-12-20T15:49:28.913+09:00"
  },
  {
    "id": "gh-0x00000077-mxsswwmf-1",
    "category": "하드웨어/드라이버",
    "code": "0x00000077",
    "title": "Windows 10/11 0x00000077(KERNEL_STACK_INPAGE_ERROR): 스토리지/파일시스템 드라이버와 메모리 페이지 읽기 실패",
    "title_en": "Windows 10/11 0x00000077 KERNEL_STACK_INPAGE_ERROR: storage/filesystem driver and memory page read failure",
    "symptoms": "부팅 또는 파일/프로그램 접근 중 디스크에서 페이지를 읽지 못해 0x77(KERNEL_STACK_INPAGE_ERROR)가 발생할 수 있습니다. 특정 드라이브/파티션, 불량 섹터, 케이블/컨트롤러, 또는 손상된 파일시스템/드라이버와 관련되며, 반복 재부팅이나 읽기 전용 모드 진입이 나타날 수 있습니다.",
    "symptoms_en": "During boot or when accessing files/programs, the system may fail with 0x77 (KERNEL_STACK_INPAGE_ERROR) because a page cannot be read from disk. It is associated with a specific drive/partition, bad sectors, cable/controller problems, or a corrupted filesystem/driver, and may cause repeated reboots or read-only mode.",
    "script": "chkdsk C: /scan\nGet-Volume | Select-Object DriveLetter, FileSystemType, HealthStatus, SizeRemaining\nGet-PhysicalDisk | Select-Object FriendlyName, MediaType, HealthStatus, OperationalStatus\nGet-StorageReliabilityCounter | Select-Object DeviceId, Temperature, ReadErrorsUncorrected, WriteErrorsUncorrected\nsfc /scannow\nDISM /Online /Cleanup-Image /RestoreHealth",
    "manualSteps": [
      "문제 드라이브와 파일시스템을 확인하고, 관리자 명령 프롬프트에서 chkdsk C: /scan으로 온라인 무결성 검사를 실행합니다.",
      "디스크 건강 상태(Get-PhysicalDisk, Get-StorageReliabilityCounter)와 SMART/오류 카운터를 확인하여 하드웨어 이상 여부를 판단합니다.",
      "저장장치 케이블/포트를 교체하거나 다른 컨트롤러/슬롯에서 테스트하고, 가능하면 중요 데이터를 백업합니다.",
      "시스템 파일 검사(sfc /scannow)와 DISM 복원 실행 후 재부팅하여 동일 오류가 반복되는지 확인합니다.",
      "반복되면 복구 환경에서 chkdsk /f 또는 /r, 시스템 복원, 또는 드라이브 교체/포맷 전 데이터 백업을 검토합니다."
    ],
    "manualSteps_en": [
      "Identify the affected drive/filesystem and run an online integrity check with chkdsk C: /scan from an elevated command prompt.",
      "Check disk health (Get-PhysicalDisk, Get-StorageReliabilityCounter) and SMART/error counters to assess hardware issues.",
      "Replace or reseat the storage cable/port or test another controller/slot; back up important data if possible.",
      "Run sfc /scannow and DISM restore, then reboot and retest for the same error.",
      "If it recurs, use recovery environment chkdsk /f or /r, System Restore, or plan drive replacement/format only after backing up data."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/chkdsk"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T09:43:08.447Z",
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x77 KERNEL_STACK_INPAGE_ERROR",
      "디스크 페이지 읽기 실패",
      "chkdsk 스토리지 드라이버 오류",
      "Windows 11 커널 스택 인페이지 오류",
      "kernel stack inpage error Windows"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-18T09:43:08.447Z",
    "updatedAt": "2026-12-18T09:43:08.447Z",
    "verifiedAt": "2026-12-18T09:43:08.447Z",
    "verificationStatus": "verified"
  },
  {
    "category": "디스플레이/그래픽",
    "code": "0x887A0004",
    "title": "Windows 11/10 그래픽 드라이버 업데이트 후 DXGI_ERROR_DEVICE_HUNG(0x887A0004) 발생: GPU 응답 정지 진단 및 복구",
    "title_en": "Windows 11/10 DXGI_ERROR_DEVICE_HUNG (0x887A0004) After Graphics Driver Update: GPU Hang Diagnosis and Recovery",
    "symptoms": "그래픽 드라이버를 최신 버전으로 업데이트한 뒤 게임이나 그래픽 앱에서 화면이 몇 초간 멈추거나 검은 화면으로 바뀌고, 작업 관리자에는 GPU 사용률이 비정상적으로 높게 표시되며 이벤트 뷰어에 디스플레이 드라이버 응답 중지 관련 기록이 남는 증상입니다. 재현 시 응용 프로그램이 강제 종료되거나 복구 창이 나타날 수 있습니다.",
    "symptoms_en": "After updating the graphics driver to a newer version, the screen freezes for several seconds or turns black in games or graphics apps, Task Manager shows abnormally high GPU usage, and Event Viewer may log display driver response-stop entries. The app may be force-closed or a recovery dialog may appear.",
    "script": "$ErrorActionPreference = 'Stop'\n$log = Join-Path $env:TEMP 'dxgi_hang_diagnosis.txt'\n'=== DXGI_ERROR_DEVICE_HUNG (0x887A0004) DIAGNOSIS ===' | Out-File -FilePath $log -Encoding utf8\n'--- GPU driver version ---' | Out-File -FilePath $log -Append -Encoding utf8\nGet-CimInstance Win32_VideoController | Select-Object Name, DriverVersion, DriverDate, Status | Format-List | Out-File -FilePath $log -Append -Encoding utf8\n'--- Display adapter resources ---' | Out-File -FilePath $log -Append -Encoding utf8\nGet-CimInstance Win32_VideoController | Select-Object Name, AdapterRAM, VideoProcessor, CurrentHorizontalResolution, CurrentVerticalResolution | Format-List | Out-File -FilePath $log -Append -Encoding utf8\n'--- Recent display/driver related events ---' | Out-File -FilePath $log -Append -Encoding utf8\nGet-WinEvent -FilterHashtable @{LogName='System'; StartTime=(Get-Date).AddDays(-7)} -ErrorAction SilentlyContinue | Where-Object { $_.ProviderName -match 'Display|nvlddmkm|amdkmdag|igfx|dxgi|dwm' } | Select-Object -First 40 TimeCreated, Id, LevelDisplayName, ProviderName, Message | Format-List | Out-File -FilePath $log -Append -Encoding utf8\n'--- DirectX diagnostic summary ---' | Out-File -FilePath $log -Append -Encoding utf8\nif (Test-Path 'C:\\Windows\\System32\\dxdiag.exe') { & 'C:\\Windows\\System32\\dxdiag.exe' /t $log | Out-Null }\n'--- Non-destructive recommendations ---' | Out-File -FilePath $log -Append -Encoding utf8\n'1) Roll back or reinstall the graphics driver using the OEM/Intel/NVIDIA/AMD installer.' | Out-File -FilePath $log -Append -Encoding utf8\n'2) Disable overclocking/undervolting and test with integrated graphics if available.' | Out-File -FilePath $log -Append -Encoding utf8\n'3) Check for Windows updates and chipset/driver updates from the PC manufacturer.' | Out-File -FilePath $log -Append -Encoding utf8\nWrite-Output \"Diagnosis written to $log\"",
    "manualSteps": [
      "이벤트 뷰어에서 시스템 로그를 열고 디스플레이 드라이버, GPU, DWM 관련 최근 오류를 확인하여 0x887A0004 또는 드라이버 응답 중지 기록이 있는지 확인합니다.",
      "그래픽 드라이버를 제조사 공식 설치 프로그램으로 이전 버전으로 롤백하거나, 클린 재설치(가능하면 DDU 사용 후 최신 안정 버전 설치)를 진행합니다.",
      "오버클럭/언더볼트 설정을 기본값으로 되돌리고, 외부 모니터와 케이블을 교체해 보며 내장 그래픽이 있는 경우 내장 그래픽으로 테스트합니다.",
      "Windows 업데이트와 PC 제조사의 칩셋/보드 드라이버 업데이트를 확인한 뒤 재부팅하여 증상이 반복되는지 확인합니다.",
      "반복되면 메모리 진단, 전원/냉각 상태 점검 및 GPU 하드웨어 이상 여부를 제조사 지원 절차에 따라 확인합니다."
    ],
    "manualSteps_en": [
      "Open Event Viewer, check the System log for recent display driver, GPU, or DWM errors, and look for 0x887A0004 or driver response-stop entries.",
      "Roll back the graphics driver to the previous version using the official OEM/Intel/NVIDIA/AMD installer, or perform a clean reinstall (use DDU if appropriate) and install a known stable driver.",
      "Reset overclocking/undervolting to defaults, try a different external monitor and cable, and test with integrated graphics if available.",
      "Check Windows Update and the PC manufacturer's chipset/motherboard driver updates, then reboot and see whether the issue recurs.",
      "If it persists, run memory diagnostics, check power and cooling, and follow the GPU manufacturer's hardware diagnostic/support procedure."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/answers/questions/4222979/dxgi-error-device-hung-error"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T19:11:25.073+09:00",
    "source": "Autonomous Cadence Collector (watchdog-topup)",
    "createdAt": "2026-12-18T19:11:25.073+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797588686819-0"
  },
  {
    "category": "시스템/블루스크린",
    "code": "0x0000010F",
    "title": "레거시 드라이버 로드 실패로 인한 시스템 오류 - IRP_MJ_... 처리 중 커널 오류 (0x0000010F)",
    "title_en": "System error caused by legacy driver load failure during IRP handling (0x0000010F)",
    "symptoms": "부팅 중이거나 레거시 드라이버, 구형 주변기기, 호환 모드 소프트웨어를 사용할 때 0x0000010F 관련 시스템 오류가 발생할 수 있습니다. 시스템이 갑자기 멈추거나 블루스크린이 나타나고, 특정 장치나 구형 소프트웨어를 실행한 뒤 재현되는 경우가 있습니다. 드라이버가 최신 Windows의 보안 및 메모리 관리 요구 사항과 맞지 않으면 로드나 IRP 처리 과정에서 실패할 수 있습니다.",
    "symptoms_en": "A 0x0000010F-related system error may occur during boot or when using legacy drivers, older peripherals, or compatibility-mode software. The system may hang or blue-screen, often reproducing after launching a specific device or legacy application. If a driver does not meet modern Windows security and memory-management requirements, it can fail during load or IRP handling.",
    "script": "Get-WinEvent -FilterHashtable @{LogName='System'; Id=1001,41,7031,7034} -MaxEvents 50 | Select-Object TimeCreated, Id, ProviderName, Message\nGet-CimInstance Win32_PnPSignedDriver | Where-Object { $_.DeviceName -match 'legacy|unknown|unknown device' } | Select-Object DeviceName, DriverVersion, DriverProviderName",
    "manualSteps": [
      "이벤트 뷰어의 시스템 로그에서 0x0000010F 관련 오류와 실패한 드라이버 또는 장치 이름을 확인합니다.",
      "문제가 된 장치나 드라이버를 최신 버전으로 업데이트하거나, 제조사 제공 Windows 11 호환 드라이버로 교체합니다.",
      "구형 주변기기나 레거시 소프트웨어를 잠시 분리하거나 비활성화해 오류 재현 여부를 확인합니다.",
      "안정 모드에서 문제가 사라지는지 확인하고, 필요하면 드라이버 롤백 또는 시스템 복원을 수행합니다.",
      "재부팅 후 장치 관리자와 이벤트 로그를 다시 확인해 레거시 드라이버 관련 오류가 해결되었는지 검증합니다."
    ],
    "manualSteps_en": [
      "Check Event Viewer's System log for 0x0000010F-related errors and identify the failed driver or device.",
      "Update the affected device or driver to the latest version, or install a manufacturer-provided Windows 11-compatible driver.",
      "Temporarily disconnect or disable the older peripheral or legacy software to see whether the error reproduces.",
      "Check whether the issue disappears in Safe Mode, and if needed roll back the driver or use System Restore.",
      "Restart and recheck Device Manager and Event Viewer to confirm the legacy driver issue is resolved."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797595529132-0",
    "createdAt": "2026-12-18T21:04:42.754+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T21:05:29.518+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "정품인증",
    "code": "0xC004FC03",
    "title": "레거시 KMS/볼륨 라이선스 구성으로 인한 Windows 정품 인증 실패 (0xC004FC03)",
    "title_en": "Windows Activation Failure Caused by Legacy KMS or Volume License Configuration (0xC004FC03)",
    "symptoms": "Windows가 정품 인증되지 않았다는 알림과 함께 0xC004FC03 오류가 표시됩니다. 오래된 KMS 서버 주소나 이전 볼륨 라이선스 구성이 남아 있는 환경에서 업그레이드나 기능 업데이트 후 인증이 실패할 수 있습니다. 설정에서 인증 상태는 '인증되지 않음'으로 보이지만 네트워크 연결은 정상이고, 다른 PC에서는 같은 제품 키로 인증이 되는 경우도 있습니다.",
    "symptoms_en": "Windows shows an activation notification with error 0xC004FC03 and remains unactivated. Systems with an old KMS server address or leftover volume license configuration may fail activation after an upgrade or feature update. Activation status in Settings may read as not activated while network connectivity is normal, and the same product key may activate successfully on another PC.",
    "script": "slmgr /dlv\nslmgr /dli\nslmgr /xpr",
    "manualSteps": [
      "설정 > 시스템 > 정품 인증에서 현재 인증 상태와 오류 메시지를 확인합니다.",
      "관리자 권한 명령 프롬프트에서 slmgr /dlv와 slmgr /dli를 실행해 KMS/볼륨 라이선스 관련 기존 구성을 확인합니다.",
      "조직 또는 관리자가 제공한 최신 KMS 서버 또는 라이선스 정보로 구성을 갱신한 뒤 slmgr /ato로 수동 인증을 시도합니다.",
      "레거시 KMS 호스트가 남아 있다면 관리자 또는 라이선스 제공자의 안내에 따라 기존 등록 정보를 정리하고 올바른 서버로 다시 지정합니다.",
      "인증 후에도 문제가 지속되면 Windows 업데이트와 정품 인증 문제 해결사를 실행하고, 필요하면 Microsoft 지원에 라이선스 정보를 확인해 문의합니다."
    ],
    "manualSteps_en": [
      "Check Settings > System > Activation for the current activation status and error message.",
      "Run slmgr /dlv and slmgr /dli in an elevated Command Prompt to review existing KMS or volume license configuration.",
      "Update the configuration with the current KMS server or license information provided by your organization or administrator, then try manual activation with slmgr /ato.",
      "If a legacy KMS host remains, clear or update the existing registration with guidance from your administrator or license provider and point Windows to the correct server.",
      "If activation still fails, run Windows updates and the activation troubleshooter, then contact Microsoft support with license details if needed."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/licensing-and-activation/troubleshoot-activation-error-codes"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797606329130-0",
    "createdAt": "2026-12-19T00:04:35.741+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T15:49:28.913+09:00",
    "updatedAt": "2026-12-20T15:49:28.913+09:00"
  },
  {
    "category": "네트워크",
    "code": "0x80070671",
    "title": "Windows 10/11 원격 데스크톱 네트워크 오류 0x80070671 해결 방법",
    "title_en": "Fix Windows 10/11 Remote Desktop error 0x80070671 (network-related connection failure)",
    "symptoms": "원격 데스크톱 연결 시 인증 전에 네트워크 또는 원격 호스트 관련 오류가 발생하며 연결이 실패합니다. 로컬 인터넷은 정상일 수 있지만 특정 원격 호스트나 포트에서만 실패하고, VPN·방화벽·프록시 변경 후 발생하거나 재부팅 후에도 반복될 수 있습니다.",
    "symptoms_en": "Remote Desktop fails before authentication with a network or remote-host-related error. Internet access may work locally while the specific remote host or port fails, and the problem can appear after VPN, firewall, or proxy changes and repeat after reboot.",
    "script": "$ErrorActionPreference = 'Stop'\nWrite-Host 'Checking Remote Desktop-related network configuration...'\n$rdp = Get-Service -Name TermService -ErrorAction SilentlyContinue\nif ($rdp) { Write-Host ('TermService: ' + $rdp.Status) } else { Write-Host 'TermService not found.' }\n$fw = Get-NetFirewallProfile -ErrorAction SilentlyContinue\nif ($fw) { $fw | Select-Object Name, Enabled, DefaultInboundAction | Format-Table -AutoSize | Out-String | Write-Host }\nWrite-Host 'Testing DNS and TCP 3389 reachability for the target...'\n$target = Read-Host 'Enter remote host name or IP (blank to skip)'\nif ($target) {\n  try { $null = [System.Net.Dns]::GetHostAddresses($target); Write-Host 'DNS resolution succeeded.' }\n  catch { Write-Host ('DNS resolution failed: ' + $_.Exception.Message) }\n  try { Test-NetConnection -ComputerName $target -Port 3389 -InformationLevel Detailed -WarningAction SilentlyContinue }\n  catch { Write-Host ('Port 3389 test failed: ' + $_.Exception.Message) }\n}\nWrite-Host 'Do not open RDP to the public internet without VPN, NLA, and firewall restrictions.'\n",
    "manualSteps": [
      "원격 호스트의 주소, 포트 3389 접근 가능 여부, 그리고 중간 방화벽/VPN/프록시가 RDP 트래픽을 허용하는지 확인합니다.",
      "클라이언트의 네트워크 프로필이 공용/사설 중 올바른지 확인하고, 네트워크 검색 및 원격 데스크톱 관련 방화벽 규칙이 활성화되어 있는지 확인합니다.",
      "호스트에서 TermService 서비스가 실행 중인지 확인하고, 원격 데스크톱 활성화 상태와 NLA(네트워크 수준 인증) 설정을 점검합니다.",
      "다른 네트워크(예: 모바일 핫스팟)에서 테스트하여 로컬 네트워크 차단 여부를 구분하고, DNS 조회와 TCP 연결을 확인합니다.",
      "클라이언트와 호스트를 재부팅한 뒤 새 원격 데스크톱 연결로 재시도하고, 이벤트 뷰어의 원격 데스크톱 및 시스템 로그에서 연결 거부·시간 초과 단서를 확인합니다."
    ],
    "manualSteps_en": [
      "Verify the remote host address, TCP 3389 reachability, and whether firewall, VPN, or proxy along the path permits RDP traffic.",
      "Check that the client network profile is correct and that relevant Remote Desktop and firewall rules are enabled.",
      "On the host, confirm that TermService is running and review Remote Desktop activation and Network Level Authentication settings.",
      "Test from another network such as a mobile hotspot to isolate local network blocking, and verify DNS resolution and TCP connectivity.",
      "Reboot both client and host, retry with a new Remote Desktop connection, and review Remote Desktop and System Event Viewer logs for rejection or timeout clues."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/remote/remote-desktop-cannot-connect-remote-computer"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T03:12:37.725+09:00",
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-19T03:12:37.725+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797617570818-0"
  },
  {
    "category": "네트워크",
    "code": "0x800706DD",
    "title": "Windows 10/11 네트워크 드라이브 매핑 실패 오류 0x800706DD 해결 방법",
    "title_en": "Fix Windows 10/11 mapped network drive error 0x800706DD",
    "symptoms": "네트워크 드라이브를 매핑하거나 다시 연결할 때 오류가 발생하고 탐색기에서 드라이브가 사라지거나 연결 실패 메시지가 표시됩니다. 자격 증명 입력 후에도 연결이 유지되지 않을 수 있으며, 절전/재부팅 후 또는 네트워크 전환 시 반복적으로 나타날 수 있습니다.",
    "symptoms_en": "Mapping or reconnecting a network drive fails, the drive disappears from Explorer, or a connection error appears. Credentials may be accepted but the connection does not persist, and the issue can recur after sleep/reboot or network changes.",
    "script": "$ErrorActionPreference = 'Stop'\nWrite-Host 'Listing existing mapped network drives...'\ntry { Get-SmbMapping -ErrorAction SilentlyContinue | Select-Object LocalPath, RemotePath, Status, UserName | Format-Table -AutoSize | Out-String | Write-Host }\ncatch { Write-Host ('Get-SmbMapping failed: ' + $_.Exception.Message) }\nWrite-Host 'Testing SMB connectivity to a share path...'\n$server = Read-Host 'Enter server name or IP (blank to skip)'\n$share = Read-Host 'Enter share name (blank to skip)'\nif ($server -and $share) {\n  $unc = \"\\\\$server\\$share\"\n  try { $null = New-Object System.IO.DirectoryInfo($unc); Write-Host ('UNC path is accessible: ' + $unc) }\n  catch { Write-Host ('UNC path is not accessible: ' + $_.Exception.Message) }\n}\nWrite-Host 'Remove stale mappings only after confirming the target share and credentials.'\nWrite-Host 'Use elevated PowerShell for mapping changes when required by your environment.'\n",
    "manualSteps": [
      "탐색기의 기존 네트워크 드라이브 연결을 확인하고, 잘못된 매핑이나 오래된 자격 증명이 남아 있으면 관리자 권한에서 정리합니다.",
      "대상 공유의 UNC 경로와 서버 445 포트 접근 가능 여부를 확인하고, 호스트 이름 대신 IP 주소로 테스트해 이름 확인 문제를 분리합니다.",
      "자격 증명 관리자에서 오래된 네트워크 자격 증명을 삭제하고, 현재 사용자 계정/암호 및 계정 잠금 여부를 확인합니다.",
      "네트워크 프로필과 방화벽에서 파일 및 프린터 공유가 허용되는지 확인하고, VPN·프록시·절전 설정이 연결 유지에 영향을 주는지 점검합니다.",
      "새 드라이브 매핑을 다시 만들고 '로그온 시 다시 연결' 옵션을 설정한 뒤 재부팅하여 지속 연결과 이벤트 로그를 확인합니다."
    ],
    "manualSteps_en": [
      "Review existing network drive mappings in Explorer and remove stale mappings or credentials using an elevated prompt when needed.",
      "Confirm the target share UNC path and TCP 445 reachability, and test by IP address to separate name-resolution issues.",
      "Delete outdated credentials in Credential Manager, then verify the current user account, password, and account lockout status.",
      "Check that File and Printer Sharing is allowed for the network profile and assess whether VPN, proxy, or sleep settings affect connection persistence.",
      "Recreate the drive mapping with reconnect-at-sign-in enabled, reboot, and verify persistence plus Event Viewer logs."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/mapped-drive-connection-to-network-share-lost"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T03:12:49.246+09:00",
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-19T03:12:49.246+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797617570820-1"
  },
  {
    "category": "디스플레이/그래픽",
    "code": "0x8024002E",
    "title": "Windows 11/10 그래픽 드라이버 업데이트 중 WU_E_SERVICE_NOT_ACTIVE(0x8024002E) 발생: Windows Update 서비스 중지 상태 진단 및 복구",
    "title_en": "Windows 11/10 Graphics Driver Update Fails With WU_E_SERVICE_NOT_ACTIVE (0x8024002E): Diagnosing and Restoring the Windows Update Service",
    "symptoms": "그래픽 드라이버를 Windows Update로 설치하려 하면 설치가 진행되지 않고 0x8024002E(WU_E_SERVICE_NOT_ACTIVE) 오류가 표시됩니다. Windows Update 서비스나 관련 업데이트 서비스가 중지되었거나 시작 유형이 사용 안 함으로 설정되어 있을 수 있으며, 드라이버 설치 관리자에서 업데이트 클라이언트를 초기화하지 못해 디스플레이 드라이버 업데이트가 실패합니다.",
    "symptoms_en": "When trying to install a graphics driver through Windows Update, the update does not proceed and error 0x8024002E (WU_E_SERVICE_NOT_ACTIVE) appears. The Windows Update service or a related update service may be stopped or set to Disabled, preventing the update client from initializing and causing the display driver update to fail.",
    "script": "$ErrorActionPreference = 'Stop'\n$services = @('wuauserv','bits','cryptsvc','UsoSvc','msiserver')\nforeach ($svc in $services) {\n  try {\n    $s = Get-Service -Name $svc -ErrorAction SilentlyContinue\n    if ($null -ne $s) {\n      if ($s.Status -ne 'Running') { Start-Service -Name $svc -ErrorAction SilentlyContinue }\n      Write-Host (\"{0}: {1}\" -f $svc, $s.Status)\n    }\n  } catch {\n    Write-Host (\"{0}: could not start - {1}\" -f $svc, $_.Exception.Message)\n  }\n}\ntry {\n  $cfg = Get-ItemProperty -Path 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\WindowsUpdate\\Services' -ErrorAction SilentlyContinue\n  if ($null -ne $cfg) { Write-Host 'Windows Update service configuration key present.' }\n  else { Write-Host 'Windows Update service configuration key not found; check Group Policy or WSUS configuration.' }\n} catch {\n  Write-Host (\"Configuration check failed: {0}\" -f $_.Exception.Message)\n}\nWrite-Host 'If the error persists, review pending updates and restart the device before retrying the graphics driver update.'",
    "manualSteps": [
      "관리자 권한 PowerShell 또는 명령 프롬프트를 열고 wuauserv, bits, cryptsvc, UsoSvc 서비스가 실행 중인지 확인합니다.",
      "중지된 서비스가 있으면 시작 유형을 수동으로 설정한 뒤 서비스를 시작하고, Windows Update를 다시 실행하여 그래픽 드라이버 업데이트를 재시도합니다.",
      "그룹 정책이나 조직 관리 환경에서 Windows Update 서비스가 비활성화된 경우 관리자 정책과 WSUS 설정을 확인한 후 정책을 해제하거나 올바른 업데이트 경로를 구성합니다.",
      "업데이트가 계속 실패하면 Windows Update 문제 해결사를 실행하고, 재부팅 후 그래픽 드라이버를 제조사 공식 설치 프로그램으로 직접 설치합니다.",
      "설치 후 장치 관리자에서 디스플레이 어댑터 상태와 드라이버 버전을 확인하고, 화면 깜빡임이나 응답 중지 증상이 없는지 점검합니다."
    ],
    "manualSteps_en": [
      "Open an elevated PowerShell or Command Prompt and check whether the wuauserv, bits, cryptsvc, and UsoSvc services are running.",
      "If any service is stopped, set its startup type to Manual, start the service, then retry the graphics driver update through Windows Update.",
      "If Group Policy or organizational management has disabled Windows Update, review the policy and WSUS settings, then remove the restriction or configure the correct update path.",
      "If the update still fails, run the Windows Update troubleshooter, restart the device, and install the graphics driver directly from the manufacturer's official installer.",
      "After installation, check the display adapter status and driver version in Device Manager and verify that screen flickering or GPU responsiveness issues are gone."
    ],
    "sourceUrls": [
      "https://support.microsoft.com/ko-kr/windows/experience/backup-recovery/system-protection"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T04:11:01.923+09:00",
    "source": "Autonomous Cadence Collector (watchdog-topup)",
    "createdAt": "2026-12-19T04:11:01.923+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797621064020-0"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x0000001D",
    "title": "Windows 10/11 0x0000001D(INTERRUPT_EXCEPTION_NOT_HANDLED): 하드웨어 인터럽트 처리 드라이버 충돌",
    "title_en": "Windows 10/11 0x0000001D (INTERRUPT_EXCEPTION_NOT_HANDLED): Hardware interrupt driver conflict",
    "symptoms": "부팅 직후 또는 절전 복귀 후 블루스크린과 함께 0x0000001D가 표시되며, 특정 USB/네트워크/스토리지 컨트롤러 연결 시 반복 재부팅될 수 있습니다. 이벤트 뷰어에는 드라이버 초기화 실패나 인터럽트 관련 오류가 남고, 장치 관리자에서 일부 장치에 느낌표가 보일 수 있습니다.",
    "symptoms_en": "A blue screen with 0x0000001D appears after boot or resume from sleep, and repeated reboots may occur when a specific USB, network, or storage controller is connected. Event Viewer may show driver initialization or interrupt-related errors, and Device Manager may flag some devices with a warning icon.",
    "script": "$ErrorActionPreference = 'Stop'\n$log = Join-Path $env:SystemRoot 'Temp\\0x0000001D_driver_check.log'\ntry {\n  '=== Driver store and device status check ===' | Out-File -FilePath $log -Encoding utf8\n  Get-WindowsDriver -Online | Where-Object { $_.ClassName -in @('USB','Net','SCSIAdapter','HDC','System') } | Select-Object Driver, ProviderName, ClassName, Date | Format-Table -AutoSize | Out-String | Out-File -FilePath $log -Append -Encoding utf8\n  '=== Problem devices ===' | Out-File -FilePath $log -Append -Encoding utf8\n  Get-PnpDevice -Status Error, Unknown | Select-Object Status, Class, FriendlyName, InstanceId | Format-Table -AutoSize | Out-String | Out-File -FilePath $log -Append -Encoding utf8\n  '=== Recent system errors ===' | Out-File -FilePath $log -Append -Encoding utf8\n  Get-WinEvent -FilterHashtable @{LogName='System'; Level=1,2; StartTime=(Get-Date).AddDays(-7)} -ErrorAction SilentlyContinue | Select-Object -First 40 TimeCreated, Id, ProviderName, LevelDisplayName, Message | Format-List | Out-String | Out-File -FilePath $log -Append -Encoding utf8\n  \"Report written to $log\" | Write-Output\n} catch {\n  \"Check failed: $_\" | Write-Output\n}",
    "manualSteps": [
      "안전 모드(네트워크 불필요)로 부팅해 재현 여부를 확인하고, 문제가 특정 장치 연결과 관련 있는지 확인합니다.",
      "장치 관리자에서 문제 장치를 찾아 드라이버를 제조사 공식 드라이버로 다시 설치하거나, 이전 버전으로 롤백합니다.",
      "최근 설치한 USB/네트워크/스토리지 컨트롤러 또는 허브를 분리하고, 다른 포트와 케이블로 교체해 하드웨어 접촉 문제를 배제합니다.",
      "시스템 파일과 디스크 무결성을 검사한 뒤, 변경 사항을 적용하고 재부팅하여 0x0000001D 재발 여부를 확인합니다.",
      "반복되면 최소 구성(필수 드라이버만)으로 부팅해 원인 드라이버를 좁히고, 필요 시 Windows 복구 환경에서 시스템 복원 또는 클린 설치를 검토합니다."
    ],
    "manualSteps_en": [
      "Boot into safe mode and check whether the issue reproduces; determine whether it is tied to a specific connected device.",
      "In Device Manager, update the problematic device with the manufacturer's official driver or roll it back to a previous version.",
      "Disconnect recently installed USB, network, or storage controllers/hubs, and try another port and cable to rule out hardware contact issues.",
      "Run system file and disk integrity checks, apply changes, reboot, and verify whether 0x0000001D returns.",
      "If it persists, boot with a minimal configuration using only essential drivers to isolate the cause, and consider System Restore or a clean install from Windows recovery if needed."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x3d--interrupt-exception-not-handled"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T06:41:08.893+09:00",
    "source": "Autonomous Cadence Collector (watchdog-topup)",
    "createdAt": "2026-12-19T06:41:08.893+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797630069980-0"
  },
  {
    "id": "gh-0x80070700-mxtjdnzd-1",
    "category": "파일 시스템/저장소",
    "code": "0x80070700",
    "title": "Windows 10/11 저장 공간 부족 및 볼륨 여유 공간 오류로 인한 파일 작업 실패(0x80070700) 진단 및 공간 확보",
    "title_en": "Windows 10/11 file operations failing due to insufficient disk space / volume error (0x80070700): diagnosis and free-space recovery",
    "symptoms": "파일 복사, 삭제, 설치 또는 업데이트 중 '디스크 공간이 부족합니다' 또는 저장 장치 관련 오류(0x80070700)가 발생합니다. 시스템 드라이브의 여유 공간이 매우 적고, 임시 파일/휴지통/업데이트 캐시가 쌓여 있으며, 큰 파일 이동 시 실패가 반복될 수 있습니다. 볼륨이 꽉 차면 NTFS 저널/메타데이터 작업까지 실패할 수 있습니다.",
    "symptoms_en": "File copy, delete, install, or update operations fail with 'There is not enough disk space' or a storage-related error (0x80070700). The system drive has very little free space, and temp files, Recycle Bin, or update cache have accumulated; large file moves may fail repeatedly. A full volume can also cause NTFS journal/metadata operations to fail.",
    "script": "Get-Volume | Select-Object DriveLetter, FileSystemType, Size, SizeRemaining, @{Name='FreePercent';Expression={[math]::Round($_.SizeRemaining/$_.Size*100,2)}} | Format-Table -AutoSize\nGet-ChildItem -Path C:\\Windows\\Temp -Force -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum\nGet-ChildItem -Path $env:LOCALAPPDATA\\Temp -Force -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum\nGet-ChildItem -Path C:\\ -Directory -Force -ErrorAction SilentlyContinue | Where-Object { $_.Name -in @('pagefile.sys','swapfile.sys') } | Select-Object FullName, Length",
    "manualSteps": [
      "관리자 권한 PowerShell에서 Get-Volume으로 드라이브별 총 용량과 남은 공간, 여유 비율을 확인합니다.",
      "C:\\Windows\\Temp, %LOCALAPPDATA%\\Temp, 휴지통, Windows Update 정리(설정 > 시스템 > 저장소 > 임시 파일)에서 불필요한 파일을 안전하게 삭제합니다.",
      "디스크 정리(diskclean) 또는 Storage Sense를 실행해 이전 업데이트 파일, 배달 최적화 파일, 시스템 파일을 정리합니다.",
      "여유 공간이 확보되면 문제 작업을 다시 시도하고, 계속 실패하면 대용량 파일을 다른 드라이브로 이동한 뒤 대상 볼륨의 chkdsk /scan으로 파일 시스템 상태를 확인합니다.",
      "시스템 드라이브 여유가 계속 부족하면 페이지 파일/최대 절전 모드 설정을 조정하거나 저장 장치를 추가/교체합니다."
    ],
    "manualSteps_en": [
      "In an elevated PowerShell, use Get-Volume to check total capacity, free space, and free percentage per drive.",
      "Safely delete unnecessary files from C:\\Windows\\Temp, %LOCALAPPDATA%\\Temp, Recycle Bin, and Windows Update cleanup (Settings > System > Storage > Temporary files).",
      "Run Disk Cleanup or Storage Sense to remove previous update files, Delivery Optimization files, and system files.",
      "After freeing space, retry the failing operation; if it still fails, move large files to another drive and run chkdsk /scan on the target volume to check filesystem health.",
      "If the system drive remains too full, adjust page file/hibernation settings or add/replace storage."
    ],
    "sourceUrls": [],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x80070700",
      "디스크 공간 부족",
      "저장 공간 확보",
      "볼륨 여유 공간",
      "Windows 임시 파일 정리"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-18T22:04:46.185Z",
    "updatedAt": "2026-12-18T22:04:46.185Z",
    "verifiedAt": "2026-12-18T22:04:46.185Z",
    "verificationStatus": "verified"
  },
  {
    "id": "gh-0x0000001a-mxtjff62-2",
    "category": "성능/프리징",
    "code": "0x0000001A",
    "title": "Windows 10/11 메모리 관리 오류 0x0000001A(MEMORY_MANAGEMENT) 블루스크린과 간헐적 프리징 진단",
    "title_en": "Windows 10/11 MEMORY_MANAGEMENT (0x0000001A) Blue Screen and Intermittent Freezing Diagnosis",
    "symptoms": "사용 중 예고 없이 0x0000001A 블루스크린이 발생하거나, 메모리 사용량이 급증한 뒤 시스템이 수 초~수 분간 응답 없이 멈추는 현상입니다. 브라우저 탭 다수 실행, 대용량 파일 압축/해제, 가상 메모리(페이지 파일) 사용 시 증상이 심해지며, 재부팅 후 반복될 수 있습니다. 원인은 메모리 손상(불량 RAM/오버클럭 XMP 불안정), 드라이버의 잘못된 메모리 할당, 시스템 파일/레지스트리 손상 등이 복합적으로 작용할 수 있습니다.",
    "symptoms_en": "The system may unexpectedly bugcheck with 0x0000001A (MEMORY_MANAGEMENT) or freeze for seconds to minutes with high memory use. Symptoms often worsen with many browser tabs, large archive extraction/compression, and heavy page-file usage. Common contributors include unstable RAM/overclock (XMP), drivers performing invalid memory operations, and corrupted system files or registry entries.",
    "script": "try { $log = \"$env:SystemRoot\\Temp\\MEMORY_MANAGEMENT_diag.txt\"; \"=== Memory/Stability Diagnostic $(Get-Date) ===\" | Out-File -FilePath $log -Encoding UTF8; \"--- RAM test availability ---\" | Out-File -FilePath $log -Append -Encoding UTF8; if (Get-Command mdsched.exe -ErrorAction SilentlyContinue) { \"mdsched.exe is available (schedule restart to run Windows Memory Diagnostic).\" | Out-File -FilePath $log -Append -Encoding UTF8 } else { \"mdsched.exe not found.\" | Out-File -FilePath $log -Append -Encoding UTF8 }; \"--- Page file / virtual memory ---\" | Out-File -FilePath $log -Append -Encoding UTF8; Get-CimInstance Win32_PageFileUsage | Select-Object Name,AllocatedBaseSize,CurrentUsage,PeakUsage | Format-Table -AutoSize | Out-File -FilePath $log -Append -Encoding UTF8; \"--- System file integrity (DISM) ---\" | Out-File -FilePath $log -Append -Encoding UTF8; DISM /Online /Cleanup-Image /ScanHealth | Out-File -FilePath $log -Append -Encoding UTF8; \"--- SFC ---\" | Out-File -FilePath $log -Append -Encoding UTF8; sfc /scannow | Out-File -FilePath $log -Append -Encoding UTF8; \"--- Non-Microsoft core memory/driver suspects ---\" | Out-File -FilePath $log -Append -Encoding UTF8; Get-CimInstance Win32_OperatingSystem | Select-Object LastBootUpTime,TotalVisibleMemorySize,FreePhysicalMemory | Format-List | Out-File -FilePath $log -Append -Encoding UTF8; \"Report: $log\" } catch { Write-Error \"Diagnostic failed: $_\" }",
    "manualSteps": [
      "먼저 Windows 메모리 진단 도구(mdsched.exe)를 실행해 재부팅 후 메모리 검사를 수행하고, 가능하면 MemTest86 같은 외부 도구로 여러 회차 테스트해 RAM 불량 여부를 확인합니다.",
      "오버클럭/XMP/EXPO 설정을 일시적으로 해제하고 BIOS·칩셋·메모리 드라이버를 제조사 권장 안정 버전으로 되돌린 뒤 재현 여부를 확인합니다.",
      "관리자 권한 PowerShell에서 DISM /Online /Cleanup-Image /ScanHealth 및 sfc /scannow를 실행해 시스템 파일 손상을 점검하고, 복구 후 최소 구성(안전 모드 또는 시작 프로그램 최소화)에서 증상이 줄어드는지 확인합니다.",
      "최근 설치한 메모리 상주 프로그램, 백신/가상화/오버클럭 유틸, 드라이버를 하나씩 제거하며 재현 시점을 기록하고, 페이지 파일 크기와 가상 메모리 설정을 시스템 관리 기준으로 조정합니다."
    ],
    "manualSteps_en": [
      "Run Windows Memory Diagnostic (mdsched.exe) and schedule a restart; for stronger validation, run multiple passes of MemTest86 from boot media to check for RAM faults.",
      "Disable overclocking/XMP/EXPO temporarily and revert BIOS, chipset, and memory-related drivers to stable vendor-recommended versions, then retest for reproduction.",
      "In an elevated PowerShell, run DISM /Online /Cleanup-Image /ScanHealth and sfc /scannow to check and repair system file corruption, then test in a minimal configuration (safe mode or reduced startup apps).",
      "Remove or disable recently installed memory-heavy utilities, antivirus/virtualization tools, and drivers one at a time to isolate the trigger, and review page-file/virtual-memory settings against system-managed recommendations."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x1a--memory-management"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T22:04:46.185Z",
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "0x0000001A MEMORY_MANAGEMENT",
      "메모리 관리 블루스크린 프리징",
      "Windows 메모리 진단 도구",
      "MEMORY_MANAGEMENT blue screen",
      "RAM test Windows 11"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-18T22:04:46.185Z",
    "updatedAt": "2026-12-18T22:04:46.185Z",
    "verifiedAt": "2026-12-18T22:04:46.185Z",
    "verificationStatus": "verified"
  },
  {
    "id": "gh-audclnt-e-unsupported-format-mxtjhoqx-3",
    "category": "오디오/사운드",
    "code": "AUDCLNT_E_UNSUPPORTED_FORMAT",
    "title": "Windows 10/11 오디오 끝점 형식 미지원 오류 (AUDCLNT_E_UNSUPPORTED_FORMAT): 앱·샘플레이트·채널 구성 불일치 진단 및 복구",
    "title_en": "Windows 10/11 Audio Endpoint Unsupported Format Error (AUDCLNT_E_UNSUPPORTED_FORMAT): Diagnosing and Fixing App, Sample Rate, and Channel Mismatches",
    "symptoms": "오디오 장치는 정상 인식되지만 특정 앱(게임, 화상회의, 음악/영상 플레이어, 스트리밍 앱)에서만 소리가 나지 않거나 '출력 장치를 사용할 수 없음', '지원되지 않는 오디오 형식' 오류가 발생합니다. 이벤트 뷰어에 오디오 관련 경고가 남고, 시스템 사운드나 다른 앱은 정상일 수 있습니다. 주로 앱이 44.1kHz/48kHz, 모노/스테레오, 독점 모드(WASAPI exclusive) 등 장치가 지원하지 않는 형식이나 샘플레이트를 요청할 때 발생하며, 블루투스 헤드셋의 코덱/샘플레이트 전환, HDMI/DP 모니터 오디오, USB DAC의 고정 형식 설정에서도 나타날 수 있습니다.",
    "symptoms_en": "The audio device is detected and system sounds may work, but specific apps (games, video conferencing, music/video players, streaming apps) produce no sound or show 'output device unavailable' or 'unsupported audio format' errors. Event Viewer may contain audio-related warnings. This commonly occurs when an app requests a format, sample rate, channel count, or WASAPI exclusive-mode mode that the endpoint does not support, and can also appear with Bluetooth headset codec/sample-rate switching, HDMI/DP monitor audio, or USB DACs with fixed format settings.",
    "script": "$ErrorActionPreference = 'Stop'\nWrite-Host '=== Audio endpoint format/device diagnostic ===' -ForegroundColor Cyan\nGet-PnpDevice -Class AudioEndpoint, Media, MTP -ErrorAction SilentlyContinue | Where-Object { $_.Status -ne 'OK' -or $_.FriendlyName -match 'Audio|Speakers|Headphones|Headset' } | Select-Object Status, Class, FriendlyName, InstanceId | Format-Table -AutoSize\nWrite-Host '--- Active audio endpoints and default device ---'\nGet-CimInstance -ClassName Win32_SoundDevice -ErrorAction SilentlyContinue | Select-Object Name, Status, Manufacturer, DeviceID | Format-Table -AutoSize\nGet-CimInstance -Namespace root/cimv2 -ClassName Win32_PnPEntity -Filter 'PNPClass=\"AudioEndpoint\"' -ErrorAction SilentlyContinue | Select-Object Name, Status, ConfigManagerErrorCode | Format-Table -AutoSize\nWrite-Host '--- Audio service state ---'\nGet-Service -Name Audiosrv, AudioEndpointBuilder -ErrorAction SilentlyContinue | Select-Object Name, DisplayName, Status, StartType | Format-Table -AutoSize\nWrite-Host '--- Registry audio endpoint format hints (sample rate/channel related values) ---'\n$paths = @('HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\MMDevices\\Audio\\Render','HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\MMDevices\\Audio\\Capture')\nforeach ($p in $paths) {\n  if (Test-Path $p) {\n    Get-ChildItem $p -ErrorAction SilentlyContinue | ForEach-Object {\n      $props = Get-ItemProperty $_.PSPath -ErrorAction SilentlyContinue\n      if ($props) { [PSCustomObject]@{ Endpoint = $_.PSChildName; FriendlyName = $props.FriendlyName; State = $props.State; Pipe = $props.Pipe } }\n    }\n  }\n}\nWrite-Host 'Next: open Sound settings, set the app/output to a supported format (often 24-bit/48.0 kHz or 16-bit/44.1 kHz), disable exclusive mode for the device, and test one app at a time.' -ForegroundColor Yellow",
    "manualSteps": [
      "설정 > 시스템 > 소리에서 사용 중인 출력 장치를 확인하고, 해당 장치의 속성 > 고급에서 기본 형식(샘플레이트/비트 깊이)을 장치가 지원하는 값으로 변경한 뒤 앱을 재시작해 테스트합니다.",
      "해당 사운드 장치의 '고급' 탭에서 '응용 프로그램이 이 장치를 독점적으로 제어할 수 있음'을 일시적으로 해제하고, 문제가 되는 앱과 다른 오디오 앱을 모두 종료한 후 다시 테스트합니다.",
      "블루투스 헤드셋이나 HDMI/DP/USB DAC를 사용하는 경우 장치 코덱·샘플레이트 고정 설정을 확인하고, 필요하면 다른 출력 장치(내장 스피커 등)로 전환해 앱 문제인지 장치 문제인지 구분합니다.",
      "관리자 권한 PowerShell에서 오디오 관련 장치 상태를 확인하고, 문제가 지속되면 장치 관리자에서 오디오 입력/출력 및 사운드, 비디오 및 게임 컨트롤러의 해당 장치를 제거 후 재검색하거나 드라이버를 최신 버전으로 업데이트합니다.",
      "이벤트 뷰어 > Windows 로그 > 시스템에서 오디오 관련 오류/경고를 확인하고, 앱별로 재현되는지 확인해 특정 앱의 형식 설정 문제인지 Windows 끝점 문제인지 좁힙니다."
    ],
    "manualSteps_en": [
      "In Settings > System > Sound, verify the active output device, open its properties > Advanced, set the default format (sample rate/bit depth) to a value supported by the device, restart the app, and test again.",
      "On the device's Advanced tab, temporarily clear 'Allow applications to take exclusive control of this device', close all affected and other audio apps, then retest.",
      "For Bluetooth headsets, HDMI/DP displays, or USB DACs, check codec/sample-rate locking settings; if needed, switch to another output (e.g., built-in speakers) to determine whether the issue is app-specific or device-specific.",
      "In an elevated PowerShell, check audio device state; if the problem persists, use Device Manager to remove and rescan the relevant audio input/output or sound, video and game controllers device, then update its driver.",
      "Check Event Viewer > Windows Logs > System for audio-related errors/warnings and determine whether the issue reproduces per app, narrowing it to an app format setting versus a Windows endpoint problem."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/api/audioclient/nf-audioclient-iaudioclient-initialize"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-18T22:04:46.185Z",
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "AUDCLNT_E_UNSUPPORTED_FORMAT 윈도우",
      "오디오 형식 미지원 오류 해결",
      "Windows audio unsupported format fix",
      "WASAPI 샘플레이트 채널 불일치",
      "블루투스 헤드셋 오디오 형식 문제"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-18T22:04:46.185Z",
    "updatedAt": "2026-12-18T22:04:46.185Z",
    "verifiedAt": "2026-12-18T22:04:46.185Z",
    "verificationStatus": "verified"
  },
  {
    "id": "gh-0x887a0027-mxudxaiq-1",
    "category": "디스플레이/그래픽",
    "code": "0x887A0027",
    "title": "DXGI_ERROR_DEVICE_REMOVED 계열 그래픽 장치 제거 오류: Windows 11/11에서 GPU 드라이버 응답 중단 후 앱 종료 및 화면 깜빡임",
    "title_en": "DXGI_ERROR_DEVICE_REMOVED (0x887A0027) Graphics Device Removal After GPU Driver Timeout: App Exit and Screen Flicker in Windows 11/10",
    "symptoms": "게임이나 그래픽 앱 실행 중 화면이 순간적으로 깜빡이거나 검은 화면이 된 뒤 앱이 '그래픽 장치를 사용할 수 없습니다' 또는 DXGI 오류와 함께 종료됩니다. 장치 관리자에서 디스플레이 어댑터가 정상으로 보일 수 있으나 이벤트 뷰어에 디스플레이 드라이버 응답 중단(TDR) 관련 경고가 남고, 절전 복귀나 다중 모니터 전환 후 재발하는 경우가 많습니다. 원인은 GPU 드라이버의 장시간 작업 대기, 오버클럭/전원 관리 설정, 또는 드라이버와 하드웨어 간 통신 실패인 경우가 많습니다.",
    "symptoms_en": "While running a game or graphics app, the screen flickers or goes black briefly and the app closes with a message that the graphics device is unavailable or a DXGI error. The display adapter may still appear normal in Device Manager, but Event Viewer often records a display driver timeout (TDR) warning, and the issue can recur after sleep/resume or when switching multiple monitors. Common causes include long-running GPU work, overclocking or power-management settings, or communication failures between the driver and hardware.",
    "script": "Get-PnpDevice -Class Display | Where-Object { $_.Status -ne 'OK' } | Select-Object FriendlyName, Status, Problem, InstanceId | Format-List\nGet-WinEvent -FilterHashtable @{LogName='System'; ProviderName='Microsoft-Windows-DxgKrnl'; StartTime=(Get-Date).AddDays(-7)} -MaxEvents 20 | Select-Object TimeCreated, Id, LevelDisplayName, Message | Format-List\nDISM /Online /Cleanup-Image /RestoreHealth\nsfc /scannow",
    "manualSteps": [
      "장치 관리자에서 디스플레이 어댑터 상태를 확인하고, 문제가 있는 드라이버를 제거한 뒤 제조사 공식 드라이버를 다시 설치합니다.",
      "이벤트 뷰어의 시스템 로그에서 디스플레이 드라이버 응답 중단(TDR) 또는 GPU 관련 경고의 발생 시각과 반복 패턴을 확인합니다.",
      "오버클럭, 언더볼트, GPU 전원 관리 및 다중 모니터 구성을 기본값으로 되돌린 뒤 재현 여부를 확인합니다.",
      "Windows 업데이트와 그래픽 드라이버 업데이트를 확인하고, 필요 시 클린 부팅 상태에서 앱을 실행해 원인을 좁힙니다.",
      "시스템 파일 및 이미지 복구(sfc/DISM)를 실행한 후 재부팅하여 디스플레이 안정성을 재확인합니다."
    ],
    "manualSteps_en": [
      "Check the display adapter status in Device Manager, remove the problematic driver, and reinstall the vendor-provided official driver.",
      "Check Event Viewer's System log for display driver timeout (TDR) or GPU-related warnings and note the timing and repetition pattern.",
      "Reset overclocking, undervolting, GPU power management, and multi-monitor configuration to defaults, then test for recurrence.",
      "Check Windows Update and graphics driver updates; if needed, run the app in a clean-boot state to isolate the cause.",
      "Run system file and image repair (sfc/DISM), reboot, and verify display stability."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/direct3ddxgi/dxgi-error"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T12:19:54.351Z",
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "DXGI_ERROR_DEVICE_REMOVED",
      "그래픽 장치 제거 오류",
      "디스플레이 드라이버 TDR",
      "GPU 드라이버 응답 중단",
      "화면 깜빡임 Windows 11"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-19T12:19:54.351Z",
    "updatedAt": "2026-12-19T12:19:54.351Z",
    "verifiedAt": "2026-12-19T12:19:54.351Z",
    "verificationStatus": "verified"
  },
  {
    "id": "gh-0x8024401c-mxudzcku-2",
    "category": "업데이트",
    "code": "0x8024401C",
    "title": "Windows 업데이트 다운로드 중 0x8024401C(WU_E_PT_HTTP_STATUS_REQUEST_TIMEOUT) 오류 — 업데이트 서버 응답 지연으로 다운로드 중단",
    "title_en": "Windows Update 0x8024401C (WU_E_PT_HTTP_STATUS_REQUEST_TIMEOUT): Update Download Stalls Due to Server Response Timeout",
    "symptoms": "Windows 업데이트 확인 또는 다운로드 단계에서 진행이 멈추고 '업데이트를 다운로드하는 중입니다' 상태에서 오래 대기하다 실패합니다. 이벤트 뷰어(Windows 로그 > 시스템)에 Windows Update 클라이언트 관련 오류가 기록되며, 다른 PC에서는 정상인데 특정 네트워크/프록시 환경에서만 반복될 수 있습니다. 업데이트는 설치되지 않고 재시도해도 같은 지점에서 멈추는 경우가 많습니다.",
    "symptoms_en": "Windows Update stalls during check or download, hanging at 'Downloading updates' for a long time before failing. Event Viewer (Windows Logs > System) shows Windows Update client errors, and the failure may reproduce only on a specific network/proxy while other devices succeed. The update is not installed and retrying often stops at the same point.",
    "script": "$ErrorActionPreference='Stop'\nWrite-Host '=== Windows Update connectivity and timeout diagnostics (0x8024401C) ==='\nGet-Service -Name wuauserv, bits, cryptsvc, msiserver | Select-Object Name,Status,StartType\nWrite-Host '--- Proxy / WinHTTP ---'\nnetsh winhttp show proxy\nWrite-Host '--- Update related registry timeouts/settings ---'\nGet-ItemProperty -Path 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\WindowsUpdate\\Settings' -ErrorAction SilentlyContinue\nWrite-Host '--- Test HTTPS to Windows Update endpoints ---'\nforeach ($u in @('https://www.microsoft.com','https://fe3.delivery.mp.microsoft.com','https://emdl.ws.microsoft.com')) {\n  try {\n    $r = Invoke-WebRequest -Uri $u -Method Head -TimeoutSec 15 -UseBasicParsing\n    Write-Host (\"OK  {0} -> HTTP {1}\" -f $u, $r.StatusCode)\n  } catch {\n    Write-Host (\"FAIL {0} -> {1}\" -f $u, $_.Exception.Message)\n  }\n}\nWrite-Host '--- Restarting BITS and Windows Update components ---'\nStop-Service -Name bits -Force -ErrorAction SilentlyContinue\nStop-Service -Name wuauserv -Force -ErrorAction SilentlyContinue\nStart-Service -Name cryptsvc -ErrorAction SilentlyContinue\nStart-Service -Name bits -ErrorAction SilentlyContinue\nStart-Service -Name wuauserv -ErrorAction SilentlyContinue\nWrite-Host 'Components restarted. Re-run Windows Update check and observe whether the timeout persists.'",
    "manualSteps": [
      "인터넷 연결과 프록시/방화벽을 확인합니다. 회사망·VPN·프록시 사용 시 Windows 업데이트 엔드포인트(fe3.delivery.mp.microsoft.com, emdl.ws.microsoft.com 등) 접근이 허용되는지 확인하고, 필요 시 프록시를 우회하거나 임시 해제 후 다시 시도합니다.",
      "서비스에서 BITS(Background Intelligent Transfer Service)와 Windows Update 서비스를 재시작합니다. 관리자 권한 명령 프롬프트에서 net stop bits / net stop wuauserv 실행 후 net start bits / net start wuauserv로 시작합니다.",
      "Windows 업데이트 문제 해결사를 실행한 뒤 설정 > Windows 업데이트 > 업데이트 확인을 다시 수행합니다. 다운로드가 계속 멈추면 일시 중지/재개를 통해 세션을 초기화합니다.",
      "네트워크 시간 초과가 반복되면 WinHTTP 프록시 설정을 점검하고, DNS/라우팅 문제인지 확인하기 위해 다른 네트워크(모바일 핫스팟 등)에서 업데이트 확인을 테스트합니다.",
      "해결되지 않으면 Windows 업데이트 구성 요소 재초기화(소프트웨어 배포 폴더 이름 변경 후 서비스 재시작)를 진행하고, 그래도 실패하면 최신 누적 업데이트 설치 관리자 또는 시스템 복원 지점으로 복구를 검토합니다."
    ],
    "manualSteps_en": [
      "Verify internet connectivity and proxy/firewall rules. If on a corporate network, VPN, or proxy, confirm access to Windows Update endpoints such as fe3.delivery.mp.microsoft.com and emdl.ws.microsoft.com; temporarily bypass or disable the proxy and retry if appropriate.",
      "Restart the BITS and Windows Update services. In an elevated Command Prompt run net stop bits / net stop wuauserv, then start them with net start bits / net start wuauserv.",
      "Run the Windows Update troubleshooter, then go to Settings > Windows Update > Check for updates. If downloading still stalls, use pause/resume for updates to reset the session.",
      "If timeouts persist, check WinHTTP proxy configuration and test connectivity from another network (for example a mobile hotspot) to determine whether the issue is network- or DNS-related.",
      "If unresolved, reinitialize Windows Update components (rename the SoftwareDistribution folder and restart services). If the problem continues, consider installing the latest cumulative update package offline or using a system restore point."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/deployment/additional-resources-for-windows-update"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T12:19:54.351Z",
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Windows 업데이트 0x8024401C",
      "WU_E_PT_HTTP_STATUS_REQUEST_TIMEOUT",
      "Windows Update download timeout",
      "BITS Windows Update 오류",
      "Windows 업데이트 다운로드 멈춤"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-19T12:19:54.351Z",
    "updatedAt": "2026-12-19T12:19:54.351Z",
    "verifiedAt": "2026-12-19T12:19:54.351Z",
    "verificationStatus": "verified"
  },
  {
    "category": "보안/백신",
    "code": "0x800706B3",
    "title": "Windows Defender 실시간 보호 서비스 시작 실패: 0x800706B3 (서비스 시작 오류)",
    "title_en": "Windows Defender Real-Time Protection Service Fails to Start with 0x800706B3",
    "symptoms": "Windows 보안에서 실시간 보호 또는 바이러스 및 위협 방지가 '사용 안 함'으로 표시되거나 서비스가 시작되지 않습니다. 이벤트 뷰어에 서비스 시작 실패(오류 1053 또는 관련 오류)가 기록되고, 정의 업데이트는 정상인데도 보호 기능이 비활성 상태로 남습니다.",
    "symptoms_en": "Windows Security shows real-time protection or virus & threat protection as off/disabled, or the Defender service fails to start. Event Viewer records a service start failure (often error 1053 or related), and protection remains disabled even though definition updates succeed.",
    "script": "$ErrorActionPreference='Stop'\n$svc='WinDefend'\ntry { Get-Service $svc | Select-Object Name,Status,StartType } catch { Write-Host 'Defender service not found' }\ntry { Set-Service -Name $svc -StartupType Automatic } catch { Write-Host \"Set-Service failed: $($_.Exception.Message)\" }\ntry { Start-Service -Name $svc; Start-Sleep -Seconds 3; Get-Service $svc | Select-Object Name,Status } catch { Write-Host \"Start-Service failed: $($_.Exception.Message)\" }\ntry { & \"$env:SystemRoot\\System32\\MpCmdRun.exe\" -SignatureUpdate } catch { Write-Host \"Signature update failed: $($_.Exception.Message)\" }\ntry { Get-MpComputerStatus | Select-Object AMServiceEnabled,RealTimeProtectionEnabled,AntivirusEnabled,AntivirusSignatureVersion } catch { Write-Host 'Get-MpComputerStatus failed' }",
    "manualSteps": [
      "관리자 권한 PowerShell 또는 명령 프롬프트를 엽니다.",
      "WinDefend 서비스 상태를 확인하고, 중지되어 있으면 시작 유형을 자동으로 변경한 뒤 서비스를 시작합니다.",
      "MpCmdRun.exe로 정의 업데이트를 실행하고 Windows 보안에서 실시간 보호 상태를 다시 확인합니다.",
      "이벤트 뷰어의 시스템 및 응용 프로그램 로그에서 서비스 시작 실패 원인을 확인하고, 타사 백신/보안 도구가 Defender를 비활성화하고 있는지 확인합니다.",
      "문제가 지속되면 Windows 보안의 보호 기능 초기화 또는 시스템 파일 검사(sfc /scannow, DISM /Online /Cleanup-Image /RestoreHealth)를 실행한 후 재부팅합니다."
    ],
    "manualSteps_en": [
      "Open an elevated PowerShell or Command Prompt.",
      "Check the WinDefend service status, set its startup type to Automatic if needed, and start the service.",
      "Run a definition update with MpCmdRun.exe and recheck real-time protection status in Windows Security.",
      "Check Event Viewer System and Application logs for the service start failure, and verify whether a third-party antivirus/security tool is disabling Defender.",
      "If the issue persists, reset Windows Security protection features or run system file checks (sfc /scannow, DISM /Online /Cleanup-Image /RestoreHealth), then reboot."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/defender-endpoint/configure-real-time-protection-microsoft-defender-antivirus"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T10:12:07.623+09:00",
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-19T10:12:07.623+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797642738096-0"
  },
  {
    "category": "보안/백신",
    "code": "0x800706DF",
    "title": "Microsoft Defender 플랫폼 업데이트 실패: 0x800706DF (보안 인텔리전스/플랫폼 설치 오류)",
    "title_en": "Microsoft Defender Platform Update Fails with 0x800706DF",
    "symptoms": "Windows 보안 또는 Defender 정의/플랫폼 업데이트 시 0x800706DF 오류가 표시되고, 보안 인텔리전스 버전이 갱신되지 않습니다. 실시간 보호는 켜져 있으나 플랫폼 구성 요소가 오래된 상태로 남거나 업데이트 작업이 반복적으로 실패합니다.",
    "symptoms_en": "Windows Security or Defender definition/platform update reports 0x800706DF, and security intelligence versions do not update. Real-time protection may remain on but the platform component stays outdated or update tasks repeatedly fail.",
    "script": "$ErrorActionPreference='Stop'\ntry { & \"$env:SystemRoot\\System32\\MpCmdRun.exe\" -SignatureUpdate } catch { Write-Host \"Signature update failed: $($_.Exception.Message)\" }\ntry { & \"$env:SystemRoot\\System32\\MpCmdRun.exe\" -GetFiles } catch { Write-Host \"GetFiles failed: $($_.Exception.Message)\" }\ntry { Get-MpComputerStatus | Select-Object AMProductVersion,AntivirusSignatureVersion,AMEngineVersion,RealTimeProtectionEnabled,AntivirusEnabled } catch { Write-Host 'Get-MpComputerStatus failed' }\ntry { Get-Service WinDefend,WinDefendWdsvc | Select-Object Name,Status,StartType } catch { Write-Host 'Service query failed' }",
    "manualSteps": [
      "관리자 권한 PowerShell에서 MpCmdRun.exe로 정의 및 플랫폼 파일 업데이트를 시도합니다.",
      "Windows 보안의 바이러스 및 위협 방지에서 업데이트 상태를 확인하고 보안 인텔리전스 버전이 갱신되었는지 확인합니다.",
      "타사 백신/보안 프로그램을 일시적으로 제거하거나 비활성화한 뒤 Defender 업데이트 상태를 다시 확인합니다.",
      "Windows Update 및 Microsoft Defender 업데이트 관련 서비스가 정상인지 확인하고, 필요 시 Windows Update 문제 해결사를 실행합니다.",
      "재부팅 후 Windows 보안에서 보호 상태와 정의 버전을 다시 확인하고, 반복 실패 시 Defender 플랫폼 구성 요소 복구 또는 시스템 파일 검사를 수행합니다."
    ],
    "manualSteps_en": [
      "Run MpCmdRun.exe from an elevated PowerShell to attempt definition and platform file updates.",
      "Check update status in Windows Security under Virus & threat protection and confirm the security intelligence version has updated.",
      "Temporarily uninstall or disable third-party antivirus/security software, then recheck Defender update status.",
      "Verify Windows Update and Microsoft Defender update-related services are healthy, and run the Windows Update troubleshooter if needed.",
      "Reboot and recheck protection status and definition version in Windows Security; if failures repeat, repair Defender platform components or run system file checks."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-antivirus-updates"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T10:12:15.494+09:00",
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-19T10:12:15.494+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797642738796-1"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x0000001B",
    "title": "Windows 10/11 0x0000001B(SPECIAL_POOL_DETECTED): 드라이버가 특수 풀 경계를 침범할 때",
    "title_en": "Windows 10/11 0x0000001B (SPECIAL_POOL_DETECTED): Driver Violates Special Pool Bounds",
    "symptoms": "특정 드라이버나 하드웨어 구성 후 무작위로 블루스크린이 발생하며 0x0000001B 오류가 표시됩니다. 게임, 대용량 파일 복사, 절전 복귀 등 부하가 걸릴 때 재현되는 경우가 많고, 이벤트 뷰어에 해당 드라이버 관련 오류나 버그체크 정보가 남을 수 있습니다.",
    "symptoms_en": "Random blue screens with stop code 0x0000001B (SPECIAL_POOL_DETECTED), often after installing a driver or under load such as gaming, large file copies, or resume from sleep. Event Viewer may contain driver-related bugcheck details.",
    "script": "$log = \"$env:SystemRoot\\System32\\Winevt\\Logs\\System.evtx\"\nGet-WinEvent -FilterHashtable @{LogName='System'; Id=1001,1018} -MaxEvents 50 -ErrorAction SilentlyContinue | Where-Object { $_.Message -match '0x0000001B|SPECIAL_POOL_DETECTED' } | Select-Object TimeCreated, Id, ProviderName, Message | Format-List\nWrite-Output \"Check the reported module/address in the bugcheck and update or roll back the matching driver.\"",
    "manualSteps": [
      "이벤트 뷰어에서 시스템 로그의 버그체크(1001) 및 드라이버 관련 이벤트를 확인해 문제가 발생한 모듈과 하드웨어 구성 요소를 파악합니다.",
      "문제 발생 직전에 설치한 드라이버, 칩셋/스토리지/네트워크 드라이버, 가상화·보안 소프트웨어 구성 요소를 확인하고 제조사 최신 드라이버로 업데이트하거나 이전 버전으로 롤백합니다.",
      "메모리 진단 도구와 디스크 상태 점검을 실행해 하드웨어 자체 문제 가능성을 배제합니다.",
      "문제가 반복되면 클린 부팅으로 서드파티 드라이버·시작 프로그램을 줄여 원인을 좁히고, 필요 시 시스템 복원 또는 안전 모드에서 재현 여부를 확인합니다.",
      "수정 후 최소 24~48시간 또는 여러 부하 테스트를 통해 재발 여부를 관찰하고, 재발하면 드라이버 제거·롤백 및 하드웨어 점검을 진행합니다."
    ],
    "manualSteps_en": [
      "In Event Viewer, check System log bugcheck (1001) and driver-related events to identify the reported module and hardware component.",
      "Update or roll back the driver installed just before the issue, plus chipset, storage, network, and virtualization/security software components as applicable.",
      "Run memory diagnostics and disk health checks to rule out underlying hardware problems.",
      "If the issue persists, use a clean boot to narrow down third-party drivers and startup items, and test in safe mode or with a system restore point.",
      "Observe for at least 24-48 hours or repeated load tests; if it recurs, remove/roll back the driver and perform hardware checks."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0xc1--special-pool-detected-memory-corruption"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T11:10:38.129+09:00",
    "source": "Autonomous Cadence Collector (watchdog-catchup)",
    "createdAt": "2026-12-19T11:10:38.129+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797646238144-0"
  },
  {
    "category": "보안/백신",
    "code": "0x800706B3",
    "title": "Microsoft Defender 바이러스 백신 정의 업데이트 실패 0x800706B3: 보안 인텔리전스 다운로드/설치 차단",
    "title_en": "Microsoft Defender Antivirus Definition Update Failure 0x800706B3: Security Intelligence Download/Installation Blocked",
    "symptoms": "Windows 보안 > 바이러스 및 위협 방지 > 정의 업데이트에서 '정의 업데이트 실패'가 반복되고, MpCmdRun.exe -SignatureUpdate 실행 시 0x800706B3 오류가 발생합니다. Defender 실시간 보호는 켜져 있지만 새 정의가 적용되지 않아 위협 탐지율이 떨어지고, Windows 보안 센터에 정의 업데이트 오류 코드가 표시될 수 있습니다.",
    "symptoms_en": "Windows Security > Virus & threat protection > Updates shows repeated 'definition update failed' errors, and running MpCmdRun.exe -SignatureUpdate returns 0x800706B3. Real-time protection remains enabled but new definitions are not applied, reducing threat detection, and the Windows Security app may display a definition update error.",
    "script": "$ErrorActionPreference = 'Stop'\ntry {\n  $svc = Get-Service -Name WinDefend -ErrorAction Stop\n  if ($svc.Status -ne 'Running') { Start-Service -Name WinDefend }\n  $sig = Join-Path $env:ProgramFiles 'Windows Defender\\MpCmdRun.exe'\n  if (-not (Test-Path $sig)) { throw 'MpCmdRun.exe not found' }\n  & $sig -SignatureUpdate -MMPC\n  Write-Output 'Defender signature update command completed.'\n} catch {\n  Write-Error ('Defender signature update failed: ' + $_.Exception.Message)\n}",
    "manualSteps": [
      "Windows 보안 > 바이러스 및 위협 방지 > 보호 업데이트에서 '업데이트 확인'을 실행하고, 인터넷 연결과 시간/날짜 설정이 올바른지 확인합니다.",
      "관리자 권한 PowerShell에서 서비스 상태를 확인한 뒤 WinDefend 서비스가 중지되어 있으면 시작하고, 필요 시 netsh advfirewall set allprofiles state on으로 방화벽 기본 상태를 확인합니다.",
      "관리자 권한 명령 프롬프트에서 MpCmdRun.exe -SignatureUpdate -MMPC를 실행해 정의 업데이트를 직접 시도하고, 실패 시 %ProgramFiles%\\Windows Defender\\MpCmdRun.exe 경로를 확인합니다.",
      "Windows 보안 앱의 '보호 업데이트' 문제 해결 또는 설정 > 시스템 > 문제 해결 > 기타 문제 해결사에서 Windows 보안 항목을 실행한 뒤 PC를 재부팅합니다.",
      "정의 업데이트가 성공하면 Windows 보안 > 바이러스 및 위협 방지에서 최신 정의 버전과 업데이트 시간을 확인하고, 반복 실패 시 Microsoft 지원 문서의 Defender 업데이트 문제 해결 절차를 따릅니다."
    ],
    "manualSteps_en": [
      "In Windows Security > Virus & threat protection > Protection updates, run 'Check for updates' and verify internet connectivity and correct date/time settings.",
      "In an elevated PowerShell, check the WinDefend service status and start it if stopped; optionally run netsh advfirewall set allprofiles state on to confirm basic firewall state.",
      "In an elevated Command Prompt, run MpCmdRun.exe -SignatureUpdate -MMPC to attempt a definition update directly, and verify the path %ProgramFiles%\\Windows Defender\\MpCmdRun.exe if it fails.",
      "Run the Windows Security troubleshooter via Settings > System > Troubleshoot > Other troubleshooters, then restart the PC.",
      "After a successful update, check the latest definition version and update time in Windows Security > Virus & threat protection; if failures recur, follow Microsoft's Defender update troubleshooting guidance."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-antivirus-updates"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T12:10:41.487+09:00",
    "source": "Autonomous Cadence Collector (watchdog-topup)",
    "createdAt": "2026-12-19T12:10:41.487+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797649841507-0"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0xC0000005",
    "title": "0xC0000005 액세스 위반 블루스크린 및 앱 충돌",
    "title_en": "0xC0000005 ACCESS_VIOLATION Blue Screen / App Crash",
    "symptoms": "0xC0000005 액세스 위반 오류가 발생하며 블루스크린이 뜨거나 특정 프로그램이 즉시 종료될 수 있습니다. 드라이버, 게임, 그래픽 도구, 또는 시스템 유틸리티 실행 중 메모리에 잘못된 접근이 발생해 화면이 멈추거나 재부팅될 수 있고, 이벤트 뷰어에 액세스 위반 관련 오류가 기록될 수 있습니다.",
    "symptoms_en": "The system may encounter 0xC0000005 ACCESS_VIOLATION, causing a blue screen or immediate termination of a specific program. It can happen while running drivers, games, graphics tools, or system utilities due to invalid memory access, leading to freezes or restarts; Event Viewer may contain access violation related errors.",
    "script": "Get-WinEvent -FilterHashtable @{LogName='System'; Level=1,2,3} -MaxEvents 100 | Where-Object {$_.Message -match '0xC0000005|ACCESS_VIOLATION'} | Format-List TimeCreated,Id,ProviderName,Message",
    "manualSteps": [
      "이벤트 뷰어에서 시스템 및 응용 프로그램 로그를 확인해 문제가 발생한 드라이버나 프로세스를 식별합니다.",
      "문제가 발생한 직후 설치한 드라이버와 업데이트를 제거하고 이전 버전으로 되돌립니다.",
      "그래픽·칩셋·스토리지 드라이버를 제조사 공식 최신 또는 안정 버전으로 다시 설치합니다.",
      "메모리 진단 도구와 디스크 상태 검사를 실행해 하드웨어 이상 여부를 확인합니다.",
      "안전 모드에서 증상이 사라지면 드라이버나 서드파티 소프트웨어를 중심으로 원인을 좁혀 해결합니다."
    ],
    "manualSteps_en": [
      "Check System and Application logs in Event Viewer to identify the driver or process involved.",
      "Uninstall or roll back drivers and updates installed immediately before the issue occurred.",
      "Reinstall graphics, chipset, or storage drivers from the manufacturer using the latest stable version.",
      "Run memory diagnostics and disk health checks to rule out hardware problems.",
      "If the symptom disappears in Safe Mode, focus on drivers or third-party software to isolate and resolve the cause."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/windows/security/"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797656254768-0",
    "createdAt": "2026-12-19T12:04:35.213+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T13:57:35.344+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "시스템/블루스크린",
    "code": "0xC0000225",
    "title": "0xC0000225 부팅 구성 데이터 손상 블루스크린",
    "title_en": "0xC0000225 Boot Configuration Data Corrupt Blue Screen",
    "symptoms": "Windows 시작 중 0xC0000225 블루스크린이 표시되며 부팅 파일이 손상되었거나 부팅 구성 데이터를 읽을 수 없다는 메시지가 나타날 수 있습니다. 업데이트 설치, 부팅 관리자 변경, 디스크 오류, 또는 잘못된 부팅 설정 후 자동 복구가 반복되고 정상 부팅이 실패할 수 있습니다.",
    "symptoms_en": "A 0xC0000225 blue screen may appear during Windows startup, indicating boot files are corrupted or boot configuration data cannot be read. It can follow updates, boot manager changes, disk errors, or incorrect boot settings, causing repeated Automatic Repair and failure to boot normally.",
    "script": "bcdedit /enum firmware\nbootrec /fixmbr\nbootrec /fixboot\nbootrec /rebuildbcd",
    "manualSteps": [
      "Windows 설치 미디어 또는 복구 드라이브에서 고급 옵션으로 들어가 명령 프롬프트를 엽니다.",
      "diskpart와 list volume으로 시스템 및 부팅 파티션을 확인한 뒤 필요한 부팅 파일을 복구합니다.",
      "bootrec /fixmbr, bootrec /fixboot, bootrec /rebuildbcd 명령을 순서대로 실행합니다.",
      "bcdedit /enum firmware로 부팅 항목을 확인하고 잘못된 항목이 있으면 복구 후 재부팅합니다.",
      "디스크 오류와 파티션 상태를 점검하고, 반복되면 시스템 복원 또는 인플레이스 복구를 검토합니다."
    ],
    "manualSteps_en": [
      "Boot from Windows installation media or a recovery drive and open Command Prompt from Advanced options.",
      "Use diskpart and list volume to identify the system and boot partitions, then repair required boot files.",
      "Run bootrec /fixmbr, bootrec /fixboot, and bootrec /rebuildbcd in order.",
      "Check boot entries with bcdedit /enum firmware and correct invalid entries before restarting.",
      "Check disk errors and partition health; if the issue persists, consider System Restore or an in-place repair."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/answers/questions/2758589/windows-windows-10-0xc0000225-0xc0000098"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797656255345-1",
    "createdAt": "2026-12-19T12:04:35.213+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T13:57:40.043+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x80070672",
    "title": "Windows Store 앱 설치/실행 실패 (0x80070672) - 드라이버 서명 및 패키지 등록 충돌",
    "title_en": "Windows Store app deployment/launch failure (0x80070672) - driver signature and package registration conflict",
    "symptoms": "Microsoft Store에서 앱을 설치하거나 이미 설치된 앱을 실행할 때 0x80070672 오류가 발생하며 설치가 중단되거나 앱이 즉시 종료됩니다. 장치 관리자에서 특정 하드웨어 드라이버가 서명되지 않았거나 서명 검증에 실패한 것으로 표시되고, AppX 배포 서비스(DISM/TrustedInstaller) 작업 로그에 패키지 등록 실패 항목이 남습니다. 안전 모드에서는 앱이 정상 실행되지만 일반 부팅에서는 실패하는 경우가 있으며, 시스템 복원 지점 생성 후 롤백해도 증상이 반복될 수 있습니다.",
    "symptoms_en": "Installing or launching a Microsoft Store app fails with 0x80070672, the install stalls, or the app exits immediately. Device Manager shows a hardware driver with an invalid or unverified signature, and AppX deployment/TrustedInstaller logs record package registration failures. The app may run in safe mode but fail during normal boot, and rolling back to a system restore point may not resolve it.",
    "script": "Get-WindowsPackage -Online | Where-Object { $_.PackageName -like '*Driver*' } | Select-Object PackageName, PackageState, ReleaseType; Get-AppxPackage -ErrorAction SilentlyContinue | Where-Object { $_.Status -ne 'Ok' } | Select-Object Name, PackageFullName, Status; Get-CimInstance -ClassName Win32_PnPSignedDriver | Where-Object { $_.Signer -notmatch 'Microsoft|Windows' } | Select-Object DeviceName, DriverVersion, Signer",
    "manualSteps": [
      "설정 > 계정 > 학교 또는 직장에서 액세스 또는 회사 포털에서 관리 중인 디바이스인지 확인하고, 조직 정책에서 드라이버 서명 및 앱 배포를 제한하는지 확인합니다.",
      "관리자 권한 PowerShell에서 DISM /Online /Cleanup-Image /RestoreHealth를 실행한 뒤 sfc /scannow를 실행하고 재부팅합니다.",
      "장치 관리자에서 서명 문제가 보고된 드라이버를 찾아 제조사 공식 사이트의 최신 서명된 드라이버로 교체하고, 가능하면 이전 버전으로 롤백합니다.",
      "문제 앱을 제거했다가 다시 설치하고, 설치 중에는 다른 Store 앱 업데이트와 백그라운드 설치 작업을 모두 중지합니다.",
      "이벤트 뷰어 > 응용 프로그램 및 서비스 로그 > Microsoft > Windows > AppXDeployment-Server에서 실패한 패키지 이름과 오류 상세를 확인한 뒤, 해당 패키지의 등록만 다시 시도합니다.",
      "그래도 실패하면 새 로컬 관리자 계정을 만들어 그 계정에서 앱 설치를 테스트하여 사용자 프로필 손상인지 시스템 전체 문제인지 구분합니다."
    ],
    "manualSteps_en": [
      "Check Settings > Accounts > Access work or school or Company Portal to see whether the device is managed and whether organization policy restricts driver signing or app deployment.",
      "Run DISM /Online /Cleanup-Image /RestoreHealth and then sfc /scannow in an elevated PowerShell, then reboot.",
      "In Device Manager, locate the driver with a signature issue and install the latest signed driver from the manufacturer, or roll back to the previous version if available.",
      "Uninstall and reinstall the affected app, and pause other Store app updates and background installation tasks while installing.",
      "Check Event Viewer > Applications and Services Logs > Microsoft > Windows > AppXDeployment-Server for the failed package name and error details, then retry registration for that package only.",
      "If the issue persists, create a new local administrator account and test app installation there to determine whether the problem is profile-specific or system-wide."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting",
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/dashboard/code-signing-reqs"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797656854984-0",
    "createdAt": "2026-12-19T14:06:19.148+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T15:49:59.631+09:00",
    "updatedAt": "2026-12-20T15:49:59.631+09:00"
  },
  {
    "id": "gh-0x8889001a-mxtz0jwn-1",
    "category": "오디오/사운드",
    "code": "0x8889001A",
    "title": "Windows 10/11 오디오 끝점 초기화 실패: AUDCLNT_E_ENDPOINT_CREATE_FAILED (0x8889001A) — 오디오 엔진과 엔드포인트 간 생성/초기화 불일치 진단 및 복구",
    "title_en": "Windows 10/11 Audio Endpoint Initialization Failure: AUDCLNT_E_ENDPOINT_CREATE_FAILED (0x8889001A) — Diagnosing and Repairing Audio Engine/Endpoint Creation Mismatch",
    "symptoms": "오디오 장치가 목록에 보이지만 재생/녹음 시 '오디오 장치를 사용할 수 없습니다' 또는 끝점 생성 실패 메시지가 나타납니다. 특정 앱(브라우저, 회의 앱)에서만 소리가 안 나고 다른 앱은 정상일 수 있으며, 장치 제거 후 재연결해도 끝점이 초기화되지 않거나 오디오 서비스가 재시작되어야 복구되는 경우가 있습니다. Windows 업데이트 후 또는 오디오 드라이버 재설치 후 발생할 수 있습니다.",
    "symptoms_en": "Audio devices appear in the list, but playback or recording fails with 'audio device unavailable' or endpoint creation errors. Some apps (browsers, meeting apps) produce no sound while others work; reconnecting the device or restarting the audio service may temporarily restore audio. Can occur after Windows updates or audio driver reinstallation.",
    "script": "$ErrorActionPreference='Stop'\nWrite-Host '=== Audio endpoint/device diagnostic (0x8889001A) ==='\nGet-Service -Name Audiosrv, AudioEndpointBuilder | Select-Object Name,Status,StartType\nGet-PnpDevice -Class AudioEndpoint, Media, MTP | Where-Object {$_.Status -ne 'OK'} | Format-Table Status,Class,FriendlyName,InstanceId -AutoSize\nGet-CimInstance -Namespace root/wmi -ClassName MdmAudioDevice -ErrorAction SilentlyContinue | Select-Object InstanceId,Name,Status,Manufacturer -ErrorAction SilentlyContinue\nGet-ItemProperty -Path 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\MMDevices\\Audio\\Render' -ErrorAction SilentlyContinue | Select-Object PSChildName\nWrite-Host 'If devices are not OK, run: pnputil /scan-devices and re-enable the audio device in Device Manager.'",
    "manualSteps": [
      "설정 > 시스템 > 소리에서 출력/입력 장치를 확인하고, 문제가 있는 장치를 사용 안 함으로 설정한 뒤 다시 사용 함으로 전환하여 끝점을 재초기화합니다.",
      "장치 관리자에서 오디오 입력/출력 및 사운드, 비디오 및 게임 컨트롤러의 문제 장치를 제거(드라이버 삭제 체크 포함)한 후 하드웨어 변경 검색을 실행하고 제조사 드라이버를 재설치합니다.",
      "관리자 권한 PowerShell에서 오디오 관련 서비스(Audiosrv, AudioEndpointBuilder)를 재시작하고, 필요 시 pnputil /scan-devices로 장치 재열거를 수행합니다.",
      "Windows 업데이트 및 오디오 드라이버 업데이트를 확인하고, 최근 업데이트/드라이버가 원인이면 이전 버전으로 롤백합니다.",
      "재생/녹음 테스트(소리 설정 테스트, 녹음기)로 끝점 생성과 스트림 초기화가 정상인지 확인합니다."
    ],
    "manualSteps_en": [
      "In Settings > System > Sound, check output/input devices; disable the problematic device, then re-enable it to reinitialize the endpoint.",
      "In Device Manager, remove problematic devices under Audio inputs and outputs / Sound, video and game controllers (with driver delete if offered), then scan for hardware changes and reinstall the manufacturer driver.",
      "In an elevated PowerShell, restart the Audiosrv and AudioEndpointBuilder services and run pnputil /scan-devices to force device re-enumeration if needed.",
      "Check Windows and audio driver updates; roll back the recent driver/update if it correlates with the failure.",
      "Run playback and recording tests (Sound test, Voice Recorder) to verify endpoint creation and stream initialization."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/windows/win32/api/audioclient/nf-audioclient-iaudioclient-initialize"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T05:20:33.957Z",
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "오디오 끝점 초기화 실패",
      "AUDCLNT_E_ENDPOINT_CREATE_FAILED",
      "오디오 장치 인식 안 됨",
      "audio endpoint create failed",
      "Windows audio device not working"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-19T05:20:33.957Z",
    "updatedAt": "2026-12-19T05:20:33.957Z",
    "verifiedAt": "2026-12-19T05:20:33.957Z",
    "verificationStatus": "verified"
  },
  {
    "id": "gh-0x88890020-mxtz0k6w-2",
    "category": "오디오/사운드",
    "code": "0x88890020",
    "title": "Windows 10/11 오디오 스트림 형식/샘플레이트 협상 실패: AUDCLNT_E_INVALID_ARGUMENT (0x88890020) — 앱·드라이버 간 오디오 포맷 불일치 진단 및 복구",
    "title_en": "Windows 10/11 Audio Stream Format/Sample Rate Negotiation Failure: AUDCLNT_E_INVALID_ARGUMENT (0x88890020) — Diagnosing and Repairing App/Driver Audio Format Mismatch",
    "symptoms": "특정 앱에서만 소리가 나지 않거나 '지원되지 않는 오디오 형식' 오류가 발생하며, 다른 앱은 정상입니다. 샘플레이트(44.1/48kHz), 채널 수, 비트 심도 설정이 장치와 앱 간에 불일치할 때 발생할 수 있고, 독점 모드/공유 모드 전환이나 USB 오디오/DAC 연결 후 증상이 나타나는 경우가 있습니다.",
    "symptoms_en": "Only specific apps fail with no sound or an 'unsupported audio format' error while others work. May occur when sample rate (44.1/48 kHz), channel count, or bit depth mismatches between app and device, or after switching exclusive/shared mode or connecting a USB audio/DAC.",
    "script": "$ErrorActionPreference='Continue'\nWrite-Host '=== Audio format/device capability diagnostic (0x88890020) ==='\nGet-PnpDevice -Class AudioEndpoint | Select-Object Status,FriendlyName,InstanceId -AutoSize\nGet-CimInstance -Namespace root/wmi -ClassName MdmAudioDevice -ErrorAction SilentlyContinue | Select-Object InstanceId,Name,Status\nGet-ItemProperty -Path 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\MMDevices\\Audio\\Render\\*' -ErrorAction SilentlyContinue | Select-Object PSChildName\nWrite-Host 'Check Sound settings > device properties > Advanced for supported sample rates/bit depth; test with a different app and shared mode.'",
    "manualSteps": [
      "설정 > 시스템 > 소리 > 장치 속성 > 고급에서 기본 출력/입력 장치의 샘플레이트와 비트 심도를 낮추고(예: 16비트, 44.1kHz 또는 48kHz) 테스트합니다.",
      "문제 앱의 오디오 설정을 공유 모드로 변경하거나 독점 모드/배타 모드 옵션을 해제하여 형식 협상 충돌을 피합니다.",
      "USB 오디오/DAC 사용 시 다른 포트/케이블로 테스트하고, 가능하면 장치 제조사의 드라이버 및 포맷 지원 범위를 확인합니다.",
      "오디오 서비스를 재시작하고 장치를 제거/재추가한 뒤, 앱과 Windows를 재부팅하여 형식 협상이 다시 이루어지는지 확인합니다.",
      "여러 앱에서 동시에 테스트하여 특정 앱 문제인지 장치/드라이버 문제인지 구분합니다."
    ],
    "manualSteps_en": [
      "In Settings > System > Sound > device properties > Advanced, lower the default output/input sample rate and bit depth (e.g., 16-bit, 44.1 kHz or 48 kHz) and test.",
      "Change the problematic app to shared mode or disable exclusive mode options to avoid format negotiation conflicts.",
      "For USB audio/DAC, test another port/cable and check the device manufacturer's supported formats and driver.",
      "Restart the audio service, remove/re-add the device, and reboot to see whether format negotiation succeeds.",
      "Test multiple apps to determine whether the issue is app-specific or device/driver-specific."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/win32/coreaudio/audclnt-streamflags-xxx-constants"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T05:20:33.957Z",
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "오디오 형식 불일치",
      "AUDCLNT_E_INVALID_ARGUMENT",
      "오디오 샘플레이트 오류",
      "audio format mismatch",
      "Windows audio sample rate error"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-19T05:20:33.957Z",
    "updatedAt": "2026-12-19T05:20:33.957Z",
    "verifiedAt": "2026-12-19T05:20:33.957Z",
    "verificationStatus": "verified"
  },
  {
    "id": "gh-0x88890030-mxtz0m6r-3",
    "category": "오디오/사운드",
    "code": "0x88890030",
    "title": "Windows 10/11 Bluetooth 오디오 연결 후 소리 없음: Bluetooth 오디오 끝점/드라이버 초기화 실패 (0x88890030) — 페어링 유지 및 오디오 스택 복구 진단",
    "title_en": "Windows 10/11 No Sound After Bluetooth Audio Connection: Bluetooth Audio Endpoint/Driver Initialization Failure (0x88890030) — Pairing and Audio Stack Recovery",
    "symptoms": "Bluetooth 헤드셋/스피커가 연결되고 장치 목록에 표시되지만 소리가 나지 않거나, 연결 후 오디오 장치가 사라졌다가 다시 나타납니다. Bluetooth 지원 서비스나 오디오 엔드포인트가 비정상 상태일 수 있으며, 다른 Bluetooth 기기는 정상인데 오디오 기기만 문제가 되는 경우가 있습니다. 절전/재연결 후 반복될 수 있습니다.",
    "symptoms_en": "Bluetooth headset/speaker connects and appears in device lists but produces no sound, or the audio device disappears and reappears after connection. Bluetooth support services or audio endpoints may be unhealthy; other Bluetooth devices work while only audio devices fail. May recur after sleep/reconnection.",
    "script": "$ErrorActionPreference='Continue'\nWrite-Host '=== Bluetooth audio stack diagnostic (0x88890030) ==='\nGet-Service -Name bthserv, AudioSrv, AudioEndpointBuilder | Select-Object Name,Status,StartType\nGet-PnpDevice -Class Bluetooth, AudioEndpoint | Where-Object {$_.Status -ne 'OK'} | Format-Table Status,Class,FriendlyName,InstanceId -AutoSize\nGet-ItemProperty -Path 'HKLM:\\SYSTEM\\CurrentControlSet\\Services\\BTHPORT\\Parameters\\Devices' -ErrorAction SilentlyContinue | Select-Object PSChildName\nWrite-Host 'Try: pnputil /scan-devices; restart Bluetooth and audio services; remove/re-pair the audio device.'",
    "manualSteps": [
      "설정 > Bluetooth 및 장치에서 오디오 기기를 제거(장치 삭제)한 후 다시 페어링하고, 재생 장치를 해당 Bluetooth 기기로 선택합니다.",
      "서비스에서 Bluetooth 지원 서비스(bthserv), 오디오 서비스(Audiosrv), 오디오 엔드포인트 빌더(AudioEndpointBuilder)를 재시작합니다.",
      "장치 관리자에서 Bluetooth 어댑터와 오디오 장치를 문제 있으면 제거 후 하드웨어 변경 검색을 실행하고, 필요 시 Bluetooth 드라이버를 재설치합니다.",
      "Windows 업데이트와 Bluetooth/오디오 드라이버 업데이트를 확인하고, 최근 드라이버가 원인이면 롤백합니다.",
      "다른 Bluetooth 기기로 테스트하여 시스템 전반 문제인지 특정 오디오 기기 문제인지 구분하고, 재부팅 후 재생 테스트를 수행합니다."
    ],
    "manualSteps_en": [
      "In Settings > Bluetooth & devices, remove the audio device, re-pair it, and select it as the playback device.",
      "Restart the Bluetooth Support Service (bthserv), Audiosrv, and AudioEndpointBuilder services.",
      "In Device Manager, remove the Bluetooth adapter and audio device if problematic, scan for hardware changes, and reinstall Bluetooth drivers if needed.",
      "Check Windows and Bluetooth/audio driver updates; roll back recent drivers if they correlate with the failure.",
      "Test with another Bluetooth device to distinguish system-wide vs. device-specific issues, then reboot and run playback tests."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/bluetooth/bluetooth-classic-audio"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T05:20:33.957Z",
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "블루투스 오디오 소리 안 남",
      "블루투스 오디오 장치 인식",
      "Bluetooth audio no sound",
      "Bluetooth audio endpoint",
      "Windows Bluetooth headset troubleshooting"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-19T05:20:33.957Z",
    "updatedAt": "2026-12-19T05:20:33.957Z",
    "verifiedAt": "2026-12-19T05:20:33.957Z",
    "verificationStatus": "verified"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x0000011B",
    "title": "드라이버 응답 지연으로 인한 시스템 멈춤 (0x0000011B)",
    "title_en": "System hang caused by driver timeout (0x0000011B)",
    "symptoms": "특정 하드웨어(주로 USB 컨트롤러, 네트워크 어댑터, 스토리지 드라이버)를 사용할 때 시스템이 수 초에서 수 분간 완전히 멈추거나 응답하지 않습니다. 화면은 그대로 유지되지만 마우스·키보드 입력이 먹통이 되고, 이후 자동 재부팅되거나 블루스크린 없이 강제 종료되기도 합니다. 이벤트 뷰어에는 드라이버 타임아웃 또는 WHEA 관련 경고가 남고, 재현성이 특정 장치 연결/사용 시점과 일치합니다.",
    "symptoms_en": "When using specific hardware (often USB controllers, network adapters, or storage drivers), the system freezes or becomes unresponsive for seconds to minutes. The screen stays static but mouse and keyboard input stop working, and the machine may later reboot or power off without a blue screen. Event Viewer may show driver timeout or WHEA-related warnings, and the issue correlates with connecting or using a particular device.",
    "script": "Get-WinEvent -FilterHashtable @{LogName='System'; Id=41,6008,219,411} -MaxEvents 50 | Select-Object TimeCreated, Id, ProviderName, Message | Format-List",
    "manualSteps": [
      "문제가 발생하는 장치를 특정하기 위해 USB, 네트워크, 저장장치를 하나씩 분리하며 재현 여부를 확인합니다.",
      "장치 관리자에서 해당 드라이버를 최신 제조사 버전으로 업데이트하거나, 문제가 시작된 시점 이전의 이전 버전으로 롤백합니다.",
      "전원 관리에서 해당 장치의 '전원 절약을 위해 이 장치를 끌 수 있음' 옵션을 해제하고, USB 선택적 일시 중단 기능도 끕니다.",
      "BIOS/UEFI와 칩셋 드라이버를 업데이트한 뒤, 불필요한 외부 장치를 모두 제거하고 최소 구성에서 재현 테스트를 합니다.",
      "이벤트 뷰어의 시스템 로그에서 타임아웃 발생 시각과 장치 이름을 기록해 추가 진단 자료로 사용합니다."
    ],
    "manualSteps_en": [
      "Identify the problematic device by disconnecting USB, network, and storage devices one at a time and retesting.",
      "Update the affected driver to the latest vendor version, or roll back to an earlier version from before the issue started.",
      "In Power Management, clear 'Allow the computer to turn off this device to save power' for the device and disable USB selective suspend.",
      "Update BIOS/UEFI and chipset drivers, then remove unnecessary external devices and test in a minimal configuration.",
      "Record the timestamps and device names from System Event Viewer driver-timeout events as diagnostic data."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x101---clock-watchdog-timeout"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797658108855-0",
    "createdAt": "2026-12-19T14:27:48.008+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T14:28:32.012+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "정품인증",
    "code": "0xC004F014",
    "title": "Windows 정품 인증 실패: 라이선스 서버 통신 차단 (0xC004F014)",
    "title_en": "Windows Activation Failure Due to License Server Communication Block (0xC004F014)",
    "symptoms": "Windows 정품 인증 상태에서 '정품 인증' 설정으로 이동하면 '오류 코드 0xC004F014'가 표시되며, 정품 인증 서버가 응답하지 않거나 라이선스 서버에 연결할 수 없다는 메시지가 나타납니다. 네트워크 자체는 정상이고 다른 웹사이트는 열리지만, 정품 인증만 실패하는 경우가 많습니다. 기업/학교 네트워크, 프록시, 방화벽, 또는 서드파티 보안 프로그램이 아웃바운드 인증 트래픽을 차단하면 발생할 수 있으며, 하드웨어 변경 후 또는 장기간 오프라인 사용 후 재인증 시 나타날 수 있습니다.",
    "symptoms_en": "When opening Settings > System > Activation, Windows reports error 0xC004F014 and states that it cannot contact the activation/license server. Internet access and general browsing may work normally, but activation specifically fails. This can occur on corporate or school networks, behind proxies or firewalls, or when third-party security software blocks outbound activation traffic. It may also appear after hardware changes or a long period offline when reactivation is required.",
    "script": "Get-Service | Where-Object { $_.Name -match 'spp|LicenseManager|WinDefend' } | Select-Object Name,Status,StartType; Test-NetConnection activation.sls.microsoft.com -Port 443; netsh winhttp show proxy",
    "manualSteps": [
      "설정 > 시스템 > 정품 인증에서 현재 오류 코드와 상태를 확인하고, '문제 해결'을 실행합니다.",
      "인터넷 연결이 정상인지 확인하되, 다른 사이트 접속이 가능해도 정품 인증 서버(activation.sls.microsoft.com:443) 연결이 막혔을 수 있으므로 방화벽/프록시에서 해당 트래픽이 허용되는지 확인합니다.",
      "회사 또는 학교 네트워크라면 IT 담당자에게 라이선스 서버 접속 허용 및 프록시 설정을 문의합니다. 개인 네트워크라면 VPN과 프록시를 잠시 끄고 재시도합니다.",
      "관리자 권한 PowerShell에서 소프트웨어 보호 서비스 상태를 확인하고, 필요 시 서비스를 재시작한 뒤 정품 인증을 다시 시도합니다.",
      "정품 인증 문제 해결 후에도 실패하면 Microsoft 지원 계정에 연결된 디지털 라이선스인지 확인하고, 필요 시 정품 인증 전화 안내를 통해 수동 인증을 진행합니다."
    ],
    "manualSteps_en": [
      "Check Settings > System > Activation for the exact error and status, then run the activation troubleshooter.",
      "Verify general internet access, but also confirm that activation traffic to activation.sls.microsoft.com:443 is allowed through firewall or proxy settings.",
      "On a corporate or school network, ask IT to allow license server access and configure proxy settings. On a personal network, temporarily disable VPN and proxy, then retry.",
      "In an elevated PowerShell, check the Software Protection service status and restart it if needed, then try activation again.",
      "If the troubleshooter fails, confirm whether a digital license is linked to your Microsoft account and, if necessary, use phone activation guidance."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/licensing-and-activation/troubleshoot-activation-error-codes"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797659608986-0",
    "createdAt": "2026-12-19T14:49:31.590+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T14:53:32.287+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x1000007F",
    "title": "인텔 그래픽 드라이버 업데이트 후 발생하는 0x1000007F 블루스크린 및 화면 깜빡임",
    "title_en": "0x1000007F Blue Screen and Screen Flicker After Intel Graphics Driver Update",
    "symptoms": "Windows 11에서 인텔 내장 그래픽 드라이버를 최신 버전으로 업데이트한 직후 부팅 또는 절전 복귀 시 0x1000007F(KERNEL_STACK_BUFFER_OVERRUN_ON_NONPAGED_AREA) 블루스크린이 반복 발생합니다. 증상이 나타나기 전 몇 초간 화면이 깜빡이거나 색이 반전되고, 게임이나 영상 재생 중 프레임 드랍과 함께 드라이버 응답 중단 메시지가 표시될 수 있습니다. 안전 모드에서는 정상 부팅되지만 일반 모드에서만 문제가 재현되며, 이벤트 뷰어에 디스플레이 드라이버 관련 오류와 함께 커널 전원 관리 오류가 기록됩니다.",
    "symptoms_en": "After updating to the latest Intel integrated graphics driver on Windows 11, users repeatedly encounter a 0x1000007F (KERNEL_STACK_BUFFER_OVERRUN_ON_NONPAGED_AREA) blue screen during boot or after resuming from sleep. Just before the crash, the screen may flicker or invert colors for a few seconds, and games or video playback may show frame drops along with a driver response timeout message. The issue reproduces only in normal mode, while safe mode boots normally; Event Viewer logs display driver errors together with kernel power management errors.",
    "script": "Get-WinEvent -FilterHashtable @{LogName='System'; Id=4101,4102,1001} -MaxEvents 50 | Format-List TimeCreated, Id, ProviderName, Message",
    "manualSteps": [
      "현재 그래픽 드라이버 버전을 확인한 뒤 장치 관리자에서 인텔 그래픽 어댑터를 찾아 드라이버 속성을 엽니다.",
      "문제 발생 직전 설치한 드라이버를 제거하고, 제조사 공식 사이트의 이전 안정 버전(예: DCH 드라이버)으로 롤백합니다.",
      "롤백이 어려우면 안전 모드로 부팅해 디스플레이 드라이버를 이전 버전으로 재설치하고, Windows 업데이트의 선택적 드라이버 업데이트는 잠시 비활성화합니다.",
      "전원 관리에서 '절전 모드 해제 시 그래픽 가속 유지' 관련 옵션을 확인하고, 노트북이면 전원 연결 상태에서 재현 테스트를 진행합니다.",
      "수정 후에도 증상이 남으면 시스템 복원 지점으로 되돌리고, 하드웨어 가속을 일시적으로 끄거나 해상도/주사율을 낮춰 재현 여부를 확인합니다."
    ],
    "manualSteps_en": [
      "Check the current graphics driver version, then open Device Manager, locate the Intel graphics adapter, and open driver properties.",
      "Remove the driver installed immediately before the issue began and roll back to the previous stable version from the manufacturer's official site (for example, a DCH driver).",
      "If rollback is difficult, boot into safe mode, reinstall the previous display driver, and temporarily disable optional driver updates via Windows Update.",
      "Check power management options related to keeping graphics acceleration enabled during sleep, and test reproduction on a laptop while connected to power.",
      "If the issue persists, restore to a system restore point and temporarily disable hardware acceleration or lower resolution/refresh rate to confirm reproduction."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x1000007f--unexpected-kernel-mode-trap-m"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797661108832-0",
    "createdAt": "2026-12-19T15:16:43.639+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T15:18:33.392+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0xC000012F",
    "title": "하드웨어 오류 0xC000012F: 드라이버 또는 펌웨어 손상으로 인한 부팅/장치 인식 실패",
    "title_en": "Hardware error 0xC000012F: Driver or firmware corruption causing boot/device recognition failure",
    "symptoms": "Windows 10/11에서 특정 하드웨어(그래픽, 네트워크, 저장장치, USB 컨트롤러 등)를 연결하거나 드라이버를 업데이트한 뒤 부팅이 멈추거나 장치 관리자에서 해당 장치가 오류 상태로 표시됩니다. 이벤트 뷰어에 0xC000012F 관련 오류가 기록되고, 장치 재검색이나 절전 복귀 후 증상이 반복될 수 있습니다. 경우에 따라 드라이버 서명/호환성 문제로 설치가 중단되거나, 하드웨어 진단에서 펌웨어 또는 컨트롤러 오류가 보고되기도 합니다.",
    "symptoms_en": "On Windows 10/11, after connecting certain hardware (graphics, network, storage, USB controller) or updating a driver, boot may hang or the device may show an error state in Device Manager. Event Viewer may log errors related to 0xC000012F, and the issue may recur after device rescan or sleep/resume. In some cases driver installation stops due to signature/compatibility issues, or hardware diagnostics report firmware or controller errors.",
    "script": "Get-WinEvent -FilterHashtable @{LogName='System'; Id=0xC000012F} -MaxEvents 10 | Format-List TimeCreated,ProviderName,Id,Message",
    "manualSteps": [
      "장치 관리자를 열어 문제가 있는 장치의 상태 코드와 오류 메시지를 확인합니다.",
      "해당 장치의 드라이버를 제조사 공식 사이트에서 최신 버전으로 다시 설치하고, 가능하면 이전 버전으로 롤백합니다.",
      "BIOS/UEFI와 칩셋/스토리지/네트워크 펌웨어를 제조사 지원 페이지에서 최신 버전으로 업데이트합니다.",
      "안전 모드에서 부팅해 문제가 재현되는지 확인하고, 재현되면 최근 설치한 드라이버나 하드웨어를 제거합니다.",
      "이벤트 뷰어의 시스템 로그에서 0xC000012F 관련 항목과 함께 하드웨어 진단 결과를 확인합니다.",
      "문제가 지속되면 하드웨어 연결/슬롯을 변경하고, 가능하면 다른 케이블/포트로 테스트해 장치 자체 문제인지 확인합니다."
    ],
    "manualSteps_en": [
      "Open Device Manager and check the status code and error message for the problematic device.",
      "Reinstall the latest driver from the manufacturer's official site for that device, or roll back to a previous version if needed.",
      "Update BIOS/UEFI and chipset/storage/network firmware to the latest version from the manufacturer's support page.",
      "Boot in Safe Mode to see whether the issue reproduces; if it does, remove recently installed drivers or hardware.",
      "Check Event Viewer's System log for 0xC000012F-related entries along with hardware diagnostic results.",
      "If the issue persists, change hardware connections/slots and test with another cable/port to determine whether the device itself is faulty."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/answers/questions/3288807/windows-0xc000012f"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797662608795-0",
    "createdAt": "2026-12-19T15:39:29.791+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T15:43:32.615+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "스토어/앱",
    "code": "0x80073D0A",
    "title": "Microsoft Store 앱 다운로드 중 0x80073D0A 오류 및 설치 중단",
    "title_en": "Microsoft Store App Download Failure with 0x80073D0A Error",
    "symptoms": "Microsoft Store에서 앱을 다운로드하거나 설치할 때 진행이 잠시 되다가 갑자기 멈추고 0x80073D0A 오류가 표시됩니다. Store 앱 페이지에는 다운로드 중 표시가 계속 남거나, 설치 후 앱이 실행되지 않을 수 있습니다. 다른 앱에서는 문제가 없고 특정 앱에서만 발생하는 경우가 있으며, Windows Update나 네트워크 연결 자체는 정상으로 보일 수 있습니다.",
    "symptoms_en": "When downloading or installing an app from Microsoft Store, the download stalls and then fails with 0x80073D0A. The Store page may remain stuck on a downloading state, or the app may fail to launch after installation. Other apps may work normally and the issue may affect only a specific app, while Windows Update and network connectivity appear fine.",
    "script": "Get-AppxPackage | Where-Object { $_.Status -ne 'Ok' } | Select-Object Name, Status, InstallLocation\nReset-AppxPackage -All -Confirm:$false",
    "manualSteps": [
      "Microsoft Store 앱을 열고 해당 앱 상세 페이지에서 다시 다운로드를 시도한 뒤, 잠시 기다렸다가 설치 상태를 확인합니다.",
      "설정 > 앱 > 설치된 앱에서 문제가 된 앱을 제거하고, Microsoft Store에서 다시 설치합니다.",
      "PowerShell을 관리자 권한으로 열고 Get-AppxPackage로 문제가 된 앱의 상태를 확인한 뒤, 필요 시 Reset-AppxPackage -All -Confirm:$false를 실행하여 앱 패키지 상태를 초기화합니다.",
      "네트워크를 유선 또는 다른 네트워크로 바꾸어 다시 시도하고, VPN이나 프록시가 켜져 있으면 잠시 끕니다.",
      "재시도 후에도 오류가 지속되면 Windows 업데이트를 확인하고, Store 앱 관련 문제 해결사를 실행한 뒤 PC를 재부팅합니다."
    ],
    "manualSteps_en": [
      "Open Microsoft Store, retry the download from the app's detail page, wait briefly, and check the installation status.",
      "Remove the affected app under Settings > Apps > Installed apps, then reinstall it from Microsoft Store.",
      "Open PowerShell as administrator, check the affected app's status with Get-AppxPackage, and if needed run Reset-AppxPackage -All -Confirm:$false to reset app package state.",
      "Try again on a wired or different network, and temporarily disable VPN or proxy settings if they are enabled.",
      "If the error persists, check Windows Update, run the Store apps troubleshooter, and restart the PC."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-client/shell-experience/troubleshooting-microsoft-store-apps-download-failure"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797664408782-0",
    "createdAt": "2026-12-19T16:10:49.266+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T16:13:33.414+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "스토어/앱",
    "code": "0x80073D34",
    "title": "Microsoft Store 앱 다운로드 중 0x80073D34 오류 해결",
    "title_en": "Fix Microsoft Store App Download Error 0x80073D34",
    "symptoms": "Microsoft Store에서 앱을 다운로드하거나 설치하려 할 때 진행이 잠시 되다가 갑자기 0x80073D34 오류가 표시되며 설치가 중단됩니다. Store 앱 내 다운로드 목록에는 실패한 항목이 남고, 이미 설치된 앱은 정상 실행되지만 새 앱이나 업데이트는 계속 실패합니다. 경우에 따라 Store 캐시나 임시 다운로드 폴더가 손상되었거나, 백그라운드 업데이트 서비스와 네트워크 연결이 충돌하면서 같은 오류가 반복될 수 있습니다.",
    "symptoms_en": "When downloading or installing an app from Microsoft Store, the download stalls briefly and then fails with 0x80073D34. The failed item remains in the Store download list, while already installed apps still run normally. New app installs and updates keep failing. This can occur when the Store cache or temporary download folder is corrupted, or when background update services and network connectivity conflict, causing the same error to repeat.",
    "script": "Get-AppxPackage -AllUsers | Where-Object { $_.Name -like '*Store*' } | ForEach-Object { Reset-AppxPackage -Package $_.PackageFullName -PackageTypeFilter None }",
    "manualSteps": [
      "Microsoft Store 앱을 열고 설정에서 자동 업데이트와 앱 다운로드가 동시에 실행되지 않도록 잠시 끕니다.",
      "Windows 키 + R을 눌러 wsreset.exe를 입력하고 Enter를 눌러 Store 캐시를 초기화합니다.",
      "설정 > 시스템 > 문제 해결 > 기타 문제 해결사에서 Windows Store 앱을 선택한 뒤 실행을 클릭합니다.",
      "관리자 권한으로 PowerShell을 열고 네트워크 상태를 확인한 다음, 임시 다운로드 폴더를 정리합니다: Remove-Item -Recurse -Force \"$env:LOCALAPPDATA\\Packages\\Microsoft.WindowsStore_8wekyb3d8bbwe\\LocalState\\download\"",
      "PC를 재부팅한 후 Microsoft Store에서 실패한 앱을 다시 다운로드하거나 업데이트하여 0x80073D34가 반복되는지 확인합니다."
    ],
    "manualSteps_en": [
      "Open Microsoft Store and temporarily turn off automatic updates and app downloads so they do not run at the same time.",
      "Press Windows key + R, type wsreset.exe, and press Enter to reset the Store cache.",
      "Go to Settings > System > Troubleshoot > Other troubleshooters, select the Windows Store app, and click Run.",
      "Open PowerShell as an administrator, check network connectivity, and clear the temporary download folder: Remove-Item -Recurse -Force \"$env:LOCALAPPDATA\\Packages\\Microsoft.WindowsStore_8wekyb3d8bbwe\\LocalState\\download\"",
      "Restart the PC, then retry downloading or updating the failed app in Microsoft Store to see whether 0x80073D34 repeats."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows/msix/app-installer/troubleshoot-appinstaller-issues"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797664708829-0",
    "createdAt": "2026-12-19T16:18:18.340+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T15:49:59.631+09:00",
    "updatedAt": "2026-12-20T15:49:59.631+09:00"
  },
  {
    "category": "하드웨어/드라이버",
    "code": "0x00000110",
    "title": "하드웨어 예약 메모리 부족으로 인한 드라이버 초기화 실패 (0x00000110)",
    "title_en": "Driver initialization failure due to insufficient reserved hardware memory (0x00000110)",
    "symptoms": "부팅 직후 또는 드라이버 업데이트/재설치 후 화면이 검게 변하거나 '드라이버가 응답을 중지했습니다' 메시지가 반복됩니다. 장치 관리자에서 그래픽 또는 네트워크 어댑터에 느낌표가 표시되고, 이벤트 뷰어에 하드웨어 예약 리소스 부족과 관련된 오류가 남습니다. 일부 시스템에서는 절전 모드 복귀 후 화면 출력이 복구되지 않아 재부팅이 필요합니다.",
    "symptoms_en": "After boot or a driver update/reinstall, the screen may go black or a 'driver stopped responding' message repeats. Device Manager shows a warning on the graphics or network adapter, and Event Viewer logs a hardware reserved-resource error. On some systems, display output does not return after sleep and a reboot is required.",
    "script": "Get-WinEvent -FilterHashtable @{LogName='System'; ProviderName='Microsoft-Windows-Kernel-PnP'; Level=2} -MaxEvents 20 | Select-Object TimeCreated, Id, Message | Format-List",
    "manualSteps": [
      "장치 관리자에서 문제가 있는 어댑터를 찾아 드라이버를 이전 버전으로 롤백하거나 제조사 공식 드라이버로 다시 설치합니다.",
      "BIOS/UEFI에서 내장 그래픽과 외장 그래픽 설정, 메모리 예약 관련 옵션이 기본값인지 확인합니다.",
      "안전 모드에서 부팅해 문제가 재현되는지 확인하고, 재현되지 않으면 최근 설치한 드라이버나 하드웨어 변경을 제거합니다.",
      "이벤트 뷰어의 시스템 로그에서 0x00000110 관련 항목을 확인해 어떤 장치와 리소스 충돌이 있는지 파악합니다.",
      "RAM과 저장장치를 재장착하고, 가능하면 다른 슬롯/포트로 변경해 하드웨어 접촉 문제를 배제합니다."
    ],
    "manualSteps_en": [
      "In Device Manager, find the affected adapter, roll back the driver to a previous version, or reinstall the official driver from the manufacturer.",
      "Check BIOS/UEFI settings for integrated/external graphics configuration and memory-reservation options, ensuring they are at defaults.",
      "Boot into safe mode to see whether the issue persists; if not, remove recent driver or hardware changes.",
      "Review System log events related to 0x00000110 to identify which device or resource is conflicting.",
      "Reseat RAM and storage, and try different slots or ports if possible to rule out hardware contact issues."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0x13d--critical-initialization-failure"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797668608977-0",
    "createdAt": "2026-12-19T17:20:06.923+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T17:23:33.098+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "시스템/블루스크린",
    "code": "0x000000ED",
    "title": "UNMOUNTABLE_BOOT_VOLUME 블루스크린과 레지스트리 부팅 구성 손상",
    "title_en": "UNMOUNTABLE_BOOT_VOLUME Blue Screen with Registry Boot Configuration Damage",
    "symptoms": "부팅 중 또는 Windows 업데이트/복구 작업 후 UNMOUNTABLE_BOOT_VOLUME 블루스크린이 반복 발생합니다. 디스크는 정상으로 보이지만 부팅 볼륨을 마운트할 수 없다는 오류가 표시되며, 안전 모드나 복구 환경 진입이 간헐적으로 실패할 수 있습니다. 시스템 복원 지점이나 부팅 구성 데이터(BCD) 관련 항목이 손상된 경우 레지스트리 하이브 로드 실패로 이어질 수 있습니다.",
    "symptoms_en": "UNMOUNTABLE_BOOT_VOLUME blue screens recur during boot or after Windows updates/repair operations. The disk appears healthy, but Windows reports it cannot mount the boot volume, and safe mode or recovery environment entry may intermittently fail. Damaged system restore points or boot configuration data (BCD) entries can lead to registry hive load failures.",
    "script": "bcdedit /enum all\nchkdsk C: /f\nsfc /scannow\nDISM /Online /Cleanup-Image /RestoreHealth",
    "manualSteps": [
      "Windows 복구 환경(WinRE)으로 진입한 뒤 명령 프롬프트를 엽니다.",
      "diskpart로 볼륨과 드라이브 문자를 확인하고, 부팅 볼륨이 어느 문자인지 파악합니다.",
      "chkdsk C: /f를 실행해 파일 시스템 오류를 검사하고 복구합니다.",
      "bcdedit /enum all로 부팅 구성 항목을 확인하고, 필요 시 복구 환경의 bcdboot 명령으로 부팅 파일을 재생성합니다.",
      "sfc /scannow와 DISM /Online /Cleanup-Image /RestoreHealth를 실행해 시스템 파일과 구성 요소를 복구합니다.",
      "레지스트리 하이브 손상이 의심되면 복구 환경에서 시스템 복원 또는 레지스트리 백업을 확인한 뒤 부팅 구성을 다시 검증합니다.",
      "복구 후 정상 부팅에서 이벤트 뷰어의 시스템 로그와 디스크 상태를 재확인합니다."
    ],
    "manualSteps_en": [
      "Enter the Windows Recovery Environment (WinRE) and open Command Prompt.",
      "Use diskpart to identify volumes and drive letters, and determine which letter is the boot volume.",
      "Run chkdsk C: /f to scan and repair file system errors.",
      "Run bcdedit /enum all to inspect boot configuration entries, and if needed use bcdboot from the recovery environment to rebuild boot files.",
      "Run sfc /scannow and DISM /Online /Cleanup-Image /RestoreHealth to repair system files and components.",
      "If registry hive corruption is suspected, check system restore or registry backups in the recovery environment, then revalidate boot configuration.",
      "After recovery, recheck the System event log and disk status in normal boot."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0xed--unmountable-boot-volume"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797669808815-0",
    "createdAt": "2026-12-19T17:41:05.952+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T17:43:34.157+09:00",
    "verificationStatus": "verified"
  },
  {
    "category": "업데이트",
    "code": "0x8007060A",
    "title": "Windows 업데이트 설치 실패 (0x8007060A) — 그룹 정책으로 제한된 엔터프라이즈 환경의 서비스 주체/토큰 갱신 문제",
    "title_en": "Windows Update Installation Failure (0x8007060A) — Service Principal/Token Renewal Issue in Group Policy-Restricted Enterprise Environments",
    "symptoms": "도메인 조인 PC에서 Windows Update 또는 Microsoft Store 앱 업데이트가 반복적으로 실패하며 오류 코드 0x8007060A가 표시됩니다. 이벤트 뷰어에 Windows Update 클라이언트 또는 BITS 관련 오류가 기록되고, 사내 프록시/인증서 검사 환경에서 인증 갱신이 실패하는 것처럼 보입니다. 수동 업데이트는 되지만 자동 업데이트 스케줄만 실패하는 경우가 있으며, 여러 사용자가 동시에 같은 증상을 겪을 수 있습니다.",
    "symptoms_en": "On domain-joined PCs, Windows Update or Microsoft Store app updates repeatedly fail with error 0x8007060A. Event Viewer shows Windows Update client or BITS-related errors, and in environments with corporate proxies or certificate inspection, authentication renewal appears to fail. Manual updates may succeed while automatic update schedules fail, and multiple users may experience the same symptom simultaneously.",
    "script": "Get-WinEvent -LogName 'Microsoft-Windows-WindowsUpdateClient/Operational' -MaxEvents 100 | Where-Object { $_.Message -match '0x8007060A' } | Select-Object -First 20 TimeCreated, Id, LevelDisplayName, Message | Format-List\nGet-Service BITS, wuauserv, cryptsvc | Select-Object Name, Status, StartType\n",
    "manualSteps": [
      "이벤트 뷰어에서 Microsoft-Windows-WindowsUpdateClient/Operational 로그를 열어 0x8007060A 발생 시각과 관련 서비스, 프록시/인증 실패 단서를 확인합니다.",
      "BITS, Windows Update, Cryptographic Services 서비스가 자동/실행 상태인지 확인하고, 필요하면 관리자 권한 PowerShell에서 서비스를 재시작합니다.",
      "사내 프록시 및 인증서 검사 환경이라면 프록시 예외 목록과 루트 인증서 갱신 상태를 IT 담당자와 확인합니다.",
      "그룹 정책 또는 Intune에서 Windows Update 관련 정책(자동 업데이트, WSUS/업데이트 서버, 인증 제한)이 최신인지 확인하고 잘못된 정책을 임시 해제해 재현 여부를 비교합니다.",
      "문제가 특정 사용자/컴퓨터에만 나타나면 해당 계정의 자격 증명 캐시를 정리하고, 도메인 계정 로그온 후 다시 업데이트를 시도합니다.",
      "해결 후 업데이트 이력에서 성공 여부를 확인하고, 반복되면 업데이트 클라이언트 재설치 또는 인플레이스 업그레이드 절차를 IT 표준 절차에 따라 검토합니다."
    ],
    "manualSteps_en": [
      "Open Event Viewer and check the Microsoft-Windows-WindowsUpdateClient/Operational log for the 0x8007060A timestamp, related services, and proxy/authentication failure clues.",
      "Verify that BITS, Windows Update, and Cryptographic Services are set to automatic and running; if needed, restart them from an elevated PowerShell prompt.",
      "In a corporate proxy or TLS-inspection environment, work with IT to confirm proxy exceptions and root certificate renewal status.",
      "Check Group Policy or Intune Windows Update policies (automatic updates, WSUS/update server, authentication restrictions) and temporarily disable an incorrect policy to compare behavior.",
      "If the issue affects only a specific user or computer, clear the account credential cache and retry updates after signing in with the domain account.",
      "After remediation, confirm success in update history; if it recurs, follow IT standard procedures for updating the update client or performing an in-place upgrade."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/ko-kr/windows/deployment/update/"
    ],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "source": "AI Auto-Search",
    "id": "ai-cron-1797670109059-0",
    "createdAt": "2026-12-19T17:47:44.486+09:00",
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-19T17:48:29.659+09:00",
    "verificationStatus": "verified"
  },
  {
    "id": "gh-0x80070721-mxve2bwt-1",
    "category": "파일 시스템/저장소",
    "code": "0x80070721",
    "title": "파일 시스템/저장소 잠금 및 사용 중 오류: 다른 프로세스가 파일을 사용 중이므로 작업을 완료할 수 없음",
    "title_en": "File System/Storage Lock Error: The process cannot access the file because it is being used by another process",
    "symptoms": "파일 삭제, 이름 변경, 이동 또는 복사 중 '다른 프로세스가 파일을 사용 중이므로 프로세스에서 파일에 액세스할 수 없습니다' 오류가 발생합니다. 탐색기, 인덱싱, 백업, 백신 검사 또는 열린 응용 프로그램이 파일 핸들을 잡고 있을 때 자주 나타나며, 작업 관리자에서 관련 프로세스를 종료해도 즉시 해제되지 않을 수 있습니다.",
    "symptoms_en": "Deleting, renaming, moving, or copying a file fails with 'The process cannot access the file because it is being used by another process'. It often occurs when Explorer, search indexing, backup, antivirus scanning, or an open application holds a file handle, and the lock may not release immediately after ending a related process.",
    "script": "Get-Process | Where-Object { $_.Name -match 'explorer|SearchIndexer|MsMpEng|svchost' } | Select-Object Id, ProcessName, Path\nGet-SmbOpenFile | Select-Object ClientComputerName, Path, SessionId\nopenfiles /query\nGet-ChildItem -LiteralPath 'C:\\Users' -Recurse -File -ErrorAction SilentlyContinue | Select-Object -First 20 FullName",
    "manualSteps": [
      "파일을 사용 중인 응용 프로그램을 모두 닫고, 탐색기에서 해당 폴더를 연 창을 닫습니다.",
      "관리자 권한 PowerShell에서 Get-SmbOpenFile과 openfiles /query로 네트워크 또는 로컬 파일 핸들을 확인합니다.",
      "필요하면 SearchIndexer 및 백신 검사 관련 서비스를 잠시 중지해 잠금을 해제한 뒤 작업을 재시도합니다.",
      "작업이 성공하면 서비스를 원래 상태로 되돌리고, 반복되면 파일 시스템 오류나 저장 장치 상태를 점검합니다."
    ],
    "manualSteps_en": [
      "Close all applications using the file and close any Explorer window showing the folder.",
      "In an elevated PowerShell, check file handles with Get-SmbOpenFile and openfiles /query.",
      "If needed, temporarily pause SearchIndexer and antivirus scan-related services to release the lock, then retry the operation.",
      "Restore the services once the operation succeeds; if it recurs, check for file system errors or storage device issues."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/openfiles"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T05:10:42.449Z",
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "파일 사용 중 오류",
      "다른 프로세스가 파일을 사용 중",
      "파일 잠금 해제",
      "Get-SmbOpenFile",
      "file in use lock Windows"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-20T05:10:42.449Z",
    "updatedAt": "2026-12-20T05:10:42.449Z",
    "verifiedAt": "2026-12-20T05:10:42.449Z",
    "verificationStatus": "verified"
  },
  {
    "category": "성능/프리징",
    "code": "0x000000C4 (SPECTRE_MISCONDITION)",
    "title": "Windows 10/11에서 CPU 마이크로코드/스펙터 완화 설정으로 인한 DPC 지연 폭증과 시스템 프리징 진단",
    "title_en": "Diagnosing DPC Latency Spikes and System Freezing Caused by CPU Microcode/Spectre Mitigation on Windows 10/11",
    "symptoms": "특정 CPU 부하 상황에서 DPC/ISR 지연이 수백 마이크로초에서 수 밀리초까지 튀어 마우스 커서가 끊기고, 창 전환·파일 탐색·영상 재생이 순간적으로 멈추는 현상. 작업 관리자 성능 탭의 '높은 지연 시간'과 리소스 모니터의 디스크/응답 시간 급증이 동반되며, 이벤트 뷰어에 드라이버 관련 경고가 남을 수 있음. 메모리 누수나 디스크 100% 없이도 발생해 기존 오류 코드와 구분됨.",
    "script": "$ErrorActionPreference = 'Stop'\nWrite-Host 'DPC/ISR 지연 및 CPU 완화 설정 점검 스크립트 (읽기 위주)'\nWrite-Host '--- 1. 시스템 정보 ---'\nGet-CimInstance Win32_OperatingSystem | Select-Object Caption, Version, BuildNumber, LastBootUpTime\nWrite-Host '--- 2. CPU 정보 ---'\nGet-CimInstance Win32_Processor | Select-Object Name, NumberOfCores, NumberOfLogicalProcessors, MaxClockSpeed\nWrite-Host '--- 3. 현재 드라이버 지연 시간 측정 (약 10초) ---'\ntry {\n  $p = Get-Process -Id $PID -ErrorAction SilentlyContinue\n  $samples = 12\n  $results = for ($i=0; $i -lt $samples; $i++) {\n    $dpc = (Get-Counter -Counter '\\Processor(_Total)\\% DPC Time', '\\Processor(_Total)\\% Interrupt Time' -SampleInterval 1 -MaxSamples 1).CounterSamples | Select-Object -ExpandProperty CookedValue\n    [PSCustomObject]@{ Sample = $i+1; DpcPercent = [math]::Round($dpc[0],2); InterruptPercent = [math]::Round($dpc[1],2) }\n    Start-Sleep -Milliseconds 800\n  }\n  $results | Format-Table -AutoSize\n  $maxDpc = ($results.DpcPercent | Measure-Object -Maximum).Maximum\n  Write-Host ('최대 DPC 사용률: ' + $maxDpc + '%')\n  if ($maxDpc -gt 25) { Write-Host '경고: DPC 사용률이 높습니다. 드라이버/전원 관리 설정을 점검하세요.' }\n  else { Write-Host '현재 측정 구간에서는 DPC 사용률이 비교적 정상 범위입니다.' }\n} catch { Write-Host ('지연 측정 실패: ' + $_.Exception.Message) }\nWrite-Host '--- 4. 전원 계획 및 프로세서 성능 상태 ---'\npowercfg /getactivescheme\npowercfg /q SCHEME_CURRENT SUB_PROCESSOR\nWrite-Host '--- 5. 메모리 압박/스탠바이 확인 ---'\nGet-CimInstance Win32_OperatingSystem | Select-Object TotalVisibleMemorySize, FreePhysicalMemory\nGet-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 10 Name, Id, @{n='WorkingSetMB';e={[math]::Round($_.WorkingSet64/1MB,1)}}\nWrite-Host '--- 6. 시스템 파일 무결성 확인 (관리자 권한 권장) ---'\nif (Get-Command sfc -ErrorAction SilentlyContinue) { sfc /verifyonly } else { Write-Host 'sfc를 찾을 수 없습니다.' }\nWrite-Host '주의: 이 스크립트는 설정을 변경하지 않습니다. 변경 전 복원 지점을 만드세요.'",
    "manualSteps": [
      "작업 관리자 > 성능 탭에서 '높은 지연 시간' 또는 리소스 모니터의 응답 시간 급증을 확인하고, 문제 발생 시각과 함께 이벤트 뷰어(시스템/드라이버 로그)를 기록합니다.",
      "전원 및 성능 설정을 확인합니다. 전원 계획을 '균형 조정' 또는 '고성능'으로 두고, 프로세서 성능 상태 조정/최소 프로세서 상태 값을 과도하게 낮춘 설정이 없는지 확인합니다.",
      "장치 관리자에서 문제가 의심되는 드라이버(특히 네트워크, 스토리지, USB, 그래픽)의 제조사 최신 드라이버로 업데이트하고, 최근 설치한 드라이버/업데이트는 롤백합니다.",
      "BIOS/UEFI와 CPU 마이크로코드 업데이트를 제조사 공식 사이트에서 확인하고, 필요 시 벤더 지침에 따라 마이크로코드/완화 설정을 조정합니다. 임의 레지스트리 변경으로 완화를 끄지 마세요.",
      "변경 전 시스템 복원 지점을 만들고, sfc /scannow 및 DISM /Online /Cleanup-Image /RestoreHealth를 실행한 뒤 재부팅하여 지연 시간이 개선되는지 재측정합니다."
    ],
    "manualSteps_en": [
      "In Task Manager > Performance, check for 'high latency' or use Resource Monitor to observe response-time spikes; record the time and check Event Viewer (System and driver logs) around the occurrence.",
      "Check power and performance settings: set the power plan to Balanced or High performance, and verify that processor performance state/minimum processor state settings are not set excessively low.",
      "In Device Manager, update suspected drivers (network, storage, USB, graphics) to the manufacturer's latest version, and roll back recently installed drivers/updates if the freezing began afterward.",
      "Check BIOS/UEFI and CPU microcode updates from the motherboard/CPU vendor's official site; if needed, adjust microcode/mitigation settings per vendor guidance. Do not disable mitigations via arbitrary registry edits.",
      "Create a system restore point before changes, then run sfc /scannow and DISM /Online /Cleanup-Image /RestoreHealth, reboot, and re-measure latency to confirm improvement."
    ],
    "sourceUrls": [],
    "isLatest": true,
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "source": "Autonomous Cadence Collector (watchdog-topup)",
    "createdAt": "2026-12-20T15:40:39.258+09:00",
    "verificationStatus": "verified",
    "id": "ai-cron-1797748839276-0",
    "lastLinkCheckAt": "2026-12-20T15:40:45.680+09:00"
  },
  {
    "id": "gh-0x80073712-mxw8i138-1",
    "category": "업데이트",
    "code": "0x80073712",
    "title": "Windows 업데이트 구성 요소 저장소 손상 0x80073712 — 업데이트 설치 중 파일/구성 요소 오류",
    "title_en": "Windows Update component store corruption with 0x80073712 — file/component error during update installation",
    "symptoms": "Windows 10/11에서 업데이트 설치 또는 복구 중 0x80073712가 표시되며, 업데이트 구성 요소 저장소나 서비스 스택에서 필요한 파일을 찾지 못해 설치가 실패합니다. 시스템 파일 손상, 이전 업데이트 실패, 디스크 오류 또는 부적절한 종료 후 발생할 수 있고, 업데이트 확인/설치 단계에서 반복적으로 중단됩니다.",
    "symptoms_en": "On Windows 10/11, update installation or repair fails with 0x80073712 because the Windows Update component store or servicing stack cannot find required files. It can follow system file corruption, a previous failed update, disk errors, or an improper shutdown, and update check/installation repeatedly stops.",
    "script": "$ErrorActionPreference='Stop'\nWrite-Host 'Running DISM component store health check...'\nDISM /Online /Cleanup-Image /CheckHealth\nWrite-Host 'Running DISM component store scan...'\nDISM /Online /Cleanup-Image /ScanHealth\nWrite-Host 'Repairing Windows Update components...'\nDISM /Online /Cleanup-Image /RestoreHealth\nWrite-Host 'Checking system files...'\nsfc /scannow\nWrite-Host 'Update component repair checks completed.'",
    "manualSteps": [
      "관리자 명령 프롬프트 또는 PowerShell에서 DISM /Online /Cleanup-Image /CheckHealth와 /ScanHealth를 실행해 구성 요소 저장소 손상 여부를 확인합니다.",
      "DISM /Online /Cleanup-Image /RestoreHealth로 구성 요소 저장소를 복구하고, 완료 후 sfc /scannow를 실행해 시스템 파일을 검사합니다.",
      "복구 작업이 끝나면 재부팅한 뒤 설정 > Windows 업데이트에서 업데이트 확인을 다시 실행하고, 실패한 업데이트를 다시 설치합니다.",
      "계속 실패하면 디스크 건강 상태와 최근 업데이트/드라이버 이력을 확인하고, 필요 시 시스템 복원 또는 안전한 복구 절차를 검토합니다."
    ],
    "manualSteps_en": [
      "In an elevated command prompt or PowerShell, run DISM /Online /Cleanup-Image /CheckHealth and /ScanHealth to check component store corruption.",
      "Run DISM /Online /Cleanup-Image /RestoreHealth to repair the component store, then run sfc /scannow to check system files.",
      "After repair, reboot, check for updates in Settings > Windows Update, and reinstall the failed update.",
      "If it still fails, check disk health and recent update/driver history, and consider system restore or a safe recovery procedure if needed."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/installing-updates-features-roles/fix-windows-update-errors"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-20T19:22:23.208Z",
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Windows 업데이트 0x80073712",
      "구성 요소 저장소 손상",
      "DISM RestoreHealth",
      "sfc scannow 업데이트 오류",
      "Windows 업데이트 파일 손상"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-20T19:22:23.208Z",
    "updatedAt": "2026-12-20T19:22:23.208Z",
    "verifiedAt": "2026-12-20T19:22:23.208Z",
    "verificationStatus": "verified"
  },
  {
    "id": "gh-0xc004f073-mxwjdjpq-1",
    "category": "정품인증",
    "code": "0xC004F073",
    "title": "Windows 정품 인증 오류 0xC004F073: KMS 클라이언트 구성 누락 및 라이선스 서버 통신 실패 진단",
    "title_en": "Windows activation error 0xC004F073: missing KMS client configuration and licensing server connectivity failure",
    "symptoms": "Windows 10/11에서 정품 인증 상태 확인 시 0xC004F073이 표시되며, KMS 클라이언트 키가 설치되어 있어도 KMS 호스트 이름/포트 구성이 없거나 볼륨 라이선스 통신이 차단되어 정품 인증이 완료되지 않습니다. 이벤트 뷰어의 소프트웨어 보호/라이선스 관련 로그에 서버 연결 실패 또는 구성 누락이 기록될 수 있고, slmgr /dlv 출력에서 KMS 관련 정보가 비어 있거나 비정상일 수 있습니다.",
    "symptoms_en": "On Windows 10/11, activation reports 0xC004F073 even though a KMS client key may be installed; the KMS host name/port is missing, misconfigured, or licensing traffic is blocked. Software Protection/licensing logs may show server connectivity or configuration failures, and slmgr /dlv may show incomplete or abnormal KMS-related details.",
    "script": "Get-CimInstance -Namespace root\\SecurityCenter2 -ClassName FirewallProductConfiguration | Select-Object displayName, productState | Out-String\n$paths = @('HKLM:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\SoftwareProtectionPlatform','HKLM:\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows NT\\CurrentVersion\\SoftwareProtectionPlatform')\nforeach ($p in $paths) { if (Test-Path $p) { Get-ItemProperty -Path $p | Select-Object KeyManagementServiceName, KeyManagementServicePort, KeyManagementServiceCache, DisableDnsPublishing | Format-List } }\nslmgr /dlv | Out-String",
    "manualSteps": [
      "관리자 권한 PowerShell에서 slmgr /dlv를 실행해 KMS 클라이언트 키 설치 여부와 KMS 호스트/포트 구성 상태를 확인합니다.",
      "볼륨 라이선스 환경이면 사내 KMS 호스트 이름과 포트(일반적으로 1688)를 정확히 확인하고, 방화벽/프록시에서 KMS 통신이 허용되는지 점검합니다.",
      "DNS 기반 KMS 검색이 필요한 경우 클라이언트에서 DNS SRV 레코드(_vlmcs._tcp) 조회 가능 여부를 확인하고, 필요 시 KeyManagementServiceName을 명시적으로 설정합니다.",
      "설정 > 시스템 > 정품 인증에서 문제 해결을 실행한 뒤, slmgr /ato로 수동 정품 인증을 시도하고 결과를 확인합니다.",
      "구성 변경 후에도 실패하면 이벤트 뷰어의 소프트웨어 보호 관련 로그와 slmgr /dlv 출력을 수집해 라이선스 관리자에게 전달합니다."
    ],
    "manualSteps_en": [
      "Run slmgr /dlv from an elevated PowerShell to verify KMS client key installation and KMS host/port configuration.",
      "For volume licensing, confirm the internal KMS host name and port (commonly 1688), and verify that firewall or proxy rules allow KMS traffic.",
      "If DNS-based KMS discovery is required, check that the client can resolve the _vlmcs._tcp SRV record, and set KeyManagementServiceName explicitly if needed.",
      "Run Troubleshoot in Settings > System > Activation, then try manual activation with slmgr /ato and review the result.",
      "If the issue persists, collect Software Protection event logs and slmgr /dlv output and provide them to the licensing administrator."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/licensing-and-activation/troubleshoot-activation-error-codes"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T00:25:46.686Z",
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Windows 정품 인증 0xC004F073",
      "KMS 클라이언트 구성 누락",
      "볼륨 라이선스 정품 인증 실패",
      "Windows activation 0xC004F073",
      "KMS host configuration troubleshooting"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-21T00:25:46.686Z",
    "updatedAt": "2026-12-21T00:25:46.686Z",
    "verifiedAt": "2026-12-21T00:25:46.686Z",
    "verificationStatus": "verified"
  },
  {
    "id": "gh-0xc004f030-mxwjdmno-2",
    "category": "정품인증",
    "code": "0xC004F030",
    "title": "Windows 정품 인증 오류 0xC004F030: 라이선스 저장 데이터 손상 및 소프트웨어 보호 서비스 상태 점검",
    "title_en": "Windows activation error 0xC004F030: corrupted licensing store data and Software Protection service state check",
    "symptoms": "Windows 10/11에서 정품 인증 시도 중 0xC004F030이 발생하고, 설정 앱의 정품 인증 상태가 갱신되지 않거나 라이선스 관련 파일이 손상된 것으로 나타날 수 있습니다. 소프트웨어 보호 서비스가 중지되었거나 비정상 상태일 때 인증 요청이 실패할 수 있으며, slmgr /dlv 또는 라이선스 관련 로그에서 저장소/서비스 관련 오류가 관찰될 수 있습니다.",
    "symptoms_en": "During activation on Windows 10/11, error 0xC004F030 appears and the Activation status may not refresh or licensing data may appear corrupted. If the Software Protection service is stopped or unhealthy, activation requests can fail; slmgr /dlv or licensing logs may show store/service-related errors.",
    "script": "$svc = Get-Service -Name sppsvc -ErrorAction SilentlyContinue\nif ($svc) { $svc | Select-Object Name, Status, StartType | Format-List }\nGet-Service -Name LicenseManager -ErrorAction SilentlyContinue | Select-Object Name, Status, StartType | Format-List\nGet-ChildItem -Path 'C:\\Windows\\System32\\spp\\store' -Recurse -ErrorAction SilentlyContinue | Select-Object FullName, Length, LastWriteTime | Out-String",
    "manualSteps": [
      "관리자 권한 PowerShell에서 sppsvc 및 LicenseManager 서비스 상태를 확인하고, 필요 시 서비스를 시작 상태로 설정합니다.",
      "C:\\Windows\\System32\\spp\\store 관련 파일 존재와 접근 상태를 확인하고, 라이선스 저장소를 직접 삭제하지 않은 상태에서 서비스 재시작을 시도합니다.",
      "설정 > 시스템 > 정품 인증에서 문제 해결을 실행하고, 가능하면 디지털 라이선스/계정 연결 상태를 확인합니다.",
      "slmgr /dlv로 라이선스 정보를 확인하고, slmgr /ato로 수동 정품 인증을 시도해 오류 코드를 재확인합니다.",
      "반복 실패 시 시스템 복원 지점을 확인한 뒤 Windows 정품 인증 관련 문제 해결 문서를 참고하고, 중요 데이터를 백업한 상태에서 추가 복구를 진행합니다."
    ],
    "manualSteps_en": [
      "Check the status of the sppsvc and LicenseManager services from an elevated PowerShell and set them to started if needed.",
      "Verify the presence and access of C:\\Windows\\System32\\spp\\store files, restart the service, and avoid manually deleting licensing store data.",
      "Run Troubleshoot in Settings > System > Activation and check digital license/account linkage when applicable.",
      "Review licensing details with slmgr /dlv and attempt manual activation with slmgr /ato to confirm the error code.",
      "If it keeps failing, check a system restore point, consult Microsoft activation troubleshooting guidance, and back up important data before further recovery steps."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/licensing-and-activation/troubleshoot-activation-error-codes"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T00:25:46.686Z",
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Windows 정품 인증 0xC004F030",
      "라이선스 저장소 손상",
      "소프트웨어 보호 서비스 오류",
      "Windows activation 0xC004F030",
      "licensing store corruption troubleshooting"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-21T00:25:46.686Z",
    "updatedAt": "2026-12-21T00:25:46.686Z",
    "verifiedAt": "2026-12-21T00:25:46.686Z",
    "verificationStatus": "verified"
  },
  {
    "id": "gh-0xc004f017-mxwjdphc-3",
    "category": "정품인증",
    "code": "0xC004F017",
    "title": "Windows 정품 인증 오류 0xC004F017: 제품 키/에디션 불일치 및 디지털 라이선스 재연결 진단",
    "title_en": "Windows activation error 0xC004F017: product key/edition mismatch and digital license re-linkage diagnosis",
    "symptoms": "Windows 10/11에서 정품 인증 시 0xC004F017이 표시되며, 설치된 에디션과 입력한 제품 키 또는 디지털 라이선스가 일치하지 않아 인증이 거부될 수 있습니다. 예를 들어 Home용 키를 Pro 에디션에 사용하거나, 하드웨어 변경 후 디지털 라이선스 연결이 끊긴 경우 발생할 수 있고, 설정 앱의 정품 인증 화면에 키 입력/문제 해결 옵션이 제한될 수 있습니다.",
    "symptoms_en": "Activation on Windows 10/11 reports 0xC004F017 when the installed edition does not match the entered product key or digital license. Examples include using a Home key on Pro or losing digital license linkage after hardware changes; the Activation settings page may offer limited key-entry or troubleshooting options.",
    "script": "Get-ItemProperty -Path 'HKLM:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion' | Select-Object ProductName, EditionID, DisplayVersion | Format-List\nGet-CimInstance -ClassName SoftwareLicensingProduct -Filter \"PartialProductKey IS NOT NULL\" | Select-Object Name, Description, LicenseStatus, PartialProductKey | Format-List",
    "manualSteps": [
      "설정 > 시스템 > 정품 인증에서 현재 Windows 에디션과 표시되는 라이선스 유형을 확인합니다.",
      "제품 키를 사용할 경우 에디션과 키가 일치하는지 확인하고, 잘못된 에디션 키라면 올바른 에디션의 키로 다시 시도합니다.",
      "하드웨어 변경 후라면 Microsoft 계정에 연결된 디지털 라이선스 여부를 확인하고, 정품 인증 문제 해결에서 계정 재연결을 시도합니다.",
      "관리자 권한 PowerShell에서 slmgr /dlv로 라이선스 상태와 부분 제품 키 정보를 확인하고, 필요 시 slmgr /ato로 수동 인증을 시도합니다.",
      "계속 불일치하면 Microsoft 지원 또는 라이선스 판매처에 에디션/키 정보를 확인해 정확한 재활성화를 진행합니다."
    ],
    "manualSteps_en": [
      "Check the current Windows edition and license type in Settings > System > Activation.",
      "If using a product key, confirm it matches the installed edition; if it is for the wrong edition, try the correct edition key.",
      "After hardware changes, check whether a digital license is linked to your Microsoft account and use Activation Troubleshooting to re-link it.",
      "Run slmgr /dlv from an elevated PowerShell to review license status and partial product key information, then try slmgr /ato for manual activation if appropriate.",
      "If mismatch persists, contact Microsoft support or the license seller with edition/key details to complete correct reactivation."
    ],
    "sourceUrls": [
      "https://learn.microsoft.com/en-us/troubleshoot/windows-server/licensing-and-activation/troubleshoot-activation-error-codes"
    ],
    "brokenLinks": [],
    "hasBrokenLinks": false,
    "lastLinkCheckAt": "2026-12-21T00:25:46.686Z",
    "source": "GitHub Actions Autonomous Collector",
    "windowsVersions": [
      "Windows 11",
      "Windows 10"
    ],
    "searchKeywords": [
      "Windows 정품 인증 0xC004F017",
      "제품 키 에디션 불일치",
      "디지털 라이선스 재연결",
      "Windows activation 0xC004F017",
      "edition mismatch product key troubleshooting"
    ],
    "upvoteCount": 0,
    "upvotedBy": [],
    "downvotedBy": [],
    "isLatest": true,
    "createdAt": "2026-12-21T00:25:46.686Z",
    "updatedAt": "2026-12-21T00:25:46.686Z",
    "verifiedAt": "2026-12-21T00:25:46.686Z",
    "verificationStatus": "verified"
  }
];
