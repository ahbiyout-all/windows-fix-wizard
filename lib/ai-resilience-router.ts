import fs from 'fs';
import path from 'path';
import dns from 'dns';
import net from 'net';
import { GoogleGenAI } from '@google/genai';
import { tryParseAiJson, isUsableAiJsonValue } from '../src/utils/safeFetch';

function getRouterAppVersion(): string {
  try {
    const pkgPath = path.join(process.cwd(), 'package.json');
    if (fs.existsSync(pkgPath)) {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      if (typeof pkg?.version === 'string' && pkg.version.trim()) return pkg.version.trim();
    }
  } catch {}
  return '3.127.10';
}
const ROUTER_APP_VERSION = getRouterAppVersion();

export type ProviderId =
  | 'gemini'
  | 'groq'
  | 'mistral'
  | 'nvidia'
  | 'cohere'
  | 'openrouter'
  | 'cloudflare'
  | 'huggingface'
  | 'cerebras'
  | 'deepinfra'
  | 'opencode'
  | 'ovh'
  | 'pollinations'
  | 'duckai';

export const KEYLESS_PROVIDER_IDS: ProviderId[] = ['pollinations', 'ovh', 'duckai'];

export const ALL_EXTERNAL_PROVIDER_IDS: Exclude<ProviderId, 'gemini'>[] = [
  'groq',
  'mistral',
  'nvidia',
  'cohere',
  'openrouter',
  'cloudflare',
  'huggingface',
  'cerebras',
  'deepinfra',
  'opencode',
  'ovh',
  'pollinations',
  'duckai'
];

export const SYSTEM_CONFIG_KEY_FIELDS = [
  'groqApiKey',
  'mistralApiKey',
  'nvidiaApiKey',
  'cohereApiKey',
  'openrouterApiKey',
  'cloudflareAccountId',
  'cloudflareApiToken',
  'huggingfaceApiKey',
  'cerebrasApiKey',
  'deepinfraApiKey',
  'opencodeApiKey'
] as const;

export type RoutingPolicy = 'quota-split' | 'gemini-first' | 'keyless-auto';
export type WorkloadType = 'heavy-grounded' | 'fast-diagnostic' | 'classification' | 'stream';

export interface DiscoveredGeminiModel {
  id: string;
  displayName: string;
  tier: 'generation-4' | 'generation-3' | 'lite' | 'latest-alias' | 'other';
  supportsGrounding: boolean;
  enabled: boolean;
  priority: number;
  source: 'default' | 'auto-discovered';
  lastVerifiedAt?: string;
}

export interface CircuitBreakerEntry {
  modelId: string;
  provider: ProviderId | string;
  statusCode: number;
  reason: string;
  trippedAt: string;
  expiresAt: string;
  failureCount: number;
}

export interface ModelBenchmarkRecord {
  key: string;
  provider: string;
  modelId: string;
  isKeyless: boolean;
  koreanJsonScore: number;
  latencyMs: number;
  jsonPassRate: number;
  attempts: number;
  successes: number;
  consecutiveFailures: number;
  status: 'verified' | 'warning' | 'quarantined';
  lastBenchmarkedAt: string;
  lastError?: string;
}

export interface ModelRotationHistoryEntry {
  id: string;
  rotatedAt: string;
  trigger: 'schedule-6h' | 'github-actions' | 'manual' | 'failover';
  provider: string;
  fromModel: string | null;
  toModel: string;
  score: number;
  latencyMs: number;
  reason: string;
  discoveredActivated?: number;
  quarantinedCount?: number;
}

export interface CustomKeylessEndpoint {
  id: string;
  name: string;
  baseUrl: string;
  modelsUrl?: string;
  defaultModel: string;
  discoveredModels?: string[];
  enabled: boolean;
  addedAt: string;
  origin?: 'manual' | 'auto-catalog' | 'auto-web-search';
  discoverySource?: string;
  consecutiveFailures?: number;
  lastAutoPromotedAt?: string;
  lastVerifiedAt?: string;
  lastLatencyMs?: number;
  lastScore?: number;
  lastError?: string;
  cooldownUntil?: string;
}

export interface KeylessDiscoverySummary {
  lastRunAt: string | null;
  catalogCandidatesFound: number;
  webSearchCandidatesFound: number;
  securityRejectedCount: number;
  autoActivatedCount: number;
  quarantinedCount: number;
  topKeylessKey: string | null;
  sourcesChecked: string[];
  lastErrors?: string[];
}

export interface AiModelRegistry {
  version: string;
  updatedAt: string;
  lastDiscoveryAt: string | null;
  routingPolicy: RoutingPolicy;
  keylessFallbackEnabled: boolean;
  autoRotateEnabled: boolean;
  rotationIntervalHours: number;
  lastRotationAt: string | null;
  nextRotationAt: string | null;
  activePrimaryProvider: string | null;
  activePrimaryModel: string | null;
  providerOrder: ProviderId[];
  geminiModels: DiscoveredGeminiModel[];
  openrouterFreeModels: string[];
  pollinationsModels: string[];
  ovhModels?: string[];
  duckaiModels?: string[];
  deepinfraModels?: string[];
  opencodeModels?: string[];
  providerModels: Record<Exclude<ProviderId, 'gemini'>, string[]>;
  modelBenchmarks?: Record<string, ModelBenchmarkRecord>;
  rotationHistory?: ModelRotationHistoryEntry[];
  customKeylessEndpoints?: CustomKeylessEndpoint[];
  keylessDiscoverySummary?: KeylessDiscoverySummary;
  circuitBreakers: Record<string, CircuitBreakerEntry>;
  telemetry: {
    totalRequests: number;
    geminiRequests: number;
    freeProviderRequests: number;
    keylessRequests: number;
    failoverSaves: number;
    circuitTrips404: number;
    lastProviderUsed: string | null;
    lastModelUsed: string | null;
    lastUpdatedAt: string | null;
    perProviderUsage: Record<ProviderId, number> & { custom?: number };
  };
}

export interface ProviderStrategyInfo {
  id: ProviderId | 'github-models';
  name: string;
  status: 'active' | 'keyless' | 'trial' | 'retired';
  signupRequired: 'none' | 'free-account';
  cardRequired: boolean;
  authType: 'keyless' | 'api-key' | 'account-token';
  koreanJsonRating: 'high' | 'medium' | 'experimental';
  signupUrl: string;
  recommendedPriorityRank: number;
  envVars: string[];
  freeTierLimits: string;
  strengths: string;
  privacyNote: string;
  recommendedWorkload: string;
  endpoint: string;
}

const DATA_DIR = process.env.DATA_DIR?.trim()
  ? path.resolve(process.env.DATA_DIR.trim())
  : path.join(process.cwd(), 'data');
const REGISTRY_PATH = path.join(DATA_DIR, 'ai-model-registry.json');

const PROHIBITED_GEMINI_PATTERNS = [
  'gemini-1.0',
  'gemini-1.5',
  'gemini-pro-vision',
  'gemini-2.0',
  'aqa',
  'embedding',
  'imagen',
  'veo',
  'lyria',
  'tts',
  'transcribe',
  'live',
  'nano-banana',
  '-image'
];

export const DEFAULT_GEMINI_MODELS: DiscoveredGeminiModel[] = [
  {
    id: 'gemini-4-hydrogen',
    displayName: 'Gemini 4 Hydrogen (Flash Default)',
    tier: 'generation-4',
    supportsGrounding: true,
    enabled: true,
    priority: 1,
    source: 'default'
  },
  {
    id: 'gemini-3.1-flash-lite',
    displayName: 'Gemini 3.1 Flash Lite (High Quota / Fast)',
    tier: 'lite',
    supportsGrounding: true,
    enabled: true,
    priority: 2,
    source: 'default'
  },
  {
    id: 'gemini-3.8-flash',
    displayName: 'Gemini 3.8 Flash',
    tier: 'generation-3',
    supportsGrounding: true,
    enabled: true,
    priority: 3,
    source: 'default'
  },
  {
    id: 'gemini-flash-latest',
    displayName: 'Gemini Flash Latest (Rolling Alias)',
    tier: 'latest-alias',
    supportsGrounding: true,
    enabled: true,
    priority: 4,
    source: 'default'
  }
];

export const DEFAULT_AI_MODEL_REGISTRY: AiModelRegistry = {
  version: ROUTER_APP_VERSION,
  updatedAt: new Date().toISOString(),
  lastDiscoveryAt: null,
  routingPolicy: 'quota-split',
  keylessFallbackEnabled: true,
  autoRotateEnabled: true,
  rotationIntervalHours: 6,
  lastRotationAt: null,
  nextRotationAt: null,
  activePrimaryProvider: 'gemini',
  activePrimaryModel: 'gemini-4-hydrogen',
  providerOrder: [
    'gemini',
    'groq',
    'mistral',
    'nvidia',
    'cohere',
    'openrouter',
    'cloudflare',
    'huggingface',
    'opencode',
    'cerebras',
    'deepinfra',
    'pollinations',
    'ovh',
    'duckai'
  ],
  geminiModels: DEFAULT_GEMINI_MODELS,
  openrouterFreeModels: [
    'google/gemma-4-31b-it:free',
    'deepseek/deepseek-chat-v3-0324:free',
    'meta-llama/llama-3.3-70b-instruct:free',
    'qwen/qwen-2.5-72b-instruct:free'
  ],
  pollinationsModels: [
    'gpt-oss'
  ],
  ovhModels: [
    'qwen3.6-35b-a3b',
    'Qwen3.5-9B',
    'Qwen3.8-27B',
    'Mistral-Small-3.2-24B-Instruct-2506',
    'gemma-4-26b-a4b',
    'Meta-Llama-3_3-70B-Instruct'
  ],
  duckaiModels: [
    'meta-llama/Llama-3.3-70B-Instruct-Turbo',
    'mistralai/Mistral-Small-24B-Instruct-2501',
    'claude-3-haiku-20240307',
    'o3-mini'
  ],
  deepinfraModels: [
    'meta-llama/Llama-3.3-70B-Instruct',
    'google/gemma-3-27b-it',
    'Qwen/Qwen2.5-72B-Instruct',
    'deepseek-ai/DeepSeek-V3'
  ],
  opencodeModels: [
    'deepseek-v4.1-flash-free',
    'mimo-v2.6-flash-free',
    'big-pickle',
    'nemotron-3.5-lightning-free',
    'flint-v1.1-free',
    'hy4-flash-free',
    'iceman-free'
  ],
  providerModels: {
    groq: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'qwen/qwen3-32b'],
    mistral: ['mistral-small-latest', 'open-mistral-nemo'],
    nvidia: [
      'google/gemma-4-31b-it',
      'meta/llama-3.3-70b-instruct',
      'mistralai/mistral-large-4-1t-a52b',
      'google/gemma-3-12b-it'
    ],
    cohere: ['command-a-03-2025', 'command-r-plus-08-2024', 'command-r-08-2024'],
    openrouter: [
      'google/gemma-4-31b-it:free',
      'deepseek/deepseek-chat-v3-0324:free',
      'meta-llama/llama-3.3-70b-instruct:free',
      'qwen/qwen-2.5-72b-instruct:free'
    ],
    cloudflare: ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/google/gemma-3-12b-it'],
    huggingface: [
      'Qwen/Qwen3.8-27B',
      'meta-llama/Llama-3.1-8B-Instruct',
      'google/gemma-4-31B-it',
      'deepseek-ai/DeepSeek-V4.1-Flash'
    ],
    cerebras: ['gpt-oss-120b', 'qwen-3-32b'],
    deepinfra: [
      'meta-llama/Llama-3.3-70B-Instruct',
      'google/gemma-3-27b-it',
      'Qwen/Qwen2.5-72B-Instruct',
      'deepseek-ai/DeepSeek-V3'
    ],
    opencode: [
      'deepseek-v4.1-flash-free',
      'mimo-v2.6-flash-free',
      'big-pickle',
      'nemotron-3.5-lightning-free',
      'flint-v1.1-free',
      'hy4-flash-free',
      'iceman-free'
    ],
    ovh: [
      'qwen3.6-35b-a3b',
      'Qwen3.5-9B',
      'Qwen3.8-27B',
      'Mistral-Small-3.2-24B-Instruct-2506',
      'gemma-4-26b-a4b',
      'Meta-Llama-3_3-70B-Instruct'
    ],
    pollinations: ['gpt-oss', 'mistral'],
    duckai: [
      'meta-llama/Llama-3.3-70B-Instruct-Turbo',
      'mistralai/Mistral-Small-24B-Instruct-2501',
      'claude-3-haiku-20240307',
      'o3-mini'
    ]
  },
  modelBenchmarks: {},
  rotationHistory: [],
  customKeylessEndpoints: [],
  keylessDiscoverySummary: {
    lastRunAt: null,
    catalogCandidatesFound: 0,
    webSearchCandidatesFound: 0,
    securityRejectedCount: 0,
    autoActivatedCount: 0,
    quarantinedCount: 0,
    topKeylessKey: null,
    sourcesChecked: []
  },
  circuitBreakers: {},
  telemetry: {
    totalRequests: 0,
    geminiRequests: 0,
    freeProviderRequests: 0,
    keylessRequests: 0,
    failoverSaves: 0,
    circuitTrips404: 0,
    lastProviderUsed: null,
    lastModelUsed: null,
    lastUpdatedAt: null,
    perProviderUsage: {
      gemini: 0,
      groq: 0,
      mistral: 0,
      nvidia: 0,
      cohere: 0,
      openrouter: 0,
      cloudflare: 0,
      huggingface: 0,
      cerebras: 0,
      deepinfra: 0,
      opencode: 0,
      ovh: 0,
      pollinations: 0,
      duckai: 0,
      custom: 0
    }
  }
};

export const PROVIDER_STRATEGY_CATALOG: ProviderStrategyInfo[] = [
  {
    id: 'pollinations',
    name: 'Pollinations.ai Text API (무가입 · 무키)',
    status: 'keyless',
    signupRequired: 'none',
    cardRequired: false,
    authType: 'keyless',
    koreanJsonRating: 'medium',
    signupUrl: 'https://text.pollinations.ai',
    recommendedPriorityRank: 1,
    envVars: [],
    freeTierLimits: '회원가입 불필요 · 공용 IP 간격 제한(45초/1회) · 일부 모델 장애 시 자동 서킷 격리',
    strengths: 'OpenAI 호환 규격으로 키 없이 호출 가능하며 장애/400 감지 시 Kilo·OVH·기타 키리스 풀로 즉시 우회',
    privacyNote: '전송 전 내부 키·세션 토큰 자동 마스킹 및 private:true 적용 · 실행 순서는 최후 폴백 전용',
    recommendedWorkload: '초기 키 미설정 상태 및 등록된 모든 API 키 소진(429/404) 시 최후 폴백',
    endpoint: 'https://text.pollinations.ai/openai'
  },
  {
    id: 'ovh',
    name: 'OVHcloud AI Endpoints (무가입 익명 티어)',
    status: 'keyless',
    signupRequired: 'none',
    cardRequired: false,
    authType: 'keyless',
    koreanJsonRating: 'medium',
    signupUrl: 'https://endpoints.ai.cloud.ovh.net',
    recommendedPriorityRank: 2,
    envVars: [],
    freeTierLimits: '회원가입·키 불필요 (익명 IP당 ~1~2 RPM 엄격 제한 · 33개 모델 공개)',
    strengths: '유럽 GDPR 준수 공용 추론 엔드포인트 · Llama 3.3 70B · Qwen3.8 · Mistral Small 3.2',
    privacyNote: 'IP당 분당 호출 상한이 낮아 Pollinations와 함께 다중 키리스 안전망으로 동작',
    recommendedWorkload: '무가입 키리스 자동 순환 및 백업 추론(프롬프트 자동 마스킹)',
    endpoint: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions'
  },
  {
    id: 'duckai',
    name: 'Duck.ai Anonymous Chat (무가입 · 무키)',
    status: 'keyless',
    signupRequired: 'none',
    cardRequired: false,
    authType: 'keyless',
    koreanJsonRating: 'medium',
    signupUrl: 'https://duck.ai',
    recommendedPriorityRank: 3,
    envVars: [],
    freeTierLimits: '회원가입·키 불필요 (세션 토큰 자동 발급 · 일일 익명 제한 적용)',
    strengths: 'GPT-4o-mini · Llama 3.3 70B Turbo · Mistral Small 24B · Claude 3 Haiku 무키 지원',
    privacyNote: '공용 IP 418/429 캡차 응답 감지 시 즉시 서킷 브레이커 격리 후 타 키리스 풀로 우회',
    recommendedWorkload: '6시간 벤치마크 검증 통과 시 키리스 순환 풀 백업',
    endpoint: 'https://duckduckgo.com/duckchat/v1/chat'
  },
  {
    id: 'gemini',
    name: 'Google Gemini (AI Studio 무료 티어)',
    status: 'active',
    signupRequired: 'free-account',
    cardRequired: false,
    authType: 'api-key',
    koreanJsonRating: 'high',
    signupUrl: 'https://aistudio.google.com/apikey',
    recommendedPriorityRank: 3,
    envVars: ['GEMINI_API_KEY', 'GOOGLE_API_KEY'],
    freeTierLimits: '카드 불필요 · 프로젝트별 동적 무료 RPM/RPD (Flash · Lite 무료 제공)',
    strengths: 'Google Search 그라운딩, 네이티브 JSON 스키마, 최상위 한국어 Windows 용어 정확도',
    privacyNote: 'AI Studio 무료 티어 프롬프트는 Google 제품 개선 정책이 적용될 수 있음',
    recommendedWorkload: '실시간 웹 검색 그라운딩, 신규 오류 수집(GitOps), 정밀 진단 1순위',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta'
  },
  {
    id: 'groq',
    name: 'Groq LPU Inference (무료 티어 · 카드 불필요)',
    status: 'active',
    signupRequired: 'free-account',
    cardRequired: false,
    authType: 'api-key',
    koreanJsonRating: 'high',
    signupUrl: 'https://console.groq.com/keys',
    recommendedPriorityRank: 4,
    envVars: ['GROQ_API_KEY'],
    freeTierLimits: '카드 불필요 · ~30 RPM · 1,000~14,400 RPD (모델별) · 6K~8K TPM',
    strengths: 'Llama 3.3 70B 및 Qwen3 32B 1초 미만 초고속 추론, 상시 무료 티어 유지',
    privacyNote: '4K 토큰 이하 단문 프롬프트 및 JSON 응답에서 최고 속도',
    recommendedWorkload: '초고속 단문 Q&A, 이슈 카테고리 재분류, Gemini 429 1순위 우회',
    endpoint: 'https://api.groq.com/openai/v1/chat/completions'
  },
  {
    id: 'mistral',
    name: 'Mistral AI (La Plateforme Free Mode · 카드 불필요)',
    status: 'active',
    signupRequired: 'free-account',
    cardRequired: false,
    authType: 'api-key',
    koreanJsonRating: 'high',
    signupUrl: 'https://console.mistral.ai/api-keys',
    recommendedPriorityRank: 5,
    envVars: ['MISTRAL_API_KEY'],
    freeTierLimits: '카드 불필요 (Free Mode 활성화) · 조직별 동적 RPS/TPM 상한',
    strengths: '안정적인 JSON 구조 출력(mistral-small-latest), 유럽 GDPR 기반 백업 풀',
    privacyNote: 'Mistral Studio Limits 화면에서 실시간 Free Mode 한도 확인 가능',
    recommendedWorkload: 'JSON 무결성 검증, 다국어 번역 보강, Groq/Gemini 병목 시 백업',
    endpoint: 'https://api.mistral.ai/v1/chat/completions'
  },
  {
    id: 'nvidia',
    name: 'NVIDIA NIM (Build 무료 크레딧 · 카드 불필요)',
    status: 'active',
    signupRequired: 'free-account',
    cardRequired: false,
    authType: 'api-key',
    koreanJsonRating: 'high',
    signupUrl: 'https://build.nvidia.com/explore/discover',
    recommendedPriorityRank: 6,
    envVars: ['NVIDIA_API_KEY'],
    freeTierLimits: '카드 불필요 · 가입 즉시 무료 API 크레딧(1,000~5,000 Credits) · OpenAI 호환',
    strengths: 'Gemma 4 31B, Llama 3.3 70B, Mistral Large 4, DeepSeek 등 대형 무료 카탈로그(33종+)',
    privacyNote: '키는 nvapi- 접두사 형식이며 서버 전용 환경변수·설정에만 보관',
    recommendedWorkload: '대형 오픈모델 한국어 Windows 오류 JSON 수집 및 장문 진단 백업',
    endpoint: 'https://integrate.api.nvidia.com/v1/chat/completions'
  },
  {
    id: 'cohere',
    name: 'Cohere Command API v2 (Trial 무료 티어 · 카드 불필요)',
    status: 'trial',
    signupRequired: 'free-account',
    cardRequired: false,
    authType: 'api-key',
    koreanJsonRating: 'high',
    signupUrl: 'https://dashboard.cohere.com/api-keys',
    recommendedPriorityRank: 7,
    envVars: ['COHERE_API_KEY'],
    freeTierLimits: '카드 불필요 · 20 RPM · 월 1,000건(Trial Key · 비상업 평가용)',
    strengths: 'command-a-03-2025 및 command-r-plus 기반 한국어 문맥·기술 문서 요약 최상급',
    privacyNote: '월 1,000건 상한 및 Retry-After 429 제한 준수(비상업 평가 용도)',
    recommendedWorkload: '한국어 Windows 오류 요약, 해결 단계 구조화 및 정확도 보강 폴백',
    endpoint: 'https://api.cohere.com/v2/chat'
  },
  {
    id: 'openrouter',
    name: 'OpenRouter (:free 동적 무료 풀 · 카드 불필요)',
    status: 'active',
    signupRequired: 'free-account',
    cardRequired: false,
    authType: 'api-key',
    koreanJsonRating: 'high',
    signupUrl: 'https://openrouter.ai/keys',
    recommendedPriorityRank: 8,
    envVars: ['OPENROUTER_API_KEY'],
    freeTierLimits: '카드 불필요 · 20 RPM · 일 50회 ($10 충전 이력 시 일 1,000회 영구 상향)',
    strengths: '단일 키로 Gemma 4 31B, DeepSeek V3, Llama 3.3, Qwen 등 :free 모델 자동 순환',
    privacyNote: '무료 모델 슬러그가 수시 변경되므로 실시간 카탈로그 탐색과 연계해 사용',
    recommendedWorkload: '동적 무료 오픈소스 모델 풀백 및 배치 요약 보조',
    endpoint: 'https://openrouter.ai/api/v1/chat/completions'
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare Workers AI (일일 무료 Neurons · 카드 불필요)',
    status: 'active',
    signupRequired: 'free-account',
    cardRequired: false,
    authType: 'account-token',
    koreanJsonRating: 'medium',
    signupUrl: 'https://dash.cloudflare.com/?to=/:account/ai/workers-ai',
    recommendedPriorityRank: 9,
    envVars: ['CLOUDFLARE_ACCOUNT_ID', 'CLOUDFLARE_API_TOKEN'],
    freeTierLimits: '카드 불필요 · 매일 00:00 UTC 10,000 Neurons 무료 리셋',
    strengths: 'Google/Groq 장애와 완전히 독립된 일일 리셋형 무료 할당량 풀',
    privacyNote: 'Account ID와 Workers AI Read/Run Token 두 값이 모두 필요함',
    recommendedWorkload: '일일 리셋 할당량을 활용한 야간 요약 및 태그 정규화',
    endpoint: 'https://api.cloudflare.com/client/v4/accounts/{accountId}/ai/run/{model}'
  },
  {
    id: 'huggingface',
    name: 'Hugging Face Inference Router (월 무료 소액 크레딧 · 카드 불필요)',
    status: 'trial',
    signupRequired: 'free-account',
    cardRequired: false,
    authType: 'api-key',
    koreanJsonRating: 'medium',
    signupUrl: 'https://huggingface.co/settings/tokens',
    recommendedPriorityRank: 10,
    envVars: ['HF_TOKEN'],
    freeTierLimits: '카드 불필요 · 무료 계정 월 소액 크레딧(~$0.10/월, 소진 시 HTTP 402 반환)',
    strengths: 'router.huggingface.co/v1 단일 엔드포인트로 Qwen3.8 · Gemma 4 · Llama 3.1 라우팅(160종+)',
    privacyNote: '무료 월간 크레딧 소진 시 HTTP 402(Payment Required)가 발생하며 다음 달 리셋',
    recommendedWorkload: '보조 오픈소스 모델 테스트 및 여유 크레딧 소진 전 단문 폴백',
    endpoint: 'https://router.huggingface.co/v1/chat/completions'
  },
  {
    id: 'opencode',
    name: 'OpenCode Zen Free Gateway (무료 계정 키 · $0 실시간 모델 풀)',
    status: 'active',
    signupRequired: 'free-account',
    cardRequired: false,
    authType: 'api-key',
    koreanJsonRating: 'high',
    signupUrl: 'https://opencode.ai/auth',
    recommendedPriorityRank: 11,
    envVars: ['OPENCODE_API_KEY'],
    freeTierLimits: '카드 불필요 · $0 무료 모델(DeepSeek V4.1 Flash · MiMo-V2.6 · Big Pickle 등) 제공 · 익명 공용 IP 호출은 FreeUsageLimitError(429) 제한으로 무료 계정 키 필요',
    strengths: 'OpenCode 앱의 최신 무료/스텔스 모델(big-pickle · deepseek-v4.1-flash-free · mimo-v2.6-flash-free · flint-v1.1-free)을 6시간마다 자동 동기화',
    privacyNote: 'opencode.ai/zen/v1/models 카탈로그는 무키 동기화되며 추론에는 OPENCODE_API_KEY가 필요합니다 (flint·nemotron-lightning은 Kilo 무키 풀로도 즉시 동작)',
    recommendedWorkload: '최신 무료 코딩/추론 오픈모델(DeepSeek V4.1 · Big Pickle · MiMo V2.6) 자동 순환 및 백업',
    endpoint: 'https://opencode.ai/zen/v1/chat/completions'
  },
  {
    id: 'cerebras',
    name: 'Cerebras Inference (프로모션 크레딧 · 카드 필요)',
    status: 'trial',
    signupRequired: 'free-account',
    cardRequired: true,
    authType: 'api-key',
    koreanJsonRating: 'medium',
    signupUrl: 'https://cloud.cerebras.ai/',
    recommendedPriorityRank: 12,
    envVars: ['CEREBRAS_API_KEY'],
    freeTierLimits: '결제 카드 등록 필요 · 30일 $5 프로모션 크레딧 · ~5 RPM / 30K TPM',
    strengths: '웨이퍼 스케일 칩 기반 Qwen 3 및 GPT-OSS 120B 초고속 추론',
    privacyNote: '2026년 영구 무료 티어 종료로 카드 인증 크레딧 보유 시에만 보조 폴백 활용',
    recommendedWorkload: '프로모션 크레딧 보유 시 초고속 대용량 텍스트 처리 버스트',
    endpoint: 'https://api.cerebras.ai/v1/chat/completions'
  },
  {
    id: 'deepinfra',
    name: 'DeepInfra OpenAI Inference (실시간 카탈로그 동기화)',
    status: 'trial',
    signupRequired: 'free-account',
    cardRequired: false,
    authType: 'api-key',
    koreanJsonRating: 'high',
    signupUrl: 'https://deepinfra.com/dash/api_keys',
    recommendedPriorityRank: 13,
    envVars: ['DEEPINFRA_API_KEY'],
    freeTierLimits: '공개 모델 카탈로그 무키 조회 · 추론은 신규 가입 프로모션 크레딧 또는 키 필요',
    strengths: 'Llama 3.3 70B · DeepSeek V3 · Qwen2.5 72B 초고속 OpenAI 호환 엔드포인트',
    privacyNote: 'DeepInfra 모델 카탈로그를 6시간마다 자동 수집하며 DEEPINFRA_API_KEY 설정 시 즉시 라우팅 투입',
    recommendedWorkload: '오픈웨이트 대형 모델 실시간 카탈로그 추적 및 크레딧 보유 시 고속 백업',
    endpoint: 'https://api.deepinfra.com/v1/openai/chat/completions'
  },
  {
    id: 'github-models',
    name: 'GitHub Models Inference API (2026 서비스 종료)',
    status: 'retired',
    signupRequired: 'free-account',
    cardRequired: false,
    authType: 'api-key',
    koreanJsonRating: 'experimental',
    signupUrl: 'https://github.com/marketplace/models',
    recommendedPriorityRank: 99,
    envVars: [],
    freeTierLimits: '2026년 종료됨 (구 https://models.github.ai/inference 엔드포인트 폐기)',
    strengths: '과거 GitHub PAT 기반 프로토타이핑 카탈로그',
    privacyNote: '실행 시 확정 404/타임아웃 지연을 유발하므로 라우터에서 완전 제외',
    recommendedWorkload: '사용 중단 — Pollinations · OVH · Duck.ai · Groq · NVIDIA NIM 등으로 대체',
    endpoint: 'https://models.github.ai/inference (Retired)'
  }
];

let pollinationsCooldownUntil = 0;
let pollinationsCooldownMessage = '';
let ovhCooldownUntil = 0;
let ovhCooldownMessage = '';
let duckaiCooldownUntil = 0;
let duckaiCooldownMessage = '';
let huggingface402Until = 0;
let lastOnDemandKeylessRecoveryAt = 0;

function isPrivateIpv4Octets(a: number, b: number, c: number, d: number): boolean {
  if ([a, b, c, d].some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 127) return true; // 127.0.0.0/8 Loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 Link-local / Cloud Metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 0 && c === 0) return true; // 192.0.0.0/24
  if (a === 192 && b === 0 && c === 2) return true; // 192.0.2.0/24 TEST-NET-1
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15
  if (a === 198 && b === 51 && c === 100) return true; // 198.51.100.0/24 TEST-NET-2
  if (a === 203 && b === 0 && c === 113) return true; // 203.0.113.0/24 TEST-NET-3
  if (a >= 224) return true; // Multicast & Reserved (224.0.0.0/4+)
  return false;
}

function parseIpv6ToWords(rawIpv6: string): number[] | null {
  let cleanStr = rawIpv6.trim().toLowerCase().replace(/^\[|\]$/g, '');
  const zoneIdx = cleanStr.indexOf('%');
  if (zoneIdx !== -1) cleanStr = cleanStr.slice(0, zoneIdx);
  if (!cleanStr) return null;

  if (cleanStr.includes('.')) {
    const idx = cleanStr.lastIndexOf(':');
    if (idx === -1) return null;
    const tail = cleanStr.slice(idx + 1);
    const octs = tail.split('.').map(Number);
    if (octs.length !== 4 || octs.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
    const wA = ((octs[0] << 8) | octs[1]).toString(16);
    const wB = ((octs[2] << 8) | octs[3]).toString(16);
    cleanStr = `${cleanStr.slice(0, idx)}:${wA}:${wB}`;
  }

  const dblParts = cleanStr.split('::');
  if (dblParts.length > 2) return null;
  const left = dblParts[0] ? dblParts[0].split(':').filter(Boolean) : [];
  const right = dblParts.length === 2 && dblParts[1] ? dblParts[1].split(':').filter(Boolean) : [];
  if (dblParts.length === 1 && left.length !== 8) return null;
  if (dblParts.length === 2 && left.length + right.length >= 8) return null;

  const missing = dblParts.length === 2 ? 8 - (left.length + right.length) : 0;
  const allHex = [...left, ...Array(missing).fill('0'), ...right];
  if (allHex.length !== 8) return null;
  const words: number[] = [];
  for (const h of allHex) {
    if (!/^[0-9a-f]{1,4}$/.test(h)) return null;
    words.push(parseInt(h, 16));
  }
  return words;
}

export function isPrivateOrReservedIp(rawIp: string): boolean {
  const clean = String(rawIp || '').trim().toLowerCase().replace(/^\[|\]$/g, '').split('%')[0];
  if (!clean) return true;

  const ipType = net.isIP(clean);
  if (ipType === 4) {
    const octs = clean.split('.').map(Number);
    return isPrivateIpv4Octets(octs[0], octs[1], octs[2], octs[3]);
  }
  if (ipType === 6) {
    const w = parseIpv6ToWords(clean);
    if (!w) return true;
    const isZeroPrefix5 = w[0] === 0 && w[1] === 0 && w[2] === 0 && w[3] === 0 && w[4] === 0;
    // :: (unspecified) and ::1 (loopback)
    if (isZeroPrefix5 && w[5] === 0 && w[6] === 0 && (w[7] === 0 || w[7] === 1)) return true;
    // ::ffff:a.b.c.d / ::ffff:xxxx:xxxx (IPv4-mapped) or ::w6:w7 (IPv4-compatible)
    if (isZeroPrefix5 && (w[5] === 0xffff || w[5] === 0)) {
      return isPrivateIpv4Octets((w[6] >> 8) & 0xff, w[6] & 0xff, (w[7] >> 8) & 0xff, w[7] & 0xff);
    }
    // 64:ff9b::/96 NAT64 / 100::/64 discard
    if (w[0] === 0x0064 && w[1] === 0xff9b && w[2] === 0 && w[3] === 0) return true;
    if (w[0] === 0x0100 && w[1] === 0 && w[2] === 0 && w[3] === 0) return true;
    // fc00::/7 Unique Local IPv6
    if ((w[0] & 0xfe00) === 0xfc00) return true;
    // fe80::/10 Link-local IPv6
    if ((w[0] & 0xffc0) === 0xfe80) return true;
    // ff00::/8 Multicast
    if ((w[0] & 0xff00) === 0xff00) return true;
    return false;
  }
  return true;
}

export function isPublicHostnameLiteral(rawHost: string): boolean {
  const host = String(rawHost || '').trim().toLowerCase().replace(/^\[|\]$/g, '').replace(/\.+$/, '');
  if (!host || host.length > 255) return false;
  if (
    host === 'localhost' ||
    host === 'ip6-localhost' ||
    host === 'ip6-loopback' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.localhost') ||
    host.endsWith('.arpa')
  ) {
    return false;
  }
  if (net.isIP(host) !== 0) {
    return !isPrivateOrReservedIp(host);
  }
  // Reject integer / hex / octal shorthand numeric IPv4 literals (e.g. 2130706433, 0x7f.1, 0177.0.0.1)
  if (/^(?:0x[0-9a-f]+|0[0-7]+|\d+)$/i.test(host)) return false;
  if (/^(?:0x[0-9a-f]+|0[0-7]+|\d+)(?:\.(?:0x[0-9a-f]+|0[0-7]+|\d+)){1,3}$/i.test(host)) {
    const parts = host.split('.');
    if (parts.length !== 4 || parts.some((p) => /^0x/i.test(p) || (p.length > 1 && p.startsWith('0')) || Number(p) > 255)) {
      return false;
    }
  }
  return true;
}

export async function assertPublicHostnameResolves(hostOrUrl: string): Promise<boolean> {
  let host = String(hostOrUrl || '').trim();
  if (!host) return false;
  if (/^https?:\/\//i.test(host)) {
    try {
      host = new URL(host).hostname;
    } catch {
      return false;
    }
  } else if (host.includes('/') || host.includes(':')) {
    try {
      const parsed = new URL(`http://${host}`);
      host = parsed.hostname;
    } catch {
      host = host.replace(/^\[|\]$/g, '').split(':')[0];
    }
  }
  host = host.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.+$/, '');
  if (!isPublicHostnameLiteral(host)) return false;
  if (net.isIP(host) !== 0) {
    return !isPrivateOrReservedIp(host);
  }
  try {
    const records = await Promise.race([
      dns.promises.lookup(host, { all: true, verbatim: true }),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('DNS lookup timeout')), 4000))
    ]);
    if (!Array.isArray(records) || records.length === 0) return false;
    for (const rec of records) {
      if (!rec?.address || isPrivateOrReservedIp(rec.address)) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

export function isSafePublicHttpsUrl(rawUrl: unknown): boolean {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 512) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    return isPublicHostnameLiteral(parsed.hostname);
  } catch {
    return false;
  }
}

function readSystemConfigForRouter(): Record<string, any> {
  try {
    const sysPath = path.join(DATA_DIR, 'system_config.json');
    if (fs.existsSync(sysPath)) {
      const parsed = JSON.parse(fs.readFileSync(sysPath, 'utf8'));
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (_) {}
  return {};
}

export function resolveProviderCredentials(
  provider: Exclude<ProviderId, 'gemini'>,
  override?: { customKey?: string; cloudflareAccountId?: string }
): { key: string; cloudflareAccountId?: string } {
  const sysCfg = readSystemConfigForRouter();
  const custom = (override?.customKey || '').trim();
  const validCustom = custom && !custom.includes('••••') && !custom.includes('PLACEHOLDER') ? custom : '';

  switch (provider) {
    case 'groq':
      return { key: (validCustom || process.env.GROQ_API_KEY || String(sysCfg.groqApiKey || '')).trim() };
    case 'mistral':
      return { key: (validCustom || process.env.MISTRAL_API_KEY || String(sysCfg.mistralApiKey || '')).trim() };
    case 'nvidia':
      return { key: (validCustom || process.env.NVIDIA_API_KEY || String(sysCfg.nvidiaApiKey || '')).trim() };
    case 'cohere':
      return { key: (validCustom || process.env.COHERE_API_KEY || String(sysCfg.cohereApiKey || '')).trim() };
    case 'openrouter':
      return { key: (validCustom || process.env.OPENROUTER_API_KEY || String(sysCfg.openrouterApiKey || '')).trim() };
    case 'huggingface':
      return { key: (validCustom || process.env.HF_TOKEN || process.env.HUGGINGFACE_API_KEY || String(sysCfg.huggingfaceApiKey || '')).trim() };
    case 'cerebras':
      return { key: (validCustom || process.env.CEREBRAS_API_KEY || String(sysCfg.cerebrasApiKey || '')).trim() };
    case 'deepinfra':
      return { key: (validCustom || process.env.DEEPINFRA_API_KEY || String(sysCfg.deepinfraApiKey || '')).trim() };
    case 'opencode':
      return { key: (validCustom || process.env.OPENCODE_API_KEY || String(sysCfg.opencodeApiKey || '')).trim() };
    case 'cloudflare': {
      const overrideAcc = (override?.cloudflareAccountId || '').trim();
      const cleanAcc = overrideAcc && !overrideAcc.includes('••••') ? overrideAcc : '';
      return {
        key: (validCustom || process.env.CLOUDFLARE_API_TOKEN || String(sysCfg.cloudflareApiToken || '')).trim(),
        cloudflareAccountId: (cleanAcc || process.env.CLOUDFLARE_ACCOUNT_ID || String(sysCfg.cloudflareAccountId || '')).trim()
      };
    }
    case 'ovh':
    case 'pollinations':
    case 'duckai':
    default:
      return { key: '' };
  }
}

export function isGeminiAuthKey(key: string): boolean {
  return typeof key === 'string' && key.trim().startsWith('AQ.');
}

export function isValidGeminiKeyFormat(key: string): boolean {
  if (!key || typeof key !== 'string') return false;
  const clean = key.trim();
  if (clean.length < 30) return false;
  const hasValidPrefix = clean.startsWith('AIza') || clean.startsWith('AQ.');
  if (!hasValidPrefix) return false;
  if (!/^[A-Za-z0-9\-_.]+$/.test(clean)) return false;
  const upper = clean.toUpperCase();
  const lower = clean.toLowerCase();
  if (
    upper === 'MY_GEMINI_API_KEY' ||
    upper === 'YOUR_GEMINI_API_KEY' ||
    upper === 'CUSTOM_API_KEY' ||
    upper === 'GEMINI_API_KEY' ||
    upper === 'GOOGLE_API_KEY' ||
    upper === 'API_KEY' ||
    upper === 'MY_PROJECT_40329' ||
    upper === 'AI_STUDIO_DEFAULT' ||
    upper === 'SET_ME_IN_SECRETS' ||
    lower === 'undefined' ||
    lower === 'null' ||
    lower.includes('placeholder') ||
    lower.includes('your_api_key') ||
    lower.includes('my_project') ||
    lower.includes('custom_api') ||
    lower.includes('gemini_api') ||
    lower.includes('google_api') ||
    lower.includes('project_40329') ||
    lower.includes('ai_studio') ||
    lower.includes('dummy') ||
    lower.includes('fake') ||
    lower.includes('secret')
  ) {
    return false;
  }
  return true;
}

export function sanitizePromptForKeylessEndpoint(promptText: string): string {
  const input = String(promptText || '');
  return input
    .replace(/\bAIza[0-9A-Za-z\-_]{20,}\b/g, '[REDACTED_GEMINI_KEY]')
    .replace(/\bAQ\.[0-9A-Za-z\-_.]{20,}\b/g, '[REDACTED_GEMINI_KEY]')
    .replace(/\bgsk_[0-9A-Za-z_]{16,}\b/g, '[REDACTED_GROQ_KEY]')
    .replace(/\bnvapi-[0-9A-Za-z\-_]{20,}\b/g, '[REDACTED_NVIDIA_KEY]')
    .replace(/\bhf_[0-9A-Za-z]{20,}\b/g, '[REDACTED_HF_TOKEN]')
    .replace(/\bsk-or-[0-9A-Za-z\-_]{16,}\b/g, '[REDACTED_OPENROUTER_KEY]')
    .replace(/\bsk-[0-9A-Za-z\-_]{20,}\b/g, '[REDACTED_API_KEY]')
    .replace(/\bghp_[0-9A-Za-z]{20,}\b/g, '[REDACTED_GITHUB_TOKEN]')
    .replace(/\bgithub_pat_[0-9A-Za-z_]{20,}\b/g, '[REDACTED_GITHUB_PAT]')
    .replace(/\bxox[bpa]-[0-9A-Za-z\-]{16,}\b/g, '[REDACTED_SLACK_TOKEN]')
    .replace(/\bAKIA[0-9A-Z]{16}\b/g, '[REDACTED_AWS_KEY]')
    .replace(/\badm_sess_[0-9A-Za-z_]{12,}\b/g, '[REDACTED_ADMIN_SESSION]')
    .replace(/\bpasskey:[^\s"'`]+/gi, 'passkey:[REDACTED_PASSKEY]')
    .replace(/([?&](?:secret|token|key|api_key)=)[^&\s]+/gi, '$1[REDACTED_PARAM]')
    .replace(/(Authorization\s*:\s*)?Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [REDACTED_TOKEN]');
}

export function buildExternalFallbackPrompt(
  promptText: string,
  config?: { systemInstruction?: any; responseMimeType?: string }
): string {
  const parts: string[] = [];
  if (config?.systemInstruction) {
    const sysText = contentsToPromptText(config.systemInstruction).trim();
    if (sysText) {
      parts.push(`[System Instructions]\n${sysText}`);
    }
  }
  parts.push(String(promptText || ''));
  if (config?.responseMimeType === 'application/json') {
    parts.push('[Output Format Requirement]\nReturn strictly valid raw JSON matching the requested fields. Do not include markdown code fences or conversational preamble.');
  }
  return parts.join('\n\n');
}

export function stripMarkdownJsonFences(rawText: string): string {
  let cleaned = String(rawText || '').trim();
  const fencedMatch = cleaned.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fencedMatch && fencedMatch[1]) {
    cleaned = fencedMatch[1].trim();
  }
  if (cleaned.startsWith('```json')) cleaned = cleaned.replace(/^```json\s*/i, '');
  if (cleaned.startsWith('```')) cleaned = cleaned.replace(/^```\s*/, '');
  if (cleaned.endsWith('```')) cleaned = cleaned.replace(/\s*```$/, '');
  return cleaned.trim();
}

export function normalizeProviderOrder(rawOrder: unknown, routingPolicy?: RoutingPolicy): ProviderId[] {
  const validSet = new Set<ProviderId>(['gemini', ...ALL_EXTERNAL_PROVIDER_IDS]);
  const defaultOrder = DEFAULT_AI_MODEL_REGISTRY.providerOrder;
  const incoming: ProviderId[] = Array.isArray(rawOrder)
    ? Array.from(new Set(rawOrder.filter((p: any): p is ProviderId => validSet.has(p))))
    : [...defaultOrder];

  const missing = defaultOrder.filter((p) => !incoming.includes(p));
  const combined = [...incoming, ...missing];

  if (routingPolicy === 'keyless-auto') {
    const keylessInOrder = combined.filter((p) => KEYLESS_PROVIDER_IDS.includes(p));
    const keyed = combined.filter((p) => !KEYLESS_PROVIDER_IDS.includes(p));
    const finalKeyless = keylessInOrder.length > 0 ? keylessInOrder : [...KEYLESS_PROVIDER_IDS];
    return [...finalKeyless, ...keyed];
  }

  const keyed = combined.filter((p) => !KEYLESS_PROVIDER_IDS.includes(p));
  const keylessInOrder = combined.filter((p) => KEYLESS_PROVIDER_IDS.includes(p));
  const finalKeyless = keylessInOrder.length > 0 ? keylessInOrder : [...KEYLESS_PROVIDER_IDS];

  return [...keyed, ...finalKeyless];
}

export function loadAiModelRegistry(): AiModelRegistry {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(REGISTRY_PATH)) {
      const raw = fs.readFileSync(REGISTRY_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      const policy: RoutingPolicy =
        parsed?.routingPolicy === 'gemini-first' || parsed?.routingPolicy === 'keyless-auto'
          ? parsed.routingPolicy
          : 'quota-split';
      const normalizedOrder = normalizeProviderOrder(parsed?.providerOrder, policy);

      const mergedProviderModels: Record<Exclude<ProviderId, 'gemini'>, string[]> = {
        ...DEFAULT_AI_MODEL_REGISTRY.providerModels
      };
      if (parsed?.providerModels && typeof parsed.providerModels === 'object') {
        for (const pid of ALL_EXTERNAL_PROVIDER_IDS) {
          const list = parsed.providerModels[pid];
          if (Array.isArray(list) && list.length > 0) {
            mergedProviderModels[pid] = list.filter(
              (m: any): m is string => typeof m === 'string' && m.trim().length > 0 && !isNonChatCatalogModel(m)
            );
          }
        }
      }

      const safeCustomEndpoints: CustomKeylessEndpoint[] = Array.isArray(parsed?.customKeylessEndpoints)
        ? parsed.customKeylessEndpoints
            .filter(
              (ep: any): ep is CustomKeylessEndpoint =>
                Boolean(ep && typeof ep === 'object' && typeof ep.id === 'string' && typeof ep.baseUrl === 'string' && isSafePublicHttpsUrl(ep.baseUrl))
            )
            .map((ep: any) => ({
              ...ep,
              origin: ep.origin === 'auto-catalog' || ep.origin === 'auto-web-search' ? ep.origin : 'manual',
              consecutiveFailures: Number(ep.consecutiveFailures || 0),
              cooldownUntil: typeof ep.cooldownUntil === 'string' ? ep.cooldownUntil : undefined
            }))
        : [];

      const merged: AiModelRegistry = {
        ...DEFAULT_AI_MODEL_REGISTRY,
        ...parsed,
        version: ROUTER_APP_VERSION,
        routingPolicy: policy,
        keylessFallbackEnabled: typeof parsed?.keylessFallbackEnabled === 'boolean'
          ? parsed.keylessFallbackEnabled
          : true,
        autoRotateEnabled: typeof parsed?.autoRotateEnabled === 'boolean'
          ? parsed.autoRotateEnabled
          : true,
        rotationIntervalHours: Number(parsed?.rotationIntervalHours) >= 1 && Number(parsed?.rotationIntervalHours) <= 24
          ? Number(parsed.rotationIntervalHours)
          : 6,
        lastRotationAt: typeof parsed?.lastRotationAt === 'string' ? parsed.lastRotationAt : null,
        nextRotationAt: typeof parsed?.nextRotationAt === 'string' ? parsed.nextRotationAt : null,
        activePrimaryProvider: typeof parsed?.activePrimaryProvider === 'string' ? parsed.activePrimaryProvider : null,
        activePrimaryModel: typeof parsed?.activePrimaryModel === 'string' ? parsed.activePrimaryModel : null,
        geminiModels: Array.isArray(parsed?.geminiModels) && parsed.geminiModels.length > 0
          ? parsed.geminiModels.filter((m: any): m is DiscoveredGeminiModel => Boolean(m && typeof m === 'object' && typeof m.id === 'string' && !isProhibitedGeminiModel(m.id)))
          : DEFAULT_GEMINI_MODELS,
        providerOrder: normalizedOrder,
        openrouterFreeModels: Array.isArray(parsed?.openrouterFreeModels) && parsed.openrouterFreeModels.length > 0
          ? parsed.openrouterFreeModels.filter((id: any): id is string => typeof id === 'string' && id.trim().length > 0 && !id.includes('gemini-2.0') && !isNonChatCatalogModel(id))
          : DEFAULT_AI_MODEL_REGISTRY.openrouterFreeModels,
        pollinationsModels: Array.isArray(parsed?.pollinationsModels) && parsed.pollinationsModels.length > 0
          ? parsed.pollinationsModels.filter((m: any): m is string => typeof m === 'string' && m.trim().length > 0)
          : DEFAULT_AI_MODEL_REGISTRY.pollinationsModels,
        ovhModels: Array.isArray(parsed?.ovhModels) && parsed.ovhModels.length > 0
          ? parsed.ovhModels.filter((m: any): m is string => typeof m === 'string' && m.trim().length > 0 && !isNonChatCatalogModel(m))
          : DEFAULT_AI_MODEL_REGISTRY.ovhModels,
        duckaiModels: Array.isArray(parsed?.duckaiModels) && parsed.duckaiModels.length > 0
          ? parsed.duckaiModels.filter((m: any): m is string => typeof m === 'string' && m.trim().length > 0)
          : DEFAULT_AI_MODEL_REGISTRY.duckaiModels,
        deepinfraModels: Array.isArray(parsed?.deepinfraModels) && parsed.deepinfraModels.length > 0
          ? parsed.deepinfraModels.filter((m: any): m is string => typeof m === 'string' && m.trim().length > 0)
          : DEFAULT_AI_MODEL_REGISTRY.deepinfraModels,
        opencodeModels: Array.isArray(parsed?.opencodeModels) && parsed.opencodeModels.length > 0
          ? parsed.opencodeModels.filter((m: any): m is string => typeof m === 'string' && m.trim().length > 0 && !isNonChatCatalogModel(m))
          : DEFAULT_AI_MODEL_REGISTRY.opencodeModels,
        providerModels: mergedProviderModels,
        modelBenchmarks: parsed?.modelBenchmarks && typeof parsed.modelBenchmarks === 'object' ? parsed.modelBenchmarks : {},
        rotationHistory: Array.isArray(parsed?.rotationHistory) ? parsed.rotationHistory.slice(0, 25) : [],
        customKeylessEndpoints: safeCustomEndpoints,
        keylessDiscoverySummary: parsed?.keylessDiscoverySummary && typeof parsed.keylessDiscoverySummary === 'object'
          ? { ...DEFAULT_AI_MODEL_REGISTRY.keylessDiscoverySummary!, ...parsed.keylessDiscoverySummary }
          : { ...DEFAULT_AI_MODEL_REGISTRY.keylessDiscoverySummary! },
        circuitBreakers: parsed?.circuitBreakers || {},
        telemetry: {
          ...DEFAULT_AI_MODEL_REGISTRY.telemetry,
          ...(parsed?.telemetry || {}),
          keylessRequests: Number(parsed?.telemetry?.keylessRequests || 0),
          perProviderUsage: {
            ...DEFAULT_AI_MODEL_REGISTRY.telemetry.perProviderUsage,
            ...(parsed?.telemetry?.perProviderUsage || {})
          }
        }
      };
      if (merged.geminiModels.length === 0) {
        merged.geminiModels = DEFAULT_GEMINI_MODELS;
      }
      return merged;
    }
  } catch (err: any) {
    console.warn('[AI Registry] Failed to read registry, using defaults:', err?.message || err);
  }
  saveAiModelRegistry(DEFAULT_AI_MODEL_REGISTRY, { skipTelemetryMerge: true });
  return JSON.parse(JSON.stringify(DEFAULT_AI_MODEL_REGISTRY));
}

export function mergeTelemetryFromDisk(registry: AiModelRegistry): void {
  try {
    if (!fs.existsSync(REGISTRY_PATH)) return;
    const raw = fs.readFileSync(REGISTRY_PATH, 'utf8');
    if (!raw) return;
    const parsed = JSON.parse(raw);
    const freshTelemetry = parsed?.telemetry;
    if (!freshTelemetry || typeof freshTelemetry !== 'object') return;
    const cur = registry.telemetry;
    cur.totalRequests = Math.max(cur.totalRequests || 0, Number(freshTelemetry.totalRequests) || 0);
    cur.geminiRequests = Math.max(cur.geminiRequests || 0, Number(freshTelemetry.geminiRequests) || 0);
    cur.freeProviderRequests = Math.max(cur.freeProviderRequests || 0, Number(freshTelemetry.freeProviderRequests) || 0);
    cur.keylessRequests = Math.max(cur.keylessRequests || 0, Number(freshTelemetry.keylessRequests) || 0);
    cur.failoverSaves = Math.max(cur.failoverSaves || 0, Number(freshTelemetry.failoverSaves) || 0);
    cur.circuitTrips404 = Math.max(cur.circuitTrips404 || 0, Number(freshTelemetry.circuitTrips404) || 0);
    const freshMs = freshTelemetry.lastUpdatedAt ? Date.parse(freshTelemetry.lastUpdatedAt) : 0;
    const curMs = cur.lastUpdatedAt ? Date.parse(cur.lastUpdatedAt) : 0;
    if (freshMs > curMs) {
      cur.lastUpdatedAt = freshTelemetry.lastUpdatedAt;
      cur.lastProviderUsed = freshTelemetry.lastProviderUsed;
      cur.lastModelUsed = freshTelemetry.lastModelUsed;
    }
    if (freshTelemetry.perProviderUsage && typeof freshTelemetry.perProviderUsage === 'object') {
      const curPer = cur.perProviderUsage as Record<string, number>;
      for (const [k, v] of Object.entries(freshTelemetry.perProviderUsage)) {
        curPer[k] = Math.max(curPer[k] || 0, Number(v) || 0);
      }
    }
  } catch {}
}

function mergeNewerRegistryStateFromDisk(
  registry: AiModelRegistry,
  options?: { skipCircuitMerge?: boolean }
): void {
  try {
    if (!fs.existsSync(REGISTRY_PATH)) return;
    const raw = fs.readFileSync(REGISTRY_PATH, 'utf8');
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return;

    const freshRotMs = parsed.lastRotationAt ? Date.parse(parsed.lastRotationAt) : 0;
    const curRotMs = registry.lastRotationAt ? Date.parse(registry.lastRotationAt) : 0;
    const diskHasNewerRotation = Number.isFinite(freshRotMs) && freshRotMs > (Number.isFinite(curRotMs) ? curRotMs : 0);
    if (diskHasNewerRotation) {
      registry.lastRotationAt = parsed.lastRotationAt;
      if (typeof parsed.nextRotationAt === 'string' || parsed.nextRotationAt === null) {
        registry.nextRotationAt = parsed.nextRotationAt;
      }
      if (typeof parsed.activePrimaryProvider === 'string' || parsed.activePrimaryProvider === null) {
        registry.activePrimaryProvider = parsed.activePrimaryProvider;
      }
      if (typeof parsed.activePrimaryModel === 'string' || parsed.activePrimaryModel === null) {
        registry.activePrimaryModel = parsed.activePrimaryModel;
      }
      if (Array.isArray(parsed.rotationHistory) && parsed.rotationHistory.length > 0) {
        registry.rotationHistory = parsed.rotationHistory.slice(0, 25);
      }
    }

    const freshDiscMs = parsed.lastDiscoveryAt ? Date.parse(parsed.lastDiscoveryAt) : 0;
    const curDiscMs = registry.lastDiscoveryAt ? Date.parse(registry.lastDiscoveryAt) : 0;
    const diskHasNewerDiscovery = Number.isFinite(freshDiscMs) && freshDiscMs > (Number.isFinite(curDiscMs) ? curDiscMs : 0);
    if (diskHasNewerDiscovery) {
      registry.lastDiscoveryAt = parsed.lastDiscoveryAt;
      if (parsed.keylessDiscoverySummary && typeof parsed.keylessDiscoverySummary === 'object') {
        registry.keylessDiscoverySummary = parsed.keylessDiscoverySummary;
      }
    } else if (diskHasNewerRotation && parsed.keylessDiscoverySummary && typeof parsed.keylessDiscoverySummary === 'object') {
      // Rotation updates topKeylessKey/quarantinedCount independently from discovery timestamp
      if (!registry.keylessDiscoverySummary) {
        registry.keylessDiscoverySummary = { ...DEFAULT_AI_MODEL_REGISTRY.keylessDiscoverySummary!, ...parsed.keylessDiscoverySummary };
      } else if (parsed.keylessDiscoverySummary.topKeylessKey) {
        registry.keylessDiscoverySummary.topKeylessKey = parsed.keylessDiscoverySummary.topKeylessKey;
      }
    }

    if (!options?.skipCircuitMerge && parsed.circuitBreakers && typeof parsed.circuitBreakers === 'object') {
      if (!registry.circuitBreakers || typeof registry.circuitBreakers !== 'object') {
        registry.circuitBreakers = {};
      }
      const nowMs = Date.now();
      for (const [k, diskCb] of Object.entries(parsed.circuitBreakers as Record<string, any>)) {
        if (!diskCb || typeof diskCb !== 'object') continue;
        const expMs = diskCb.expiresAt ? Date.parse(diskCb.expiresAt) : 0;
        if (!Number.isFinite(expMs) || expMs <= nowMs) continue;
        const curCb = registry.circuitBreakers[k];
        const diskTrippedMs = diskCb.trippedAt ? Date.parse(diskCb.trippedAt) : 0;
        const curTrippedMs = curCb?.trippedAt ? Date.parse(curCb.trippedAt) : 0;
        if (!curCb || (Number.isFinite(diskTrippedMs) && diskTrippedMs > (Number.isFinite(curTrippedMs) ? curTrippedMs : 0))) {
          registry.circuitBreakers[k] = diskCb;
        }
      }
    }

    if (parsed.modelBenchmarks && typeof parsed.modelBenchmarks === 'object') {
      if (!registry.modelBenchmarks || typeof registry.modelBenchmarks !== 'object') {
        registry.modelBenchmarks = {};
      }
      for (const [k, diskBench] of Object.entries(parsed.modelBenchmarks as Record<string, any>)) {
        if (!diskBench || typeof diskBench !== 'object') continue;
        const curBench = registry.modelBenchmarks[k];
        const diskMs = diskBench.lastBenchmarkedAt ? Date.parse(diskBench.lastBenchmarkedAt) : 0;
        const curMs = curBench?.lastBenchmarkedAt ? Date.parse(curBench.lastBenchmarkedAt) : 0;
        if (!curBench || (Number.isFinite(diskMs) && diskMs > (Number.isFinite(curMs) ? curMs : 0))) {
          registry.modelBenchmarks[k] = diskBench;
        }
      }
    }
  } catch {}
}

export function saveAiModelRegistry(
  registry: AiModelRegistry,
  options?: { skipTelemetryMerge?: boolean; skipRotationMerge?: boolean; skipCircuitMerge?: boolean }
): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!options?.skipTelemetryMerge) {
      mergeTelemetryFromDisk(registry);
    }
    if (!options?.skipRotationMerge) {
      mergeNewerRegistryStateFromDisk(registry, { skipCircuitMerge: options?.skipCircuitMerge });
    }
    pruneExpiredCircuitBreakers(registry);
    if (registry.keylessDiscoverySummary) {
      const activeCircuitCount = Object.keys(registry.circuitBreakers || {}).length;
      const quarantinedBenchCount = Object.values(registry.modelBenchmarks || {}).filter((b) => b?.status === 'quarantined').length;
      registry.keylessDiscoverySummary.quarantinedCount = Math.max(activeCircuitCount, quarantinedBenchCount);
    }
    registry.version = ROUTER_APP_VERSION;
    registry.updatedAt = new Date().toISOString();
    const serialized = JSON.stringify(registry, null, 2) + '\n';
    const tmpPath = `${REGISTRY_PATH}.tmp.${process.pid}.${Date.now()}`;
    try {
      fs.writeFileSync(tmpPath, serialized, 'utf8');
      fs.renameSync(tmpPath, REGISTRY_PATH);
    } catch {
      try {
        if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
      } catch {}
      fs.writeFileSync(REGISTRY_PATH, serialized, 'utf8');
    }
  } catch (err: any) {
    console.warn('[AI Registry] Failed to save registry:', err?.message || err);
  }
}

export function isProhibitedGeminiModel(modelId: string): boolean {
  const lower = (modelId || '').toLowerCase();
  return PROHIBITED_GEMINI_PATTERNS.some((p) => lower.includes(p));
}

function isNonChatCatalogModel(modelId: string): boolean {
  const lower = (modelId || '').toLowerCase();
  const banned = [
    'embed',
    'bge-',
    'e5-',
    'gte-',
    'minilm',
    'nomic-',
    'mxbai-',
    'paraphrase-',
    'snowflake-arctic-embed',
    'rerank',
    'reward',
    'parse',
    'ocr',
    'guard',
    'shield',
    'safety',
    'whisper',
    'tts',
    'audio',
    'speech',
    'transcribe',
    'stable-diffusion',
    'flux',
    'cosmos',
    'trellis',
    'nvclip',
    'deplot',
    'paligemma',
    'vila',
    'video',
    'detector',
    'pii',
    'gliner',
    'starcoder',
    'glimmer',
    '-vl-',
    '-vl:',
    'qwen3-vl',
    'super-vl',
    'summarise',
    'summarize',
    'toolcall',
    'lyria'
  ];
  return banned.some((kw) => lower.includes(kw));
}

function rankModelsByPreferredKeywords(
  slugs: string[],
  preferred: string[],
  maxCount: number,
  prefixOrExact = false
): string[] {
  return slugs
    .map((id, idx) => {
      const lower = id.toLowerCase();
      const prefIdx = preferred.findIndex((kw) =>
        prefixOrExact ? (lower === kw || lower.startsWith(`${kw}-`)) : lower.includes(kw)
      );
      return { id, idx, score: prefIdx >= 0 ? prefIdx : 999 };
    })
    .sort((a, b) => (a.score !== b.score ? a.score - b.score : a.idx - b.idx))
    .slice(0, maxCount)
    .map((entry) => entry.id);
}

export function pruneExpiredCircuitBreakers(registry: AiModelRegistry): boolean {
  const now = Date.now();
  let changed = false;
  for (const [id, entry] of Object.entries(registry.circuitBreakers || {})) {
    const exp = new Date(entry.expiresAt).getTime();
    if (!exp || exp <= now) {
      delete registry.circuitBreakers[id];
      changed = true;
    }
  }
  return changed;
}

export function isCircuitOpen(registry: AiModelRegistry, modelId: string): boolean {
  const entry = registry.circuitBreakers?.[modelId];
  if (!entry) return false;
  const exp = new Date(entry.expiresAt).getTime();
  if (!exp || exp <= Date.now()) {
    delete registry.circuitBreakers[modelId];
    return false;
  }
  return true;
}

export function isProviderModelCircuitOpen(
  registry: AiModelRegistry,
  provider: ProviderId,
  modelId: string
): boolean {
  const candidates = [`${provider}:${modelId}`, modelId];
  if (provider === 'huggingface') {
    candidates.push(`hf:${modelId}`);
  }
  return candidates.some((key) => isCircuitOpen(registry, key));
}

export function tripCircuitBreaker(
  registry: AiModelRegistry,
  modelId: string,
  provider: ProviderId,
  statusCode: number,
  reason: string,
  ttlHours = 24
): void {
  const existing = registry.circuitBreakers[modelId];
  const now = Date.now();
  registry.circuitBreakers[modelId] = {
    modelId,
    provider,
    statusCode,
    reason: reason.substring(0, 220),
    trippedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + ttlHours * 3600 * 1000).toISOString(),
    failureCount: (existing?.failureCount || 0) + 1
  };
  registry.telemetry.circuitTrips404 = (registry.telemetry.circuitTrips404 || 0) + 1;
  saveAiModelRegistry(registry);
}

export type ErrorClassification =
  | 'MODEL_NOT_FOUND_404'
  | 'QUOTA_EXHAUSTED_429'
  | 'INVALID_KEY'
  | 'TRANSIENT_ERROR';

export function classifyAiError(err: any): { type: ErrorClassification; message: string; statusCode: number } {
  const raw = typeof err === 'string'
    ? err
    : (err?.message || (typeof err === 'object' ? JSON.stringify(err) : String(err || '')));
  const lower = raw.toLowerCase();
  const statusCode = Number(err?.status || err?.code || (lower.includes('404') ? 404 : lower.includes('429') ? 429 : lower.includes('401') ? 401 : lower.includes('403') ? 403 : 500));

  if (
    statusCode === 404 ||
    lower.includes('not_found') ||
    lower.includes('is not found for api version') ||
    lower.includes('model_not_found') ||
    lower.includes('not supported for generatecontent') ||
    lower.includes('does not exist or you do not have access')
  ) {
    return { type: 'MODEL_NOT_FOUND_404', message: raw, statusCode: 404 };
  }

  if (
    lower.includes('api key not valid') ||
    lower.includes('api_key_invalid') ||
    lower.includes('invalid api key') ||
    lower.includes('api key expired') ||
    (lower.includes('invalid_argument') && lower.includes('api key')) ||
    lower.includes('permission_denied') ||
    statusCode === 401 ||
    statusCode === 403
  ) {
    return {
      type: 'INVALID_KEY',
      message: raw,
      statusCode: statusCode === 400 ? 400 : statusCode === 401 ? 401 : 403
    };
  }

  if (
    statusCode === 429 ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate limit') ||
    lower.includes('too many requests')
  ) {
    return { type: 'QUOTA_EXHAUSTED_429', message: raw, statusCode: 429 };
  }

  return { type: 'TRANSIENT_ERROR', message: raw, statusCode };
}

function scoreDiscoveredGeminiModel(id: string): { priority: number; tier: DiscoveredGeminiModel['tier'] } {
  const lower = id.toLowerCase();
  if (lower === 'gemini-4-hydrogen') return { priority: 1, tier: 'generation-4' };
  if (lower.startsWith('gemini-4') && lower.includes('hydrogen')) return { priority: 2, tier: 'generation-4' };
  if (lower.includes('4') && lower.includes('flash')) return { priority: 3, tier: 'generation-4' };
  if (lower === 'gemini-3.1-flash-lite') return { priority: 4, tier: 'lite' };
  if (lower === 'gemini-3.8-flash') return { priority: 5, tier: 'generation-3' };
  if (lower === 'gemini-flash-latest') return { priority: 6, tier: 'latest-alias' };
  if (lower.includes('flash-lite')) return { priority: 7, tier: 'lite' };
  if (lower.includes('flash')) return { priority: 8, tier: 'generation-3' };
  if (lower === 'gemini-4-argon') return { priority: 9, tier: 'generation-4' };
  if (lower.includes('pro')) return { priority: 12, tier: 'other' };
  return { priority: 20, tier: 'other' };
}

export interface KeylessDiscoveryCandidate {
  name: string;
  baseUrl: string;
  modelsUrl?: string;
  defaultModel: string;
  candidateModels?: string[];
  origin: 'auto-catalog' | 'auto-web-search';
  discoverySource: string;
}

const KEYED_OR_RETIRED_ENDPOINT_HOSTS = new Set<string>([
  'api.openai.com',
  'api.anthropic.com',
  'api.groq.com',
  'api.mistral.ai',
  'integrate.api.nvidia.com',
  'api.cohere.com',
  'openrouter.ai',
  'api.cloudflare.com',
  'router.huggingface.co',
  'api-inference.huggingface.co',
  'api.cerebras.ai',
  'api.deepinfra.com',
  'models.github.ai',
  'generativelanguage.googleapis.com',
  'api.together.xyz',
  'api.fireworks.ai',
  'api.deepseek.com',
  'api.perplexity.ai',
  'api.x.ai'
]);

const MAX_AUTO_KEYLESS_ENDPOINTS = 12;

function normalizeKeylessBaseUrl(rawUrl: string): string {
  return String(rawUrl || '')
    .trim()
    .replace(/\/chat\/completions\/?$/i, '')
    .replace(/\/+$/, '');
}

function isAllowedAutoKeylessCandidateUrl(rawUrl: unknown): boolean {
  if (!isSafePublicHttpsUrl(rawUrl)) return false;
  try {
    const parsed = new URL(String(rawUrl).trim());
    const host = parsed.hostname.toLowerCase();
    if (KEYED_OR_RETIRED_ENDPOINT_HOSTS.has(host)) return false;
    return true;
  } catch {
    return false;
  }
}

function extractFreeChatModelsFromOpenAiCatalog(
  payload: any,
  preferredKeywords: string[],
  maxCount = 8,
  onlyFreeSuffix = false
): string[] {
  const list: any[] = Array.isArray(payload?.data)
    ? payload.data
    : (Array.isArray(payload) ? payload : []);
  const slugs = list
    .map((item) => {
      if (typeof item === 'string') return item.trim();
      if (!item || typeof item !== 'object') return '';
      if (item.paid_only === true || item.community === true || item.usage_based_only === true) return '';
      if (String(item.tier || '').toLowerCase() === 'pro') return '';
      const cat = String(item.category || item.model_type || item.type || 'chat').toLowerCase();
      if (cat && !cat.includes('text') && !cat.includes('chat') && !cat.includes('completion')) return '';
      const id = String(item.id || item.name || '').trim();
      if (!id || id.startsWith('~') || id.startsWith('scaledown/')) return '';
      const hasZeroPricing =
        item.pricing &&
        item.pricing.prompt !== undefined &&
        item.pricing.completion !== undefined &&
        Number(item.pricing.prompt) === 0 &&
        Number(item.pricing.completion) === 0;
      if (
        onlyFreeSuffix &&
        id !== 'kilo-auto/free' &&
        id !== 'openrouter/free' &&
        !id.endsWith(':free') &&
        !id.endsWith('-free') &&
        !hasZeroPricing
      ) {
        return '';
      }
      return id;
    })
    .filter((id) => Boolean(id) && id.length <= 100 && !isNonChatCatalogModel(id));

  const unique = Array.from(new Set(slugs));
  if (unique.length === 0) return [];
  return rankModelsByPreferredKeywords(unique, preferredKeywords, maxCount);
}

const BUILTIN_KEYLESS_HOSTS = [
  'text.pollinations.ai',
  'oai.endpoints.kepler.ai.cloud.ovh.net',
  'duckduckgo.com',
  'duck.ai'
];

async function discoverKeylessCandidatesFromPublicDirectories(): Promise<{
  candidates: KeylessDiscoveryCandidate[];
  sourcesChecked: string[];
  securityRejectedCount: number;
  errors: string[];
}> {
  const candidates: KeylessDiscoveryCandidate[] = [];
  const sourcesChecked: string[] = [];
  const errors: string[] = [];
  let securityRejectedCount = 0;

  // 1) Multi-gateway known keyless OpenAI-compatible feeds (GET catalog only)
  const seedSpecs: Array<{
    name: string;
    baseUrl: string;
    modelsUrl: string;
    defaultModel: string;
    source: string;
    preferred: string[];
    onlyFreeSuffix?: boolean;
  }> = [
    {
      name: 'Kilo Free Gateway',
      baseUrl: 'https://api.kilo.ai/api/gateway',
      modelsUrl: 'https://api.kilo.ai/api/gateway/models',
      defaultModel: 'upstage/solar-mini-4-5-free',
      source: 'catalog:kilo-gateway',
      preferred: [
        'upstage/solar-mini-4-5-free',
        'kilo-auto/free',
        'recursive/flint-v1.1:free',
        'openrouter/free',
        'nvidia/nemotron-3.5-lightning:free',
        'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
        'nvidia/nemotron-3-ultra-550b-a55b:free',
        'free'
      ],
      onlyFreeSuffix: true
    }
  ];

  const seedCandidates: KeylessDiscoveryCandidate[] = [];
  const dirCandidates: KeylessDiscoveryCandidate[] = [];

  await Promise.all([
    ...seedSpecs.map(async (spec) => {
      sourcesChecked.push(spec.source);
      try {
        if (!isSafePublicHttpsUrl(spec.modelsUrl) || !(await assertPublicHostnameResolves(spec.modelsUrl))) {
          securityRejectedCount++;
          return;
        }
        const resp = await fetch(spec.modelsUrl, {
          redirect: 'manual',
          signal: AbortSignal.timeout(7000),
          headers: { 'User-Agent': 'WindowsFixWizard-ModelSync/3.127.10' }
        });
        if (resp.status >= 300 && resp.status < 400) {
          securityRejectedCount++;
          return;
        }
        if (resp.url && !isSafePublicHttpsUrl(resp.url)) {
          securityRejectedCount++;
          return;
        }
        if (resp.ok) {
          const json: any = await resp.json().catch(() => null);
          const ranked = extractFreeChatModelsFromOpenAiCatalog(json, spec.preferred, 8, Boolean(spec.onlyFreeSuffix));
          seedCandidates.push({
            name: spec.name,
            baseUrl: spec.baseUrl,
            modelsUrl: spec.modelsUrl,
            defaultModel: ranked[0] || spec.defaultModel,
            candidateModels: ranked.length > 0 ? ranked : [spec.defaultModel],
            origin: 'auto-catalog',
            discoverySource: spec.source
          });
        }
      } catch (err: any) {
        errors.push(`${spec.source}: ${err?.message || err}`);
      }
    }),
    // 2) Open-source community keyless/free-LLM JSON directories
    (async () => {
      const feedUrls = [
        { id: 'dir:mnfst-awesome-free-llm', url: 'https://raw.githubusercontent.com/mnfst/awesome-free-llm-apis/main/data.json' },
        { id: 'dir:clawlabs-free-ai-models', url: 'https://raw.githubusercontent.com/ClawLabsAI/free-ai-models/main/data/models.json' }
      ];
      for (const feed of feedUrls) {
        sourcesChecked.push(feed.id);
        try {
          const resp = await fetch(feed.url, {
            redirect: 'manual',
            signal: AbortSignal.timeout(7000),
            headers: { 'User-Agent': 'WindowsFixWizard-ModelSync/3.127.10' }
          });
          if (!resp.ok) continue;
          const json: any = await resp.json().catch(() => null);
          const entries: any[] = Array.isArray(json)
            ? json
            : (Array.isArray(json?.providers) ? json.providers : (Array.isArray(json?.apis) ? json.apis : []));
          for (const entry of entries.slice(0, 40)) {
            if (!entry || typeof entry !== 'object') continue;
            const rawUrl = String(entry.baseUrl || entry.base_url || entry.endpoint || entry.api_url || entry.url || '').trim();
            const descText = String(entry.description || '').toLowerCase();
            const authFlag = String(entry.auth || entry.authType || entry.signup || '').toLowerCase();
            const requiresVerificationOrKey =
              entry.requires_api_key === true ||
              entry.apiKeyRequired === true ||
              authFlag.includes('key') ||
              authFlag.includes('signup') ||
              /payment card|phone verification|identity verification|registered users/i.test(descText);
            const explicitlyKeyless =
              entry.requires_api_key === false ||
              entry.apiKeyRequired === false ||
              authFlag === 'none' ||
              authFlag === 'keyless' ||
              authFlag === 'anonymous' ||
              /no api key required|no key and no account|free anonymous tier|no signup/i.test(descText);
            if (!rawUrl || requiresVerificationOrKey || !explicitlyKeyless) continue;
            const normUrl = normalizeKeylessBaseUrl(rawUrl);
            try {
              const host = new URL(normUrl).hostname.toLowerCase();
              if (BUILTIN_KEYLESS_HOSTS.some((bh) => host === bh || host.endsWith(`.${bh}`))) continue;
            } catch {
              continue;
            }
            if (!isAllowedAutoKeylessCandidateUrl(normUrl)) {
              if (/^https?:\/\//i.test(rawUrl)) securityRejectedCount++;
              continue;
            }
            const rawModelList: string[] = Array.isArray(entry.models)
              ? entry.models
                  .map((m: any) => (typeof m === 'string' ? m.trim() : String(m?.id || m?.name || '').trim()))
                  .filter((m: string) => Boolean(m) && !m.startsWith('+') && !m.startsWith('~') && !m.startsWith('scaledown/') && !isNonChatCatalogModel(m))
              : [];
            const defaultModel = String(entry.defaultModel || entry.model || rawModelList[0] || '').trim();
            if (!defaultModel || defaultModel.startsWith('~') || defaultModel.startsWith('scaledown/') || isNonChatCatalogModel(defaultModel)) continue;
            dirCandidates.push({
              name: String(entry.name || new URL(normUrl).hostname).slice(0, 60),
              baseUrl: normUrl,
              modelsUrl: entry.modelsUrl && isSafePublicHttpsUrl(entry.modelsUrl) ? String(entry.modelsUrl) : undefined,
              defaultModel,
              candidateModels: rawModelList.length > 0 ? rawModelList.slice(0, 6) : [defaultModel],
              origin: 'auto-catalog',
              discoverySource: feed.id
            });
          }
        } catch (err: any) {
          errors.push(`${feed.id}: ${err?.message || err}`);
        }
      }
    })()
  ]);

  candidates.push(...seedCandidates, ...dirCandidates);
  return { candidates, sourcesChecked, securityRejectedCount, errors };
}

async function discoverKeylessCandidatesViaWebSearch(
  geminiKey: string,
  registry: AiModelRegistry
): Promise<{
  candidates: KeylessDiscoveryCandidate[];
  securityRejectedCount: number;
  error?: string;
}> {
  if (!geminiKey || !isValidGeminiKeyFormat(geminiKey)) {
    return { candidates: [], securityRejectedCount: 0 };
  }
  let securityRejectedCount = 0;
  try {
    const ai = new GoogleGenAI({
      apiKey: geminiKey,
      httpOptions: { timeout: 15000, headers: { 'User-Agent': 'aistudio-build' } }
    });
    const groundingModel =
      registry.geminiModels.find((m) => m.enabled && m.supportsGrounding && !isCircuitOpen(registry, m.id))?.id ||
      'gemini-4-hydrogen';

    const prompt = `Search the live web for currently active, public, completely FREE OpenAI-compatible text/chat LLM API endpoints in 2025-2026 that require NO signup and NO API key (anonymous access) at /v1/chat/completions.
Exclude endpoints requiring API keys or signup (exclude openai.com, anthropic.com, groq.com, mistral.ai, openrouter.ai, deepinfra.com, models.github.ai, nvidia.com, cloudflare.com, huggingface.co, cerebras.ai).
Return ONLY a raw JSON array of up to 5 verified public candidates using this exact schema:
[
  {
    "name": "Short Provider Name",
    "baseUrl": "https://example.com/v1",
    "modelsUrl": "https://example.com/v1/models",
    "defaultModel": "valid-chat-model-id"
  }
]
If none can be reliably verified, return [].`;

    const response = await ai.models.generateContent({
      model: groundingModel,
      contents: prompt,
      config: { tools: [{ googleSearch: {} }] }
    });
    const raw = stripMarkdownJsonFences(response?.text || '[]');
    const startIdx = raw.indexOf('[');
    const endIdx = raw.lastIndexOf(']');
    if (startIdx === -1 || endIdx <= startIdx) {
      return { candidates: [], securityRejectedCount: 0 };
    }
    const parsed = JSON.parse(raw.slice(startIdx, endIdx + 1));
    if (!Array.isArray(parsed)) return { candidates: [], securityRejectedCount: 0 };

    const candidates: KeylessDiscoveryCandidate[] = [];
    for (const item of parsed.slice(0, 6)) {
      if (!item || typeof item !== 'object') continue;
      const baseUrl = normalizeKeylessBaseUrl(String(item.baseUrl || ''));
      const modelsUrl = typeof item.modelsUrl === 'string' ? item.modelsUrl.trim() : undefined;
      const defaultModel = String(item.defaultModel || '').trim().slice(0, 120);
      const name = String(item.name || '').trim().slice(0, 60);
      if (!name || !defaultModel || isNonChatCatalogModel(defaultModel)) continue;
      if (!isAllowedAutoKeylessCandidateUrl(baseUrl)) {
        securityRejectedCount++;
        continue;
      }
      if (modelsUrl && !isAllowedAutoKeylessCandidateUrl(modelsUrl)) {
        securityRejectedCount++;
        continue;
      }
      candidates.push({
        name,
        baseUrl,
        modelsUrl,
        defaultModel,
        candidateModels: [defaultModel],
        origin: 'auto-web-search',
        discoverySource: `web-search:${groundingModel}`
      });
    }
    return { candidates, securityRejectedCount };
  } catch (err: any) {
    return { candidates: [], securityRejectedCount, error: `Web search keyless discovery: ${err?.message || err}` };
  }
}

async function verifyAndAutoActivateKeylessCandidates(
  registry: AiModelRegistry,
  candidates: KeylessDiscoveryCandidate[]
): Promise<{
  autoActivatedCount: number;
  probedCount: number;
  rejectedCount: number;
  securityRejectedCount: number;
}> {
  if (!Array.isArray(registry.customKeylessEndpoints)) {
    registry.customKeylessEndpoints = [];
  }
  const nowIso = new Date().toISOString();
  let autoActivatedCount = 0;
  let probedCount = 0;
  let rejectedCount = 0;
  let securityRejectedCount = 0;

  // Deduplicate candidates by normalized baseUrl
  const uniqueMap = new Map<string, KeylessDiscoveryCandidate>();
  for (const cand of candidates) {
    const norm = normalizeKeylessBaseUrl(cand.baseUrl);
    if (!norm || !isAllowedAutoKeylessCandidateUrl(norm)) {
      rejectedCount++;
      securityRejectedCount++;
      continue;
    }
    if (!uniqueMap.has(norm)) {
      uniqueMap.set(norm, { ...cand, baseUrl: norm });
    }
  }

  for (const cand of Array.from(uniqueMap.values()).slice(0, 8)) {
    const existing = registry.customKeylessEndpoints.find(
      (ep) => normalizeKeylessBaseUrl(ep.baseUrl) === cand.baseUrl
    );
    // Respect manual opt-out or already freshly verified (< 3h ago) active entries
    if (existing && existing.origin === 'manual') {
      if (cand.candidateModels && cand.candidateModels.length > 0) {
        existing.discoveredModels = Array.from(new Set([...(existing.discoveredModels || []), ...cand.candidateModels])).slice(0, 10);
      }
      continue;
    }
    const existingHealthyAndFresh =
      existing &&
      existing.enabled &&
      (existing.consecutiveFailures || 0) < 3 &&
      !(existing.cooldownUntil && Date.parse(existing.cooldownUntil) > Date.now()) &&
      existing.lastVerifiedAt &&
      Number.isFinite(Date.now() - new Date(existing.lastVerifiedAt).getTime()) &&
      Date.now() - new Date(existing.lastVerifiedAt).getTime() < 3 * 3600 * 1000 &&
      (existing.lastScore || 0) >= 55 &&
      !isCircuitOpen(registry, `custom:${existing.id}:${existing.defaultModel}`);

    if (existingHealthyAndFresh && existing) {
      if (cand.candidateModels && cand.candidateModels.length > 0) {
        existing.discoveredModels = Array.from(new Set([...cand.candidateModels, ...(existing.discoveredModels || [])])).slice(0, 10);
      }
      continue;
    }

    // Try up to 4 healthy model candidates from this endpoint with security + Korean JSON check
    const rawCandidateList = Array.from(
      new Set([...(cand.candidateModels || []), cand.defaultModel].filter((m) => m && !m.startsWith('~') && !m.startsWith('scaledown/') && !isNonChatCatalogModel(m)))
    );
    const modelsToTry = rawCandidateList
      .filter((m) => !existing || !isCircuitOpen(registry, `custom:${existing.id}:${m}`))
      .slice(0, 4);

    let activatedThisEndpoint = false;
    let sawOnlyRateLimit = false;
    let sawNonRateLimit = false;
    let sawSecurityBlock = false;
    for (const candidateModel of modelsToTry) {
      probedCount++;
      const tempEp: CustomKeylessEndpoint = {
        id: existing?.id || `ckep-auto-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        name: cand.name,
        baseUrl: cand.baseUrl,
        modelsUrl: cand.modelsUrl || existing?.modelsUrl,
        defaultModel: candidateModel,
        discoveredModels: rawCandidateList.slice(0, 10),
        enabled: true,
        addedAt: existing?.addedAt || nowIso,
        origin: cand.origin,
        discoverySource: cand.discoverySource
      };

      const probe = await probeCustomKeylessEndpoint(tempEp, KOREAN_JSON_BENCHMARK_PROMPT, 2000);
      if (probe.isValid && probe.text) {
        const evalRes = scoreKoreanJsonBenchmark(probe.text, probe.latencyMs);
        if (evalRes.jsonValid && evalRes.score >= 55) {
          const finalEp: CustomKeylessEndpoint = {
            ...tempEp,
            defaultModel: candidateModel,
            discoveredModels: Array.from(new Set([candidateModel, ...rawCandidateList])).slice(0, 10),
            enabled: true,
            consecutiveFailures: 0,
            cooldownUntil: undefined,
            lastVerifiedAt: nowIso,
            lastLatencyMs: probe.latencyMs,
            lastScore: evalRes.score,
            lastAutoPromotedAt: nowIso,
            lastError: undefined
          };
          if (existing) {
            Object.assign(existing, finalEp);
          } else {
            registry.customKeylessEndpoints.push(finalEp);
          }
          for (const cbKey of Object.keys(registry.circuitBreakers || {})) {
            if (cbKey === `custom:${finalEp.id}:${candidateModel}`) {
              delete registry.circuitBreakers[cbKey];
            }
          }
          updateBenchmarkRecord(registry, {
            key: `custom:${finalEp.id}:${candidateModel}`,
            provider: `custom:${finalEp.id}`,
            modelId: candidateModel,
            isKeyless: true,
            success: true,
            rawText: probe.text,
            latencyMs: probe.latencyMs
          });
          autoActivatedCount++;
          activatedThisEndpoint = true;
          break;
        }
        sawNonRateLimit = true;
      } else {
        if (probe.reason && /리다이렉트|안전하지 않은|HTML\/챌린지/i.test(probe.reason)) {
          sawSecurityBlock = true;
        }
        if (probe.httpStatus === 429) {
          sawOnlyRateLimit = true;
          if (existing) {
            tripCircuitBreaker(registry, `custom:${existing.id}:${candidateModel}`, `custom:${existing.id}` as any, 429, `${cand.name} HTTP 429 일시 제한`, 0.25);
          }
        } else {
          sawNonRateLimit = true;
          if (existing && (probe.httpStatus === 400 || probe.httpStatus === 401 || probe.httpStatus === 403 || probe.httpStatus === 404)) {
            tripCircuitBreaker(registry, `custom:${existing.id}:${candidateModel}`, `custom:${existing.id}` as any, probe.httpStatus, probe.reason || `HTTP ${probe.httpStatus}`, 6);
          }
          if (probe.httpStatus === 401 || probe.httpStatus === 403) {
            break;
          }
        }
      }
    }

    if (!activatedThisEndpoint) {
      rejectedCount++;
      if (sawSecurityBlock) {
        securityRejectedCount++;
      }
      if (existing) {
        if (sawOnlyRateLimit && !sawNonRateLimit) {
          existing.cooldownUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString();
          existing.lastError = '공용 익명 IP 일시 429 제한 (15분 후 자동 재시도)';
        } else {
          existing.consecutiveFailures = (existing.consecutiveFailures || 0) + 1;
          existing.lastError = '자동 검증(보안·한국어 JSON) 일시 지연';
          if (existing.consecutiveFailures >= 3) {
            existing.cooldownUntil = new Date(Date.now() + 20 * 60 * 1000).toISOString();
          }
        }
      }
    }
  }

  // Enforce cap on auto-discovered endpoints while always preserving manual entries
  const manualEps = registry.customKeylessEndpoints.filter((ep) => !ep.origin || ep.origin === 'manual');
  const autoEps = registry.customKeylessEndpoints
    .filter((ep) => ep.origin === 'auto-catalog' || ep.origin === 'auto-web-search')
    .sort((a, b) => {
      if (a.enabled !== b.enabled) return a.enabled ? -1 : 1;
      return (b.lastScore || 0) - (a.lastScore || 0);
    })
    .slice(0, MAX_AUTO_KEYLESS_ENDPOINTS);

  registry.customKeylessEndpoints = [...manualEps, ...autoEps];
  pruneOrphanCustomBenchmarks(registry);
  return { autoActivatedCount, probedCount, rejectedCount, securityRejectedCount };
}

function pruneOrphanCustomBenchmarks(registry: AiModelRegistry): number {
  const validEpIds = new Set((registry.customKeylessEndpoints || []).map((ep) => ep.id));
  let pruned = 0;
  if (registry.modelBenchmarks && typeof registry.modelBenchmarks === 'object') {
    for (const key of Object.keys(registry.modelBenchmarks)) {
      if (key.startsWith('custom:')) {
        const epId = key.split(':')[1];
        if (!epId || !validEpIds.has(epId)) {
          delete registry.modelBenchmarks[key];
          pruned++;
        }
      }
    }
  }
  return pruned;
}

export async function discoverLiveModels(options?: {
  geminiApiKey?: string;
  geminiApiKeys?: string[];
  verifyNewKeylessCandidates?: boolean;
}): Promise<{
  registry: AiModelRegistry;
  geminiDiscoveredCount: number;
  openrouterDiscoveredCount: number;
  pollinationsDiscoveredCount: number;
  ovhDiscoveredCount: number;
  duckaiDiscoveredCount: number;
  nvidiaDiscoveredCount: number;
  huggingfaceDiscoveredCount: number;
  cohereDiscoveredCount: number;
  deepinfraDiscoveredCount: number;
  opencodeDiscoveredCount: number;
  customKeylessCount: number;
  catalogCandidatesFound: number;
  webSearchCandidatesFound: number;
  autoActivatedCount: number;
  securityRejectedCount: number;
  invalidGeminiKeys: string[];
  geminiWorking: boolean;
  errors: string[];
}> {
  const registry = loadAiModelRegistry();
  pruneExpiredCircuitBreakers(registry);
  const errors: string[] = [];
  const invalidGeminiKeySet = new Set<string>();
  let geminiDiscoveredCount = 0;
  let openrouterDiscoveredCount = 0;
  let pollinationsDiscoveredCount = 0;
  let ovhDiscoveredCount = 0;
  let duckaiDiscoveredCount = 0;
  let nvidiaDiscoveredCount = 0;
  let huggingfaceDiscoveredCount = 0;
  let cohereDiscoveredCount = 0;
  let deepinfraDiscoveredCount = 0;
  let opencodeDiscoveredCount = 0;
  let customKeylessCount = 0;
  const nowIso = new Date().toISOString();

  // 1. Discover Gemini models via @google/genai ai.models.list() with automatic multi-key failover
  const candidateGeminiKeys = Array.from(
    new Set(
      [
        ...(Array.isArray(options?.geminiApiKeys) ? options!.geminiApiKeys : []),
        options?.geminiApiKey,
        process.env.GEMINI_API_KEY,
        process.env.GOOGLE_API_KEY
      ]
        .map((k) => String(k || '').trim())
        .filter((k) => isValidGeminiKeyFormat(k))
    )
  );

  let workingGeminiKey = '';
  if (candidateGeminiKeys.length > 0) {
    let lastGeminiCatalogErr: any = null;
    for (const candidateKey of candidateGeminiKeys) {
      try {
        const ai = new GoogleGenAI({
          apiKey: candidateKey,
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
        });
        const pager = await ai.models.list({ config: { pageSize: 100 } });
        const discoveredMap = new Map<string, DiscoveredGeminiModel>();

        for (const existing of registry.geminiModels) {
          if (!isProhibitedGeminiModel(existing.id)) {
            discoveredMap.set(existing.id, existing);
          }
        }

        for await (const model of pager) {
          const rawName = (model.name || '').replace(/^models\//, '').trim();
          if (!rawName || isProhibitedGeminiModel(rawName)) continue;
          const methods: string[] = Array.isArray((model as any).supportedActions)
            ? (model as any).supportedActions
            : (Array.isArray((model as any).supportedGenerationMethods) ? (model as any).supportedGenerationMethods : ['generateContent']);
          if (!methods.some((m) => String(m).toLowerCase().includes('generatecontent'))) continue;
          if (!rawName.toLowerCase().includes('gemini')) continue;

          geminiDiscoveredCount++;
          const { priority, tier } = scoreDiscoveredGeminiModel(rawName);
          const existing = discoveredMap.get(rawName);
          discoveredMap.set(rawName, {
            id: rawName,
            displayName: model.displayName || existing?.displayName || rawName,
            tier,
            supportsGrounding: !rawName.toLowerCase().includes('gemma'),
            enabled: existing ? existing.enabled : priority <= 12,
            priority: existing?.source === 'default' && existing.priority <= 10 ? existing.priority : priority,
            source: existing?.source === 'default' ? 'default' : 'auto-discovered',
            lastVerifiedAt: nowIso
          });
        }

        registry.geminiModels = Array.from(discoveredMap.values())
          .sort((a, b) => a.priority - b.priority)
          .slice(0, 18);
        workingGeminiKey = candidateKey;
        break;
      } catch (err: any) {
        lastGeminiCatalogErr = err;
        const classified = classifyAiError(err);
        if (classified.type === 'INVALID_KEY') {
          invalidGeminiKeySet.add(candidateKey);
        }
      }
    }
    if (!workingGeminiKey && lastGeminiCatalogErr) {
      const classified = classifyAiError(lastGeminiCatalogErr);
      const conciseMsg =
        classified.type === 'INVALID_KEY'
          ? 'API key not valid or unauthorized (skipping Gemini catalog until valid key provided)'
          : String(lastGeminiCatalogErr?.message || lastGeminiCatalogErr).replace(/\s+/g, ' ').slice(0, 140);
      errors.push(`Gemini catalog discovery: ${conciseMsg}`);
    }
  } else {
    errors.push('Gemini discovery skipped (no valid server AIza/AQ. key configured).');
  }

  const cohereCred = resolveProviderCredentials('cohere').key;
  const webSearchGeminiKeys = workingGeminiKey
    ? [workingGeminiKey]
    : candidateGeminiKeys.filter((k) => !invalidGeminiKeySet.has(k));

  // 2. Discover free & keyless catalogs in parallel (including expanded public directories + web search grounding)
  const [dirDiscovery, webDiscovery] = await Promise.all([
    discoverKeylessCandidatesFromPublicDirectories(),
    (async () => {
      if (webSearchGeminiKeys.length === 0) {
        return { candidates: [] as KeylessDiscoveryCandidate[], securityRejectedCount: 0 };
      }
      let lastRes: { candidates: KeylessDiscoveryCandidate[]; securityRejectedCount: number; error?: string } = {
        candidates: [],
        securityRejectedCount: 0
      };
      for (const searchKey of webSearchGeminiKeys) {
        const res = await discoverKeylessCandidatesViaWebSearch(searchKey, registry);
        lastRes = res;
        if (!res.error) return res;
        if (classifyAiError(res.error).type === 'INVALID_KEY') {
          invalidGeminiKeySet.add(searchKey);
          continue;
        }
        break;
      }
      return lastRes;
    })(),
    (async () => {
      try {
        const orResp = await fetch('https://openrouter.ai/api/v1/models', {
          signal: AbortSignal.timeout(8000),
          headers: { 'User-Agent': 'WindowsFixWizard-ModelSync/3.127.10' }
        });
        if (orResp.ok) {
          const json: any = await orResp.json();
          const items: any[] = Array.isArray(json?.data) ? json.data : [];
          const freeSlugs = items
            .map((item) => String(item?.id || '').trim())
            .filter((id) => id.endsWith(':free') && !id.startsWith('~') && !id.startsWith('scaledown/') && !id.includes('gemini-2.0') && !id.includes('gemini-1.5') && !isNonChatCatalogModel(id));
          if (freeSlugs.length > 0) {
            const preferredKeywords = ['gemma-4-26b', 'gemma-4-31b', 'gemma-4', 'deepseek', 'llama-3.3', 'mistral', 'qwen', 'gemma', 'llama-3.1'];
            const ranked = rankModelsByPreferredKeywords(freeSlugs, preferredKeywords, 12);
            registry.openrouterFreeModels = ranked;
            registry.providerModels.openrouter = ranked;
            openrouterDiscoveredCount = freeSlugs.length;
          }
        }
      } catch (err: any) {
        errors.push(`OpenRouter :free catalog sync: ${err?.message || err}`);
      }
    })(),
    (async () => {
      try {
        const pollResp = await fetch('https://text.pollinations.ai/models', {
          signal: AbortSignal.timeout(8000),
          headers: { 'User-Agent': 'WindowsFixWizard-ModelSync/3.127.10' }
        });
        if (pollResp.ok) {
          const json: any = await pollResp.json();
          const list: any[] = Array.isArray(json) ? json : (Array.isArray(json?.data) ? json.data : []);
          const collectedNames: string[] = [];
          for (const item of list) {
            if (typeof item === 'string') {
              if (item.trim()) collectedNames.push(item.trim());
              continue;
            }
            if (!item || typeof item !== 'object') continue;
            const modelType = String(item?.type || item?.output_modalities || 'text').toLowerCase();
            if (item?.type && !modelType.includes('text') && !modelType.includes('chat')) continue;
            if (Array.isArray(item?.output_modalities) && !item.output_modalities.includes('text')) continue;
            if (item?.community === true) continue;
            const baseName = String(item?.name || item?.id || '').trim();
            const entryCandidates: string[] = [];
            if (baseName) entryCandidates.push(baseName);
            if (Array.isArray(item?.aliases)) {
              for (const alias of item.aliases) {
                if (typeof alias === 'string' && alias.trim()) {
                  entryCandidates.push(alias.trim());
                }
              }
            }
            // Pick one healthy canonical alias per upstream Pollinations model entry to avoid duplicate probes/quarantines
            const preferredKeywords = ['gpt-oss', 'mistral', 'llama', 'qwen', 'deepseek'];
            const healthyEntryCandidates = entryCandidates.filter(
              (m) =>
                !isCircuitOpen(registry, `pollinations:${m}`) &&
                registry.modelBenchmarks?.[`pollinations:${m}`]?.status !== 'quarantined'
            );
            const pool = healthyEntryCandidates.length > 0 ? healthyEntryCandidates : entryCandidates;
            if (pool.length > 0) {
              const bestAlias = rankModelsByPreferredKeywords(pool, preferredKeywords, 1, true)[0];
              if (bestAlias) collectedNames.push(bestAlias);
            }
          }
          const uniqueNames = Array.from(new Set(collectedNames.filter((n) => n.length > 0 && n.length <= 64)));
          if (uniqueNames.length > 0) {
            const preferredKeywords = ['gpt-oss', 'mistral', 'llama', 'qwen', 'deepseek'];
            const healthyNames = uniqueNames.filter(
              (m) =>
                !isCircuitOpen(registry, `pollinations:${m}`) &&
                registry.modelBenchmarks?.[`pollinations:${m}`]?.status !== 'quarantined'
            );
            const rankedHealthy = rankModelsByPreferredKeywords(healthyNames, preferredKeywords, 8, true);
            if (rankedHealthy.length > 0) {
              registry.pollinationsModels = rankedHealthy;
              registry.providerModels.pollinations = rankedHealthy;
            }
            pollinationsDiscoveredCount = rankedHealthy.length;
          }
        }
      } catch (err: any) {
        errors.push(`Pollinations keyless catalog sync: ${err?.message || err}`);
      }
    })(),
    (async () => {
      try {
        const ovhResp = await fetch('https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/models', {
          signal: AbortSignal.timeout(8000),
          headers: { 'User-Agent': 'WindowsFixWizard-ModelSync/3.127.10' }
        });
        if (ovhResp.ok) {
          const json: any = await ovhResp.json();
          const items: any[] = Array.isArray(json?.data) ? json.data : [];
          const chatSlugs = items
            .map((item) => String(item?.id || '').trim())
            .filter((id) => Boolean(id) && !isNonChatCatalogModel(id));
          const uniqueSlugs = Array.from(new Set(chatSlugs));
          if (uniqueSlugs.length > 0) {
            const preferred = ['gemma-4', 'qwen3', 'mistral-small-3.2', 'deepseek-v4', 'meta-llama-3_3-70b', 'llama-3.1'];
            const ranked = rankModelsByPreferredKeywords(uniqueSlugs, preferred, 12);
            registry.ovhModels = ranked;
            registry.providerModels.ovh = ranked;
            ovhDiscoveredCount = uniqueSlugs.length;
          }
        }
      } catch (err: any) {
        errors.push(`OVHcloud keyless catalog sync: ${err?.message || err}`);
      }
    })(),
    (async () => {
      try {
        const statusResp = await fetch('https://duckduckgo.com/duckchat/v1/status', {
          signal: AbortSignal.timeout(8000),
          headers: {
            'x-vqd-accept': '1',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
            Referer: 'https://duckduckgo.com/',
            Origin: 'https://duckduckgo.com'
          }
        });
        const vqd = statusResp.headers.get('x-vqd-4');
        const vqdHash = statusResp.headers.get('x-vqd-hash-1');
        if (statusResp.ok && vqd) {
          duckaiCooldownUntil = 0;
          duckaiCooldownMessage = '';
          const curated = registry.duckaiModels?.length
            ? registry.duckaiModels
            : DEFAULT_AI_MODEL_REGISTRY.providerModels.duckai;
          registry.duckaiModels = curated;
          registry.providerModels.duckai = curated;
          duckaiDiscoveredCount = curated.length;
        } else if (statusResp.ok && (vqdHash || !vqd)) {
          duckaiCooldownUntil = Date.now() + 6 * 3600 * 1000;
          duckaiCooldownMessage = 'Duck.ai 브라우저 JS 챌린지(x-vqd-hash-1) 전환으로 서버 직접 호출 보류 (6시간 쿨다운)';
          errors.push('Duck.ai keyless status: browser JS challenge (x-vqd-hash-1) active');
        } else if (statusResp.status === 418 || statusResp.status === 429 || statusResp.status === 403) {
          duckaiCooldownUntil = Date.now() + 10 * 60 * 1000;
          duckaiCooldownMessage = `Duck.ai handshake rate/challenge limited (HTTP ${statusResp.status})`;
          errors.push(`Duck.ai keyless status: HTTP ${statusResp.status} challenge`);
        }
      } catch (err: any) {
        errors.push(`Duck.ai keyless status check: ${err?.message || err}`);
      }
    })(),
    (async () => {
      try {
        const nvResp = await fetch('https://integrate.api.nvidia.com/v1/models', {
          signal: AbortSignal.timeout(8000),
          headers: { 'User-Agent': 'WindowsFixWizard-ModelSync/3.127.10' }
        });
        if (nvResp.ok) {
          const json: any = await nvResp.json();
          const items: any[] = Array.isArray(json?.data) ? json.data : [];
          const chatSlugs = items
            .map((item) => String(item?.id || '').trim())
            .filter((id) => Boolean(id) && !isNonChatCatalogModel(id));
          const uniqueSlugs = Array.from(new Set(chatSlugs));
          if (uniqueSlugs.length > 0) {
            const preferred = ['gemma-4', 'llama-3.3-70b', 'mistral-large', 'deepseek', 'qwen', 'gemma-3'];
            const ranked = rankModelsByPreferredKeywords(uniqueSlugs, preferred, 10);
            registry.providerModels.nvidia = ranked;
            nvidiaDiscoveredCount = uniqueSlugs.length;
          }
        }
      } catch (err: any) {
        errors.push(`NVIDIA NIM catalog sync: ${err?.message || err}`);
      }
    })(),
    (async () => {
      try {
        const hfResp = await fetch('https://router.huggingface.co/v1/models', {
          signal: AbortSignal.timeout(8000),
          headers: { 'User-Agent': 'WindowsFixWizard-ModelSync/3.127.10' }
        });
        if (hfResp.ok) {
          const json: any = await hfResp.json();
          const items: any[] = Array.isArray(json?.data) ? json.data : [];
          const chatSlugs = items
            .map((item) => String(item?.id || '').trim())
            .filter((id) => Boolean(id) && !isNonChatCatalogModel(id));
          const uniqueSlugs = Array.from(new Set(chatSlugs));
          if (uniqueSlugs.length > 0) {
            const preferred = ['gemma-4', 'llama-3.1-8b', 'llama-3.3', 'mistral-large', 'deepseek', 'qwen3'];
            const ranked = rankModelsByPreferredKeywords(uniqueSlugs, preferred, 10);
            registry.providerModels.huggingface = ranked;
            huggingfaceDiscoveredCount = uniqueSlugs.length;
          }
        }
      } catch (err: any) {
        errors.push(`Hugging Face Router catalog sync: ${err?.message || err}`);
      }
    })(),
    (async () => {
      try {
        const diResp = await fetch('https://api.deepinfra.com/v1/openai/models', {
          signal: AbortSignal.timeout(8000),
          headers: { 'User-Agent': 'WindowsFixWizard-ModelSync/3.127.10' }
        });
        if (diResp.ok) {
          const json: any = await diResp.json();
          const items: any[] = Array.isArray(json?.data) ? json.data : [];
          const chatSlugs = items
            .map((item) => String(item?.id || '').trim())
            .filter((id) => Boolean(id) && !isNonChatCatalogModel(id));
          const uniqueSlugs = Array.from(new Set(chatSlugs));
          if (uniqueSlugs.length > 0) {
            const preferred = ['llama-3.3-70b', 'deepseek', 'qwen', 'gemma', 'mistral'];
            const ranked = rankModelsByPreferredKeywords(uniqueSlugs, preferred, 10);
            registry.deepinfraModels = ranked;
            registry.providerModels.deepinfra = ranked;
            deepinfraDiscoveredCount = uniqueSlugs.length;
          }
        }
      } catch (err: any) {
        errors.push(`DeepInfra catalog sync: ${err?.message || err}`);
      }
    })(),
    (async () => {
      try {
        const ocResp = await fetch('https://opencode.ai/zen/v1/models', {
          signal: AbortSignal.timeout(8000),
          headers: { 'User-Agent': 'opencode/2.0.0' }
        });
        if (ocResp.ok) {
          const json: any = await ocResp.json();
          const items: any[] = Array.isArray(json?.data) ? json.data : [];
          const freeChatSlugs = items
            .filter((item) => {
              const id = String(item?.id || '').trim();
              if (!id || isNonChatCatalogModel(id)) return false;
              const inPrice = item?.cost?.text?.input?.price;
              const outPrice = item?.cost?.text?.output?.price;
              if (inPrice !== 0 || outPrice !== 0) return false;
              if (item?.recommended_api && item.recommended_api !== 'chat-completions') return false;
              if (Array.isArray(item?.modalities?.output) && !item.modalities.output.includes('text')) return false;
              return true;
            })
            .map((item) => String(item.id).trim());
          const uniqueSlugs = Array.from(new Set(freeChatSlugs));
          if (uniqueSlugs.length > 0) {
            const preferred = ['deepseek', 'mimo', 'big-pickle', 'nemotron', 'flint', 'hy4', 'iceman'];
            const ranked = rankModelsByPreferredKeywords(uniqueSlugs, preferred, 12);
            registry.opencodeModels = ranked;
            registry.providerModels.opencode = ranked;
            opencodeDiscoveredCount = uniqueSlugs.length;
          }
        }
      } catch (err: any) {
        errors.push(`OpenCode Zen $0 catalog sync: ${err?.message || err}`);
      }
    })(),
    (async () => {
      if (!cohereCred) return;
      try {
        const cohereResp = await fetch('https://api.cohere.com/v1/models?endpoint=chat&page_size=50', {
          signal: AbortSignal.timeout(8000),
          headers: {
            Authorization: `Bearer ${cohereCred}`,
            'User-Agent': 'WindowsFixWizard-ModelSync/3.127.10'
          }
        });
        if (cohereResp.ok) {
          const json: any = await cohereResp.json();
          const items: any[] = Array.isArray(json?.models) ? json.models : [];
          const names = items
            .map((item) => String(item?.name || '').trim())
            .filter((name) => Boolean(name) && name.startsWith('command'));
          if (names.length > 0) {
            registry.providerModels.cohere = Array.from(new Set(names)).slice(0, 6);
            cohereDiscoveredCount = names.length;
          }
        }
      } catch (err: any) {
        errors.push(`Cohere v2 catalog sync: ${err?.message || err}`);
      }
    })()
  ]);

  if (dirDiscovery.errors.length > 0) errors.push(...dirDiscovery.errors);
  if ((webDiscovery as any).error) errors.push((webDiscovery as any).error);

  const combinedCandidates: KeylessDiscoveryCandidate[] = [
    ...dirDiscovery.candidates,
    ...webDiscovery.candidates
  ];

  // 3. Verify & auto-activate newly discovered keyless candidates when allowed (default true)
  let autoActivatedCount = 0;
  let verifySecurityRejectedCount = 0;
  if (options?.verifyNewKeylessCandidates !== false && combinedCandidates.length > 0 && registry.keylessFallbackEnabled !== false) {
    const verifyRes = await verifyAndAutoActivateKeylessCandidates(registry, combinedCandidates);
    autoActivatedCount = verifyRes.autoActivatedCount;
    verifySecurityRejectedCount = verifyRes.securityRejectedCount;
  }

  // 4. Refresh models lists from enabled custom/auto-discovered public HTTPS keyless OpenAI-compatible endpoints
  const validCustom = (registry.customKeylessEndpoints || []).filter((ep) => isSafePublicHttpsUrl(ep.baseUrl));
  for (const ep of validCustom.slice(0, 8)) {
    if (!ep.enabled) continue;
    const candidateModelsUrl = ep.modelsUrl && isSafePublicHttpsUrl(ep.modelsUrl)
      ? ep.modelsUrl
      : `${normalizeKeylessBaseUrl(ep.baseUrl)}/models`;
    if (!isSafePublicHttpsUrl(candidateModelsUrl) || !(await assertPublicHostnameResolves(candidateModelsUrl))) continue;
    try {
      const mResp = await fetch(candidateModelsUrl, {
        redirect: 'manual',
        signal: AbortSignal.timeout(7000),
        headers: { 'User-Agent': 'WindowsFixWizard-ModelSync/3.127.10' }
      });
      if (mResp.status >= 300 && mResp.status < 400) continue;
      if (mResp.url && !isSafePublicHttpsUrl(mResp.url)) continue;
      if (mResp.ok) {
        const json: any = await mResp.json().catch(() => null);
        const onlyFreeSuffix = normalizeKeylessBaseUrl(ep.baseUrl).includes('api.kilo.ai');
        const slugs = extractFreeChatModelsFromOpenAiCatalog(
          json,
          [
            'upstage/solar-mini-4-5-free',
            'kilo-auto/free',
            'recursive/flint-v1.1:free',
            'openrouter/free',
            'nvidia/nemotron-3.5-lightning:free',
            'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
            'gemma4:31b',
            'gpt-oss:20b',
            'minimax-m2.7',
            'mistral-nemo',
            'codestral-latest',
            'ernie',
            'nemotron',
            'qwen',
            'gemma',
            'llama',
            'deepseek'
          ],
          8,
          onlyFreeSuffix
        );
        if (slugs.length > 0) {
          ep.discoveredModels = slugs;
          const currentDefaultHealthy =
            Boolean(ep.defaultModel) &&
            slugs.includes(ep.defaultModel) &&
            !isCircuitOpen(registry, `custom:${ep.id}:${ep.defaultModel}`);
          if (!currentDefaultHealthy) {
            const firstHealthySlug = slugs.find((s) => !isCircuitOpen(registry, `custom:${ep.id}:${s}`));
            ep.defaultModel = firstHealthySlug || slugs[0];
          }
          ep.lastError = undefined;
          customKeylessCount += ep.discoveredModels.length;
        }
      }
    } catch (err: any) {
      ep.lastError = `Models discovery: ${err?.message || err}`.slice(0, 160);
    }
  }
  registry.customKeylessEndpoints = validCustom;
  pruneOrphanCustomBenchmarks(registry);

  const securityRejectedCount = dirDiscovery.securityRejectedCount + webDiscovery.securityRejectedCount + verifySecurityRejectedCount;
  const quarantinedCount = Object.keys(registry.circuitBreakers || {}).length;
  registry.keylessDiscoverySummary = {
    lastRunAt: nowIso,
    catalogCandidatesFound: dirDiscovery.candidates.length,
    webSearchCandidatesFound: webDiscovery.candidates.length,
    securityRejectedCount,
    autoActivatedCount,
    quarantinedCount,
    topKeylessKey: registry.keylessDiscoverySummary?.topKeylessKey || null,
    sourcesChecked: Array.from(new Set([...dirDiscovery.sourcesChecked, ...(webSearchGeminiKeys.length > 0 ? ['web-search:google-grounding'] : [])])),
    lastErrors: errors.slice(0, 6)
  };

  registry.lastDiscoveryAt = nowIso;
  mergeTelemetryFromDisk(registry);
  saveAiModelRegistry(registry, { skipTelemetryMerge: true });

  return {
    registry,
    geminiDiscoveredCount,
    openrouterDiscoveredCount,
    pollinationsDiscoveredCount,
    ovhDiscoveredCount,
    duckaiDiscoveredCount,
    nvidiaDiscoveredCount,
    huggingfaceDiscoveredCount,
    cohereDiscoveredCount,
    deepinfraDiscoveredCount,
    opencodeDiscoveredCount,
    customKeylessCount,
    catalogCandidatesFound: dirDiscovery.candidates.length,
    webSearchCandidatesFound: webDiscovery.candidates.length,
    autoActivatedCount,
    securityRejectedCount,
    invalidGeminiKeys: Array.from(invalidGeminiKeySet),
    geminiWorking: Boolean(workingGeminiKey),
    errors
  };
}

export function getProviderServerReadiness(
  registryInput?: AiModelRegistry
): Record<ProviderId, { configured: boolean; envHint: string; keyless?: boolean }> {
  const registry = registryInput || loadAiModelRegistry();

  let hasConfiguredGeminiKey = false;
  try {
    const apiKeysPath = path.join(DATA_DIR, 'api_keys_config.json');
    if (fs.existsSync(apiKeysPath)) {
      const parsed = JSON.parse(fs.readFileSync(apiKeysPath, 'utf8'));
      if (Array.isArray(parsed?.keys)) {
        hasConfiguredGeminiKey = parsed.keys.some(
          (k: any) => k && k.isActive !== false && typeof k.key === 'string' && isValidGeminiKeyFormat(k.key)
        );
      }
    }
  } catch (_) {}

  const hasGemini = Boolean(
    hasConfiguredGeminiKey ||
    (process.env.GEMINI_API_KEY && isValidGeminiKeyFormat(process.env.GEMINI_API_KEY)) ||
    (process.env.GOOGLE_API_KEY && isValidGeminiKeyFormat(process.env.GOOGLE_API_KEY)) ||
    (process.env.CUSTOM_API_KEY && isValidGeminiKeyFormat(process.env.CUSTOM_API_KEY))
  );

  const groq = resolveProviderCredentials('groq');
  const mistral = resolveProviderCredentials('mistral');
  const nvidia = resolveProviderCredentials('nvidia');
  const cohere = resolveProviderCredentials('cohere');
  const openrouter = resolveProviderCredentials('openrouter');
  const cloudflare = resolveProviderCredentials('cloudflare');
  const huggingface = resolveProviderCredentials('huggingface');
  const cerebras = resolveProviderCredentials('cerebras');
  const deepinfra = resolveProviderCredentials('deepinfra');
  const opencode = resolveProviderCredentials('opencode');

  return {
    gemini: { configured: hasGemini, envHint: 'GEMINI_API_KEY / GOOGLE_API_KEY' },
    groq: { configured: Boolean(groq.key), envHint: 'GROQ_API_KEY' },
    mistral: { configured: Boolean(mistral.key), envHint: 'MISTRAL_API_KEY' },
    nvidia: { configured: Boolean(nvidia.key), envHint: 'NVIDIA_API_KEY' },
    cohere: { configured: Boolean(cohere.key), envHint: 'COHERE_API_KEY' },
    openrouter: { configured: Boolean(openrouter.key), envHint: 'OPENROUTER_API_KEY' },
    cloudflare: {
      configured: Boolean(cloudflare.key && cloudflare.cloudflareAccountId),
      envHint: 'CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_API_TOKEN'
    },
    huggingface: { configured: Boolean(huggingface.key), envHint: 'HF_TOKEN' },
    cerebras: { configured: Boolean(cerebras.key), envHint: 'CEREBRAS_API_KEY' },
    deepinfra: { configured: Boolean(deepinfra.key), envHint: 'DEEPINFRA_API_KEY (Catalog Keyless)' },
    opencode: { configured: Boolean(opencode.key), envHint: 'OPENCODE_API_KEY ($0 Pool · opencode.ai/auth)' },
    ovh: {
      configured: registry.keylessFallbackEnabled !== false,
      envHint: 'No API Key Required (Anonymous ~1-2 RPM)',
      keyless: true
    },
    pollinations: {
      configured: registry.keylessFallbackEnabled !== false,
      envHint: 'No API Key Required (Keyless Toggle)',
      keyless: true
    },
    duckai: {
      configured: registry.keylessFallbackEnabled !== false,
      envHint: 'No API Key Required (Duck.ai Anonymous SSE)',
      keyless: true
    }
  };
}

export function getHealthyGeminiCandidates(
  preferredModel?: string,
  registryInput?: AiModelRegistry
): string[] {
  const registry = registryInput || loadAiModelRegistry();
  pruneExpiredCircuitBreakers(registry);

  const enabled = registry.geminiModels
    .filter((m) => m.enabled && !isProhibitedGeminiModel(m.id) && !isCircuitOpen(registry, m.id))
    .sort((a, b) => a.priority - b.priority)
    .map((m) => m.id);

  const baseList = enabled.length > 0
    ? enabled
    : DEFAULT_GEMINI_MODELS.map((m) => m.id).filter((id) => !isCircuitOpen(registry, id));

  if (preferredModel && preferredModel !== 'auto' && !isProhibitedGeminiModel(preferredModel) && !isCircuitOpen(registry, preferredModel)) {
    return [preferredModel, ...baseList.filter((m) => m !== preferredModel)];
  }
  return baseList;
}

export function contentsToPromptText(contents: any): string {
  if (typeof contents === 'string') return contents;
  if (Array.isArray(contents)) {
    return contents.map((c) => (typeof c === 'string' ? c : c?.text || JSON.stringify(c))).join('\n');
  }
  if (contents && typeof contents === 'object') {
    if (Array.isArray(contents.parts)) {
      return contents.parts.map((p: any) => p?.text || '').filter(Boolean).join('\n');
    }
    return JSON.stringify(contents);
  }
  return String(contents || '');
}

function extractCohereV2Text(data: any): string {
  const content = data?.message?.content;
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .map((part: any) => (typeof part === 'string' ? part : part?.text || ''))
      .filter(Boolean)
      .join('');
  }
  return data?.text || '';
}

function extractStructuredJsonFromReasoning(reasoningText: string): string {
  const raw = String(reasoningText || '').trim();
  if (!raw || (!raw.includes('{') && !raw.includes('['))) return '';
  const parsed = tryParseAiJson(raw);
  if (parsed !== null && isUsableAiJsonValue(parsed)) {
    return JSON.stringify(parsed);
  }
  return '';
}

function validateAiCompletionPayload(
  rawText: string,
  requireJson?: boolean
): { ok: boolean; text: string } {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) return { ok: false, text: '' };
  if (!requireJson) return { ok: true, text: rawText };
  const parsed = tryParseAiJson(trimmed);
  if (parsed !== null && isUsableAiJsonValue(parsed)) {
    return { ok: true, text: JSON.stringify(parsed) };
  }
  return { ok: false, text: '' };
}

function parseNonHtmlCompletionBody(rawBody: string, contentType: string): string {
  const looksLikeHtmlOrChallenge = (txt: string) =>
    contentType.includes('text/html') ||
    /^\s*(?:<!doctype|<html|<head|<body)/i.test(txt) ||
    /cf-browser-verification|just a moment\.\.\.|enable javascript and cookies/i.test(txt);

  if (looksLikeHtmlOrChallenge(rawBody)) {
    return '';
  }

  try {
    const parsed: any = JSON.parse(rawBody);
    const msg = parsed?.choices?.[0]?.message;
    const primary = typeof msg?.content === 'string' && msg.content.trim()
      ? msg.content
      : (typeof parsed?.text === 'string' && parsed.text.trim() ? parsed.text : '');
    if (primary.trim()) {
      return looksLikeHtmlOrChallenge(primary) ? '' : primary;
    }
    const reasoningFallback = typeof msg?.reasoning_content === 'string'
      ? msg.reasoning_content
      : (typeof msg?.reasoning === 'string' ? msg.reasoning : '');
    if (reasoningFallback.trim() && !looksLikeHtmlOrChallenge(reasoningFallback)) {
      return extractStructuredJsonFromReasoning(reasoningFallback);
    }
    return '';
  } catch {
    return rawBody || '';
  }
}

async function callDuckAiCompletion(
  sanitizedPrompt: string,
  model: string,
  timeoutMs: number
): Promise<{ text: string; status: number; errorReason?: string }> {
  const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
  const statusResp = await fetch('https://duckduckgo.com/duckchat/v1/status', {
    method: 'GET',
    signal: AbortSignal.timeout(Math.min(timeoutMs, 10000)),
    headers: {
      'x-vqd-accept': '1',
      'User-Agent': ua,
      Referer: 'https://duckduckgo.com/',
      Origin: 'https://duckduckgo.com'
    }
  });
  const vqd4 = statusResp.headers.get('x-vqd-4') || '';
  const vqdHash = statusResp.headers.get('x-vqd-hash-1') || '';
  if (!statusResp.ok || !vqd4) {
    if (statusResp.ok && (vqdHash || !vqd4)) {
      duckaiCooldownUntil = Date.now() + 6 * 3600 * 1000;
      duckaiCooldownMessage = 'Duck.ai 브라우저 JS 챌린지(x-vqd-hash-1) 전환으로 서버 직접 호출 보류 (6시간 쿨다운)';
      return {
        text: '',
        status: statusResp.status,
        errorReason: 'Duck.ai 브라우저 JS 챌린지(x-vqd-hash-1) 전환으로 서버 직접 호출 보류'
      };
    }
    if (statusResp.status === 418 || statusResp.status === 429 || statusResp.status === 403) {
      duckaiCooldownUntil = Date.now() + 10 * 60 * 1000;
      duckaiCooldownMessage = `Duck.ai handshake blocked (HTTP ${statusResp.status})`;
    }
    return { text: '', status: statusResp.status, errorReason: `Duck.ai status HTTP ${statusResp.status}` };
  }

  const chatResp = await fetch('https://duckduckgo.com/duckchat/v1/chat', {
    method: 'POST',
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
      'x-vqd-4': vqd4,
      'User-Agent': ua,
      Referer: 'https://duckduckgo.com/',
      Origin: 'https://duckduckgo.com'
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: sanitizedPrompt }]
    })
  });

  const rawBody = await chatResp.text().catch(() => '');
  if (!chatResp.ok) {
    if (chatResp.status === 418 || chatResp.status === 429 || chatResp.status === 403) {
      duckaiCooldownUntil = Date.now() + 10 * 60 * 1000;
      duckaiCooldownMessage = `Duck.ai anonymous rate/challenge active (HTTP ${chatResp.status})`;
    }
    return { text: '', status: chatResp.status, errorReason: `Duck.ai chat HTTP ${chatResp.status}` };
  }

  let assembled = '';
  for (const line of rawBody.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('data:')) continue;
    const payload = trimmed.slice(5).trim();
    if (!payload || payload === '[DONE]') continue;
    try {
      const evt = JSON.parse(payload);
      if (typeof evt?.message === 'string') {
        assembled += evt.message;
      } else if (typeof evt?.choices?.[0]?.delta?.content === 'string') {
        assembled += evt.choices[0].delta.content;
      }
    } catch (_) {}
  }

  if (!assembled.trim() && rawBody.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(rawBody);
      assembled = String(parsed?.message || parsed?.choices?.[0]?.message?.content || '');
    } catch (_) {}
  }

  duckaiCooldownUntil = 0;
  duckaiCooldownMessage = '';
  return { text: assembled, status: chatResp.status };
}

export async function callExternalFreeProvider(
  provider: Exclude<ProviderId, 'gemini'>,
  promptText: string,
  options?: {
    customKey?: string;
    cloudflareAccountId?: string;
    maxTokens?: number;
    timeoutMs?: number;
    registry?: AiModelRegistry;
    bypassEnabledCheck?: boolean;
    preferredModel?: string;
    maxCooldownWaitMs?: number;
    requireJson?: boolean;
  }
): Promise<{ text: string; modelUsed: string; keyUsed: string; provider: ProviderId } | null> {
  const registry = options?.registry || loadAiModelRegistry();
  const timeoutMs = Math.min(Math.max(Number(options?.timeoutMs) || 18000, 6000), 45000);
  const maxCooldownWaitMs = Math.min(Math.max(Number(options?.maxCooldownWaitMs ?? 18000), 0), 65000);
  const creds = resolveProviderCredentials(provider, {
    customKey: options?.customKey,
    cloudflareAccountId: options?.cloudflareAccountId
  });

  const acceptCandidateText = (modelId: string, candidateText: string): string | null => {
    const checked = validateAiCompletionPayload(candidateText, options?.requireJson);
    if (checked.ok) return checked.text;
    if (candidateText && candidateText.trim() && options?.requireJson) {
      tripCircuitBreaker(
        registry,
        `${provider}:${modelId}`,
        provider,
        422,
        `${provider} (${modelId}): non-JSON or truncated reasoning payload isolated`,
        0.5
      );
    }
    return null;
  };

  const prioritizePreferred = (models: string[]): string[] => {
    if (!options?.preferredModel) return models;
    return [options.preferredModel, ...models.filter((m) => m !== options.preferredModel)];
  };

  if (provider === 'groq') {
    if (!creds.key) return null;
    const models = prioritizePreferred(
      (registry.providerModels.groq || DEFAULT_AI_MODEL_REGISTRY.providerModels.groq)
        .filter((m) => !isProviderModelCircuitOpen(registry, 'groq', m))
    );
    for (const model of models) {
      try {
        const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          signal: AbortSignal.timeout(timeoutMs),
          headers: { Authorization: `Bearer ${creds.key}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: promptText }],
            temperature: 0.3,
            ...(options?.maxTokens ? { max_tokens: options.maxTokens } : {})
          })
        });
        if (resp.ok) {
          const data: any = await resp.json();
          const text = acceptCandidateText(model, data?.choices?.[0]?.message?.content || '');
          if (text) return { text, modelUsed: `Groq (${model})`, keyUsed: 'GROQ_API_KEY', provider: 'groq' };
        } else if (resp.status === 404) {
          tripCircuitBreaker(registry, `groq:${model}`, 'groq', 404, `Groq HTTP 404`);
        }
      } catch (_) {}
    }
  }

  if (provider === 'mistral') {
    if (!creds.key) return null;
    const models = prioritizePreferred(
      (registry.providerModels.mistral || DEFAULT_AI_MODEL_REGISTRY.providerModels.mistral)
        .filter((m) => !isProviderModelCircuitOpen(registry, 'mistral', m))
    );
    for (const model of models) {
      try {
        const resp = await fetch('https://api.mistral.ai/v1/chat/completions', {
          method: 'POST',
          signal: AbortSignal.timeout(timeoutMs),
          headers: { Authorization: `Bearer ${creds.key}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: promptText }],
            temperature: 0.3,
            ...(options?.maxTokens ? { max_tokens: options.maxTokens } : {})
          })
        });
        if (resp.ok) {
          const data: any = await resp.json();
          const text = acceptCandidateText(model, data?.choices?.[0]?.message?.content || '');
          if (text) return { text, modelUsed: `Mistral (${model})`, keyUsed: 'MISTRAL_API_KEY', provider: 'mistral' };
        } else if (resp.status === 404) {
          tripCircuitBreaker(registry, `mistral:${model}`, 'mistral', 404, `Mistral HTTP 404`);
        }
      } catch (_) {}
    }
  }

  if (provider === 'nvidia') {
    if (!creds.key) return null;
    const models = prioritizePreferred(
      (registry.providerModels.nvidia || DEFAULT_AI_MODEL_REGISTRY.providerModels.nvidia)
        .filter((m) => !isProviderModelCircuitOpen(registry, 'nvidia', m))
    );
    for (const model of models.slice(0, 4)) {
      try {
        const resp = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
          method: 'POST',
          signal: AbortSignal.timeout(Math.max(timeoutMs, 22000)),
          headers: {
            Authorization: `Bearer ${creds.key}`,
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: promptText }],
            temperature: 0.3,
            max_tokens: options?.maxTokens || 2048
          })
        });
        if (resp.ok) {
          const data: any = await resp.json();
          const text = acceptCandidateText(model, data?.choices?.[0]?.message?.content || '');
          if (text) return { text, modelUsed: `NVIDIA NIM (${model})`, keyUsed: 'NVIDIA_API_KEY', provider: 'nvidia' };
        } else if (resp.status === 404) {
          tripCircuitBreaker(registry, `nvidia:${model}`, 'nvidia', 404, `NVIDIA NIM HTTP 404`);
        } else if (resp.status === 401 || resp.status === 403 || resp.status === 402) {
          break;
        }
      } catch (_) {}
    }
  }

  if (provider === 'cohere') {
    if (!creds.key) return null;
    const models = prioritizePreferred(
      (registry.providerModels.cohere || DEFAULT_AI_MODEL_REGISTRY.providerModels.cohere)
        .filter((m) => !isProviderModelCircuitOpen(registry, 'cohere', m))
    );
    for (const model of models.slice(0, 3)) {
      try {
        const resp = await fetch('https://api.cohere.com/v2/chat', {
          method: 'POST',
          signal: AbortSignal.timeout(timeoutMs),
          headers: {
            Authorization: `Bearer ${creds.key}`,
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: promptText }],
            temperature: 0.3,
            ...(options?.maxTokens ? { max_tokens: options.maxTokens } : {})
          })
        });
        if (resp.ok) {
          const data: any = await resp.json();
          const text = acceptCandidateText(model, extractCohereV2Text(data));
          if (text) return { text, modelUsed: `Cohere (${model})`, keyUsed: 'COHERE_API_KEY', provider: 'cohere' };
        } else if (resp.status === 404) {
          tripCircuitBreaker(registry, `cohere:${model}`, 'cohere', 404, `Cohere HTTP 404`);
        } else if (resp.status === 401 || resp.status === 403 || resp.status === 429) {
          break;
        }
      } catch (_) {}
    }
  }

  if (provider === 'openrouter') {
    if (!creds.key) return null;
    const rawModels = registry.openrouterFreeModels?.length
      ? registry.openrouterFreeModels
      : registry.providerModels.openrouter;
    const models = prioritizePreferred(rawModels.filter((m) => !m.includes('gemini-2.0') && !isProviderModelCircuitOpen(registry, 'openrouter', m)));
    for (const model of models.slice(0, 5)) {
      try {
        const resp = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          signal: AbortSignal.timeout(timeoutMs),
          headers: {
            Authorization: `Bearer ${creds.key}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://windows-fix-wizard.github.io',
            'X-Title': 'Windows Fix Wizard'
          },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: promptText }],
            temperature: 0.3,
            ...(options?.maxTokens ? { max_tokens: options.maxTokens } : {})
          })
        });
        if (resp.ok) {
          const data: any = await resp.json();
          const text = acceptCandidateText(model, data?.choices?.[0]?.message?.content || '');
          if (text) return { text, modelUsed: `OpenRouter (${model})`, keyUsed: 'OPENROUTER_API_KEY', provider: 'openrouter' };
        } else if (resp.status === 404) {
          tripCircuitBreaker(registry, `openrouter:${model}`, 'openrouter', 404, `OpenRouter HTTP 404`);
        }
      } catch (_) {}
    }
  }

  if (provider === 'cloudflare') {
    const accountId = creds.cloudflareAccountId || '';
    const token = creds.key;
    if (!accountId || !token) return null;
    const models = prioritizePreferred(
      (registry.providerModels.cloudflare || DEFAULT_AI_MODEL_REGISTRY.providerModels.cloudflare)
        .filter((m) => typeof m === 'string' && /^[@a-zA-Z0-9._/-]+$/.test(m) && !m.includes('..') && !isProviderModelCircuitOpen(registry, 'cloudflare', m))
    );
    for (const model of models) {
      try {
        const resp = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/${model}`, {
          method: 'POST',
          signal: AbortSignal.timeout(timeoutMs),
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [{ role: 'user', content: promptText }],
            ...(options?.maxTokens ? { max_tokens: options.maxTokens } : {})
          })
        });
        if (resp.ok) {
          const data: any = await resp.json();
          const rawCfText = String(data?.result?.response || data?.result?.choices?.[0]?.message?.content || '');
          const text = acceptCandidateText(model, rawCfText);
          if (text) {
            return { text, modelUsed: `Cloudflare (${model})`, keyUsed: 'CLOUDFLARE_API_TOKEN', provider: 'cloudflare' };
          }
        } else if (resp.status === 404) {
          tripCircuitBreaker(registry, `cloudflare:${model}`, 'cloudflare', 404, `Cloudflare HTTP 404`);
        }
      } catch (_) {}
    }
  }

  if (provider === 'huggingface') {
    if (!creds.key || Date.now() < huggingface402Until) return null;
    const models = prioritizePreferred(
      (registry.providerModels.huggingface || DEFAULT_AI_MODEL_REGISTRY.providerModels.huggingface)
        .filter((m) => !isProviderModelCircuitOpen(registry, 'huggingface', m))
    );
    for (const model of models.slice(0, 4)) {
      try {
        const resp = await fetch('https://router.huggingface.co/v1/chat/completions', {
          method: 'POST',
          signal: AbortSignal.timeout(timeoutMs),
          headers: {
            Authorization: `Bearer ${creds.key}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: promptText }],
            temperature: 0.3,
            max_tokens: options?.maxTokens || 2048
          })
        });
        if (resp.ok) {
          const data: any = await resp.json();
          const text = acceptCandidateText(model, data?.choices?.[0]?.message?.content || '');
          if (text) return { text, modelUsed: `HuggingFace (${model})`, keyUsed: 'HF_TOKEN', provider: 'huggingface' };
        } else if (resp.status === 402) {
          huggingface402Until = Date.now() + 6 * 3600 * 1000;
          break;
        } else if (resp.status === 404) {
          tripCircuitBreaker(registry, `huggingface:${model}`, 'huggingface', 404, `Hugging Face Router HTTP 404`);
        } else if (resp.status === 401 || resp.status === 403) {
          break;
        }
      } catch (_) {}
    }
  }

  if (provider === 'cerebras') {
    if (!creds.key) return null;
    const models = prioritizePreferred(
      (registry.providerModels.cerebras || DEFAULT_AI_MODEL_REGISTRY.providerModels.cerebras)
        .filter((m) => !isProviderModelCircuitOpen(registry, 'cerebras', m))
    );
    for (const model of models) {
      try {
        const resp = await fetch('https://api.cerebras.ai/v1/chat/completions', {
          method: 'POST',
          signal: AbortSignal.timeout(timeoutMs),
          headers: { Authorization: `Bearer ${creds.key}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: promptText }],
            temperature: 0.3,
            ...(options?.maxTokens ? { max_tokens: options.maxTokens } : {})
          })
        });
        if (resp.ok) {
          const data: any = await resp.json();
          const text = acceptCandidateText(model, data?.choices?.[0]?.message?.content || '');
          if (text) return { text, modelUsed: `Cerebras (${model})`, keyUsed: 'CEREBRAS_API_KEY', provider: 'cerebras' };
        } else if (resp.status === 404) {
          tripCircuitBreaker(registry, `cerebras:${model}`, 'cerebras', 404, `Cerebras HTTP 404`);
        }
      } catch (_) {}
    }
  }

  if (provider === 'deepinfra') {
    if (!creds.key) return null;
    const rawModels = registry.deepinfraModels?.length
      ? registry.deepinfraModels
      : (registry.providerModels.deepinfra || DEFAULT_AI_MODEL_REGISTRY.providerModels.deepinfra);
    const models = prioritizePreferred(rawModels.filter((m) => !isProviderModelCircuitOpen(registry, 'deepinfra', m)));
    for (const model of models.slice(0, 4)) {
      try {
        const resp = await fetch('https://api.deepinfra.com/v1/openai/chat/completions', {
          method: 'POST',
          signal: AbortSignal.timeout(timeoutMs),
          headers: { Authorization: `Bearer ${creds.key}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: promptText }],
            temperature: 0.3,
            max_tokens: options?.maxTokens || 2048
          })
        });
        if (resp.ok) {
          const data: any = await resp.json();
          const text = acceptCandidateText(model, data?.choices?.[0]?.message?.content || '');
          if (text) return { text, modelUsed: `DeepInfra (${model})`, keyUsed: 'DEEPINFRA_API_KEY', provider: 'deepinfra' };
        } else if (resp.status === 404) {
          tripCircuitBreaker(registry, `deepinfra:${model}`, 'deepinfra', 404, `DeepInfra HTTP 404`);
        } else if (resp.status === 401 || resp.status === 403 || resp.status === 402) {
          break;
        }
      } catch (_) {}
    }
  }

  if (provider === 'opencode') {
    if (!creds.key) return null;
    const rawModels = registry.opencodeModels?.length
      ? registry.opencodeModels
      : (registry.providerModels.opencode || DEFAULT_AI_MODEL_REGISTRY.providerModels.opencode);
    const models = prioritizePreferred(rawModels.filter((m) => !isProviderModelCircuitOpen(registry, 'opencode', m)));
    for (const model of models.slice(0, 5)) {
      try {
        const resp = await fetch('https://opencode.ai/zen/v1/chat/completions', {
          method: 'POST',
          signal: AbortSignal.timeout(Math.max(timeoutMs, 22000)),
          headers: {
            Authorization: `Bearer ${creds.key}`,
            'Content-Type': 'application/json',
            'User-Agent': 'opencode/2.0.0'
          },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: promptText }],
            temperature: 0.3,
            max_tokens: options?.maxTokens || 2048
          })
        });
        if (resp.ok) {
          const contentType = (resp.headers.get('content-type') || '').toLowerCase();
          const rawBody = await resp.text();
          const rawText = parseNonHtmlCompletionBody(rawBody, contentType);
          const text = acceptCandidateText(model, rawText);
          if (text) {
            return { text, modelUsed: `OpenCode Zen (${model})`, keyUsed: 'OPENCODE_API_KEY', provider: 'opencode' };
          }
        } else if (resp.status === 404) {
          tripCircuitBreaker(registry, `opencode:${model}`, 'opencode', 404, `OpenCode Zen HTTP 404`);
        } else if (resp.status === 400) {
          const errBody = await resp.text().catch(() => '');
          if (/unavailable|not found|retired/i.test(errBody)) {
            tripCircuitBreaker(registry, `opencode:${model}`, 'opencode', 400, `OpenCode Zen model unavailable`);
          }
        } else if (resp.status === 401 || resp.status === 403 || resp.status === 402 || resp.status === 429) {
          break;
        }
      } catch (_) {}
    }
  }

  if (provider === 'ovh') {
    if (!options?.bypassEnabledCheck && registry.keylessFallbackEnabled === false) {
      return null;
    }
    const sanitizedPrompt = sanitizePromptForKeylessEndpoint(promptText);
    const rawModels = registry.ovhModels?.length
      ? registry.ovhModels
      : (registry.providerModels.ovh || DEFAULT_AI_MODEL_REGISTRY.providerModels.ovh);
    const models = prioritizePreferred(rawModels.filter((m) => !isCircuitOpen(registry, `ovh:${m}`)));
    const ovhTimeoutMs = Math.min(Math.max(Number(options?.timeoutMs) || 26000, 10000), 40000);

    for (const model of models.slice(0, 3)) {
      for (let attempt = 0; attempt < 2; attempt++) {
        const remainingOvhMs = ovhCooldownUntil - Date.now();
        if (remainingOvhMs > 0) {
          if (remainingOvhMs <= maxCooldownWaitMs && attempt === 0) {
            await new Promise((r) => setTimeout(r, remainingOvhMs + 500));
          } else {
            return null;
          }
        }
        try {
          const resp = await fetch('https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions', {
            method: 'POST',
            signal: AbortSignal.timeout(ovhTimeoutMs),
            headers: {
              'Content-Type': 'application/json',
              'User-Agent': 'WindowsFixWizard-ResilienceRouter/3.127.10'
            },
            body: JSON.stringify({
              model,
              messages: [{ role: 'user', content: sanitizedPrompt }],
              temperature: 0.3,
              ...(options?.maxTokens ? { max_tokens: options.maxTokens } : {})
            })
          });
          if (resp.ok) {
            ovhCooldownUntil = 0;
            ovhCooldownMessage = '';
            const contentType = (resp.headers.get('content-type') || '').toLowerCase();
            const rawBody = await resp.text();
            const rawText = parseNonHtmlCompletionBody(rawBody, contentType);
            const text = acceptCandidateText(model, rawText);
            if (text) {
              return {
                text,
                modelUsed: `OVHcloud (${model}) [Keyless]`,
                keyUsed: 'KEYLESS_NO_AUTH',
                provider: 'ovh'
              };
            }
            break;
          } else if (resp.status === 429) {
            const headerRetry = parseInt(resp.headers.get('retry-after') || '', 10);
            const waitSec = Math.min(Math.max(Number.isFinite(headerRetry) ? headerRetry : 30, 5), 90);
            ovhCooldownUntil = Date.now() + waitSec * 1000;
            ovhCooldownMessage = `OVHcloud Anonymous limit (${waitSec}s cooldown)`;
            if (waitSec * 1000 <= maxCooldownWaitMs && attempt === 0) {
              await new Promise((r) => setTimeout(r, (waitSec + 1) * 1000));
              continue;
            }
            return null;
          } else if (resp.status === 404) {
            tripCircuitBreaker(registry, `ovh:${model}`, 'ovh', 404, 'OVHcloud HTTP 404', 6);
            break;
          } else {
            return null;
          }
        } catch (err: any) {
          ovhCooldownMessage = err?.message || 'OVHcloud request timeout';
          return null;
        }
      }
    }
  }

  if (provider === 'pollinations') {
    if (!options?.bypassEnabledCheck && registry.keylessFallbackEnabled === false) {
      return null;
    }
    const sanitizedPrompt = sanitizePromptForKeylessEndpoint(promptText);
    const rawModels = registry.pollinationsModels?.length
      ? registry.pollinationsModels
      : (registry.providerModels.pollinations || DEFAULT_AI_MODEL_REGISTRY.providerModels.pollinations);
    const models = prioritizePreferred(rawModels.filter((m) => !isCircuitOpen(registry, `pollinations:${m}`)));
    const pollTimeoutMs = Math.min(Math.max(Number(options?.timeoutMs) || 32000, 10000), 45000);

    for (const model of models.slice(0, 3)) {
      for (let attempt = 0; attempt < 2; attempt++) {
        const remainingCooldownMs = pollinationsCooldownUntil - Date.now();
        if (remainingCooldownMs > 0) {
          if (remainingCooldownMs <= maxCooldownWaitMs && attempt === 0) {
            await new Promise((r) => setTimeout(r, remainingCooldownMs + 500));
          } else {
            break;
          }
        }
        try {
          const resp = await fetch('https://text.pollinations.ai/openai', {
            method: 'POST',
            signal: AbortSignal.timeout(pollTimeoutMs),
            headers: {
              'Content-Type': 'application/json',
              'User-Agent': 'WindowsFixWizard-ResilienceRouter/3.127.10'
            },
            body: JSON.stringify({
              model,
              messages: [{ role: 'user', content: sanitizedPrompt }],
              temperature: 0.3,
              private: true,
              ...(options?.maxTokens ? { max_tokens: options.maxTokens } : {})
            })
          });
          if (resp.ok) {
            pollinationsCooldownUntil = 0;
            pollinationsCooldownMessage = '';
            const contentType = (resp.headers.get('content-type') || '').toLowerCase();
            const rawBody = await resp.text();
            const rawText = parseNonHtmlCompletionBody(rawBody, contentType);
            const text = acceptCandidateText(model, rawText);
            if (text) {
              return {
                text,
                modelUsed: `Pollinations (${model}) [Keyless]`,
                keyUsed: 'KEYLESS_NO_AUTH',
                provider: 'pollinations'
              };
            }
            break;
          } else if (resp.status === 402 || resp.status === 429) {
            const errBody = await resp.text().catch(() => '');
            const retryMatch = errBody.match(/retry after\s+(\d+)\s*s/i) || errBody.match(/(\d+)\s*seconds/i);
            const headerRetry = parseInt(resp.headers.get('retry-after') || '', 10);
            const waitSec = Math.min(
              Math.max(retryMatch ? parseInt(retryMatch[1], 10) : (Number.isFinite(headerRetry) ? headerRetry : 20), 2),
              60
            );
            pollinationsCooldownUntil = Date.now() + waitSec * 1000;
            pollinationsCooldownMessage = `Pollinations FREE_LIMIT (${waitSec}s cooldown)`;
            if (waitSec * 1000 <= maxCooldownWaitMs && attempt === 0) {
              await new Promise((r) => setTimeout(r, (waitSec + 1) * 1000));
              continue;
            }
            break;
          } else if (resp.status === 400 || resp.status === 401 || resp.status === 403 || resp.status === 404) {
            const errBody = await resp.text().catch(() => '');
            const errSummary = `Pollinations HTTP ${resp.status}${errBody ? `: ${errBody.slice(0, 120)}` : ''}`;
            tripCircuitBreaker(registry, `pollinations:${model}`, 'pollinations', resp.status, errSummary, 6);
            if (registry.modelBenchmarks?.[`pollinations:${model}`]) {
              registry.modelBenchmarks[`pollinations:${model}`].status = 'quarantined';
              registry.modelBenchmarks[`pollinations:${model}`].consecutiveFailures = Math.max(
                3,
                (registry.modelBenchmarks[`pollinations:${model}`].consecutiveFailures || 0) + 1
              );
              registry.modelBenchmarks[`pollinations:${model}`].koreanJsonScore = 0;
              registry.modelBenchmarks[`pollinations:${model}`].lastError = errSummary.slice(0, 180);
              registry.modelBenchmarks[`pollinations:${model}`].lastBenchmarkedAt = new Date().toISOString();
              saveAiModelRegistry(registry);
            }
            pollinationsCooldownMessage = errSummary.slice(0, 140);
            break;
          } else {
            break;
          }
        } catch (err: any) {
          pollinationsCooldownMessage = err?.message || 'Pollinations request timeout';
          break;
        }
      }
    }
  }

  if (provider === 'duckai') {
    if (!options?.bypassEnabledCheck && registry.keylessFallbackEnabled === false) {
      return null;
    }
    if (Date.now() < duckaiCooldownUntil) {
      return null;
    }
    const sanitizedPrompt = sanitizePromptForKeylessEndpoint(promptText);
    const rawModels = registry.duckaiModels?.length
      ? registry.duckaiModels
      : (registry.providerModels.duckai || DEFAULT_AI_MODEL_REGISTRY.providerModels.duckai);
    const models = prioritizePreferred(rawModels.filter((m) => !isCircuitOpen(registry, `duckai:${m}`)));
    const duckTimeoutMs = Math.min(Math.max(Number(options?.timeoutMs) || 22000, 8000), 35000);

    for (const model of models.slice(0, 2)) {
      try {
        const res = await callDuckAiCompletion(sanitizedPrompt, model, duckTimeoutMs);
        const acceptedText = acceptCandidateText(model, res.text);
        if (acceptedText) {
          return {
            text: acceptedText,
            modelUsed: `Duck.ai (${model}) [Keyless]`,
            keyUsed: 'KEYLESS_NO_AUTH',
            provider: 'duckai'
          };
        }
        if (res.status === 418 || res.status === 429 || res.status === 403) {
          break;
        }
        if (res.status === 404) {
          tripCircuitBreaker(registry, `duckai:${model}`, 'duckai', 404, 'Duck.ai HTTP 404', 6);
        }
      } catch (err: any) {
        duckaiCooldownMessage = err?.message || 'Duck.ai timeout';
        break;
      }
    }
  }

  return null;
}

function buildCustomCompletionUrl(baseUrl: string): string {
  const clean = baseUrl.trim().replace(/\/+$/, '');
  if (/\/chat\/completions$/i.test(clean)) return clean;
  return `${clean}/chat/completions`;
}

export interface RankedKeylessCandidate {
  kind: 'builtin' | 'custom';
  sourceKey: string;
  provider: ProviderId | 'custom';
  endpointId?: string;
  endpointName?: string;
  modelId: string;
  benchmarkKey: string;
  statusWeight: number;
  score: number;
  latencyMs: number;
  origin: 'builtin' | 'manual' | 'auto-catalog' | 'auto-web-search';
}

export function getRankedKeylessPool(
  registry: AiModelRegistry,
  options?: {
    preferAlternateAfter?: string | null;
    includeCooldownProviders?: boolean;
  }
): RankedKeylessCandidate[] {
  if (registry.keylessFallbackEnabled === false) return [];
  const pool: RankedKeylessCandidate[] = [];
  const statusWeightOf = (st?: string) => (st === 'verified' ? 3 : st === 'warning' ? 1 : st === 'quarantined' ? 0 : 2);
  const benchmarks = registry.modelBenchmarks || {};

  // 1) Built-in keyless providers
  for (const pid of KEYLESS_PROVIDER_IDS) {
    if (!options?.includeCooldownProviders) {
      if (pid === 'pollinations' && Date.now() < pollinationsCooldownUntil) continue;
      if (pid === 'ovh' && Date.now() < ovhCooldownUntil) continue;
      if (pid === 'duckai' && Date.now() < duckaiCooldownUntil) continue;
    } else if (pid === 'duckai' && Date.now() < duckaiCooldownUntil) {
      continue;
    }

    const models = pid === 'pollinations'
      ? (registry.pollinationsModels?.length ? registry.pollinationsModels : registry.providerModels.pollinations)
      : pid === 'ovh'
        ? (registry.ovhModels?.length ? registry.ovhModels : registry.providerModels.ovh)
        : (registry.duckaiModels?.length ? registry.duckaiModels : registry.providerModels.duckai);

    for (const model of (models || []).slice(0, 4)) {
      const bKey = `${pid}:${model}`;
      if (isCircuitOpen(registry, bKey)) continue;
      const rec = benchmarks[bKey];
      if (rec?.status === 'quarantined') continue;
      pool.push({
        kind: 'builtin',
        sourceKey: pid,
        provider: pid,
        modelId: model,
        benchmarkKey: bKey,
        statusWeight: statusWeightOf(rec?.status),
        score: rec ? rec.koreanJsonScore : 65,
        latencyMs: rec?.latencyMs ?? 3500,
        origin: 'builtin'
      });
    }
  }

  // 2) Verified auto-discovered & manual public HTTPS keyless endpoints (per-model circuit breakers + timed endpoint cooldown)
  for (const ep of registry.customKeylessEndpoints || []) {
    if (!ep.enabled || !isSafePublicHttpsUrl(ep.baseUrl)) continue;
    const epCooldownMs = ep.cooldownUntil ? Date.parse(ep.cooldownUntil) : 0;
    if (Number.isFinite(epCooldownMs) && epCooldownMs > Date.now()) continue;

    const rawModels = Array.from(
      new Set([ep.defaultModel, ...(ep.discoveredModels || [])].filter((m) => m && !m.startsWith('~') && !m.startsWith('scaledown/') && !isNonChatCatalogModel(m)))
    );
    const candidateModels = rawModels.slice(0, 6);

    for (const model of candidateModels) {
      const bKey = `custom:${ep.id}:${model}`;
      if (isCircuitOpen(registry, bKey)) continue;
      const rec = benchmarks[bKey];
      if (rec?.status === 'quarantined') continue;
      pool.push({
        kind: 'custom',
        sourceKey: `custom:${ep.id}`,
        provider: 'custom',
        endpointId: ep.id,
        endpointName: ep.name,
        modelId: model,
        benchmarkKey: bKey,
        statusWeight: rec ? statusWeightOf(rec.status) : (typeof ep.lastScore === 'number' && ep.lastScore >= 55 ? 3 : 2),
        score: rec?.koreanJsonScore ?? ep.lastScore ?? 65,
        latencyMs: rec?.latencyMs ?? ep.lastLatencyMs ?? 3500,
        origin: ep.origin || 'manual'
      });
    }
  }

  pool.sort((a, b) => {
    if (a.statusWeight !== b.statusWeight) return b.statusWeight - a.statusWeight;
    if (a.score !== b.score) return b.score - a.score;
    return a.latencyMs - b.latencyMs;
  });

  if (options?.preferAlternateAfter && pool.length > 1) {
    const prevKey = options.preferAlternateAfter;
    const others = pool.filter((item) => item.sourceKey !== prevKey && item.provider !== prevKey);
    const same = pool.filter((item) => item.sourceKey === prevKey || item.provider === prevKey);
    if (others.length > 0) {
      return [...others, ...same];
    }
  }

  return pool;
}

async function callSingleCustomKeylessEndpoint(
  ep: CustomKeylessEndpoint,
  model: string,
  sanitizedPrompt: string,
  registry: AiModelRegistry,
  options?: { maxTokens?: number; timeoutMs?: number; requireJson?: boolean }
): Promise<{
  text: string;
  modelUsed: string;
  keyUsed: string;
  provider: 'custom';
  endpointId: string;
  sourceKey: string;
} | null> {
  const completionUrl = buildCustomCompletionUrl(ep.baseUrl);
  if (!isSafePublicHttpsUrl(completionUrl) || !(await assertPublicHostnameResolves(completionUrl))) return null;
  const bKey = `custom:${ep.id}:${model}`;
  if (isCircuitOpen(registry, bKey)) return null;
  const timeoutMs = Math.min(Math.max(Number(options?.timeoutMs) || 32000, 6000), 48000);

  try {
    const started = Date.now();
    const resp = await fetch(completionUrl, {
      method: 'POST',
      redirect: 'manual',
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'WindowsFixWizard-ResilienceRouter/3.127.10'
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: sanitizedPrompt }],
        temperature: 0.3,
        ...(options?.maxTokens ? { max_tokens: options.maxTokens } : {})
      })
    });
    if ((resp.status >= 300 && resp.status < 400) || (resp.url && !isSafePublicHttpsUrl(resp.url))) {
      ep.consecutiveFailures = (ep.consecutiveFailures || 0) + 1;
      ep.lastError = '리다이렉트 또는 비안전 대상 URL 차단됨';
      tripCircuitBreaker(registry, bKey, `custom:${ep.id}` as any, 403, ep.lastError, 24);
      return null;
    }
    if (resp.ok) {
      const contentType = (resp.headers.get('content-type') || '').toLowerCase();
      const rawBody = await resp.text();
      const rawText = parseNonHtmlCompletionBody(rawBody, contentType);
      const checked = validateAiCompletionPayload(rawText, options?.requireJson);
      if (checked.ok) {
        const latencyMs = Date.now() - started;
        ep.consecutiveFailures = 0;
        ep.cooldownUntil = undefined;
        ep.lastError = undefined;
        ep.lastVerifiedAt = new Date().toISOString();
        ep.lastLatencyMs = latencyMs;
        if (ep.defaultModel !== model && (!ep.defaultModel || isCircuitOpen(registry, `custom:${ep.id}:${ep.defaultModel}`))) {
          ep.defaultModel = model;
        }
        saveAiModelRegistry(registry);
        return {
          text: checked.text,
          modelUsed: `${ep.name} (${model}) [Keyless]`,
          keyUsed: 'KEYLESS_CUSTOM',
          provider: 'custom',
          endpointId: ep.id,
          sourceKey: `custom:${ep.id}`
        };
      }
      if (rawText.trim() && options?.requireJson) {
        ep.lastError = `${model}: JSON 형식 미충족 또는 추론 미완성 응답 격리`;
        tripCircuitBreaker(registry, bKey, `custom:${ep.id}` as any, 422, ep.lastError, 0.5);
      } else {
        ep.lastError = `${model}: 빈 본문 또는 HTML 응답 격리`;
        tripCircuitBreaker(registry, bKey, `custom:${ep.id}` as any, 502, ep.lastError, 2);
      }
      return null;
    }

    const errText = await resp.text().catch(() => '');
    ep.lastError = `${model}: HTTP ${resp.status}${errText ? `: ${errText.slice(0, 80)}` : ''}`;
    if (resp.status === 400 || resp.status === 401 || resp.status === 403 || resp.status === 404) {
      // Per-model isolation so working sibling models on the same gateway remain callable
      tripCircuitBreaker(registry, bKey, `custom:${ep.id}` as any, resp.status, `${ep.name} HTTP ${resp.status}`, 6);
    } else if (resp.status === 429) {
      tripCircuitBreaker(registry, bKey, `custom:${ep.id}` as any, 429, `${ep.name} 일시 속도 제한 (HTTP 429)`, 0.25);
    } else {
      // Isolate the specific slow/5xx model briefly without poisoning healthy sibling models on the gateway
      tripCircuitBreaker(registry, bKey, `custom:${ep.id}` as any, resp.status || 503, `${ep.name} HTTP ${resp.status || 503}`, 0.5);
    }
  } catch (err: any) {
    ep.lastError = `${model}: ${String(err?.message || '연결 오류').slice(0, 120)}`;
    tripCircuitBreaker(registry, bKey, `custom:${ep.id}` as any, 504, `${ep.name} 타임아웃 격리`, 0.5);
  }
  return null;
}

export async function callCustomKeylessEndpoints(
  promptText: string,
  options?: {
    maxTokens?: number;
    timeoutMs?: number;
    registry?: AiModelRegistry;
  }
): Promise<{ text: string; modelUsed: string; keyUsed: string; provider: 'custom'; endpointId: string } | null> {
  const registry = options?.registry || loadAiModelRegistry();
  if (registry.keylessFallbackEnabled === false) return null;
  const endpoints = (registry.customKeylessEndpoints || [])
    .filter((ep) => {
      if (!ep.enabled || !isSafePublicHttpsUrl(ep.baseUrl)) return false;
      const cdMs = ep.cooldownUntil ? Date.parse(ep.cooldownUntil) : 0;
      return !(Number.isFinite(cdMs) && cdMs > Date.now());
    })
    .sort((a, b) => (b.lastScore || 0) - (a.lastScore || 0));

  if (endpoints.length === 0) return null;
  const sanitizedPrompt = sanitizePromptForKeylessEndpoint(promptText);

  for (const ep of endpoints) {
    const candidateModels = Array.from(
      new Set([ep.defaultModel, ...(ep.discoveredModels || [])].filter((m) => m && !m.startsWith('~') && !m.startsWith('scaledown/') && !isNonChatCatalogModel(m)))
    );
    for (const model of candidateModels.slice(0, 4)) {
      const res = await callSingleCustomKeylessEndpoint(ep, model, sanitizedPrompt, registry, options);
      if (res) return res;
    }
  }

  return null;
}

export async function callUnifiedKeylessPool(
  promptText: string,
  options?: {
    maxTokens?: number;
    timeoutMs?: number;
    maxCooldownWaitMs?: number;
    preferAlternateAfter?: string | null;
    registry?: AiModelRegistry;
    bypassEnabledCheck?: boolean;
    requireJson?: boolean;
  }
): Promise<{
  text: string;
  modelUsed: string;
  keyUsed: string;
  provider: ProviderId | 'custom';
  sourceKey: string;
  endpointId?: string;
} | null> {
  const registry = options?.registry || loadAiModelRegistry();
  if (!options?.bypassEnabledCheck && registry.keylessFallbackEnabled === false) return null;

  pruneExpiredCircuitBreakers(registry);
  const sanitizedPrompt = sanitizePromptForKeylessEndpoint(promptText);
  const timeoutMs = Math.min(Math.max(Number(options?.timeoutMs) || 32000, 8000), 48000);
  const triedKeys = new Set<string>();

  const tryCandidates = async (candidates: RankedKeylessCandidate[]) => {
    for (const cand of candidates) {
      if (triedKeys.has(cand.benchmarkKey)) continue;
      triedKeys.add(cand.benchmarkKey);
      if (cand.kind === 'builtin') {
        const res = await callExternalFreeProvider(cand.provider as Exclude<ProviderId, 'gemini'>, sanitizedPrompt, {
          registry,
          preferredModel: cand.modelId,
          maxTokens: options?.maxTokens,
          timeoutMs,
          maxCooldownWaitMs: 0,
          bypassEnabledCheck: options?.bypassEnabledCheck,
          requireJson: options?.requireJson
        });
        if (res && res.text) {
          return { ...res, sourceKey: cand.sourceKey };
        }
      } else if (cand.endpointId) {
        const ep = (registry.customKeylessEndpoints || []).find((e) => e.id === cand.endpointId);
        if (!ep || !ep.enabled) continue;
        const res = await callSingleCustomKeylessEndpoint(ep, cand.modelId, sanitizedPrompt, registry, {
          maxTokens: options?.maxTokens,
          timeoutMs,
          requireJson: options?.requireJson
        });
        if (res && res.text) {
          return res;
        }
      }
    }
    return null;
  };

  // Pass 1: Fast scan across ALL non-cooldown ranked keyless candidates (built-in + auto-discovered + manual)
  const fastCandidates = getRankedKeylessPool(registry, {
    preferAlternateAfter: options?.preferAlternateAfter,
    includeCooldownProviders: false
  });
  const pass1Hit = await tryCandidates(fastCandidates);
  if (pass1Hit) return pass1Hit;

  // Pass 2: If batch collection allows waiting out short provider cooldowns, retry cooldown-active built-ins
  const maxCooldownWaitMs = Math.max(0, Number(options?.maxCooldownWaitMs ?? 0));
  if (maxCooldownWaitMs > 0) {
    const cooldownCandidates = getRankedKeylessPool(registry, {
      preferAlternateAfter: options?.preferAlternateAfter,
      includeCooldownProviders: true
    }).filter((c) => c.kind === 'builtin' && !triedKeys.has(c.benchmarkKey));

    for (const cand of cooldownCandidates.slice(0, 3)) {
      const res = await callExternalFreeProvider(cand.provider as Exclude<ProviderId, 'gemini'>, sanitizedPrompt, {
        registry,
        preferredModel: cand.modelId,
        maxTokens: options?.maxTokens,
        timeoutMs,
        maxCooldownWaitMs,
        bypassEnabledCheck: options?.bypassEnabledCheck,
        requireJson: options?.requireJson
      });
      if (res && res.text) {
        return { ...res, sourceKey: cand.sourceKey };
      }
    }
  }

  // Pass 3: Guarded on-demand keyless recovery (at most once per 5 minutes) when all ranked pools are locked or exhausted
  if (Date.now() - lastOnDemandKeylessRecoveryAt >= 5 * 60 * 1000) {
    lastOnDemandKeylessRecoveryAt = Date.now();
    try {
      for (const ep of registry.customKeylessEndpoints || []) {
        if (ep.origin === 'auto-catalog' || ep.origin === 'auto-web-search') {
          ep.enabled = true;
          ep.consecutiveFailures = 0;
          ep.cooldownUntil = undefined;
        }
      }
      const dirRes = await discoverKeylessCandidatesFromPublicDirectories();
      if (dirRes.candidates.length > 0) {
        await verifyAndAutoActivateKeylessCandidates(registry, dirRes.candidates);
        saveAiModelRegistry(registry);
      }
      const recoveredPool = getRankedKeylessPool(registry, { includeCooldownProviders: false });
      const recoveryHit = await tryCandidates(recoveredPool);
      if (recoveryHit) return recoveryHit;
    } catch (_) {}
  }

  return null;
}

export async function probeCustomKeylessEndpoint(
  endpoint: CustomKeylessEndpoint,
  promptText: string,
  maxTokens = 1200
): Promise<{
  isValid: boolean;
  endpointId: string;
  modelUsed: string;
  text?: string;
  latencyMs: number;
  httpStatus?: number;
  reason?: string;
}> {
  const started = Date.now();
  const completionUrl = buildCustomCompletionUrl(endpoint.baseUrl);
  if (!isSafePublicHttpsUrl(completionUrl) || !(await assertPublicHostnameResolves(completionUrl))) {
    return {
      isValid: false,
      endpointId: endpoint.id,
      modelUsed: endpoint.defaultModel,
      latencyMs: Date.now() - started,
      reason: '안전하지 않은 URL 또는 사설 IP DNS 차단됨 (공인 HTTPS 엔드포인트만 허용)'
    };
  }
  const model = endpoint.defaultModel || endpoint.discoveredModels?.[0] || '';
  const sanitizedPrompt = sanitizePromptForKeylessEndpoint(promptText);
  try {
    const resp = await fetch(completionUrl, {
      method: 'POST',
      redirect: 'manual',
      signal: AbortSignal.timeout(20000),
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'WindowsFixWizard-Probe/3.127.10'
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: sanitizedPrompt }],
        temperature: 0.2,
        max_tokens: maxTokens
      })
    });
    if ((resp.status >= 300 && resp.status < 400) || (resp.url && !isSafePublicHttpsUrl(resp.url))) {
      return {
        isValid: false,
        endpointId: endpoint.id,
        modelUsed: model,
        latencyMs: Date.now() - started,
        httpStatus: resp.status,
        reason: '리다이렉트 또는 비안전 대상 차단됨'
      };
    }
    const latencyMs = Date.now() - started;
    const rawBody = await resp.text().catch(() => '');
    if (resp.ok) {
      const text = parseNonHtmlCompletionBody(rawBody, (resp.headers.get('content-type') || '').toLowerCase());
      if (text.trim()) {
        return { isValid: true, endpointId: endpoint.id, modelUsed: model, text, latencyMs, httpStatus: resp.status };
      }
      return { isValid: false, endpointId: endpoint.id, modelUsed: model, latencyMs, httpStatus: resp.status, reason: 'HTML/챌린지 또는 빈 응답 반환' };
    }
    return {
      isValid: false,
      endpointId: endpoint.id,
      modelUsed: model,
      latencyMs,
      httpStatus: resp.status,
      reason: `HTTP ${resp.status}: ${rawBody.slice(0, 120) || resp.statusText}`
    };
  } catch (err: any) {
    return {
      isValid: false,
      endpointId: endpoint.id,
      modelUsed: model,
      latencyMs: Date.now() - started,
      reason: `연결 오류: ${err?.message || err}`
    };
  }
}

export async function probeExternalProvider(params: {
  provider: Exclude<ProviderId, 'gemini'>;
  modelOverride?: string;
  customKey?: string;
  cloudflareAccountId?: string;
  promptText: string;
  maxTokens?: number;
}): Promise<{
  isValid: boolean;
  provider: Exclude<ProviderId, 'gemini'>;
  modelUsed?: string;
  text?: string;
  latencyMs: number;
  httpStatus?: number;
  reason?: string;
}> {
  const started = Date.now();
  const { provider, promptText, maxTokens = 240 } = params;
  const registry = loadAiModelRegistry();
  const isKeyless = KEYLESS_PROVIDER_IDS.includes(provider);
  const creds = resolveProviderCredentials(provider, {
    customKey: params.customKey,
    cloudflareAccountId: params.cloudflareAccountId
  });

  if (!isKeyless) {
    if (provider === 'cloudflare' && (!creds.key || !creds.cloudflareAccountId)) {
      return {
        isValid: false,
        provider,
        latencyMs: Date.now() - started,
        reason: 'Cloudflare Account ID와 Workers AI API Token을 모두 입력하거나 서버 환경변수에 설정해 주세요.'
      };
    }
    if (provider !== 'cloudflare' && !creds.key) {
      return {
        isValid: false,
        provider,
        latencyMs: Date.now() - started,
        reason: `${provider.toUpperCase()} API 키가 입력되지 않았으며 서버 저장소에도 설정되어 있지 않습니다.`
      };
    }
  }

  const models = provider === 'openrouter'
    ? (registry.openrouterFreeModels?.length ? registry.openrouterFreeModels : registry.providerModels.openrouter)
    : provider === 'ovh'
      ? (registry.ovhModels?.length ? registry.ovhModels : registry.providerModels.ovh)
      : provider === 'pollinations'
        ? (registry.pollinationsModels?.length ? registry.pollinationsModels : registry.providerModels.pollinations)
        : provider === 'duckai'
          ? (registry.duckaiModels?.length ? registry.duckaiModels : registry.providerModels.duckai)
          : provider === 'deepinfra'
            ? (registry.deepinfraModels?.length ? registry.deepinfraModels : registry.providerModels.deepinfra)
            : provider === 'opencode'
              ? (registry.opencodeModels?.length ? registry.opencodeModels : registry.providerModels.opencode)
              : (registry.providerModels?.[provider] || DEFAULT_AI_MODEL_REGISTRY.providerModels[provider]);
  const primaryModel = (params.modelOverride || models[0] || DEFAULT_AI_MODEL_REGISTRY.providerModels[provider][0]).trim();

  const sanitizeForKeyless = isKeyless ? sanitizePromptForKeylessEndpoint(promptText) : promptText;

  try {
    if (provider === 'duckai') {
      const duckRes = await callDuckAiCompletion(sanitizeForKeyless, primaryModel, 20000);
      const latencyMs = Date.now() - started;
      if (duckRes.text.trim()) {
        return {
          isValid: true,
          provider,
          modelUsed: `duckai (${primaryModel})`,
          text: duckRes.text,
          latencyMs,
          httpStatus: duckRes.status
        };
      }
      return {
        isValid: false,
        provider,
        modelUsed: `duckai (${primaryModel})`,
        latencyMs,
        httpStatus: duckRes.status,
        reason: duckRes.errorReason || `Duck.ai 응답 없음 (HTTP ${duckRes.status})`
      };
    }

    let resp: Response;
    if (provider === 'cohere') {
      resp = await fetch('https://api.cohere.com/v2/chat', {
        method: 'POST',
        signal: AbortSignal.timeout(20000),
        headers: {
          Authorization: `Bearer ${creds.key}`,
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          model: primaryModel,
          messages: [{ role: 'user', content: sanitizeForKeyless }],
          temperature: 0.2,
          max_tokens: maxTokens
        })
      });
    } else if (provider === 'cloudflare') {
      resp = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(creds.cloudflareAccountId || '')}/ai/run/${primaryModel}`,
        {
          method: 'POST',
          signal: AbortSignal.timeout(20000),
          headers: { Authorization: `Bearer ${creds.key}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [{ role: 'user', content: sanitizeForKeyless }],
            max_tokens: maxTokens
          })
        }
      );
    } else {
      const endpointMap: Record<string, { url: string; headers: Record<string, string>; extraBody?: Record<string, any> }> = {
        groq: {
          url: 'https://api.groq.com/openai/v1/chat/completions',
          headers: { Authorization: `Bearer ${creds.key}` }
        },
        mistral: {
          url: 'https://api.mistral.ai/v1/chat/completions',
          headers: { Authorization: `Bearer ${creds.key}` }
        },
        nvidia: {
          url: 'https://integrate.api.nvidia.com/v1/chat/completions',
          headers: { Authorization: `Bearer ${creds.key}`, Accept: 'application/json' }
        },
        openrouter: {
          url: 'https://openrouter.ai/api/v1/chat/completions',
          headers: {
            Authorization: `Bearer ${creds.key}`,
            'HTTP-Referer': 'https://windows-fix-wizard.github.io',
            'X-Title': 'Windows Fix Wizard'
          }
        },
        huggingface: {
          url: 'https://router.huggingface.co/v1/chat/completions',
          headers: { Authorization: `Bearer ${creds.key}` }
        },
        cerebras: {
          url: 'https://api.cerebras.ai/v1/chat/completions',
          headers: { Authorization: `Bearer ${creds.key}` }
        },
        deepinfra: {
          url: 'https://api.deepinfra.com/v1/openai/chat/completions',
          headers: { Authorization: `Bearer ${creds.key}` }
        },
        opencode: {
          url: 'https://opencode.ai/zen/v1/chat/completions',
          headers: { Authorization: `Bearer ${creds.key}`, 'User-Agent': 'opencode/2.0.0' }
        },
        ovh: {
          url: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions',
          headers: { 'User-Agent': 'WindowsFixWizard-Probe/3.127.10' }
        },
        pollinations: {
          url: 'https://text.pollinations.ai/openai',
          headers: { 'User-Agent': 'WindowsFixWizard-Probe/3.127.10' },
          extraBody: { private: true }
        }
      };

      const targetSpec = endpointMap[provider];
      resp = await fetch(targetSpec.url, {
        method: 'POST',
        signal: AbortSignal.timeout(isKeyless ? 28000 : 20000),
        headers: {
          'Content-Type': 'application/json',
          ...targetSpec.headers
        },
        body: JSON.stringify({
          model: primaryModel,
          messages: [{ role: 'user', content: sanitizeForKeyless }],
          temperature: 0.2,
          max_tokens: maxTokens,
          ...(targetSpec.extraBody || {})
        })
      });
    }

    const latencyMs = Date.now() - started;
    const rawBody = await resp.text().catch(() => '');

    if (resp.ok) {
      let text = '';
      if (provider === 'cohere') {
        const parsed = JSON.parse(rawBody);
        text = extractCohereV2Text(parsed);
      } else if (provider === 'cloudflare') {
        const parsed = JSON.parse(rawBody);
        text = String(parsed?.result?.response || parsed?.result?.choices?.[0]?.message?.content || '');
      } else {
        text = parseNonHtmlCompletionBody(rawBody, (resp.headers.get('content-type') || '').toLowerCase());
      }
      if (!text.trim()) {
        return {
          isValid: false,
          provider,
          modelUsed: `${provider} (${primaryModel})`,
          latencyMs,
          httpStatus: resp.status,
          reason: '엔드포인트가 빈 응답을 반환했습니다.'
        };
      }
      return {
        isValid: true,
        provider,
        modelUsed: `${provider} (${primaryModel})`,
        text,
        latencyMs,
        httpStatus: resp.status
      };
    }

    if (resp.status === 401 || resp.status === 403) {
      return {
        isValid: false,
        provider,
        modelUsed: `${provider} (${primaryModel})`,
        latencyMs,
        httpStatus: resp.status,
        reason: `인증 실패 (HTTP ${resp.status}): API 키 또는 권한을 확인해 주세요.`
      };
    }
    if (resp.status === 402) {
      return {
        isValid: false,
        provider,
        modelUsed: `${provider} (${primaryModel})`,
        latencyMs,
        httpStatus: 402,
        reason: provider === 'huggingface'
          ? 'Hugging Face 무료 월간 크레딧이 소진되었습니다 (HTTP 402 Payment Required).'
          : `무료 크레딧 소진 (HTTP 402): ${rawBody.substring(0, 120)}`
      };
    }
    if (resp.status === 429) {
      const retryAfterRaw = resp.headers.get('retry-after');
      let retrySec = parseInt(retryAfterRaw || '', 10);
      if (!Number.isFinite(retrySec) && retryAfterRaw) {
        const parsedMs = Date.parse(retryAfterRaw);
        if (Number.isFinite(parsedMs)) {
          retrySec = Math.max(1, Math.round((parsedMs - Date.now()) / 1000));
        }
      }
      const maxCooldownSec =
        isKeyless && provider === 'ovh' ? 6 * 3600 : isKeyless && provider === 'pollinations' ? 3600 : 86400;
      const rawValidSec = Number.isFinite(retrySec) && retrySec > 0 ? retrySec : 0;
      const effectiveCooldownSec = rawValidSec > 0 ? Math.min(rawValidSec, maxCooldownSec) : 0;
      const humanWait = (() => {
        if (effectiveCooldownSec <= 0) return '';
        if (rawValidSec > maxCooldownSec) {
          return `최대 ${Math.round(maxCooldownSec / 3600)}시간 우회 대기`;
        }
        if (effectiveCooldownSec >= 86400) return `약 ${Math.round(effectiveCooldownSec / 86400)}일 후 재시도`;
        if (effectiveCooldownSec >= 3600) return `약 ${Math.round(effectiveCooldownSec / 3600)}시간 후 재시도`;
        if (effectiveCooldownSec >= 60) return `약 ${Math.round(effectiveCooldownSec / 60)}분 후 재시도`;
        return `${effectiveCooldownSec}초 후 재시도`;
      })();
      if (isKeyless && provider === 'ovh') {
        const cooldownMs = Math.min(Math.max((rawValidSec > 0 ? rawValidSec : 120) * 1000, 60 * 1000), 6 * 3600 * 1000);
        ovhCooldownUntil = Date.now() + cooldownMs;
        ovhCooldownMessage = `OVHcloud 익명 IP 한도 초과 (${humanWait || '일시 대기'})`;
      } else if (isKeyless && provider === 'pollinations') {
        const cooldownMs = Math.min(Math.max((rawValidSec > 0 ? rawValidSec : 60) * 1000, 30 * 1000), 3600 * 1000);
        pollinationsCooldownUntil = Date.now() + cooldownMs;
        pollinationsCooldownMessage = `Pollinations 공용 IP 한도 초과 (${humanWait || '일시 대기'})`;
      }
      const isOpenCodeLimit = provider === 'opencode' && /FreeUsageLimitError/i.test(rawBody);
      return {
        isValid: false,
        provider,
        modelUsed: `${provider} (${primaryModel})`,
        latencyMs,
        httpStatus: 429,
        reason: isOpenCodeLimit
          ? 'OpenCode Zen 무료 사용 한도 도달 (HTTP 429 FreeUsageLimitError · opencode.ai/auth 무료 계정 키 상태 확인 필요)'
          : `호출 속도 제한 (HTTP 429${humanWait ? ` · ${humanWait}` : ''}): 공용 익명 한도 도달로 타 모델로 우회합니다.`
      };
    }

    return {
      isValid: false,
      provider,
      modelUsed: `${provider} (${primaryModel})`,
      latencyMs,
      httpStatus: resp.status,
      reason: `HTTP ${resp.status}: ${rawBody.substring(0, 140) || resp.statusText}`
    };
  } catch (err: any) {
    return {
      isValid: false,
      provider,
      modelUsed: `${provider} (${primaryModel})`,
      latencyMs: Date.now() - started,
      reason: `연결 오류 또는 시간 초과: ${err?.message || err}`
    };
  }
}

export function getPollinationsRateLimitStatus(): {
  inCooldown: boolean;
  remainingSeconds: number;
  message: string;
} {
  const remainingMs = pollinationsCooldownUntil - Date.now();
  if (remainingMs > 0) {
    return {
      inCooldown: true,
      remainingSeconds: Math.max(1, Math.ceil(remainingMs / 1000)),
      message: pollinationsCooldownMessage || 'Pollinations rate limit active'
    };
  }
  return { inCooldown: false, remainingSeconds: 0, message: '' };
}

export function getKeylessRateLimitStatus(): {
  inCooldown: boolean;
  remainingSeconds: number;
  message: string;
  pollinations: { inCooldown: boolean; remainingSeconds: number; message: string };
  ovh: { inCooldown: boolean; remainingSeconds: number; message: string };
  duckai: { inCooldown: boolean; remainingSeconds: number; message: string };
} {
  const poll = getPollinationsRateLimitStatus();
  const ovhRemMs = ovhCooldownUntil - Date.now();
  const ovh = ovhRemMs > 0
    ? { inCooldown: true, remainingSeconds: Math.max(1, Math.ceil(ovhRemMs / 1000)), message: ovhCooldownMessage || 'OVHcloud rate limit active' }
    : { inCooldown: false, remainingSeconds: 0, message: '' };
  const duckRemMs = duckaiCooldownUntil - Date.now();
  const duckai = duckRemMs > 0
    ? { inCooldown: true, remainingSeconds: Math.max(1, Math.ceil(duckRemMs / 1000)), message: duckaiCooldownMessage || 'Duck.ai challenge cooldown active' }
    : { inCooldown: false, remainingSeconds: 0, message: '' };
  const allCooling = poll.inCooldown && ovh.inCooldown && duckai.inCooldown;
  return {
    inCooldown: allCooling,
    remainingSeconds: allCooling ? Math.min(poll.remainingSeconds, ovh.remainingSeconds, duckai.remainingSeconds) : 0,
    message: allCooling ? `${ovh.message} / ${poll.message} / ${duckai.message}` : '',
    pollinations: poll,
    ovh,
    duckai
  };
}

export interface AiProviderRecoveryItem {
  id: string;
  label: string;
  kind: 'gemini' | 'keyed-free' | 'keyless-builtin' | 'keyless-custom';
  status: 'ready' | 'cooldown' | 'daily-reset' | 'circuit-open' | 'unconfigured';
  remainingSec: number;
  recoveryAt: number | null;
  reason?: string;
}

export function computeKeylessRecoveryWindow(registryInput?: AiModelRegistry): {
  readyProvidersCount: number;
  earliestCooldownRecoveryAt: number | null;
  earliestCooldownWaitSec: number;
  keylessEnabled: boolean;
  huggingfaceCooldownUntil: number;
  providers: AiProviderRecoveryItem[];
} {
  const registry = registryInput || loadAiModelRegistry();
  const now = Date.now();
  const readiness = getProviderServerReadiness(registry);
  const providers: AiProviderRecoveryItem[] = [];
  const recoveryCandidates: number[] = [];
  let readyProvidersCount = 0;

  const getEarliestCircuitExpiry = (matchPrefix: string): number | null => {
    let earliest: number | null = null;
    for (const [cbKey, cb] of Object.entries(registry.circuitBreakers || {})) {
      if (!cb) continue;
      if (cb.provider === matchPrefix || cbKey.startsWith(`${matchPrefix}:`)) {
        const expMs = cb.expiresAt ? Date.parse(cb.expiresAt) : 0;
        if (Number.isFinite(expMs) && expMs > now) {
          if (earliest === null || expMs < earliest) earliest = expMs;
        }
      }
    }
    return earliest;
  };

  // 1) Configured keyed free-tier providers
  const keyedList: Exclude<ProviderId, 'gemini'>[] = [
    'groq',
    'mistral',
    'nvidia',
    'cohere',
    'openrouter',
    'cloudflare',
    'huggingface',
    'opencode',
    'cerebras',
    'deepinfra'
  ];
  for (const pid of keyedList) {
    const info = readiness[pid];
    if (!info?.configured) continue;

    if (pid === 'huggingface' && huggingface402Until > now) {
      const remSec = Math.max(1, Math.ceil((huggingface402Until - now) / 1000));
      providers.push({
        id: pid,
        label: 'Hugging Face Router',
        kind: 'keyed-free',
        status: 'cooldown',
        remainingSec: remSec,
        recoveryAt: huggingface402Until,
        reason: 'Free monthly quota cooldown (HTTP 402)'
      });
      recoveryCandidates.push(huggingface402Until);
      continue;
    }

    const models = pid === 'openrouter'
      ? (registry.openrouterFreeModels?.length ? registry.openrouterFreeModels : registry.providerModels.openrouter)
      : pid === 'deepinfra'
        ? (registry.deepinfraModels?.length ? registry.deepinfraModels : registry.providerModels.deepinfra)
        : pid === 'opencode'
          ? (registry.opencodeModels?.length ? registry.opencodeModels : registry.providerModels.opencode)
          : (registry.providerModels[pid] || DEFAULT_AI_MODEL_REGISTRY.providerModels[pid] || []);

    const hasHealthyModel = (models || []).some((m) => !isProviderModelCircuitOpen(registry, pid, m));
    if (hasHealthyModel) {
      readyProvidersCount++;
      providers.push({
        id: pid,
        label: pid.toUpperCase(),
        kind: 'keyed-free',
        status: 'ready',
        remainingSec: 0,
        recoveryAt: null
      });
    } else {
      const earliestCb = getEarliestCircuitExpiry(pid);
      const recAt = earliestCb || (now + 30 * 60 * 1000);
      providers.push({
        id: pid,
        label: pid.toUpperCase(),
        kind: 'keyed-free',
        status: 'circuit-open',
        remainingSec: Math.max(1, Math.ceil((recAt - now) / 1000)),
        recoveryAt: recAt,
        reason: 'All configured models temporarily circuit-broken'
      });
      recoveryCandidates.push(recAt);
    }
  }

  // 2) Built-in & custom keyless providers
  const keylessEnabled = registry.keylessFallbackEnabled !== false;
  if (keylessEnabled) {
    const builtinSpecs: Array<{ id: 'ovh' | 'pollinations' | 'duckai'; label: string; until: number; msg: string; models: string[] }> = [
      {
        id: 'ovh',
        label: 'OVH AI Endpoints',
        until: ovhCooldownUntil,
        msg: ovhCooldownMessage || 'OVH rate limit cooldown',
        models: registry.ovhModels?.length ? registry.ovhModels : registry.providerModels.ovh
      },
      {
        id: 'pollinations',
        label: 'Pollinations Text',
        until: pollinationsCooldownUntil,
        msg: pollinationsCooldownMessage || 'Pollinations rate limit cooldown',
        models: registry.pollinationsModels?.length ? registry.pollinationsModels : registry.providerModels.pollinations
      },
      {
        id: 'duckai',
        label: 'Duck.ai Anonymous',
        until: duckaiCooldownUntil,
        msg: duckaiCooldownMessage || 'Duck.ai challenge cooldown',
        models: registry.duckaiModels?.length ? registry.duckaiModels : registry.providerModels.duckai
      }
    ];

    for (const spec of builtinSpecs) {
      if (spec.until > now) {
        const remSec = Math.max(1, Math.ceil((spec.until - now) / 1000));
        providers.push({
          id: spec.id,
          label: spec.label,
          kind: 'keyless-builtin',
          status: 'cooldown',
          remainingSec: remSec,
          recoveryAt: spec.until,
          reason: spec.msg
        });
        recoveryCandidates.push(spec.until);
        continue;
      }

      const healthyModels = (spec.models || []).filter((m) => {
        const bKey = `${spec.id}:${m}`;
        return !isCircuitOpen(registry, bKey) && registry.modelBenchmarks?.[bKey]?.status !== 'quarantined';
      });
      if (healthyModels.length > 0) {
        readyProvidersCount++;
        providers.push({
          id: spec.id,
          label: spec.label,
          kind: 'keyless-builtin',
          status: 'ready',
          remainingSec: 0,
          recoveryAt: null
        });
      } else {
        const earliestCb = getEarliestCircuitExpiry(spec.id);
        const recAt = earliestCb || (now + 15 * 60 * 1000);
        providers.push({
          id: spec.id,
          label: spec.label,
          kind: 'keyless-builtin',
          status: 'circuit-open',
          remainingSec: Math.max(1, Math.ceil((recAt - now) / 1000)),
          recoveryAt: recAt,
          reason: 'Models temporarily quarantined/circuit-open'
        });
        recoveryCandidates.push(recAt);
      }
    }

    for (const ep of registry.customKeylessEndpoints || []) {
      if (!ep.enabled || !isSafePublicHttpsUrl(ep.baseUrl)) continue;
      const epCooldownMs = ep.cooldownUntil ? Date.parse(ep.cooldownUntil) : 0;
      if (Number.isFinite(epCooldownMs) && epCooldownMs > now) {
        providers.push({
          id: `custom:${ep.id}`,
          label: ep.name || 'Custom Keyless Gateway',
          kind: 'keyless-custom',
          status: 'cooldown',
          remainingSec: Math.max(1, Math.ceil((epCooldownMs - now) / 1000)),
          recoveryAt: epCooldownMs,
          reason: ep.lastError || 'Endpoint cooldown active'
        });
        recoveryCandidates.push(epCooldownMs);
        continue;
      }

      const rawModels = Array.from(
        new Set([ep.defaultModel, ...(ep.discoveredModels || [])].filter((m) => m && !m.startsWith('~') && !m.startsWith('scaledown/') && !isNonChatCatalogModel(m)))
      ).slice(0, 6);
      const hasHealthyCustom = rawModels.some((m) => {
        const bKey = `custom:${ep.id}:${m}`;
        return !isCircuitOpen(registry, bKey) && registry.modelBenchmarks?.[bKey]?.status !== 'quarantined';
      });
      if (hasHealthyCustom) {
        readyProvidersCount++;
        providers.push({
          id: `custom:${ep.id}`,
          label: ep.name || 'Custom Keyless Gateway',
          kind: 'keyless-custom',
          status: 'ready',
          remainingSec: 0,
          recoveryAt: null
        });
      } else {
        const earliestCb = getEarliestCircuitExpiry(`custom:${ep.id}`);
        const recAt = earliestCb || (now + 20 * 60 * 1000);
        providers.push({
          id: `custom:${ep.id}`,
          label: ep.name || 'Custom Keyless Gateway',
          kind: 'keyless-custom',
          status: 'circuit-open',
          remainingSec: Math.max(1, Math.ceil((recAt - now) / 1000)),
          recoveryAt: recAt,
          reason: ep.lastError || 'Gateway models circuit-open'
        });
        recoveryCandidates.push(recAt);
      }
    }
  }

  const validRecoveryTimestamps = recoveryCandidates.filter((ts) => Number.isFinite(ts) && ts > now);
  const earliestCooldownRecoveryAt = validRecoveryTimestamps.length > 0 ? Math.min(...validRecoveryTimestamps) : null;
  const earliestCooldownWaitSec = earliestCooldownRecoveryAt
    ? Math.max(15, Math.ceil((earliestCooldownRecoveryAt - now) / 1000))
    : 0;

  return {
    readyProvidersCount,
    earliestCooldownRecoveryAt,
    earliestCooldownWaitSec,
    keylessEnabled,
    huggingfaceCooldownUntil: huggingface402Until > now ? huggingface402Until : 0,
    providers
  };
}

const KOREAN_JSON_BENCHMARK_PROMPT = `Windows 11 오류 코드 0x80070002에 대한 간단한 복구 정보를 반드시 JSON 객체 1개({"category":"업데이트","code":"0x80070002","title":"한국어 제목","symptoms":"한국어 증상 요약","script":"sfc /scannow"})로만 출력하세요. 마크다운 코드펜스나 설명 문장을 붙이지 마세요.`;

export function scoreKoreanJsonBenchmark(
  rawText: string,
  latencyMs: number
): { score: number; jsonValid: boolean; hasKorean: boolean; matchedFieldsCount: number } {
  const cleaned = stripMarkdownJsonFences(rawText || '');
  let parsedObj: Record<string, any> | null = null;
  try {
    const direct = JSON.parse(cleaned);
    parsedObj = Array.isArray(direct) ? direct[0] : direct;
  } catch {
    const startIdx = cleaned.indexOf('{');
    const endIdx = cleaned.lastIndexOf('}');
    if (startIdx !== -1 && endIdx > startIdx) {
      try {
        parsedObj = JSON.parse(cleaned.slice(startIdx, endIdx + 1));
      } catch {}
    }
  }

  const jsonValid = Boolean(parsedObj && typeof parsedObj === 'object' && !Array.isArray(parsedObj));
  let matchedFieldsCount = 0;
  if (jsonValid && parsedObj) {
    const requiredKeys = ['code', 'category', 'title', 'symptoms', 'script'];
    for (const k of requiredKeys) {
      if (typeof parsedObj[k] === 'string' && parsedObj[k].trim().length > 0) {
        matchedFieldsCount++;
      }
    }
  }

  const targetForHangul = jsonValid && parsedObj
    ? `${parsedObj.title || ''} ${parsedObj.symptoms || ''} ${parsedObj.category || ''}`
    : cleaned;
  const hasKorean = /[가-힣]{2,}/.test(targetForHangul);

  const latencyPts =
    latencyMs <= 1800 ? 15
      : latencyMs <= 4000 ? 12
        : latencyMs <= 8000 ? 8
          : latencyMs <= 16000 ? 4
            : 1;

  const score =
    (jsonValid ? 40 : 0) +
    matchedFieldsCount * 5 +
    (hasKorean ? 20 : 0) +
    latencyPts;

  return {
    score: Math.min(100, Math.max(0, score)),
    jsonValid,
    hasKorean,
    matchedFieldsCount
  };
}

function updateBenchmarkRecord(
  registry: AiModelRegistry,
  params: {
    key: string;
    provider: string;
    modelId: string;
    isKeyless: boolean;
    success: boolean;
    rawText?: string;
    latencyMs: number;
    httpStatus?: number;
    errorReason?: string;
  }
): ModelBenchmarkRecord {
  if (!registry.modelBenchmarks) registry.modelBenchmarks = {};
  const existing = registry.modelBenchmarks[params.key];
  const nowIso = new Date().toISOString();

  const isRateLimit429 = !params.success && (
    params.httpStatus === 429 ||
    String(params.errorReason || '').includes('HTTP 429') ||
    (params.httpStatus === 402 && /free.?limit|retry after/i.test(String(params.errorReason || '')))
  );

  const attempts = (existing?.attempts || 0) + 1;
  let successes = existing?.successes || 0;
  let consecutiveFailures = existing?.consecutiveFailures || 0;
  let newScore = existing?.koreanJsonScore || 0;

  const isTerminalModelError = !params.success && (
    params.httpStatus === 400 ||
    params.httpStatus === 401 ||
    params.httpStatus === 403 ||
    params.httpStatus === 404 ||
    /invalid model|bad_request|api key is required/i.test(String(params.errorReason || ''))
  );

  if (params.success && params.rawText) {
    const evalRes = scoreKoreanJsonBenchmark(params.rawText, params.latencyMs);
    newScore = existing && existing.attempts > 0
      ? Math.round(existing.koreanJsonScore * 0.35 + evalRes.score * 0.65)
      : evalRes.score;
    if (evalRes.jsonValid) {
      successes += 1;
      consecutiveFailures = 0;
    } else {
      consecutiveFailures += 1;
    }
  } else if (isRateLimit429) {
    // Shared anonymous IP 429 rate-limit is transient; cap failure escalation so valid models are not permanently quarantined
    consecutiveFailures = Math.min((existing?.consecutiveFailures || 0) + 1, 2);
    newScore = existing && existing.koreanJsonScore > 0
      ? Math.max(20, Math.round(existing.koreanJsonScore * 0.85))
      : 20;
  } else if (isTerminalModelError) {
    consecutiveFailures = Math.max(3, consecutiveFailures + 1);
    newScore = 0;
  } else {
    consecutiveFailures += 1;
    newScore = Math.max(0, Math.round((existing?.koreanJsonScore || 25) * 0.5));
  }

  const jsonPassRate = Math.round((successes / Math.max(1, attempts)) * 100);
  const status: ModelBenchmarkRecord['status'] =
    isTerminalModelError || (!isRateLimit429 && consecutiveFailures >= 3)
      ? 'quarantined'
      : (newScore >= 60 && consecutiveFailures === 0 ? 'verified' : 'warning');

  const record: ModelBenchmarkRecord = {
    key: params.key,
    provider: params.provider,
    modelId: params.modelId,
    isKeyless: params.isKeyless,
    koreanJsonScore: newScore,
    latencyMs: params.latencyMs,
    jsonPassRate,
    attempts,
    successes,
    consecutiveFailures,
    status,
    lastBenchmarkedAt: nowIso,
    lastError: params.success ? undefined : (params.errorReason || 'Probe failed').slice(0, 180)
  };
  registry.modelBenchmarks[params.key] = record;

  if (status === 'quarantined') {
    tripCircuitBreaker(registry, params.key, (params.provider as ProviderId) || 'pollinations', params.httpStatus || 503, `Auto-quarantined (${params.errorReason || `${consecutiveFailures} consecutive failures`})`.slice(0, 180), 6);
  }

  return record;
}

export async function benchmarkAndRotateModels(options?: {
  trigger?: ModelRotationHistoryEntry['trigger'];
  registry?: AiModelRegistry;
  geminiUsable?: boolean;
}): Promise<{
  registry: AiModelRegistry;
  benchmarkedCount: number;
  rotated: boolean;
  activePrimaryProvider: string | null;
  activePrimaryModel: string | null;
  topKeylessProvider: string | null;
  topKeylessModel: string | null;
  results: ModelBenchmarkRecord[];
}> {
  const registry = options?.registry || loadAiModelRegistry();
  pruneExpiredCircuitBreakers(registry);
  if (!registry.modelBenchmarks) registry.modelBenchmarks = {};
  if (!Array.isArray(registry.rotationHistory)) registry.rotationHistory = [];

  const prevPrimaryProvider = registry.activePrimaryProvider || registry.providerOrder[0] || null;
  const prevPrimaryModel = registry.activePrimaryModel || null;
  const results: ModelBenchmarkRecord[] = [];
  const readiness = getProviderServerReadiness(registry);

  const probeJobs: Array<() => Promise<void>> = [];

  // 1. Keyless providers (Pollinations sequential up to 2 stopping on 402/429, OVH sequential up to 3 stopping on 429, Duck.ai top 1)
  if (registry.keylessFallbackEnabled !== false) {
    if (Date.now() >= pollinationsCooldownUntil) {
      const pollModels = (registry.pollinationsModels?.length ? registry.pollinationsModels : registry.providerModels.pollinations)
        .filter((m) => !isCircuitOpen(registry, `pollinations:${m}`))
        .slice(0, 2);
      if (pollModels.length > 0) {
        probeJobs.push(async () => {
          for (const model of pollModels) {
            if (Date.now() < pollinationsCooldownUntil) break;
            const res = await probeExternalProvider({
              provider: 'pollinations',
              modelOverride: model,
              promptText: KOREAN_JSON_BENCHMARK_PROMPT,
              maxTokens: 1200
            });
            results.push(updateBenchmarkRecord(registry, {
              key: `pollinations:${model}`,
              provider: 'pollinations',
              modelId: model,
              isKeyless: true,
              success: res.isValid,
              rawText: res.text,
              latencyMs: res.latencyMs,
              httpStatus: res.httpStatus,
              errorReason: res.reason
            }));
            if (res.httpStatus === 429 || res.httpStatus === 402) break;
          }
        });
      }
    }

    if (Date.now() >= ovhCooldownUntil) {
      const ovhModels = (registry.ovhModels?.length ? registry.ovhModels : registry.providerModels.ovh)
        .filter((m) => !isNonChatCatalogModel(m) && !isCircuitOpen(registry, `ovh:${m}`))
        .slice(0, 3);
      if (ovhModels.length > 0) {
        probeJobs.push(async () => {
          for (const model of ovhModels) {
            if (Date.now() < ovhCooldownUntil) break;
            const res = await probeExternalProvider({
              provider: 'ovh',
              modelOverride: model,
              promptText: KOREAN_JSON_BENCHMARK_PROMPT,
              maxTokens: 1200
            });
            results.push(updateBenchmarkRecord(registry, {
              key: `ovh:${model}`,
              provider: 'ovh',
              modelId: model,
              isKeyless: true,
              success: res.isValid,
              rawText: res.text,
              latencyMs: res.latencyMs,
              httpStatus: res.httpStatus,
              errorReason: res.reason
            }));
            if (res.httpStatus === 429) break;
          }
        });
      }
    }

    if (Date.now() >= duckaiCooldownUntil) {
      const duckModel = (registry.duckaiModels?.[0] || registry.providerModels.duckai?.[0] || 'gpt-4o-mini');
      if (!isCircuitOpen(registry, `duckai:${duckModel}`)) {
        probeJobs.push(async () => {
          const res = await probeExternalProvider({
            provider: 'duckai',
            modelOverride: duckModel,
            promptText: KOREAN_JSON_BENCHMARK_PROMPT,
            maxTokens: 1200
          });
          if (!res.isValid && res.reason?.includes('x-vqd-hash-1')) {
            return;
          }
          results.push(updateBenchmarkRecord(registry, {
            key: `duckai:${duckModel}`,
            provider: 'duckai',
            modelId: duckModel,
            isKeyless: true,
            success: res.isValid,
            rawText: res.text,
            latencyMs: res.latencyMs,
            errorReason: res.reason
          }));
        });
      }
    }

    // Enabled custom & auto-discovered keyless HTTPS endpoints (probe default + up to 2 fallback candidates if default fails)
    const customEps = (registry.customKeylessEndpoints || [])
      .filter((ep) => ep.enabled && isSafePublicHttpsUrl(ep.baseUrl))
      .slice(0, 6);
    for (const ep of customEps) {
      probeJobs.push(async () => {
        const candidateModels = Array.from(
          new Set([ep.defaultModel, ...(ep.discoveredModels || [])].filter((m) => m && !m.startsWith('~') && !m.startsWith('scaledown/') && !isNonChatCatalogModel(m)))
        )
          .filter((m) => !isCircuitOpen(registry, `custom:${ep.id}:${m}`))
          .slice(0, 3);

        let wonRec: ModelBenchmarkRecord | null = null;
        let lastRec: ModelBenchmarkRecord | null = null;
        for (const candModel of candidateModels) {
          const tempEp = candModel === ep.defaultModel ? ep : { ...ep, defaultModel: candModel };
          const res = await probeCustomKeylessEndpoint(tempEp, KOREAN_JSON_BENCHMARK_PROMPT, 1400);
          const rec = updateBenchmarkRecord(registry, {
            key: `custom:${ep.id}:${candModel}`,
            provider: `custom:${ep.id}`,
            modelId: candModel,
            isKeyless: true,
            success: res.isValid,
            rawText: res.text,
            latencyMs: res.latencyMs,
            httpStatus: res.httpStatus,
            errorReason: res.reason
          });
          results.push(rec);
          lastRec = rec;
          if (res.isValid && rec.koreanJsonScore >= 55) {
            wonRec = rec;
            ep.defaultModel = candModel;
            ep.cooldownUntil = undefined;
            break;
          }
        }
        const summaryRec = wonRec || lastRec;
        if (summaryRec) {
          ep.lastVerifiedAt = summaryRec.lastBenchmarkedAt;
          ep.lastLatencyMs = summaryRec.latencyMs;
          ep.lastScore = summaryRec.koreanJsonScore;
          ep.lastError = summaryRec.lastError;
          ep.consecutiveFailures = summaryRec.consecutiveFailures;
          if (!wonRec && summaryRec.status === 'quarantined') {
            ep.cooldownUntil = new Date(Date.now() + 20 * 60 * 1000).toISOString();
          }
        }
      });
    }
  }

  // 2. Configured keyed free-tier providers (top 1 model each)
  const keyedList: Exclude<ProviderId, 'gemini'>[] = ['groq', 'mistral', 'nvidia', 'cohere', 'openrouter', 'cloudflare', 'huggingface', 'opencode', 'cerebras', 'deepinfra'];
  for (const pid of keyedList) {
    if (!readiness[pid]?.configured) continue;
    if (pid === 'huggingface' && Date.now() < huggingface402Until) continue;
    const candidateModel = (pid === 'openrouter'
      ? (registry.openrouterFreeModels?.[0] || registry.providerModels.openrouter[0])
      : pid === 'deepinfra'
        ? (registry.deepinfraModels?.[0] || registry.providerModels.deepinfra[0])
        : pid === 'opencode'
          ? (registry.opencodeModels?.[0] || registry.providerModels.opencode[0])
          : registry.providerModels[pid]?.[0]);
    if (!candidateModel || isCircuitOpen(registry, `${pid}:${candidateModel}`)) continue;
    probeJobs.push(async () => {
      const res = await probeExternalProvider({
        provider: pid,
        modelOverride: candidateModel,
        promptText: KOREAN_JSON_BENCHMARK_PROMPT,
        maxTokens: 1200
      });
      results.push(updateBenchmarkRecord(registry, {
        key: `${pid}:${candidateModel}`,
        provider: pid,
        modelId: candidateModel,
        isKeyless: false,
        success: res.isValid,
        rawText: res.text,
        latencyMs: res.latencyMs,
        errorReason: res.reason
      }));
    });
  }

  // Execute probes with concurrency limit = 3 to respect upstream RPMs
  const CONCURRENCY = 3;
  for (let i = 0; i < probeJobs.length; i += CONCURRENCY) {
    await Promise.all(probeJobs.slice(i, i + CONCURRENCY).map((fn) => fn().catch(() => {})));
  }

  // Sort models within each keyless provider by benchmark score (verified > warning > quarantined, then score desc, then latency asc)
  const sortProviderModelList = (pid: Exclude<ProviderId, 'gemini'>, list: string[]): string[] => {
    const statusWeight = (st?: string) => (st === 'verified' ? 3 : st === 'warning' ? 2 : st === 'quarantined' ? 0 : 1);
    return [...list].sort((a, b) => {
      const ra = registry.modelBenchmarks?.[`${pid}:${a}`];
      const rb = registry.modelBenchmarks?.[`${pid}:${b}`];
      const wa = statusWeight(ra?.status);
      const wb = statusWeight(rb?.status);
      if (wa !== wb) return wb - wa;
      const sa = ra?.koreanJsonScore ?? -1;
      const sb = rb?.koreanJsonScore ?? -1;
      if (sa !== sb) return sb - sa;
      return (ra?.latencyMs ?? 99999) - (rb?.latencyMs ?? 99999);
    });
  };

  if (registry.pollinationsModels?.length) {
    registry.pollinationsModels = sortProviderModelList('pollinations', registry.pollinationsModels);
    registry.providerModels.pollinations = [...registry.pollinationsModels];
  }
  if (registry.ovhModels?.length) {
    registry.ovhModels = sortProviderModelList('ovh', registry.ovhModels);
    registry.providerModels.ovh = [...registry.ovhModels];
  }
  if (registry.duckaiModels?.length) {
    registry.duckaiModels = sortProviderModelList('duckai', registry.duckaiModels);
    registry.providerModels.duckai = [...registry.duckaiModels];
  }
  if (registry.opencodeModels?.length) {
    registry.opencodeModels = sortProviderModelList('opencode', registry.opencodeModels);
    registry.providerModels.opencode = [...registry.opencodeModels];
  }

  // Sort custom & auto-discovered keyless endpoints by score desc / latency asc
  if (Array.isArray(registry.customKeylessEndpoints) && registry.customKeylessEndpoints.length > 1) {
    registry.customKeylessEndpoints.sort((a, b) => {
      if (a.enabled !== b.enabled) return a.enabled ? -1 : 1;
      const sa = a.lastScore ?? -1;
      const sb = b.lastScore ?? -1;
      if (sa !== sb) return sb - sa;
      return (a.lastLatencyMs ?? 99999) - (b.lastLatencyMs ?? 99999);
    });
  }

  // Rank built-in keyless providers by best top model score
  const getBestScoreForProvider = (pid: ProviderId): { score: number; latencyMs: number; model: string } => {
    const models = pid === 'pollinations'
      ? (registry.pollinationsModels || registry.providerModels.pollinations)
      : pid === 'ovh'
        ? (registry.ovhModels || registry.providerModels.ovh)
        : pid === 'duckai'
          ? (registry.duckaiModels || registry.providerModels.duckai)
          : pid === 'opencode'
            ? (registry.opencodeModels || registry.providerModels.opencode)
            : (registry.providerModels[pid as Exclude<ProviderId, 'gemini'>] || []);
    const first = models[0] || '';
    const rec = registry.modelBenchmarks?.[`${pid}:${first}`];
    return {
      score: rec ? (rec.status === 'quarantined' ? -10 : rec.koreanJsonScore) : -1,
      latencyMs: rec?.latencyMs ?? 99999,
      model: first
    };
  };

  const sortedKeyless = [...KEYLESS_PROVIDER_IDS].sort((a, b) => {
    const ba = getBestScoreForProvider(a);
    const bb = getBestScoreForProvider(b);
    if (ba.score !== bb.score) return bb.score - ba.score;
    return ba.latencyMs - bb.latencyMs;
  });

  const nonKeylessOrder = registry.providerOrder.filter((p) => !KEYLESS_PROVIDER_IDS.includes(p));
  registry.providerOrder = normalizeProviderOrder(
    registry.routingPolicy === 'keyless-auto'
      ? [...sortedKeyless, ...nonKeylessOrder]
      : [...nonKeylessOrder, ...sortedKeyless],
    registry.routingPolicy
  );

  // Unified keyless winner across BOTH built-in keyless providers and auto-discovered/custom keyless endpoints
  const unifiedPool = getRankedKeylessPool(registry, { includeCooldownProviders: true });
  const topUnified = unifiedPool[0] || null;
  const topKeylessProvider = topUnified
    ? (topUnified.kind === 'custom' ? `custom:${topUnified.endpointId}` : topUnified.provider)
    : (sortedKeyless[0] || 'ovh');
  const topKeylessModel = topUnified?.modelId || getBestScoreForProvider((sortedKeyless[0] || 'ovh') as ProviderId).model || null;
  const topUnifiedScore = topUnified?.score ?? getBestScoreForProvider((sortedKeyless[0] || 'ovh') as ProviderId).score;
  const topUnifiedLatency = topUnified?.latencyMs ?? getBestScoreForProvider((sortedKeyless[0] || 'ovh') as ProviderId).latencyMs;

  let nextPrimaryProvider: string = registry.routingPolicy === 'keyless-auto' ? topKeylessProvider : (registry.providerOrder[0] || 'gemini');
  let nextPrimaryModel: string | null = null;
  if (nextPrimaryProvider === 'gemini' && (options?.geminiUsable === false || !readiness?.gemini?.configured)) {
    const healthyKeyedFallback = (registry.providerOrder || []).find(
      (pid) => pid !== 'gemini' && Boolean(readiness?.[pid]?.configured)
    );
    nextPrimaryProvider = healthyKeyedFallback || topKeylessProvider;
  }
  if (nextPrimaryProvider === 'gemini') {
    nextPrimaryModel = getHealthyGeminiCandidates('auto', registry)[0] || 'gemini-4-hydrogen';
  } else if (nextPrimaryProvider.startsWith('custom:')) {
    nextPrimaryModel = topKeylessModel;
  } else {
    nextPrimaryModel = getBestScoreForProvider(nextPrimaryProvider as ProviderId).model || null;
  }

  const now = Date.now();
  const intervalHours = registry.rotationIntervalHours || 6;
  registry.lastRotationAt = new Date(now).toISOString();
  registry.nextRotationAt = new Date(now + intervalHours * 3600 * 1000).toISOString();
  registry.activePrimaryProvider = nextPrimaryProvider;
  registry.activePrimaryModel = nextPrimaryModel;

  const quarantinedCount = Object.keys(registry.circuitBreakers || {}).length;
  if (registry.keylessDiscoverySummary) {
    registry.keylessDiscoverySummary.topKeylessKey = topUnified?.benchmarkKey || (topKeylessModel ? `${topKeylessProvider}:${topKeylessModel}` : null);
    registry.keylessDiscoverySummary.quarantinedCount = quarantinedCount;
  }

  const rotated = prevPrimaryProvider !== nextPrimaryProvider || prevPrimaryModel !== nextPrimaryModel;
  const trigger = options?.trigger || 'manual';
  const winningTargetProvider = registry.routingPolicy === 'keyless-auto' ? topKeylessProvider : nextPrimaryProvider;
  const winningTargetModel = registry.routingPolicy === 'keyless-auto' ? (topKeylessModel || nextPrimaryModel || '') : (nextPrimaryModel || topKeylessModel || '');
  const winningRecord = registry.modelBenchmarks?.[`${winningTargetProvider}:${winningTargetModel}`];

  const entry: ModelRotationHistoryEntry = {
    id: `rot-${now.toString(36)}`,
    rotatedAt: registry.lastRotationAt,
    trigger,
    provider: winningTargetProvider,
    fromModel: prevPrimaryModel,
    toModel: winningTargetModel || 'auto',
    score: winningRecord?.koreanJsonScore ?? (topUnifiedScore >= 0 ? topUnifiedScore : 0),
    latencyMs: winningRecord?.latencyMs ?? (topUnifiedLatency < 99999 ? topUnifiedLatency : 0),
    discoveredActivated: registry.keylessDiscoverySummary?.autoActivatedCount || 0,
    quarantinedCount,
    reason: rotated
      ? `Benchmark rotation (${trigger}): ${prevPrimaryModel || 'init'} -> ${winningTargetModel}`
      : `6h benchmark verification completed (${results.length} probed, top keyless: ${topKeylessProvider}:${topKeylessModel || 'n/a'})`
  };
  registry.rotationHistory = [entry, ...(registry.rotationHistory || [])].slice(0, 25);

  const pruneSummary = pruneAndRebalanceRegistryModels(registry);
  if (registry.keylessDiscoverySummary) {
    registry.keylessDiscoverySummary.quarantinedCount = pruneSummary.quarantinedRemaining;
  }

  // Merge latest on-disk telemetry so concurrent recordRegistryUsage increments during async probes are never lost
  mergeTelemetryFromDisk(registry);

  saveAiModelRegistry(registry, { skipTelemetryMerge: true });

  return {
    registry,
    benchmarkedCount: results.length,
    rotated,
    activePrimaryProvider: registry.activePrimaryProvider,
    activePrimaryModel: registry.activePrimaryModel,
    topKeylessProvider,
    topKeylessModel,
    results
  };
}

type DiscoverAndRotateResult = {
  discovery: Awaited<ReturnType<typeof discoverLiveModels>>;
  rotation: Awaited<ReturnType<typeof benchmarkAndRotateModels>> | null;
  skippedRotationReason?: string;
};

let activeDiscoverAndRotatePromise: Promise<DiscoverAndRotateResult> | null = null;

export function isDiscoverAndRotateInFlight(): boolean {
  return Boolean(activeDiscoverAndRotatePromise);
}

export async function discoverAndRotateModels(options?: {
  geminiApiKey?: string;
  geminiApiKeys?: string[];
  trigger?: ModelRotationHistoryEntry['trigger'];
  rotate?: boolean;
  forceIfStaleHours?: number;
}): Promise<DiscoverAndRotateResult> {
  if (activeDiscoverAndRotatePromise) {
    return activeDiscoverAndRotatePromise;
  }

  const run = async (): Promise<DiscoverAndRotateResult> => {
    const preRegistry = loadAiModelRegistry();
    if (options?.forceIfStaleHours && preRegistry.lastRotationAt && preRegistry.lastDiscoveryAt) {
      const rotAgeHours = (Date.now() - Date.parse(preRegistry.lastRotationAt)) / (3600 * 1000);
      const discAgeHours = (Date.now() - Date.parse(preRegistry.lastDiscoveryAt)) / (3600 * 1000);
      const discoveryFreshWindowHours = Math.min(4, options.forceIfStaleHours);
      if (
        Number.isFinite(rotAgeHours) &&
        rotAgeHours >= 0 &&
        rotAgeHours < options.forceIfStaleHours &&
        Number.isFinite(discAgeHours) &&
        discAgeHours >= 0 &&
        discAgeHours < discoveryFreshWindowHours
      ) {
        const cachedSummary = preRegistry.keylessDiscoverySummary;
        return {
          discovery: {
            registry: preRegistry,
            geminiDiscoveredCount: preRegistry.geminiModels?.length || 0,
            openrouterDiscoveredCount: preRegistry.openrouterFreeModels?.length || 0,
            pollinationsDiscoveredCount: preRegistry.pollinationsModels?.length || 0,
            ovhDiscoveredCount: preRegistry.ovhModels?.length || 0,
            duckaiDiscoveredCount: preRegistry.duckaiModels?.length || 0,
            nvidiaDiscoveredCount: preRegistry.providerModels?.nvidia?.length || 0,
            huggingfaceDiscoveredCount: preRegistry.providerModels?.huggingface?.length || 0,
            cohereDiscoveredCount: preRegistry.providerModels?.cohere?.length || 0,
            deepinfraDiscoveredCount: preRegistry.deepinfraModels?.length || 0,
            opencodeDiscoveredCount: preRegistry.opencodeModels?.length || 0,
            customKeylessCount: preRegistry.customKeylessEndpoints?.length || 0,
            catalogCandidatesFound: cachedSummary?.catalogCandidatesFound || 0,
            webSearchCandidatesFound: cachedSummary?.webSearchCandidatesFound || 0,
            autoActivatedCount: cachedSummary?.autoActivatedCount || 0,
            securityRejectedCount: cachedSummary?.securityRejectedCount || 0,
            invalidGeminiKeys: [],
            geminiWorking: true,
            errors: []
          },
          rotation: null,
          skippedRotationReason: `Last rotation (${rotAgeHours.toFixed(1)}h ago) & discovery (${discAgeHours.toFixed(1)}h ago) are both fresh`
        };
      }
    }

    const discovery = await discoverLiveModels({
      geminiApiKey: options?.geminiApiKey,
      geminiApiKeys: options?.geminiApiKeys,
      verifyNewKeylessCandidates: true
    });
    const registry = discovery.registry;

    if (options?.rotate === false || registry.autoRotateEnabled === false) {
      return {
        discovery,
        rotation: null,
        skippedRotationReason: options?.rotate === false ? 'Rotation disabled for this call' : 'Auto-rotation disabled in registry'
      };
    }

    if (options?.forceIfStaleHours && registry.lastRotationAt) {
      const ageHours = (Date.now() - new Date(registry.lastRotationAt).getTime()) / (3600 * 1000);
      if (Number.isFinite(ageHours) && ageHours < options.forceIfStaleHours) {
        return {
          discovery,
          rotation: null,
          skippedRotationReason: `Last rotation was ${ageHours.toFixed(1)}h ago (< ${options.forceIfStaleHours}h threshold)`
        };
      }
    }

    const rotation = await benchmarkAndRotateModels({
      trigger: options?.trigger || 'schedule-6h',
      registry,
      geminiUsable: discovery.geminiWorking
    });

    return { discovery, rotation };
  };

  activeDiscoverAndRotatePromise = run().finally(() => {
    activeDiscoverAndRotatePromise = null;
  });
  return activeDiscoverAndRotatePromise;
}

type AiUsageListener = (info: { provider: string; modelUsed: string; wasFailover: boolean }) => void;
const aiUsageListeners: AiUsageListener[] = [];

export function registerAiUsageListener(listener: AiUsageListener): void {
  if (typeof listener === 'function' && !aiUsageListeners.includes(listener)) {
    aiUsageListeners.push(listener);
  }
}

export function recordRegistryUsage(provider: ProviderId | 'custom' | string, modelUsed: string, wasFailover = false): void {
  try {
    const registry = loadAiModelRegistry();
    registry.telemetry.totalRequests = (registry.telemetry.totalRequests || 0) + 1;
    const normalizedProvider = provider.startsWith('custom:') ? 'custom' : provider;
    if (normalizedProvider === 'gemini') {
      registry.telemetry.geminiRequests = (registry.telemetry.geminiRequests || 0) + 1;
    } else {
      registry.telemetry.freeProviderRequests = (registry.telemetry.freeProviderRequests || 0) + 1;
      if (normalizedProvider === 'custom' || KEYLESS_PROVIDER_IDS.includes(normalizedProvider as ProviderId)) {
        registry.telemetry.keylessRequests = (registry.telemetry.keylessRequests || 0) + 1;
      }
    }
    if (wasFailover) {
      registry.telemetry.failoverSaves = (registry.telemetry.failoverSaves || 0) + 1;
    }
    const perUsage = registry.telemetry.perProviderUsage as Record<string, number>;
    perUsage[normalizedProvider] = (perUsage[normalizedProvider] || 0) + 1;
    registry.telemetry.lastProviderUsed = provider;
    registry.telemetry.lastModelUsed = modelUsed;
    registry.telemetry.lastUpdatedAt = new Date().toISOString();
    saveAiModelRegistry(registry, { skipTelemetryMerge: true });
    for (const listener of aiUsageListeners) {
      try {
        listener({ provider: normalizedProvider, modelUsed, wasFailover });
      } catch (_) {}
    }
  } catch (_) {}
}

export function pruneAndRebalanceRegistryModels(registry: AiModelRegistry): {
  prunedModels: string[];
  prunedOrphanBenchmarks: string[];
  quarantinedRemaining: number;
} {
  const prunedModels: string[] = [];
  const prunedOrphanBenchmarks: string[] = [];
  const benchmarks = registry.modelBenchmarks || {};
  const activeCustomIds = new Set(
    (registry.customKeylessEndpoints || [])
      .filter((ep) => ep && typeof ep.id === 'string')
      .map((ep) => ep.id)
  );

  // 1. Remove orphaned benchmarks belonging to deleted custom endpoints
  for (const [bKey] of Object.entries(benchmarks)) {
    if (bKey.startsWith('custom:')) {
      const parts = bKey.split(':');
      const epId = parts[1];
      if (epId && !activeCustomIds.has(epId)) {
        delete benchmarks[bKey];
        prunedOrphanBenchmarks.push(bKey);
      }
    }
  }

  // 2. Score helper so verified working models lead every provider list
  const getHealthRank = (provider: string, modelId: string): number => {
    const rec = benchmarks[`${provider}:${modelId}`];
    if (!rec) return 20; // unbenchmarked neutral
    if (rec.status === 'verified') return 300 + Number(rec.koreanJsonScore || 0) + Math.min(20, Number(rec.successes || 0));
    if (rec.status === 'warning') return 50 + Number(rec.koreanJsonScore || 0) - Math.min(30, Number(rec.consecutiveFailures || 0) * 5);
    return -1000; // quarantined
  };

  const pruneAndSortProvider = (provider: Exclude<ProviderId, 'gemini'>, list: string[] | undefined): string[] => {
    const source = Array.isArray(list) ? list : [];
    const unique = Array.from(new Set(source.map((m) => String(m || '').trim()).filter(Boolean)));
    const healthy = unique.filter((m) => {
      const rec = benchmarks[`${provider}:${m}`];
      if (rec?.status === 'quarantined') {
        prunedModels.push(`${provider}:${m}`);
        return false;
      }
      return true;
    });
    const base = healthy.length > 0 ? healthy : unique;
    return [...base].sort((a, b) => getHealthRank(provider, b) - getHealthRank(provider, a));
  };

  if (registry.providerModels) {
    for (const pid of ALL_EXTERNAL_PROVIDER_IDS) {
      if (Array.isArray(registry.providerModels[pid])) {
        registry.providerModels[pid] = pruneAndSortProvider(pid, registry.providerModels[pid]);
      }
    }
  }
  registry.pollinationsModels = pruneAndSortProvider('pollinations', registry.pollinationsModels);
  registry.ovhModels = pruneAndSortProvider('ovh', registry.ovhModels);
  registry.duckaiModels = pruneAndSortProvider('duckai', registry.duckaiModels);
  registry.openrouterFreeModels = pruneAndSortProvider('openrouter', registry.openrouterFreeModels);
  registry.deepinfraModels = pruneAndSortProvider('deepinfra', registry.deepinfraModels);
  registry.opencodeModels = pruneAndSortProvider('opencode', registry.opencodeModels);

  // Sync mirrored providerModels lists
  if (registry.providerModels) {
    if (registry.pollinationsModels.length > 0) registry.providerModels.pollinations = [...registry.pollinationsModels];
    if (registry.ovhModels.length > 0) registry.providerModels.ovh = [...registry.ovhModels];
    if (registry.duckaiModels.length > 0) registry.providerModels.duckai = [...registry.duckaiModels];
  }

  // 3. Prune quarantined models & reorder custom endpoint model lists by benchmark health
  for (const ep of registry.customKeylessEndpoints || []) {
    if (!ep || !Array.isArray(ep.discoveredModels) || ep.discoveredModels.length === 0) continue;
    const epKey = `custom:${ep.id}`;
    const filtered = ep.discoveredModels.filter((m) => {
      const rec = benchmarks[`${epKey}:${m}`];
      if (rec?.status === 'quarantined') {
        prunedModels.push(`${epKey}:${m}`);
        return false;
      }
      return true;
    });
    const sorted = (filtered.length > 0 ? filtered : ep.discoveredModels)
      .slice()
      .sort((a, b) => getHealthRank(epKey, b) - getHealthRank(epKey, a));
    ep.discoveredModels = sorted;
    if (sorted[0] && ep.defaultModel !== sorted[0]) {
      const topRec = benchmarks[`${epKey}:${sorted[0]}`];
      if (topRec?.status === 'verified') {
        ep.defaultModel = sorted[0];
      }
    }
  }

  // 4. Recompute accurate quarantined count from active benchmarks + open circuits
  const now = Date.now();
  const activeCircuitCount = Object.values(registry.circuitBreakers || {}).filter((cb) => {
    const expMs = cb?.expiresAt ? Date.parse(cb.expiresAt) : 0;
    return Number.isFinite(expMs) && expMs > now;
  }).length;
  const quarantinedBenchCount = Object.values(benchmarks).filter((b) => b?.status === 'quarantined').length;
  const quarantinedRemaining = Math.max(activeCircuitCount, quarantinedBenchCount);

  if (registry.keylessDiscoverySummary) {
    registry.keylessDiscoverySummary.quarantinedCount = quarantinedRemaining;
    const curTop = registry.keylessDiscoverySummary.topKeylessKey;
    if (curTop && (benchmarks[curTop]?.status === 'quarantined' || prunedOrphanBenchmarks.includes(curTop))) {
      registry.keylessDiscoverySummary.topKeylessKey = null;
    }
    if (!registry.keylessDiscoverySummary.topKeylessKey) {
      const bestVerified = Object.entries(benchmarks)
        .filter(([, rec]) => rec && rec.isKeyless && rec.status === 'verified')
        .sort((a, b) => (b[1].koreanJsonScore || 0) - (a[1].koreanJsonScore || 0))[0];
      if (bestVerified) {
        registry.keylessDiscoverySummary.topKeylessKey = bestVerified[0];
      }
    }
  }

  return {
    prunedModels,
    prunedOrphanBenchmarks,
    quarantinedRemaining
  };
}

