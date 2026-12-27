
export enum Type {
  TYPE_UNSPECIFIED = "TYPE_UNSPECIFIED",
  STRING = "STRING",
  NUMBER = "NUMBER",
  INTEGER = "INTEGER",
  BOOLEAN = "BOOLEAN",
  ARRAY = "ARRAY",
  OBJECT = "OBJECT",
  NULL = "NULL",
}

/**
 * Common Operation Types for Database Error Handling
 */
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

/**
 * Standardized Error Info for Database Operations
 */
export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string;
    email?: string | null;
    emailVerified?: boolean;
    isAnonymous?: boolean;
    tenantId?: string | null;
  };
}

/**
 * AI Response Schema for Troubleshooting Wizard
 */
export interface TroubleshootingResult {
  code?: string;
  title?: string;
  diagnosis: string;
  isScriptApplicable: boolean;
  script: string;
  scriptSafetyWarning: string;
  manualSteps: string[];
  sourceUrls: string[];
  brokenLinks?: string[];
  modelUsed?: string;
  isLocalFallback?: boolean;
  fallbackReason?: string;
  sourceLabel?: string;
}

/**
 * Definition for Known Windows Issues in Database
 */
export interface KnownIssue {
  id: string;
  category: string;
  hardwareComponent?: string;
  hardwareComponents?: string[];
  code: string;
  title: string;
  title_en?: string;
  symptoms: string;
  symptoms_en?: string;
  script?: string;
  manualSteps: string[];
  manualSteps_en?: string[];
  sourceUrls: string[];
  source?: string;
  windowsVersions?: string[];
  searchKeywords?: string[];
  upvoteCount?: number;
  upvotedBy?: string[];
  downvotedBy?: string[];
  isLatest?: boolean;
  createdAt?: any;
  updatedAt?: any;
  verifiedAt?: string;
  verificationStatus?: 'pending' | 'verified' | 'needs_update' | 'obsolete';
  aiFeedback?: string;
  hasBrokenLinks?: boolean;
  brokenLinks?: string[];
  lastLinkCheckAt?: string;
  linkRepairProposals?: LinkRepairProposal[];
  _aiReclassifiedAt?: string;
  category_en?: string;
  manual_steps_en?: string[];
  revisedManualSteps?: string[];
  revisedScript?: string;
  revisedSymptoms?: string;
}

export interface LinkRepairProposal {
  id: string;
  issueId: string;
  issueCode?: string;
  issueTitle?: string;
  originalUrl: string;
  originalHttpStatus?: number | null;
  proposedUrl: string;
  proposedTitle?: string;
  verifiedHttpStatus?: number | null;
  groundingDomain?: string;
  reason?: string;
  status: 'pending' | 'approved' | 'rejected';
  autoApplied?: boolean;
  aiProviderUsed?: string;
  aiModelUsed?: string;
  aiTier?: 'keyless' | 'free-key' | 'gemini-search' | 'manual';
  triggerSource?: 'scheduler-6h' | 'maintenance' | 'github-actions' | 'manual';
  githubSynced?: boolean;
  checkedAt: string;
  resolvedAt?: string;
}

export interface LinkAutoRepairReport {
  timestamp: string;
  triggerSource: 'scheduler-6h' | 'maintenance' | 'github-actions' | 'manual';
  scannedIssuesCount: number;
  brokenDetectedCount: number;
  selfHealedCount: number;
  processedBrokenUrlsCount: number;
  repairedCount: number;
  autoAppliedCount: number;
  queuedPendingCount: number;
  freeAiRepairedCount: number;
  geminiFallbackRepairedCount: number;
  skippedCount: number;
  githubSynced: boolean;
  githubSyncNote?: string;
  durationMs: number;
}

export interface LinkAutoRepairConfig {
  enabled: boolean;
  autoApplyVerified: boolean;
  autoSyncGithub: boolean;
  intervalHours: number;
  scanBatchSize: number;
  maxRepairsPerRun: number;
  failedUrlCooldowns?: Record<string, string>;
  lastAutoRepairAt: string | null;
  nextAutoRepairAt: string | null;
  lastReport: LinkAutoRepairReport | null;
  updatedAt?: string;
}

export interface WebhookTelemetryEvent {
  id: string;
  eventType: 'dataset-sync' | 'pages-deploy' | 'collector-heartbeat' | 'signature-rejected';
  source: string;
  status: 'success' | 'warning' | 'error';
  signatureValid: boolean;
  authMode: 'hmac-sha256' | 'cron-secret' | 'admin-bearer' | 'none';
  httpStatus: number;
  summary: string;
  timestamp: string;
  details?: Record<string, any>;
}

export interface TriangleNodeTelemetry {
  id: 'localServer' | 'githubRepo' | 'githubPages' | 'sharedWebhook';
  label: string;
  status: 'healthy' | 'warning' | 'error' | 'unconfigured';
  httpStatus?: number | null;
  latencyMs?: number | null;
  issueCount?: number | null;
  lastSyncedAt?: string | null;
  diagnosticCode?: string;
  message: string;
  targetUrl?: string;
}

export interface PreFlightSafetyReport {
  safetyRating: 'SECURE' | 'LOW_RISK' | 'SUSPICIOUS' | 'HIGH_ALERT';
  obfuscationScore: number;
  lintQualityScore: number;
  errorCount: number;
  warningCount: number;
  fixableCount: number;
  detectedRegistryTargets: string[];
  detectedCmdlets: string[];
  hasRollbackPreamble: boolean;
  isBlocked: boolean;
  blockReasons: string[];
}

/**
 * Administrative Log entry
 */
export interface AdminLog {
  id?: string;
  action: 'create' | 'update' | 'delete' | 'verify';
  targetId: string;
  details: string;
  severity: 'info' | 'warning' | 'error' | 'success';
  timestamp: any;
  adminEmail: string;
}

/**
 * User Search Activity Log
 */
export interface SearchLog {
  query: string;
  version: string;
  timestamp: any;
  userId?: string;
}

/**
 * User Feedback on Fixes
 */
export interface FeedbackLog {
  id?: string;
  issueId: string;
  issueTitle?: string;
  isSolved: boolean;
  comment?: string;
  timestamp: any;
  userId?: string;
}

/**
 * User Activity History
 */
export interface UserActivity {
  id?: string;
  userId: string;
  type: 'search' | 'view' | 'diagnosis' | 'bookmark';
  targetId?: string;
  query?: string;
  timestamp: any;
}

/**
 * Backend Activity/Sync Log
 */
export interface BackendLog {
  id: string;
  type: 'start' | 'success' | 'failure' | 'info';
  source: string;
  message: string;
  timestamp: any;
  details?: any;
}

/**
 * Visitor Session & Activity Log
 */
export interface VisitorLog {
  id?: string;
  visitorId: string;
  userId?: string;
  userEmail?: string;
  ip?: string;
  userAgent?: string;
  browser?: string;
  os?: string;
  deviceType?: 'desktop' | 'mobile' | 'tablet';
  language?: string;
  activeTab?: string;
  visitCount?: number;
  activityCount?: number;
  searchCount?: number;
  issueViewCount?: number;
  scriptCopyCount?: number;
  totalDwellMs?: number;
  initialReferrer?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  entryUrl?: string;
  isExcludedTraffic?: boolean;
  excludedReason?: '' | 'bot' | 'headless' | 'loopback' | 'preview' | 'opt_out';
  firstVisitedAt?: any;
  lastActiveAt: any;
  isBlocked?: boolean;
  blockReason?: string;
  autoBlocked?: boolean;
  blockedAt?: string;
}

export interface AutoBlockSettings {
  enableBotFilter: boolean;
  enableBurstFilter: boolean;
  maxRequestsPerMinute: number;
  enableAnomalyFilter: boolean;
}
