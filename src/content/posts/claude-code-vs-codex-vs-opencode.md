---
title: "Claude Code vs Codex CLI vs OpenCode — 2026년 12월 기준 어떤 코딩 에이전트를 쓸까"
description: "터미널 코딩 에이전트 Claude Code, Codex CLI, OpenCode를 설치 방식, 로그인, 지원 모델, 강점과 약점, 어떤 팀에 맞는지, 흔한 실수까지 비교합니다. 확인하지 못한 가격과 수치는 빼고, 공식 문서를 확인한 2026년 12월 기준 사실만 담았습니다."
pubDate: 2026-12-18
tags: ["도구", "가이드"]
affiliate: false
---

"이 버그 고쳐줘"라고 터미널에서 말하면 파일을 읽고, 수정하고, 테스트까지 돌려보는 코딩 에이전트. 2026년 12월 현재 가장 많이 비교되는 선택지는 Anthropic의 Claude Code, OpenAI의 Codex CLI, 오픈소스 OpenCode 세 가지입니다. 이 글은 세 도구의 공식 문서를 확인해 작성했고, 확인하지 못한 가격이나 수치는 의도적으로 뺐습니다. 결론부터 말하면 세 도구의 기본 동작은 거의 같고, 차이는 **어떤 모델을 쓸 수 있는가**와 **어떤 계정으로 로그인하는가**에서 갈립니다.

## 한눈에 보기

| 구분 | Claude Code | Codex CLI | OpenCode |
|---|---|---|---|
| 만든 곳 | Anthropic | OpenAI | 오픈소스 프로젝트 |
| 실행 형태 | 터미널 CLI, VS Code·JetBrains 확장, 데스크톱·웹 앱 | 터미널 CLI, IDE 확장 | 터미널 TUI, 데스크톱·웹 앱 |
| 모델 | Claude 계열 | OpenAI 모델 | 여러 제공자(Anthropic·OpenAI·Google 등) |
| 로그인 | Claude 구독 또는 Anthropic Console | ChatGPT 구독 또는 API 키 | 각 제공자 계정 또는 API 키 |

세 도구 모두 파일 읽기·수정, 셸 명령 실행, git 작업, MCP 서버 연결을 기본으로 지원합니다. 그래서 "기능"보다는 "이미 쓰고 있는 구독"과 "팀의 정책"이 선택을 결정하는 경우가 많습니다.

## 설치와 첫 실행

셋 다 설치 스크립트 한 줄로 시작합니다. Claude Code는 Anthropic 공식 문서가 권장하는 네이티브 설치 방식입니다.

```bash
curl -fsSL https://claude.ai/install.sh | bash
cd your-project && claude
```

Codex CLI는 맥·리눅스용 단독 설치 스크립트를 제공합니다.

```bash
curl -fsSL https://chatgpt.com/codex/install.sh | sh
codex
```

처음 실행하면 "ChatGPT로 로그인" 또는 다른 로그인 방식을 고르게 됩니다.

OpenCode는 스크립트 외에 Homebrew나 npm으로도 설치할 수 있습니다.

```bash
curl -fsSL https://opencode.ai/v2/install | bash
# 또는 npm install -g @opencode/cli
opencode
```

## 지원 모델과 제공자

- **Claude Code**: Claude 모델을 씁니다. Anthropic Console(API 키)뿐 아니라 Amazon Bedrock, Google Cloud, Microsoft Foundry 같은 클라우드 경유도 지원해 기업 인프라 정책에 맞추기 좋습니다.
- **Codex CLI**: OpenAI 모델을 씁니다. 로그인은 두 가지로, ChatGPT 구독으로 쓰거나 API 키로 사용량 기반 결제를 선택합니다. 공식 문서에 따르면 API 키 로그인은 일부 클라우드 기능이 제한될 수 있습니다.
- **OpenCode**: 제공자에 묶이지 않는 것이 가장 큰 특징입니다. 공식 문서는 "여러 LLM 제공자를 기본 지원"하며, TUI에서 `/connect`로 제공자를 고르고 `/models`로 모델을 선택합니다. OpenAI나 Claude 구독 계정으로 로그인하는 경로, API 키 직접 입력, `opencode.jsonc`에 커스텀 제공자 추가까지 열려 있습니다.

## 강점과 약점

### Claude Code

강점은 생태계의 폭입니다. CLAUDE.md로 팀 규칙을 공유하고, 훅·플러그인·서브에이전트로 확장하며, GitHub Actions·GitLab CI 연동과 예약 작업(클라우드/데스크톱)이 공식 문서에 정리되어 있습니다. 약점은 Claude 모델만 쓴다는 점과, 기능이 많아 처음 배울 것이 많다는 점입니다.

### Codex CLI

강점은 단순함과 ChatGPT 구독 연동입니다. `/init`으로 AGENTS.md를 만들고, `/permissions`에서 샌드박스와 쓰기 가능 폴더를 확인하며, `codex exec`로 CI에서 비대화형으로 돌립니다. `codex --search`로 웹 검색을 켜고 `codex mcp`로 외부 도구를 붙입니다. 약점은 OpenAI 모델로 제한된다는 점입니다.

### OpenCode

강점은 오픈소스이면서 제공자를 자유롭게 바꿀 수 있다는 점입니다. 모델을 자주 비교하거나 회사 정책상 쓸 수 있는 제공자가 정해진 팀에 유리합니다. 약점은 선택지만큼 설정을 직접 관리해야 하고, 공식 문서 기준 Windows 패키지 매니저 설치는 지원하지 않는다는 점입니다(단독 바이너리는 제공).

## 어떤 팀에 맞을까

- 이미 Claude 구독을 쓰고, 팀 규칙·CI까지 한 세트로 묶고 싶다면 **Claude Code**.
- ChatGPT 구독이 있고 터미널에서 가볍게 시작하고 싶다면 **Codex CLI**.
- 여러 모델을 번갈아 쓰거나 제공자 종속을 피하고 싶다면 **OpenCode**.

## 흔한 실수

1. **프로젝트 폴더 밖에서 실행한다**: 셋 다 현재 디렉터리를 기준으로 작동하므로 `cd`부터 하세요.
2. **가이드 파일 없이 시작한다**: CLAUDE.md나 AGENTS.md에 빌드·테스트 명령을 적어두면 같은 설명을 반복하지 않아도 됩니다.
3. **권한을 처음부터 전부 연다**: 먼저 읽기·수정만 허용하고 diff를 확인한 뒤 범위를 넓히는 편이 안전합니다.

## 정리

- 세 도구 모두 파일 수정·명령 실행·git·MCP를 기본 지원하며, 차이는 모델과 로그인 방식에서 납니다.
- Claude Code는 Claude 전용, Codex CLI는 OpenAI 전용, OpenCode는 제공자 자유 선택이 핵심입니다.
- 설치는 셋 다 한 줄로 충분하며, 프로젝트 가이드 파일을 먼저 쓰는 것이 품질을 가릅니다.
- 이 글의 기능·설치 정보는 2026년 12월 기준 공식 문서 확인 내용이며, 가격은 각사 페이지에서 다시 확인하세요.

## 다음에 읽을 거리

- "MCP(Model Context Protocol) 5분 이해하기" — 세 도구가 공통으로 지원하는 확장 표준
- "매일 아침 뉴스 브리핑, AI 에이전트에게 맡기는 법" — 코딩 밖 업무에 에이전트를 쓰는 첫 단계
