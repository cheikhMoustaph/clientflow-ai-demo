export type Language = 'ar' | 'fr' | 'en';
export type ThemeMode = 'light' | 'dark';
export type DemoRole = 'customer' | 'agent' | 'supervisor' | 'admin';

export type TicketStatus =
  | 'new'
  | 'open'
  | 'in_progress'
  | 'waiting_customer'
  | 'escalated'
  | 'resolved'
  | 'closed'
  | 'reopened';

export type TicketPriority = 'critical' | 'high' | 'medium' | 'low';

export type TicketCategory =
  | 'internet_outage'
  | 'slow_internet'
  | 'billing_dispute'
  | 'subscription_problem'
  | 'installation_request'
  | 'technical_issue'
  | 'service_cancellation'
  | 'general_inquiry';

export type Sentiment = 'frustrated' | 'negative' | 'neutral' | 'positive';

export type DepartmentId =
  | 'network_ops'
  | 'technical_support'
  | 'billing'
  | 'installations'
  | 'corporate_vip';

export type CityId =
  | 'nouakchott'
  | 'nouadhibou'
  | 'rosso'
  | 'atar'
  | 'kaedi'
  | 'kiffa'
  | 'zouerate';

export type ServiceType =
  | 'mobile'
  | 'fiber'
  | 'business_internet'
  | 'prepaid'
  | 'corporate';

export interface LocalizedText {
  ar: string;
  fr: string;
  en: string;
}

export interface Department {
  id: DepartmentId;
  name: LocalizedText;
  description: LocalizedText;
  leadName: string;
  email: string;
  targetSlaCompliance: number;
}

export interface StaffMember {
  id: string;
  name: string;
  role: 'agent' | 'supervisor' | 'admin';
  departmentId: DepartmentId;
  email: string;
  phone: string;
  status: 'online' | 'busy' | 'away' | 'offline';
  avatarInitials: string;
  languages: Language[];
  maxCapacity: number;
  shiftLabel: string;
  hireDate: string;
}

export interface Subscription {
  id: string;
  serviceType: ServiceType;
  planName: LocalizedText;
  msisdnOrCircuit: string;
  monthlyFeeMru: number;
  status: 'active' | 'degraded' | 'suspended';
  bandwidthMbps?: number;
  startDate: string;
}

export interface Invoice {
  id: string;
  number: string;
  month: string;
  amountMru: number;
  dueDate: string;
  status: 'paid' | 'pending' | 'overdue';
}

export interface Customer {
  id: string;
  accountCode: string;
  name: string;
  companyName?: string;
  segment: 'consumer' | 'smb' | 'corporate' | 'vip';
  city: CityId;
  neighborhood: string;
  email: string;
  phone: string;
  preferredLang: Language;
  joinedAt: string;
  subscriptions: Subscription[];
  invoices: Invoice[];
}

export interface TicketMessage {
  id: string;
  authorType: 'customer' | 'agent' | 'supervisor' | 'system' | 'ai_draft';
  authorName: string;
  body: string;
  createdAt: string; // ISO
  isInternal?: boolean;
  isAiAssisted?: boolean;
  attachments?: { name: string; sizeKb: number; type: string }[];
}

export interface CoachingNote {
  id: string;
  authorName: string;
  note: string;
  createdAt: string;
}

export interface SlaPolicy {
  priority: TicketPriority;
  firstResponseMinutes: number;
  resolutionMinutes: number;
  warningThresholdPercent: number;
  autoEscalateOnBreach: boolean;
  businessHoursOnly: boolean;
  label: LocalizedText;
}

export interface TicketSlaState {
  firstResponseDueAt: string;
  resolutionDueAt: string;
  firstRespondedAt?: string;
  resolvedAt?: string;
  pausedAt?: string;
  accumulatedPauseMinutes: number;
  firstResponseBreached: boolean;
  resolutionBreached: boolean;
  escalatedBySla: boolean;
}

export interface TicketSurvey {
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  submittedAt: string;
}

export interface Ticket {
  id: string;
  ticketNumber: string; // e.g., NVT-2026-1042
  customerId: string;
  departmentId: DepartmentId;
  assignedAgentId?: string;
  supervisorId?: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  sentiment: Sentiment;
  channel: 'portal' | 'email' | 'phone' | 'branch';
  city: CityId;
  serviceType: ServiceType;
  subject: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  reopenedCount: number;
  firstContactResolved: boolean;
  aiAssisted: boolean;
  aiConfidence: number;
  incidentId?: string;
  sla: TicketSlaState;
  messages: TicketMessage[];
  internalNotes: CoachingNote[];
  coachingNotes: CoachingNote[];
  followUpReminder?: string;
  survey?: TicketSurvey;
  qualityScore?: number; // 0-100
  tags: string[];
}

export interface NetworkIncident {
  id: string;
  code: string;
  city: CityId;
  title: LocalizedText;
  incidentType: LocalizedText;
  affectedService: ServiceType;
  severity: TicketPriority;
  status: 'investigating' | 'identified' | 'monitoring' | 'resolved';
  affectedCustomers: number;
  startedAt: string;
  etaResolution: string;
  linkedTicketIds: string[];
  summary: LocalizedText;
}

export interface KnowledgeArticleVersion {
  version: number;
  updatedAt: string;
  updatedBy: string;
  note: string;
}

export interface KnowledgeArticle {
  id: string;
  code: string;
  category:
    | 'internet_troubleshooting'
    | 'billing'
    | 'mobile_subscriptions'
    | 'fiber_installation'
    | 'corporate_services'
    | 'account_management'
    | 'faq';
  audience: 'both' | 'agent_only';
  title: LocalizedText;
  summary: LocalizedText;
  content: LocalizedText;
  steps: { ar: string[]; fr: string[]; en: string[] };
  tags: string[];
  views: number;
  helpfulCount: number;
  updatedAt: string;
  version: number;
  versions: KnowledgeArticleVersion[];
}

export interface AutomationExecution {
  id: string;
  ruleId: string;
  ticketNumber: string;
  executedAt: string;
  result: 'success' | 'skipped' | 'simulated';
  detail: LocalizedText;
}

export interface AutomationRule {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  trigger: LocalizedText;
  conditions: LocalizedText;
  actions: LocalizedText;
  enabled: boolean;
  runCount: number;
  lastRunAt: string;
  category: 'routing' | 'sla' | 'sentiment' | 'incident' | 'survey' | 'reminder';
}

export interface AppNotification {
  id: string;
  title: LocalizedText;
  body: LocalizedText;
  createdAt: string;
  read: boolean;
  targetRole: DemoRole | 'all';
  severity: 'info' | 'warning' | 'critical' | 'success';
  ticketId?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: DemoRole | 'system';
  action: string;
  entityType: 'ticket' | 'sla' | 'automation' | 'kb' | 'incident' | 'settings' | 'demo';
  entityRef: string;
  oldValue?: string;
  newValue?: string;
  detail: string;
}

export interface CompanySettings {
  companyName: string;
  country: string;
  timezone: string;
  currency: string;
  businessHoursStart: string;
  businessHoursEnd: string;
  workingDays: string[];
  autoAssignEnabled: boolean;
  demoModeWatermark: boolean;
  aiSimulationLabel: boolean;
  primarySupportEmail: string;
}

export interface RolePermissionMatrix {
  role: DemoRole;
  label: LocalizedText;
  permissions: {
    viewAllTickets: boolean;
    createTicket: boolean;
    replyToCustomer: boolean;
    reassignTicket: boolean;
    escalateTicket: boolean;
    approveEscalation: boolean;
    editSlaPolicies: boolean;
    editAutomations: boolean;
    editKnowledgeBase: boolean;
    exportReports: boolean;
    viewAuditLog: boolean;
    manageSettings: boolean;
  };
}

export interface FlowAiAnalysis {
  category: TicketCategory;
  categoryLabel: LocalizedText;
  issueTitle: LocalizedText;
  priority: TicketPriority;
  sentiment: Sentiment;
  departmentId: DepartmentId;
  confidence: number;
  explanation: LocalizedText;
  suggestedReply: LocalizedText;
  recommendedEscalation: boolean;
  escalationReason?: LocalizedText;
  slaRiskLevel: 'low' | 'moderate' | 'high' | 'critical';
  repeatedComplaintDetected: boolean;
  relatedTicketNumbers: string[];
  matchedArticles: KnowledgeArticle[];
  suggestedNextActions: LocalizedText[];
  fallbackToHuman: boolean;
}

export interface ClientFlowState {
  version: number;
  lang: Language;
  theme: ThemeMode;
  activeRole: DemoRole;
  activeCustomerId: string;
  activeAgentId: string;
  activeSupervisorId: string;
  simulatedNowIso: string;
  simulatedOffsetMinutes: number;
  departments: Department[];
  staff: StaffMember[];
  customers: Customer[];
  tickets: Ticket[];
  incidents: NetworkIncident[];
  articles: KnowledgeArticle[];
  slaPolicies: Record<TicketPriority, SlaPolicy>;
  automations: AutomationRule[];
  automationExecutions: AutomationExecution[];
  notifications: AppNotification[];
  auditLogs: AuditLogEntry[];
  settings: CompanySettings;
  permissions: RolePermissionMatrix[];
  lastResetAt: string;
}
