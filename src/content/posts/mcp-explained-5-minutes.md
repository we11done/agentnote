---
title: "MCP(Model Context Protocol) 5분 이해하기"
description: "MCP(Model Context Protocol)를 5분 안에 이해합니다. 등장 배경, 호스트·클라이언트·서버 구조, 도구·리소스·프롬프트, stdio와 Streamable HTTP 전송, 시작법과 주의점을 modelcontextprotocol.io 공식 문서 기준으로 정리했습니다."
pubDate: 2026-11-24
tags: ["MCP", "개념"]
affiliate: false
---

AI 에이전트를 쓰다 보면 "이 모델을 우리 회사 DB와 연결하려면 또 어댑터를 만들어야 하나"라는 막막함이 옵니다. 앱이 N개, 연결할 시스템이 M개면 구현은 N×M개입니다. MCP는 이 문제를 "한 번 만들면 어디서든 연결"로 바꾼 개방형 표준입니다. 이 글은 modelcontextprotocol.io 공식 문서를 2026년 12월 기준으로 확인해 정리했습니다.

## MCP는 무엇인가

공식 문서의 정의는 "AI 애플리케이션을 외부 시스템에 연결하는 오픈소스 표준"입니다. 소개 페이지는 MCP를 "AI 앱의 USB-C 포트"에 비유합니다. USB-C가 기기와 액세서리를 표준 규격으로 연결하듯, MCP는 AI 앱과 데이터 소스(로컬 파일, DB), 도구(검색 엔진, 계산기), 워크플로(프롬프트 템플릿)를 같은 규격으로 연결합니다.

MCP는 Anthropic이 오픈소스로 처음 공개했고, 2025년 12월에는 리눅스 재단 산하 Agentic AI Foundation으로 기부되어 특정 회사에 속하지 않는 중립적 거버넌스로 운영됩니다. 공식 문서는 Claude, ChatGPT, VS Code, Cursor 등이 MCP를 지원한다고 밝힙니다. MCP 프로젝트는 사양(Specification), 언어별 SDK, 개발 도구(MCP Inspector), 참조 서버 구현으로 구성됩니다.

## 구조: 호스트 · 클라이언트 · 서버

MCP는 클라이언트-서버 구조이며, 역할은 세 가지입니다.

- **호스트(Host)**: AI 애플리케이션 자체. Claude Code나 Claude Desktop 같은 앱이며, 클라이언트를 관리합니다.
- **클라이언트(Client)**: 호스트가 서버 하나당 하나씩 만드는 연결 담당 컴포넌트.
- **서버(Server)**: 컨텍스트를 제공하는 프로그램. 로컬에서 돌 수도, 원격에서 돌 수도 있습니다.

```text
[Claude Code (호스트)]
   ├─ 클라이언트 1 ── stdio ──────────▶ [파일시스템 MCP 서버]  (로컬)
   └─ 클라이언트 2 ── Streamable HTTP ▶ [Sentry MCP 서버]      (원격)
```

핵심은 "서버 하나에 클라이언트 하나"입니다. 호스트가 서버를 여러 개 붙이면 그만큼 클라이언트가 생깁니다.

## 서버가 주는 세 가지

서버가 호스트에 넘겨주는 것은 크게 세 가지입니다.

- **도구(Tools)**: AI가 실행할 수 있는 행동. "이슈 트래커 읽기", "DB 조회" 같은 것.
- **리소스(Resources)**: 컨텍스트로 쓰는 데이터. 파일, 스키마, 문서.
- **프롬프트(Prompts)**: 서버가 제공하는 상호작용 템플릿.

통신은 JSON-RPC 2.0 기반이며 전송 계층은 두 가지입니다. 로컬 프로세스 간에는 **stdio**(표준 입출력), 원격 서버에는 **Streamable HTTP**(HTTP POST와 선택적 SSE)를 씁니다. 원격 인증은 OAuth를 권장합니다.

## 실제로 편해지는 것

- **복사-붙여넣기가 사라집니다**: Claude Code 공식 문서는 "다른 도구에서 데이터를 복사해 채팅에 붙여넣고 있다면 그때 MCP 서버를 연결하라"고 안내합니다. 이슈 트래커, 모니터링 대시보드가 대표적입니다.
- **한 번 만들면 여러 앱에서 씁니다**: 회사 DB용 MCP 서버를 하나 만들면 Claude Code, VS Code, Cursor에서 같은 서버를 씁니다.
- **호스트는 LLM 사용법을 정하지 않습니다**: 공식 문서는 MCP가 "컨텍스트 교환 프로토콜"에만 집중하며, 앱이 LLM을 어떻게 쓰는지는 정하지 않는다고 명시합니다.

## 시작하는 방법

1. **기존 서버 연결**: Claude Code라면 `claude mcp add` 한 줄입니다.
   ```bash
   claude mcp add --transport http notion https://mcp.notion.com/mcp
   ```
   Codex CLI는 `codex mcp`, OpenCode도 공식 문서에서 MCP 서버 연결을 안내합니다.
2. **서버 검증**: MCP Inspector로 서버를 띄워 도구 목록과 응답을 확인합니다.
3. **직접 만들기**: 공식 SDK는 TypeScript, Python, C#, Go, Rust, Ruby, Swift가 1등급(tier 1)이고 Java, PHP, Kotlin 등도 제공됩니다.

## 주의할 점

- 신뢰할 수 없는 서버는 연결하지 마세요. 외부 콘텐츠를 가져오는 서버는 프롬프트 인젝션 위험을 가져올 수 있습니다.
- 원격 서버는 인증 방식과 접근 권한 범위를 먼저 확인하고, 회사 데이터가 외부로 나가는 서버라면 팀 정책에 맞는지 검토하세요.
- 도구를 많이 붙일수록 컨텍스트를 많이 씁니다. 꼭 필요한 서버만 연결하세요.

## 정리

- MCP는 AI 앱과 외부 시스템을 연결하는 개방형 표준이며, N×M 통합 문제를 N+M으로 줄입니다.
- 호스트가 서버마다 클라이언트를 하나씩 만드는 구조이고, 서버는 도구·리소스·프롬프트를 제공합니다.
- 전송은 로컬 stdio, 원격 Streamable HTTP 두 가지입니다.
- 시작은 `claude mcp add` 한 줄이면 충분하고, 신뢰할 수 있는 서버만 연결합니다.

## 다음에 읽을 거리

- "Claude Code vs Codex CLI vs OpenCode — 2026년 12월 기준 어떤 코딩 에이전트를 쓸까" — MCP를 모두 지원하는 코딩 에이전트 비교
- "매일 아침 뉴스 브리핑, AI 에이전트에게 맡기는 법"
