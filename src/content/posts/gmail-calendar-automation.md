---
title: "이메일·캘린더 처리, AI 에이전트에게 맡기는 법"
description: "이메일 분류, 응답 초안, 일정 추출, 리마인더를 AI 에이전트에게 맡기는 방법을 정리했습니다. 지메일 Gemini, Workspace MCP 서버, gwscli, REST API 네 가지 공식 경로와 발송 전 승인 같은 안전장치를 2026년 12월 기준 구글 문서로 확인했습니다."
pubDate: 2026-12-10
tags: ["이메일", "자동화"]
affiliate: false
---

이메일 분류, 응답 초안, 일정 추출, 리마인더. 반복적이고 규칙이 명확해 에이전트에게 맡기기 좋은 업무이자, 한 번 잘못 보내면 되돌릴 수 없는 영역입니다. 2026년 12월 기준 구글 공식 문서를 확인해 접근 경로 네 가지, 작업별 설계, '발송 전 승인'을 기본값으로 만드는 안전장치를 정리합니다.

## 2026년 12월 기준, 네 가지 공식 경로

**1) 지메일 안의 Gemini** — 코드가 필요 없습니다. 스레드 요약, 응답 제안, 초안 작성, 기본 캘린더의 일정 조회·생성을 하며, 메일에서 일정을 감지하면 '캘린더에 추가' 버튼을 보여 줍니다 ([도움말](https://support.google.com/mail/answer/14355636)).

**2) Workspace MCP 서버** — 구글이 호스팅하는 원격 MCP 서버로 11월 24일부터 정식 제공됩니다. [Gmail MCP 서버](https://developers.google.com/workspace/gmail/api/guides/configure-mcp-server)는 검색·조회, 초안 생성·수정, 라벨·필터 관리, 전송·회신·전달을 도구로 제공하고 "사용자와 같은 권한과 데이터 거버넌스 제어를 상속"합니다.

**3) gwscli(Workspace CLI)** — Claude Code, Codex 같은 터미널 에이전트용 공식 CLI입니다. 민감한 작업에 내장된 사람 확인이 있고 명령을 런타임에 동적으로 찾습니다. 구글은 "고정된 명령 시그니처에 의존하지 말라"고 안내합니다 ([문서](https://developers.google.com/workspace/guides/workspace-cli)).

**4) REST API·Apps Script** — 직접 파이프라인을 짜는 방식입니다. Gmail API는 Cloud Pub/Sub 푸시 알림을, Calendar API는 일정 생성·수정을 제공합니다. 표준 단계는 제품별 프로젝트당 하루 5,000건까지 무료이고, **2027년 2월 1일부터 외부 AI 에이전트는 REST API를 직접 호출하지 않고 MCP 서버나 CLI를 써야 합니다.** 내부 사용은 제외됩니다 ([사용량 체계](https://developers.google.com/workspace/guides/quota-usage-tiers)).

## 시작 설정: 개인 계정으로 MCP 서버 연결하기

구글 콘솔의 '개인 모드 온보딩'으로 프로젝트·API·OAuth 클라이언트를 한 페이지에서 만들면 앱 검증이 필요 없습니다. 이때 **'AI 에이전트용 클라이언트로 사용'**을 선택해야 하며, 11월 11일부터 이 표시가 없는 클라이언트는 거절됩니다. 호스트에는 서버 URL과 OAuth 값을 넣습니다. 구글 문서의 설정 예시입니다.

```json
{
  "mcpServers": {
    "gmail": {
      "serverUrl": "https://gmailmcp.googleapis.com/mcp/v1",
      "oauth": { "clientId": "OAUTH_CLIENT_ID", "clientSecret": "OAUTH_CLIENT_SECRET" }
    }
  }
}
```

Claude Desktop·Claude.ai는 설정 > 커넥터에서 사용자 커넥터로 같은 URL을 추가합니다. `/mcp/v1`은 승인 대화창을 지원하는 기본 엔드포인트입니다.

## 작업별 설계: 분류 → 초안 → 일정 → 리마인더

### 분류: 읽기와 쓰기를 분리하기

판단은 Gemini 요약이나 MCP 검색에 맡기고 라벨은 `gmail.labels` 스코프로 붙입니다. 구글이 '민감하지 않은 범위'로 분류해 승인 부담이 적습니다 ([스코프 목록](https://developers.google.com/workspace/gmail/api/auth/scopes)).

### 응답 초안: 에이전트는 임시보관함까지

[초안 가이드](https://developers.google.com/workspace/gmail/api/guides/drafts)에 따르면 초안은 `DRAFT` 라벨이 붙은 미전송 메시지이고, 전송되는 순간 삭제된 뒤 `SENT` 라벨의 새 메시지가 생깁니다. 초안 단계에서는 아무것도 밖으로 나가지 않습니다. REST라면 MIME 메시지를 base64url로 인코딩해 `drafts.create`의 `message.raw`로 보내고 `drafts.send`는 호출하지 않습니다. MCP·CLI라면 호스트에서 보내기 도구를 꺼두세요. `gmail.compose`는 전송 권한도 포함하는 '제한된 범위'라 앱 수준의 차단이 핵심입니다.

### 일정 추출: 중복 방지와 알림 메일 끄기

[일정 생성 가이드](https://developers.google.com/workspace/calendar/api/guides/create-events)에서 두 가지가 중요합니다. 직접 지정한 이벤트 ID는 "백엔드에서 성공한 뒤 작업이 실패해도 중복 생성을 막습니다." 참석자를 넣으면 기본값(`sendUpdates="externalOnly"`)으로 구글 캘린더가 아닌 참석자에게 메일이 나가므로, 에이전트가 만드는 일정은 `"none"`으로 지정합니다. 리마인더는 일정의 `reminders` 필드로 처리하고 별도 알림 메일은 보내지 않는 편이 좋습니다.

## 안전장치: '발송 전 승인'을 기본값으로

Workspace MCP 서버는 [폼 일리시테이션](https://developers.google.com/workspace/guides/mcp-elicitation)으로 서버 쪽 사람 확인을 둡니다. 이메일 전송, 일정 수정, 파일 삭제, 데이터 읽기 전에 승인을 요청하며 선택지는 "한 번 허용 / 이 수신자에게는 항상 / 이 도구는 항상 / 허용 안 함"입니다. "사용자 승인은 관리자나 플랫폼 정책의 차단을 결코 넘지 않습니다." 점검은 아래로 충분합니다.

```text
[ ] 도구 목록에 '보내기'가 없는가 (초안 생성만)
[ ] 스코프는 최소인가 (labels < compose < modify < mail.google.com)
[ ] 'AI 에이전트용' OAuth 클라이언트인가
[ ] 승인 대화창이 뜨도록 /mcp/v1에 연결했는가
[ ] 승인 로그(누가, 무엇을, 언제)가 남는가
```

## 자주 겪는 실수

- **푸시 알림이 7일 뒤 끊김**: `watch`는 최소 7일에 한 번 다시 호출해야 합니다(구글은 매일 권장). 알림 처리가 다시 알림을 유발하지 않게 주의하세요 ([문서](https://developers.google.com/gmail/api/guides/push)).
- **초안 수정 시 ID가 바뀜**: 초안 안의 메시지는 교체만 됩니다. 메시지 ID가 아닌 초안 ID를 키로 쓰세요.
- **Apps Script의 넓은 범위**: `GmailApp`은 전체 권한(`https://mail.google.com/`)을 요구합니다. 라벨만 건드린다면 REST API의 좁은 스코프가 더 안전합니다 ([참조](https://developers.google.com/apps-script/reference/gmail/gmail-app)).
- **CLI 명령 하드코딩**: `gwscli`는 명령과 스키마가 바뀔 수 있으니 에이전트가 탐색하게 두세요.
- **2027년 2월 1일 놓침**: 외부 에이전트가 REST를 직접 호출하면 표준 할당량으로 제한됩니다.

## 정리

- 경로는 네 가지: 지메일 안의 Gemini, Workspace MCP 서버, gwscli, REST API·Apps Script. 코드 없이 시작하려면 처음 둘이면 충분합니다.
- 에이전트는 임시보관함까지. 전송은 사람이 누르도록 도구와 스코프를 설계하세요.
- 일정은 직접 만든 ID로 중복을 막고, 알림 메일은 `none`으로 끄세요.
- 서버 쪽 승인과 'AI 에이전트용' OAuth 클라이언트 표시를 함께 쓰세요.
- 2027년 2월 1일 MCP·CLI 요구 사항을 캘린더에 넣어두세요.

## 다음에 읽을 거리

- 「2026년 AI 에이전트 트렌드 총정리 — 무엇이 실제로 바뀌었나」: MCP가 표준이 된 경위를 다룹니다.
- 「AI로 블로그 콘텐츠 만들기 — SEO에 도움 되는 쓰임과 해치는 쓰임」: 사람이 검토하는 워크플로의 다른 예시입니다.
