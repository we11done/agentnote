---
title: "Hermes Agent 설치부터 첫 자동화까지 (2026년 12월 기준)"
description: "Nous Research의 오픈소스 AI 에이전트 프레임워크 Hermes Agent 설치 가이드입니다. 2026년 12월 기준 공식 문서를 확인해 모델 연결, 설정 마법사, hermes doctor 점검, hermes cron create로 첫 예약 작업까지를 명령어와 정리했습니다."
pubDate: 2026-12-20
tags: ["가이드", "도구", "자동화"]
affiliate: false
---

Hermes Agent는 Nous Research가 만든 오픈소스 AI 에이전트 프레임워크입니다. 터미널에서 동작하고, 원하는 모델 제공사를 붙일 수 있으며, 메신저 연결과 예약 작업(cron)이 기본으로 들어 있습니다. 이 글은 2026년 12월 기준 공식 문서를 확인해 설치부터 첫 예약 작업까지 필요한 명령어만 정리한 것입니다. 이후 버전에서 명령어가 달라질 수 있으니 설치할 때 공식 문서를 함께 열어 두세요.

## 1. 설치

CLI만 설치하는 방법을 다룹니다. Linux·macOS·WSL2는 한 줄이면 됩니다.

```bash
curl -fsSL https://hermesagent.com/install.sh | bash
```

Windows(PowerShell)는 다음과 같습니다.

```powershell
iex (irm https://hermesagent.com/install.ps1)
```

설치가 끝나면 셸 설정을 다시 읽고 `hermes` 명령이 잡히는지 확인합니다.

```bash
source ~/.bashrc   # zsh를 쓴다면 source ~/.zshrc
hermes --help
```

`hermes: command not found`가 나오면 셸을 새로 열어 보세요. CLI 실행 파일은 `~/.local/bin/hermes`에 들어갑니다.

### 어디에 무엇이 저장되나

- `~/.hermes/config.yaml` — 일반 설정
- `~/.hermes/.env` — API 키 같은 비밀값. 키는 반드시 여기에만 둡니다.

`hermes config set`을 쓰면 비밀값은 `.env`로, 나머지는 `config.yaml`로 자동으로 분류됩니다.

## 2. 모델 연결과 설정 마법사

처음이라면 설정 마법사 한 번으로 끝내는 것이 가장 빠릅니다.

```bash
hermes setup
```

마법사는 제공사 선택, 모델 설정, 도구, 게이트웨이까지 차례로 안내합니다. 모델만 바꾸고 싶다면 `hermes model`을 사용하세요. Nous Portal, OpenRouter, OpenAI, Anthropic, 자체 OpenAI 호환 엔드포인트 등을 고를 수 있고, 인증 방식은 제공사마다 다릅니다.

설정을 나중에 하나씩 바꿀 때는 `hermes config set`을 쓰세요. `config.yaml`을 직접 편집하면 들여쓰기 실수로 파일이 깨질 수 있습니다.

```bash
hermes config set OPENROUTER_API_KEY sk-or-...
hermes config get model
hermes tools        # 사용할 도구 선택
```

## 3. 첫 대화와 헬스체크

```bash
hermes --tui        # TUI(권장)
hermes              # 기존 CLI
```

환영 배너에 선택한 모델이 뜨고, 두 턴 이상 대화가 이어지면 일단 성공입니다. 직전 세션은 `hermes --continue`로 불러와 확인합니다.

뭔가 이상하면 `hermes doctor`를 먼저 실행하세요. 무엇이 빠졌는지와 고치는 법을 알려 줍니다.

```bash
hermes doctor
hermes config check
```

| 증상 | 원인 | 해결 |
|---|---|---|
| `API key not set` | 제공사 미설정 | `hermes model` |
| 빈 응답·오류 | 모델·인증 불일치 | `hermes model` 다시 실행 |

기본 대화가 안 되는 상태에서 메신저나 cron을 얹지 마세요. 깨끗한 대화 하나가 먼저입니다.

## 4. 첫 예약 작업 만들기

예약 작업은 게이트웨이 프로세스가 실행해 줍니다. 사용자 서비스로 등록하거나 포그라운드로 띄워야 합니다.

```bash
hermes gateway install   # 사용자 서비스로 등록
hermes gateway start     # 시작
hermes gateway status    # 실행 상태 확인
```

대화 중에 `/cron` 명령으로 만들 수도 있고, CLI에서 직접 만들 수도 있습니다. 평일 아침 9시에 할 일 파일을 읽고 요약을 남기는 예시입니다.

```bash
hermes cron create "0 9 * * 1-5" \
  "~/todo.md 파일을 읽고 오늘 할 일을 우선순위별로 세 줄로 요약해 줘" \
  --timezone Asia/Seoul \
  --name "morning-brief"
```

CLI에서 만든 작업의 결과는 기본적으로 `~/.hermes/cron/output/`에 저장됩니다. 메신저를 연결하면 해당 채널로 받을 수 있습니다.

```bash
hermes cron list                # 작업 목록
hermes cron run morning-brief   # 지금 바로 테스트 실행
hermes cron pause morning-brief # 일시 정지
hermes cron remove morning-brief # 삭제
hermes cron doctor              # 예약 작업 상태 점검
```

### 예약 작업을 안전하게 쓰는 팁

- **먼저 수동으로 한 번 실행**해 결과를 확인한 뒤 반복을 켜세요. `hermes cron run`은 예약 횟수를 소모하지 않고 한 번만 돌립니다.
- **위험한 명령은 기본적으로 차단**됩니다. `approvals.cron_mode`의 기본값은 `deny`라서, 예약 실행 중 삭제 같은 위험 명령을 만나면 사람 없이 진행하지 않고 다른 방법을 찾습니다. 이 기본값을 함부로 `approve`로 바꾸지 마세요.
- **결과를 받을 곳을 먼저 정하세요.** 로컬 파일로 볼지, 메신저로 받을지에 따라 전달 옵션이 달라집니다.

## 멈추고 싶을 때

`hermes pause`로 모든 예약 실행을 즉시 멈추고 `hermes resume`으로 다시 시작할 수 있습니다. 버전은 `hermes update`로 올리고, 설정이 꼬였다면 `hermes doctor` → `hermes model` → `hermes setup` 순서로 점검하세요.

## 정리

- CLI 설치는 `curl -fsSL https://hermesagent.com/install.sh | bash` 한 줄, 이후 `source ~/.bashrc`로 셸을 갱신합니다.
- `hermes setup`으로 한 번에 설정하고, 모델만 바꿀 땐 `hermes model`, 개별 값은 `hermes config set`을 씁니다.
- 뭔가 이상하면 `hermes doctor`가 첫 번째 선택입니다.
- 예약 작업은 `hermes cron create`로 만들고 `hermes cron run`으로 먼저 검증한 뒤 반복을 켜는 순서가 안전합니다.

## 다음에 읽을 거리

- [AI 에이전트에게 반복 업무 맡기기 전 체크리스트 12가지](../delegate-repetitive-work-checklist/) — 어떤 업무를 예약 작업으로 넘길지 고를 때 쓰는 목록입니다.
