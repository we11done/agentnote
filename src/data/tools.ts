export interface Tool {
  name: string;
  desc: string;
  url: string;
  // 제휴 링크로 교체하면 true로 바꾸세요. 고지 문구가 자동으로 표시됩니다.
  affiliate: boolean;
}

export const TOOLS: Tool[] = [
  {
    name: 'Hermes Agent',
    desc: 'Nous Research의 오픈소스 AI 에이전트 프레임워크. 메모리·스킬·예약 작업·메신저 연동까지.',
    url: 'https://hermesagent.com',
    affiliate: false,
  },
  {
    name: 'Claude Code',
    desc: '터미널에서 동작하는 Anthropic의 코딩 에이전트. 코딩 에이전트의 기준점.',
    url: 'https://docs.anthropic.com/en/docs/claude-code',
    affiliate: false,
  },
  {
    name: 'Codex CLI',
    desc: 'OpenAI의 오픈소스 코딩 에이전트.',
    url: 'https://github.com/openai/codex',
    affiliate: false,
  },
  {
    name: 'OpenCode',
    desc: '여러 모델 제공사를 붙여 쓸 수 있는 오픈소스 코딩 에이전트.',
    url: 'https://opencode.ai',
    affiliate: false,
  },
  {
    name: 'OpenRouter',
    desc: '여러 모델을 하나의 API 키로 쓰게 해주는 라우터. 모델 비교 테스트에 편합니다.',
    url: 'https://openrouter.ai',
    affiliate: false,
  },
];
