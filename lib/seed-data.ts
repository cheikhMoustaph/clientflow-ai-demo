import { KNOWLEDGE_BASE_ARTICLES } from './kb-articles';
import { DEFAULT_SLA_POLICIES } from './sla';
import type {
  AppNotification,
  AuditLogEntry,
  AutomationExecution,
  AutomationRule,
  CityId,
  ClientFlowState,
  CompanySettings,
  Customer,
  Department,
  DepartmentId,
  Invoice,
  Language,
  NetworkIncident,
  RolePermissionMatrix,
  ServiceType,
  StaffMember,
  Subscription,
  Ticket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from './types';

export const BASE_DEMO_NOW = '2026-12-24T14:30:00.000Z';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

const FIRST_NAMES_M = [
  'محمد',
  'أحمد',
  'عبد الله',
  'سيدي',
  'المختار',
  'عمر',
  'بشير',
  'يعقوب',
  'إبراهيم',
  'سالم',
  'الشيخ',
  'حمادي',
  'الحسن',
  'يوسف',
  'تقي الله',
  'موسى',
  'إسماعيل',
  'الطالب',
  'ديدي',
  'لمين',
];

const FIRST_NAMES_F = [
  'فاطمة',
  'عائشة',
  'مريم',
  'زينب',
  'خديجة',
  'آمنة',
  'سلمى',
  'ميمونة',
  'حفصة',
  'رقية',
  'النينة',
  'أمة الله',
  'أم كلثوم',
  'لله',
  'هدى',
];

const LAST_NAMES_M = [
  'ولد محمد',
  'ولد أحمد',
  'ولد سالم',
  'ولد المختار',
  'ولد عبد الله',
  'ولد سيدي',
  'ولد الشيخ',
  'ولد باباه',
  'ولد امبارك',
  'ولد الداه',
  'ديوب',
  'با',
  'سي',
  'جاه',
  'صو',
];

const LAST_NAMES_F = [
  'منت محمد',
  'منت أحمد',
  'منت سالم',
  'منت المختار',
  'منت عبد الله',
  'منت سيدي',
  'منت الشيخ',
  'منت باباه',
  'منت الداه',
  'ديوب',
  'با',
  'سي',
];

const COMPANY_PREFIXES = [
  'مؤسسة الساحل',
  'شركة الواحة',
  'مجموعة الأطلسي',
  'نور للتجارة',
  'موريتانيا الرقمية',
  'شركة الأفق',
  'خدمات شنقيط',
  'البركة للخدمات',
  'تاجر برو',
  'الصحراء للوجستيك',
];

const NEIGHBORHOODS: Record<CityId, string[]> = {
  nouakchott: ['تفرغ زينه', 'لكصر', 'عرفات', 'دار النعيم', 'الرياض', 'توجونين', 'الميناء', 'السبخة'],
  nouadhibou: ['كانصادو', 'الترحيل', 'المنطقة الحرة', 'وسط المدينة'],
  rosso: ['وسط المدينة', 'اندرين', 'ساتارا'],
  atar: ['تيسيت', 'حي المطار', 'المدينة القديمة'],
  kaedi: ['تولدة', 'غاتاغا', 'السوق المركزي'],
  kiffa: ['المدينة الجديدة', 'حي المطار', 'لقليتات'],
  zouerate: ['حي العمال', 'تازيازيت', 'وسط ازويرات'],
};

const CITIES: CityId[] = [
  'nouakchott',
  'nouakchott',
  'nouakchott',
  'nouakchott',
  'nouadhibou',
  'nouadhibou',
  'rosso',
  'atar',
  'kaedi',
  'kiffa',
  'zouerate',
];

const DEPARTMENTS: Department[] = [
  {
    id: 'network_ops',
    name: { ar: 'عمليات الشبكة', fr: 'Opérations Réseau', en: 'Network Operations' },
    description: {
      ar: 'مراقبة الأعطال الإقليمية وانقطاعات الألياف البصرية والربط الشبكي.',
      fr: 'Supervision des pannes régionales et coupures fibre optique.',
      en: 'Monitors regional outages, fiber cuts, and backbone stability.',
    },
    leadName: 'سيدي ولد باباه',
    email: 'noc@novatelecom.demo',
    targetSlaCompliance: 96,
  },
  {
    id: 'technical_support',
    name: { ar: 'الدعم الفني', fr: 'Support Technique', en: 'Technical Support' },
    description: {
      ar: 'معالجة بطء الإنترنت وإعدادات المودم والشرائح ومشاكل الأجهزة.',
      fr: 'Résolution des lenteurs, routeurs, cartes SIM et équipements.',
      en: 'Handles slow speed, router setup, SIM, and device diagnostics.',
    },
    leadName: 'فاطمة منت سالم',
    email: 'tech@novatelecom.demo',
    targetSlaCompliance: 94,
  },
  {
    id: 'billing',
    name: { ar: 'الفوترة والحسابات', fr: 'Facturation', en: 'Billing Support' },
    description: {
      ar: 'مراجعة الفواتير والنزاعات المالية والتسويات وطلبات الإلغاء.',
      fr: 'Suivi des factures, contestations, avoirs et résiliations.',
      en: 'Manages invoice reviews, disputes, credits, and cancellations.',
    },
    leadName: 'مريم منت المختار',
    email: 'billing@novatelecom.demo',
    targetSlaCompliance: 92,
  },
  {
    id: 'installations',
    name: { ar: 'التركيبات الميدانية', fr: 'Installations Terrain', en: 'Field Installations' },
    description: {
      ar: 'جدولة تركيب خطوط الألياف الجديدة ونقل الاشتراكات الميداني.',
      fr: 'Planification des installations fibre et déménagements de ligne.',
      en: 'Schedules new fiber installations and physical line relocations.',
    },
    leadName: 'أحمد ولد الداه',
    email: 'field@novatelecom.demo',
    targetSlaCompliance: 90,
  },
  {
    id: 'corporate_vip',
    name: { ar: 'حسابات الشركات وكبار العملاء', fr: 'Grands Comptes & VIP', en: 'Corporate & VIP' },
    description: {
      ar: 'رعاية مخصصة للمؤسسات والشركات واتفاقيات SLA ذات الأولوية العالية.',
      fr: 'Accompagnement dédié aux entreprises et SLA prioritaires.',
      en: 'Dedicated enterprise support with priority SLA tiers.',
    },
    leadName: 'عبد الله ولد الشيخ',
    email: 'corporate@novatelecom.demo',
    targetSlaCompliance: 98,
  },
];

const AGENT_NAMES: { name: string; dept: DepartmentId; initials: string; status: StaffMember['status'] }[] = [
  { name: 'زينب منت أحمد', dept: 'network_ops', initials: 'زأ', status: 'online' },
  { name: 'محمد ولد سالم', dept: 'network_ops', initials: 'مس', status: 'online' },
  { name: 'يعقوب ولد سيدي', dept: 'network_ops', initials: 'يس', status: 'busy' },
  { name: 'آمنة منت باباه', dept: 'network_ops', initials: 'آب', status: 'online' },
  { name: 'إبراهيم ديوب', dept: 'technical_support', initials: 'إد', status: 'online' },
  { name: 'خديجة منت الداه', dept: 'technical_support', initials: 'خد', status: 'online' },
  { name: 'عمر ولد محمد', dept: 'technical_support', initials: 'عم', status: 'busy' },
  { name: 'حفصة منت الشيخ', dept: 'technical_support', initials: 'حش', status: 'away' },
  { name: 'بشير ولد المختار', dept: 'technical_support', initials: 'بم', status: 'online' },
  { name: 'سلمى منت عبد الله', dept: 'billing', initials: 'سع', status: 'online' },
  { name: 'حمادي ولد امبارك', dept: 'billing', initials: 'حم', status: 'busy' },
  { name: 'رقية با', dept: 'billing', initials: 'رب', status: 'online' },
  { name: 'تقي الله ولد أحمد', dept: 'billing', initials: 'تأ', status: 'away' },
  { name: 'موسى سي', dept: 'installations', initials: 'مس', status: 'online' },
  { name: 'ميمونة منت سالم', dept: 'installations', initials: 'مم', status: 'online' },
  { name: 'الحسن ولد الداه', dept: 'installations', initials: 'حد', status: 'offline' },
  { name: 'لمين جاه', dept: 'installations', initials: 'لج', status: 'online' },
  { name: 'هدى منت محمد', dept: 'corporate_vip', initials: 'هم', status: 'online' },
  { name: 'إسماعيل ولد سيدي', dept: 'corporate_vip', initials: 'إس', status: 'busy' },
  { name: 'عائشة صو', dept: 'corporate_vip', initials: 'عص', status: 'online' },
];

const SUPERVISOR_NAMES: { name: string; dept: DepartmentId; initials: string }[] = [
  { name: 'سيدي ولد باباه', dept: 'network_ops', initials: 'سب' },
  { name: 'فاطمة منت سالم', dept: 'technical_support', initials: 'فس' },
  { name: 'مريم منت المختار', dept: 'billing', initials: 'مم' },
  { name: 'عبد الله ولد الشيخ', dept: 'corporate_vip', initials: 'عش' },
];

const SUBJECT_TEMPLATES: Record<TicketCategory, string[]> = {
  internet_outage: [
    'انقطاع كامل لخدمة الإنترنت الألياف البصرية',
    'توقف الخط فجأة ومؤشر LOS يضيء بالأحمر',
    'الإنترنت مقطوع عندي منذ يومين بدون استجابة',
    'فقدان الاتصال تماماً في المكتب الرئيسي',
  ],
  slow_internet: [
    'بطء شديد في سرعة الإنترنت خلال المساء',
    'السرعة الفعلية أقل بكثير من الباقة المشترك بها',
    'تقطيع متكرر عند استخدام مكالمات الفيديو',
    'ارتفاع زمن الاستجابة وتذبذب الشبكة',
  ],
  billing_dispute: [
    'استفسار حول ارتفاع مبلغ الفاتورة الشهرية',
    'خصم مكرر لنفس الفاتورة في التطبيق',
    'طلب مراجعة رسوم إضافية غير مفهومة',
    'تأخر تحديث حالة السداد بعد التحويل',
  ],
  subscription_problem: [
    'تعذر تجديد الباقة الشهرية عبر الرصيد',
    'شريحة الهاتف لا تتعرف على شبكة 4G',
    'طلب تفعيل باقة مسبقة الدفع لم تنفذ',
    'توقف مؤقت غير متوقع للاشتراك',
  ],
  installation_request: [
    'طلب تركيب خط ألياف بصرية منزلية جديد',
    'التحقق من تغطية الفايبر في حي تفرغ زينه',
    'طلب نقل خط الإنترنت إلى عنوان جديد',
    'إعادة جدولة موعد زيارة فريق التركيب',
  ],
  technical_issue: [
    'مشكلة في إعدادات الراوتر وكلمة مرور Wi-Fi',
    'طلب تخصيص عنوان IP ثابت لإنترنت الأعمال',
    'توقف منفذ LAN في جهاز ONT',
    'ضعف تغطية الواي فاي في الطابق العلوي',
  ],
  service_cancellation: [
    'طلب تجميد الاشتراك مؤقتاً بسبب السفر',
    'استفسار عن شروط إلغاء الخط المنزلي',
    'طلب إنهاء باقة فرع تجاري مغلق',
  ],
  general_inquiry: [
    'استفسار عن باقات الشركات الجديدة',
    'طلب تغيير اللغة المفضلة في الفواتير',
    'الاستفسار عن أقرب وكالة نوفا تيليكوم',
  ],
};

const CATEGORY_TO_DEPT: Record<TicketCategory, DepartmentId> = {
  internet_outage: 'network_ops',
  slow_internet: 'technical_support',
  billing_dispute: 'billing',
  subscription_problem: 'technical_support',
  installation_request: 'installations',
  technical_issue: 'technical_support',
  service_cancellation: 'billing',
  general_inquiry: 'technical_support',
};

const DEFAULT_AUTOMATIONS: AutomationRule[] = [
  {
    id: 'auto-1',
    name: { ar: 'توجيه التذاكر الفنية تلقائياً', fr: 'Routage auto tickets techniques', en: 'Auto-route technical tickets' },
    description: { ar: 'إسناد التذاكر الفنية الجديدة مباشرة إلى قسم الدعم الفني أو عمليات الشبكة.', fr: 'Affecte automatiquement les nouveaux tickets techniques.', en: 'Routes new technical tickets directly to Technical Support or NOC.' },
    trigger: { ar: 'عند إنشاء تذكرة جديدة', fr: 'Création d’un ticket', en: 'On ticket created' },
    conditions: { ar: 'الفئة ∈ {عطل تقني، بطء، انقطاع}', fr: 'Catégorie technique/réseau', en: 'Category ∈ {technical, slow, outage}' },
    actions: { ar: 'إسناد للقسم المختص + حساب SLA', fr: 'Assigner équipe + calculer SLA', en: 'Assign department + calculate SLA' },
    enabled: true,
    runCount: 642,
    lastRunAt: '2026-12-24T14:12:00.000Z',
    category: 'routing',
  },
  {
    id: 'auto-2',
    name: { ar: 'توجيه شكاوى الفوترة', fr: 'Routage réclamations facturation', en: 'Route billing complaints' },
    description: { ar: 'توجيه نزاعات الفواتير فوراً إلى فريق الفوترة والحسابات.', fr: 'Dirige les litiges factures vers Facturation.', en: 'Routes billing disputes directly to Billing Support.' },
    trigger: { ar: 'عند إنشاء تذكرة جديدة', fr: 'Création d’un ticket', en: 'On ticket created' },
    conditions: { ar: 'الفئة = نزاع فاتورة', fr: 'Catégorie = facture', en: 'Category = billing_dispute' },
    actions: { ar: 'تحويل لقسم الفوترة + إرفاق KB-201', fr: 'Assigner Facturation + KB-201', en: 'Assign Billing + link KB-201' },
    enabled: true,
    runCount: 318,
    lastRunAt: '2026-12-24T13:45:00.000Z',
    category: 'routing',
  },
  {
    id: 'auto-3',
    name: { ar: 'تنبيه المشرف عند المشاعر السلبية', fr: 'Alerte superviseur sentiment négatif', en: 'Notify supervisor on negative sentiment' },
    description: { ar: 'إشعار المشرف المناوب عندما يرصد Flow AI إحباطاً عالياً لدى العميل.', fr: 'Alerte le superviseur si frustration détectée.', en: 'Alerts the supervisor whenever Flow AI flags high frustration.' },
    trigger: { ar: 'بعد تحليل Flow AI', fr: 'Après analyse Flow AI', en: 'After Flow AI analysis' },
    conditions: { ar: 'المشاعر = محبط', fr: 'Sentiment = frustré', en: 'Sentiment = frustrated' },
    actions: { ar: 'إشعار المشرف + رفع الأولوية عند اللزوم', fr: 'Notifier superviseur + revoir priorité', en: 'Notify supervisor + flag priority review' },
    enabled: true,
    runCount: 194,
    lastRunAt: '2026-12-24T14:20:00.000Z',
    category: 'sentiment',
  },
  {
    id: 'auto-4',
    name: { ar: 'التصعيد التلقائي عند تحذير SLA الحرج', fr: 'Escalade auto sur alerte SLA', en: 'Auto-escalate critical SLA warning' },
    description: { ar: 'تصعيد التذاكر الحرجة والعالية داخل بيئة العرض عند تجاوز المهلة الزمنية.', fr: 'Escalade automatique dans la démo en cas de dépassement SLA.', en: 'Escalates critical/high tickets within the demo when SLA breaches.' },
    trigger: { ar: 'مؤقت SLA', fr: 'Chrono SLA', en: 'SLA timer check' },
    conditions: { ar: 'انتهاء مهلة الاستجابة أو الحل', fr: 'Échéance dépassée', en: 'Response or resolution target breached' },
    actions: { ar: 'تحديث الحالة إلى مصعّدة + إشعار المشرف', fr: 'Statut Escaladé + alerte', en: 'Set Escalated + notify supervisor' },
    enabled: true,
    runCount: 87,
    lastRunAt: '2026-12-24T14:05:00.000Z',
    category: 'sla',
  },
  {
    id: 'auto-5',
    name: { ar: 'رصد الشكاوى المتكررة وتجميع الحوادث', fr: 'Détection d’incidents récurrents', en: 'Cluster repeated complaints' },
    description: { ar: 'إنشاء توصية حادثة شبكة عند تكرار شكاوى انقطاع في نفس المدينة.', fr: 'Propose un incident réseau en cas de pics similaires.', en: 'Recommends a network incident when outages cluster in one city.' },
    trigger: { ar: 'عند تصنيف تذكرة انقطاع', fr: 'Ticket panne classé', en: 'On outage ticket classified' },
    conditions: { ar: '≥ 3 تذاكر انقطاع نشطة في نفس المدينة', fr: '≥ 3 pannes actives même ville', en: '≥ 3 active outages in same city' },
    actions: { ar: 'اقتراح ربط التذكرة بحادثة قائمة', fr: 'Suggérer liaison incident', en: 'Suggest linking to active incident' },
    enabled: true,
    runCount: 54,
    lastRunAt: '2026-12-24T12:50:00.000Z',
    category: 'incident',
  },
  {
    id: 'auto-6',
    name: { ar: 'إرسال استبيان الرضا بعد الحل', fr: 'Enquête CSAT après résolution', en: 'Trigger satisfaction survey on resolve' },
    description: { ar: 'عرض استبيان تقييم الخدمة للعميل فور تحويل التذكرة إلى «تم الحل».', fr: 'Affiche l’enquête client dès résolution.', en: 'Displays the 1–5 star survey inside the portal upon resolution.' },
    trigger: { ar: 'تحول الحالة إلى «تم الحل»', fr: 'Statut → Résolu', en: 'Status changed to Resolved' },
    conditions: { ar: 'عدم وجود تقييم سابق للتذكرة', fr: 'Pas d’évaluation existante', en: 'No existing survey submitted' },
    actions: { ar: 'تفعيل استبيان الرضا في بوابة العميل', fr: 'Activer sondage portail client', en: 'Enable survey in Customer Portal' },
    enabled: true,
    runCount: 812,
    lastRunAt: '2026-12-24T14:18:00.000Z',
    category: 'survey',
  },
  {
    id: 'auto-7',
    name: { ar: 'مهمة متابعة عند التقييم المنخفض', fr: 'Suivi auto note CSAT basse', en: 'Create follow-up on low CSAT' },
    description: { ar: 'إنشاء تذكير متابعة داخلي للمشرف عند تقييم العميل ≤ 2 نجوم.', fr: 'Crée un suivi superviseur si note ≤ 2.', en: 'Creates a supervisor follow-up task when rating ≤ 2 stars.' },
    trigger: { ar: 'عند استلام تقييم عميل', fr: 'Réception CSAT', en: 'On survey submitted' },
    conditions: { ar: 'التقييم ≤ 2 من 5', fr: 'Note ≤ 2 / 5', en: 'Rating ≤ 2 / 5' },
    actions: { ar: 'إضافة ملاحظة متابعة + إشعار المشرف', fr: 'Note suivi + alerte superviseur', en: 'Create follow-up + alert supervisor' },
    enabled: true,
    runCount: 46,
    lastRunAt: '2026-12-24T11:30:00.000Z',
    category: 'survey',
  },
  {
    id: 'auto-8',
    name: { ar: 'تذكير داخلي للتذاكر دون رد', fr: 'Rappel interne ticket sans réponse', en: 'Reminder for unanswered tickets' },
    description: { ar: 'إنشاء تذكير للموظف إذا تجاوزت التذكرة 70% من مهلة الاستجابة الأولى.', fr: 'Rappelle l’agent à 70% du délai 1ère réponse.', en: 'Reminds the assigned agent at 70% of first-response SLA.' },
    trigger: { ar: 'مراقبة دورية (محاكاة)', fr: 'Contrôle périodique (simulé)', en: 'Periodic watch (simulated)' },
    conditions: { ar: 'لا يوجد رد دعم + SLA ≥ 70%', fr: 'Sans réponse + SLA ≥ 70%', en: 'No agent reply + SLA ≥ 70%' },
    actions: { ar: 'إضافة تذكير داخلي داخل المكتب', fr: 'Ajouter rappel dans l’espace agent', en: 'Add internal reminder badge' },
    enabled: false,
    runCount: 129,
    lastRunAt: '2026-12-23T17:00:00.000Z',
    category: 'reminder',
  },
];

const DEFAULT_PERMISSIONS: RolePermissionMatrix[] = [
  {
    role: 'customer',
    label: { ar: 'عميل (محاكاة)', fr: 'Client (démo)', en: 'Customer (demo)' },
    permissions: {
      viewAllTickets: false,
      createTicket: true,
      replyToCustomer: false,
      reassignTicket: false,
      escalateTicket: false,
      approveEscalation: false,
      editSlaPolicies: false,
      editAutomations: false,
      editKnowledgeBase: false,
      exportReports: false,
      viewAuditLog: false,
      manageSettings: false,
    },
  },
  {
    role: 'agent',
    label: { ar: 'موظف دعم', fr: 'Agent support', en: 'Support Agent' },
    permissions: {
      viewAllTickets: true,
      createTicket: true,
      replyToCustomer: true,
      reassignTicket: true,
      escalateTicket: true,
      approveEscalation: false,
      editSlaPolicies: false,
      editAutomations: false,
      editKnowledgeBase: false,
      exportReports: false,
      viewAuditLog: false,
      manageSettings: false,
    },
  },
  {
    role: 'supervisor',
    label: { ar: 'مشرف فريق', fr: 'Superviseur', en: 'Supervisor' },
    permissions: {
      viewAllTickets: true,
      createTicket: true,
      replyToCustomer: true,
      reassignTicket: true,
      escalateTicket: true,
      approveEscalation: true,
      editSlaPolicies: false,
      editAutomations: true,
      editKnowledgeBase: true,
      exportReports: true,
      viewAuditLog: true,
      manageSettings: false,
    },
  },
  {
    role: 'admin',
    label: { ar: 'مدير تنفيذي', fr: 'Administrateur', en: 'Executive Admin' },
    permissions: {
      viewAllTickets: true,
      createTicket: true,
      replyToCustomer: true,
      reassignTicket: true,
      escalateTicket: true,
      approveEscalation: true,
      editSlaPolicies: true,
      editAutomations: true,
      editKnowledgeBase: true,
      exportReports: true,
      viewAuditLog: true,
      manageSettings: true,
    },
  },
];

const DEFAULT_SETTINGS: CompanySettings = {
  companyName: 'NOVA TELECOM (Demo)',
  country: 'Mauritania',
  timezone: 'Africa/Nouakchott (GMT)',
  currency: 'MRU',
  businessHoursStart: '08:00',
  businessHoursEnd: '18:00',
  workingDays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'],
  autoAssignEnabled: true,
  demoModeWatermark: true,
  aiSimulationLabel: true,
  primarySupportEmail: 'support@novatelecom.demo',
};

export function createInitialSeedState(): ClientFlowState {
  const rng = mulberry32(20261224);
  const baseNowMs = new Date(BASE_DEMO_NOW).getTime();

  const staff: StaffMember[] = [
    ...AGENT_NAMES.map((a, idx) => ({
      id: `agt-${String(idx + 1).padStart(2, '0')}`,
      name: a.name,
      role: 'agent' as const,
      departmentId: a.dept,
      email: `agent${idx + 1}@novatelecom.demo`,
      phone: `+222 41 00 ${String(10 + idx).padStart(2, '0')} ${String(20 + idx).padStart(2, '0')}`,
      status: a.status,
      avatarInitials: a.initials,
      languages: idx % 3 === 0 ? (['ar', 'fr', 'en'] as const) : (['ar', 'fr'] as const),
      maxCapacity: 18,
      shiftLabel: idx % 2 === 0 ? '08:00 - 16:00' : '12:00 - 20:00',
      hireDate: `202${2 + (idx % 4)}-0${1 + (idx % 9)}-15`,
    })) as StaffMember[],
    ...SUPERVISOR_NAMES.map((s, idx) => ({
      id: `sup-${String(idx + 1).padStart(2, '0')}`,
      name: s.name,
      role: 'supervisor' as const,
      departmentId: s.dept,
      email: `supervisor${idx + 1}@novatelecom.demo`,
      phone: `+222 42 10 ${String(30 + idx).padStart(2, '0')} 01`,
      status: 'online' as const,
      avatarInitials: s.initials,
      languages: ['ar', 'fr', 'en'] as Language[],
      maxCapacity: 30,
      shiftLabel: '08:00 - 18:00',
      hireDate: `2021-0${2 + idx}-10`,
    })),
    {
      id: 'adm-01',
      name: 'الشيخ المصطفى (إدارة العرض)',
      role: 'admin',
      departmentId: 'corporate_vip',
      email: 'admin@novatelecom.demo',
      phone: '+222 40 00 00 01',
      status: 'online',
      avatarInitials: 'شم',
      languages: ['ar', 'fr', 'en'] as Language[],
      maxCapacity: 99,
      shiftLabel: 'Executive',
      hireDate: '2020-01-01',
    },
  ];

  // Generate 1,000 realistic fictional customers
  const customers: Customer[] = [];
  for (let i = 1; i <= 1000; i++) {
    const isFemale = rng() > 0.55;
    const isCorp = i % 10 === 0;
    const isVip = i % 25 === 0;
    const city = pick(rng, CITIES);
    const name = isFemale
      ? `${pick(rng, FIRST_NAMES_F)} ${pick(rng, LAST_NAMES_F)}`
      : `${pick(rng, FIRST_NAMES_M)} ${pick(rng, LAST_NAMES_M)}`;
    const segment: Customer['segment'] = isVip
      ? 'vip'
      : isCorp
        ? 'corporate'
        : i % 4 === 0
          ? 'smb'
          : 'consumer';

    const primaryService: ServiceType = isCorp || isVip
      ? 'business_internet'
      : pick(rng, ['fiber', 'mobile', 'prepaid', 'fiber'] as const);

    const subscriptions: Subscription[] = [
      {
        id: `sub-${i}-1`,
        serviceType: primaryService,
        planName:
          primaryService === 'business_internet'
            ? { ar: 'إنترنت أعمال برو 100Mbps', fr: 'Business Pro 100Mbps', en: 'Business Pro 100Mbps' }
            : primaryService === 'fiber'
              ? { ar: 'فايبر بلس 50Mbps', fr: 'Fibre Plus 50Mbps', en: 'Fiber Plus 50Mbps' }
              : primaryService === 'mobile'
                ? { ar: 'باقة نوفا موبايل الشهرية', fr: 'Forfait Nova Mobile', en: 'Nova Mobile Monthly' }
                : { ar: 'خط مسبق الدفع مرن', fr: 'Prépayé Flexible', en: 'Flexible Prepaid' },
        msisdnOrCircuit:
          primaryService === 'fiber' || primaryService === 'business_internet'
            ? `FBR-${city.slice(0, 3).toUpperCase()}-${10000 + i}`
            : `+222 4${3 + (i % 6)} ${String(10 + (i % 89)).padStart(2, '0')} ${String(10 + ((i * 7) % 89)).padStart(2, '0')}`,
        monthlyFeeMru:
          primaryService === 'business_internet'
            ? 8500
            : primaryService === 'fiber'
              ? 1800
              : primaryService === 'mobile'
                ? 650
                : 300,
        status: i === 1 ? 'degraded' : rng() > 0.96 ? 'suspended' : 'active',
        bandwidthMbps:
          primaryService === 'business_internet' ? 100 : primaryService === 'fiber' ? 50 : undefined,
        startDate: `202${3 + (i % 3)}-0${1 + (i % 9)}-${String(1 + (i % 27)).padStart(2, '0')}`,
      },
    ];

    if (i <= 250 || isCorp || isVip) {
      subscriptions.push({
        id: `sub-${i}-2`,
        serviceType: isCorp ? 'corporate' : 'mobile',
        planName: isCorp
          ? { ar: 'حزمة خطوط المؤسسة (12 خطاً)', fr: 'Pack Flotte Entreprise', en: 'Corporate Fleet Pack' }
          : { ar: 'باقة الجوال العائلية', fr: 'Forfait Mobile Famille', en: 'Family Mobile Plan' },
        msisdnOrCircuit: `+222 49 ${String(10 + (i % 88)).padStart(2, '0')} ${String(11 + ((i * 3) % 85)).padStart(2, '0')}`,
        monthlyFeeMru: isCorp ? 12000 : 500,
        status: 'active',
        startDate: '2025-04-12',
      });
    }

    const fee = subscriptions[0].monthlyFeeMru;
    const invoices: Invoice[] = [
      {
        id: `inv-${i}-1`,
        number: `INV-2026-12-${String(i).padStart(4, '0')}`,
        month: '2026-12',
        amountMru: fee,
        dueDate: '2026-12-30',
        status: i === 1 || rng() > 0.8 ? 'pending' : 'paid',
      },
      {
        id: `inv-${i}-2`,
        number: `INV-2026-11-${String(i).padStart(4, '0')}`,
        month: '2026-11',
        amountMru: fee,
        dueDate: '2026-11-30',
        status: rng() > 0.92 ? 'overdue' : 'paid',
      },
    ];

    customers.push({
      id: `cust-${String(i).padStart(4, '0')}`,
      accountCode: `NV-C${10000 + i}`,
      name: i === 1 ? 'محمد ولد المختار' : name,
      companyName: isCorp || isVip ? `${pick(rng, COMPANY_PREFIXES)} ${city.toUpperCase()}` : undefined,
      segment: i === 1 ? 'consumer' : segment,
      city: i === 1 ? 'nouakchott' : city,
      neighborhood: i === 1 ? 'تفرغ زينه' : pick(rng, NEIGHBORHOODS[city]),
      email: `client${i}@novatelecom.demo`,
      phone: `+222 4${3 + (i % 6)} ${String(10 + (i % 89)).padStart(2, '0')} ${String(10 + ((i * 5) % 89)).padStart(2, '0')} ${String(10 + ((i * 3) % 89)).padStart(2, '0')}`,
      preferredLang: i % 10 === 0 ? 'fr' : i % 15 === 0 ? 'en' : 'ar',
      joinedAt: `202${2 + (i % 4)}-0${1 + (i % 9)}-14T10:00:00.000Z`,
      subscriptions,
      invoices,
    });
  }

  // Generate 7 realistic fictional network incidents across Mauritania
  const incidents: NetworkIncident[] = [
    {
      id: 'inc-nkc-01',
      code: 'INC-2026-081',
      city: 'nouakchott',
      title: {
        ar: 'تذبذب كابل توزيع الألياف — تفرغ زينه',
        fr: 'Dégradation fibre — Tevragh Zeina',
        en: 'Fiber distribution degradation — Tevragh Zeina',
      },
      incidentType: { ar: 'انقطاع ألياف بصرية', fr: 'Coupure fibre', en: 'Fiber Cut' },
      affectedService: 'fiber',
      severity: 'high',
      status: 'investigating',
      affectedCustomers: 184,
      startedAt: new Date(baseNowMs - 5 * 3600_000).toISOString(),
      etaResolution: new Date(baseNowMs + 3 * 3600_000).toISOString(),
      linkedTicketIds: [],
      summary: {
        ar: 'حادثة افتراضية للعرض: رُصدت عدة شكاوى انقطاع متشابهة في قطاع تفرغ زينه وتم تجميعها للمتابعة الموحدة.',
        fr: 'Incident fictif : plusieurs signalements similaires regroupés à Tevragh Zeina.',
        en: 'Fictional demo incident: multiple outage reports in Tevragh Zeina were grouped for unified response.',
      },
    },
    {
      id: 'inc-ndb-01',
      code: 'INC-2026-079',
      city: 'nouadhibou',
      title: {
        ar: 'ارتفاع زمن الاستجابة — المنطقة الحرة',
        fr: 'Latence élevée — Zone Franche',
        en: 'Elevated latency — Free Zone',
      },
      incidentType: { ar: 'بطء شبكة', fr: 'Congestion réseau', en: 'Network Congestion' },
      affectedService: 'business_internet',
      severity: 'medium',
      status: 'identified',
      affectedCustomers: 67,
      startedAt: new Date(baseNowMs - 8 * 3600_000).toISOString(),
      etaResolution: new Date(baseNowMs + 5 * 3600_000).toISOString(),
      linkedTicketIds: [],
      summary: {
        ar: 'حادثة افتراضية للعرض: إعادة موازنة الحركة على الوصلة الاحتياطية جارية.',
        fr: 'Incident fictif : rééquilibrage de charge en cours sur le lien de secours.',
        en: 'Fictional demo incident: traffic rebalancing underway on the redundant uplink.',
      },
    },
    {
      id: 'inc-rso-01',
      code: 'INC-2026-077',
      city: 'rosso',
      title: {
        ar: 'صيانة وقائية لبرج 4G — روصو',
        fr: 'Maintenance préventive 4G — Rosso',
        en: 'Preventive 4G tower maintenance — Rosso',
      },
      incidentType: { ar: 'صيانة مجدولة', fr: 'Maintenance planifiée', en: 'Planned Maintenance' },
      affectedService: 'mobile',
      severity: 'low',
      status: 'monitoring',
      affectedCustomers: 92,
      startedAt: new Date(baseNowMs - 14 * 3600_000).toISOString(),
      etaResolution: new Date(baseNowMs + 2 * 3600_000).toISOString(),
      linkedTicketIds: [],
      summary: {
        ar: 'حادثة افتراضية للعرض: تم تحديث وحدة الطاقة ويجري مراقبة استقرار الشبكة.',
        fr: 'Incident fictif : mise à jour énergétique terminée, surveillance active.',
        en: 'Fictional demo incident: power unit upgraded, monitoring signal stability.',
      },
    },
    {
      id: 'inc-atr-01',
      code: 'INC-2026-075',
      city: 'atar',
      title: {
        ar: 'تذبذب خدمة البيانات — أطار',
        fr: 'Instabilité données — Atar',
        en: 'Intermittent data drop — Atar',
      },
      incidentType: { ar: 'اضطراب طاقة', fr: 'Aléa énergétique', en: 'Power Fluctuation' },
      affectedService: 'mobile',
      severity: 'medium',
      status: 'monitoring',
      affectedCustomers: 41,
      startedAt: new Date(baseNowMs - 20 * 3600_000).toISOString(),
      etaResolution: new Date(baseNowMs + 4 * 3600_000).toISOString(),
      linkedTicketIds: [],
      summary: {
        ar: 'حادثة افتراضية للعرض: تم التحويل إلى المولد الاحتياطي ومراقبة الاستقرار.',
        fr: 'Incident fictif : bascule sur générateur de secours effectuée.',
        en: 'Fictional demo incident: switched to backup generator while monitoring stability.',
      },
    },
    {
      id: 'inc-kdi-01',
      code: 'INC-2026-074',
      city: 'kaedi',
      title: {
        ar: 'انقطاع مؤقت للرابط الفرعي — كيهيدي',
        fr: 'Coupure lien secondaire — Kaédi',
        en: 'Temporary secondary link cut — Kaédi',
      },
      incidentType: { ar: 'انقطاع ربط', fr: 'Coupure liaison', en: 'Link Outage' },
      affectedService: 'fiber',
      severity: 'high',
      status: 'identified',
      affectedCustomers: 58,
      startedAt: new Date(baseNowMs - 3 * 3600_000).toISOString(),
      etaResolution: new Date(baseNowMs + 6 * 3600_000).toISOString(),
      linkedTicketIds: [],
      summary: {
        ar: 'حادثة افتراضية للعرض: فريق الصيانة الميداني في الموقع لاستبدال الموصل.',
        fr: 'Incident fictif : équipe terrain sur place pour remplacement connecteur.',
        en: 'Fictional demo incident: field crew is on site replacing the optical splice.',
      },
    },
    {
      id: 'inc-kfa-01',
      code: 'INC-2026-072',
      city: 'kiffa',
      title: {
        ar: 'بطء مسائي في الخدمة المنزلية — كيفه',
        fr: 'Lenteur soirées — Kiffa',
        en: 'Evening peak congestion — Kiffa',
      },
      incidentType: { ar: 'ازدحام سعة', fr: 'Saturation capacité', en: 'Capacity Peak' },
      affectedService: 'prepaid',
      severity: 'low',
      status: 'resolved',
      affectedCustomers: 34,
      startedAt: new Date(baseNowMs - 48 * 3600_000).toISOString(),
      etaResolution: new Date(baseNowMs - 24 * 3600_000).toISOString(),
      linkedTicketIds: [],
      summary: {
        ar: 'حادثة افتراضية للعرض: تمت إضافة سعة إضافية وانتهى الازدحام.',
        fr: 'Incident fictif : capacité augmentée, service revenu à la normale.',
        en: 'Fictional demo incident: additional bandwidth provisioned; normal speed restored.',
      },
    },
    {
      id: 'inc-zur-01',
      code: 'INC-2026-070',
      city: 'zouerate',
      title: {
        ar: 'انقطاع حرج لخط مؤسسي — ازويرات',
        fr: 'Coupure critique ligne corporate — Zouerate',
        en: 'Critical corporate circuit cut — Zouerate',
      },
      incidentType: { ar: 'انقطاع خط مخصص', fr: 'Coupure liaison dédiée', en: 'Dedicated Circuit Cut' },
      affectedService: 'corporate',
      severity: 'critical',
      status: 'investigating',
      affectedCustomers: 12,
      startedAt: new Date(baseNowMs - 95 * 60_000).toISOString(),
      etaResolution: new Date(baseNowMs + 75 * 60_000).toISOString(),
      linkedTicketIds: [],
      summary: {
        ar: 'حادثة افتراضية للعرض: متابعة فورية من مركز عمليات الشبكة وقسم كبار العملاء.',
        fr: 'Incident fictif : suivi prioritaire NOC et Grands Comptes.',
        en: 'Fictional demo incident: active high-priority response by NOC and Corporate VIP.',
      },
    },
  ];

  // Generate 1,500 tickets across 6 months (180 days)
  const tickets: Ticket[] = [];
  const categories: TicketCategory[] = [
    'internet_outage',
    'internet_outage',
    'slow_internet',
    'slow_internet',
    'billing_dispute',
    'billing_dispute',
    'subscription_problem',
    'installation_request',
    'technical_issue',
    'service_cancellation',
    'general_inquiry',
  ];

  const agentIds = staff.filter((s) => s.role === 'agent').map((s) => s.id);
  const supByDept = (dept: DepartmentId): string => {
    const match = staff.find((s) => s.role === 'supervisor' && s.departmentId === dept);
    return match?.id ?? 'sup-01';
  };

  for (let i = 1; i <= 1500; i++) {
    const isHeroTicket = i === 1500;
    const isRecentWindow = i > 1340;
    const ageMs = isHeroTicket
      ? 22 * 60_000 // 22 min ago — ready for live SLA demo!
      : isRecentWindow
        ? Math.floor(rng() * 72 * 3600_000)
        : Math.floor((3 + rng() * 177) * 86_400_000);

    const createdMs = baseNowMs - ageMs;
    const createdAt = new Date(createdMs).toISOString();

    const customer = isHeroTicket ? customers[0] : customers[Math.floor(rng() * customers.length)];
    const category: TicketCategory = isHeroTicket ? 'internet_outage' : pick(rng, categories);
    const departmentId: DepartmentId = isHeroTicket
      ? 'network_ops'
      : customer.segment === 'corporate' || customer.segment === 'vip'
        ? category === 'internet_outage'
          ? 'network_ops'
          : 'corporate_vip'
        : CATEGORY_TO_DEPT[category];

    const priority: TicketPriority = isHeroTicket
      ? 'high'
      : category === 'internet_outage'
        ? rng() > 0.72
          ? 'critical'
          : 'high'
        : category === 'service_cancellation'
          ? 'high'
          : category === 'general_inquiry'
            ? 'low'
            : rng() > 0.8
              ? 'high'
              : rng() > 0.35
                ? 'medium'
                : 'low';

    let status: TicketStatus;
    if (isHeroTicket) {
      status = 'open';
    } else if (isRecentWindow) {
      status = pick(rng, [
        'new',
        'open',
        'in_progress',
        'in_progress',
        'waiting_customer',
        'escalated',
        'resolved',
        'reopened',
      ] as const);
    } else {
      status = pick(rng, [
        'resolved',
        'resolved',
        'resolved',
        'closed',
        'closed',
        'closed',
        'reopened',
        'escalated',
      ] as const);
    }

    const deptAgents = staff.filter((s) => s.role === 'agent' && s.departmentId === departmentId);
    const assignedAgentId =
      status === 'new' && rng() > 0.65
        ? undefined
        : isHeroTicket
          ? 'agt-01'
          : (deptAgents.length > 0 ? pick(rng, deptAgents).id : pick(rng, agentIds));

    const policy = DEFAULT_SLA_POLICIES[priority];
    const frMinutesActual = Math.max(
      4,
      Math.round(policy.firstResponseMinutes * (0.28 + rng() * (rng() > 0.88 ? 1.15 : 0.6)))
    );
    const resMinutesActual = Math.max(
      20,
      Math.round(policy.resolutionMinutes * (0.3 + rng() * (rng() > 0.87 ? 1.2 : 0.58)))
    );

    const hasFirstResponse = status !== 'new' && !(isHeroTicket);
    const isFinished = status === 'resolved' || status === 'closed';
    const frDueMs = createdMs + policy.firstResponseMinutes * 60_000;
    const resDueMs = createdMs + policy.resolutionMinutes * 60_000;
    const firstRespondedAt = hasFirstResponse
      ? new Date(Math.min(baseNowMs, createdMs + frMinutesActual * 60_000)).toISOString()
      : undefined;
    const resolvedAt = isFinished
      ? new Date(Math.min(baseNowMs, createdMs + resMinutesActual * 60_000)).toISOString()
      : undefined;

    const firstResponseBreached = hasFirstResponse
      ? new Date(firstRespondedAt!).getTime() > frDueMs
      : baseNowMs > frDueMs;
    const resolutionBreached = isFinished
      ? new Date(resolvedAt!).getTime() > resDueMs
      : baseNowMs > resDueMs;

    const sentiment: Ticket['sentiment'] = isHeroTicket
      ? 'frustrated'
      : status === 'escalated' || category === 'internet_outage'
        ? pick(rng, ['frustrated', 'negative', 'neutral'] as const)
        : isFinished
          ? pick(rng, ['positive', 'positive', 'neutral', 'negative'] as const)
          : pick(rng, ['neutral', 'negative', 'frustrated', 'positive'] as const);

    const subject = isHeroTicket
      ? 'الإنترنت مقطوع عندي منذ يومين'
      : pick(rng, SUBJECT_TEMPLATES[category]);
    const description = isHeroTicket
      ? 'الإنترنت مقطوع عندي منذ يومين واتصلت أكثر من مرة ولم يتم حل المشكلة.'
      : `${subject}. يرجى مراجعة الحساب ${customer.accountCode} في مدينة ${customer.city} وتقديم تحديث واضح.`;

    const messages: Ticket['messages'] = [
      {
        id: `msg-${i}-1`,
        authorType: 'customer',
        authorName: customer.name,
        body: description,
        createdAt,
      },
    ];

    if (hasFirstResponse && assignedAgentId) {
      const agent = staff.find((s) => s.id === assignedAgentId);
      messages.push({
        id: `msg-${i}-2`,
        authorType: 'agent',
        authorName: agent?.name ?? 'فريق الدعم',
        body:
          category === 'internet_outage'
            ? 'شكراً لتواصلك مع نوفا تيليكوم. بدأنا فحص حالة الخط والألياف البصرية في منطقتك وسنوافيك بالتحديث قريباً.'
            : 'تم استلام طلبك بنجاح وتتم مراجعته الآن من الفريق المختص.',
        createdAt: firstRespondedAt!,
        isAiAssisted: rng() > 0.42,
      });
    }

    if (isFinished) {
      messages.push({
        id: `msg-${i}-3`,
        authorType: 'system',
        authorName: 'ClientFlow SLA',
        body: 'تم تحديد التذكرة كمحلولة وإرسال استبيان رضا العميل داخل بوابة الخدمة الذاتية.',
        createdAt: resolvedAt!,
      });
    }

    let survey: Ticket['survey'] = undefined;
    if (isFinished && rng() > 0.35) {
      const roll = rng();
      const rating: 1 | 2 | 3 | 4 | 5 =
        resolutionBreached
          ? roll > 0.65
            ? 2
            : 3
          : roll > 0.42
            ? 5
            : roll > 0.14
              ? 4
              : 3;
      survey = {
        rating,
        comment:
          rating >= 4
            ? 'استجابة سريعة ومتابعة مهنية ممتازة.'
            : rating === 3
              ? 'تم الحل ولكن نتمنى سرعة أكبر.'
              : 'تأخر الحل وأرجو تحسين المتابعة.',
        submittedAt: new Date(
          Math.min(baseNowMs, new Date(resolvedAt!).getTime() + 45 * 60_000)
        ).toISOString(),
      };
    }

    const matchingIncident =
      category === 'internet_outage' || category === 'slow_internet'
        ? incidents.find((inc) => inc.city === customer.city && inc.status !== 'resolved')
        : undefined;

    const ticketId = `tkt-${String(i).padStart(4, '0')}`;
    if (matchingIncident && matchingIncident.linkedTicketIds.length < 18 && isRecentWindow) {
      matchingIncident.linkedTicketIds.push(ticketId);
    }

    tickets.push({
      id: ticketId,
      ticketNumber: `NVT-2026-${String(1000 + i).padStart(4, '0')}`,
      customerId: customer.id,
      departmentId,
      assignedAgentId,
      supervisorId: supByDept(departmentId),
      category,
      priority,
      status,
      sentiment,
      channel: pick(rng, ['portal', 'portal', 'phone', 'email', 'branch'] as const),
      city: isHeroTicket ? 'nouakchott' : customer.city,
      serviceType: isHeroTicket ? 'fiber' : customer.subscriptions[0]?.serviceType ?? 'mobile',
      subject,
      description,
      createdAt,
      updatedAt: resolvedAt ?? firstRespondedAt ?? createdAt,
      reopenedCount: status === 'reopened' ? 1 : rng() > 0.94 ? 1 : 0,
      firstContactResolved: isFinished && messages.length <= 3 && rng() > 0.35,
      aiAssisted: isHeroTicket ? true : rng() > 0.4,
      aiConfidence: isHeroTicket ? 93 : Math.round(78 + rng() * 19),
      incidentId: isHeroTicket ? 'inc-nkc-01' : matchingIncident?.id,
      sla: {
        firstResponseDueAt: new Date(frDueMs).toISOString(),
        resolutionDueAt: new Date(resDueMs).toISOString(),
        firstRespondedAt,
        resolvedAt,
        accumulatedPauseMinutes: 0,
        firstResponseBreached,
        resolutionBreached,
        escalatedBySla: status === 'escalated' && (firstResponseBreached || resolutionBreached),
      },
      messages,
      internalNotes: isHeroTicket
        ? [
            {
              id: 'note-hero-1',
              authorName: 'Flow AI (محاكاة)',
              note: 'تم رصد تكرار شكوى انقطاع الإنترنت في تفرغ زينه — مرتبطة بالحادثة INC-2026-081.',
              createdAt: new Date(baseNowMs - 15 * 60_000).toISOString(),
            },
          ]
        : [],
      coachingNotes: [],
      survey,
      qualityScore: isFinished ? Math.round(78 + rng() * 21) : undefined,
      tags: isHeroTicket ? ['repeated-complaint', 'fiber-cut', 'sla-watch'] : [category, priority],
    });
  }

  // Ensure hero ticket is linked to Nouakchott incident
  if (!incidents[0].linkedTicketIds.includes('tkt-1500')) {
    incidents[0].linkedTicketIds.unshift('tkt-1500');
  }

  // Reverse so newest tickets appear first
  tickets.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const automationExecutions: AutomationExecution[] = [
    {
      id: 'exec-1',
      ruleId: 'auto-3',
      ticketNumber: 'NVT-2026-2500',
      executedAt: new Date(baseNowMs - 20 * 60_000).toISOString(),
      result: 'simulated',
      detail: {
        ar: 'تم رصد مشاعر «محبط» وإرسال تنبيه فوري للمشرف داخل بيئة العرض.',
        fr: 'Sentiment « Frustré » détecté, alerte superviseur simulée.',
        en: 'Frustrated sentiment detected; simulated supervisor alert created.',
      },
    },
    {
      id: 'exec-2',
      ruleId: 'auto-5',
      ticketNumber: 'NVT-2026-2500',
      executedAt: new Date(baseNowMs - 18 * 60_000).toISOString(),
      result: 'success',
      detail: {
        ar: 'تم اقتراح ربط التذكرة بالحادثة النشطة INC-2026-081 في نواكشوط.',
        fr: 'Liaison suggérée à l’incident INC-2026-081 à Nouakchott.',
        en: 'Suggested linking ticket to active incident INC-2026-081 in Nouakchott.',
      },
    },
    {
      id: 'exec-3',
      ruleId: 'auto-6',
      ticketNumber: 'NVT-2026-2492',
      executedAt: new Date(baseNowMs - 45 * 60_000).toISOString(),
      result: 'success',
      detail: {
        ar: 'تم تفعيل استبيان الرضا CSAT للعميل بعد الحل.',
        fr: 'Enquête CSAT activée après résolution.',
        en: 'CSAT survey enabled in Customer Portal upon resolution.',
      },
    },
  ];

  const notifications: AppNotification[] = [
    {
      id: 'notif-1',
      title: {
        ar: 'تذكرة عالية الأولوية تقترب من مهلة SLA',
        fr: 'Ticket haute priorité proche du SLA',
        en: 'High-priority ticket approaching SLA target',
      },
      body: {
        ar: 'التذكرة NVT-2026-2500 (تفرغ زينه - انقطاع إنترنت) تحتاج رداً أولياً قريباً.',
        fr: 'Le ticket NVT-2026-2500 requiert une première réponse rapidement.',
        en: 'Ticket NVT-2026-2500 (Tevragh Zeina fiber outage) needs first response soon.',
      },
      createdAt: new Date(baseNowMs - 12 * 60_000).toISOString(),
      read: false,
      targetRole: 'supervisor',
      severity: 'warning',
      ticketId: 'tkt-1500',
    },
    {
      id: 'notif-2',
      title: {
        ar: 'حادثة شبكة نشطة: تفرغ زينه (INC-2026-081)',
        fr: 'Incident réseau actif : Tevragh Zeina',
        en: 'Active network incident: Tevragh Zeina',
      },
      body: {
        ar: 'تم تجميع شكاوى انقطاع الألياف المتشابهة في حادثة افتراضية موحدة.',
        fr: 'Les signalements similaires ont été regroupés dans un incident fictif.',
        en: 'Similar fiber outage tickets were grouped into one fictional demo incident.',
      },
      createdAt: new Date(baseNowMs - 95 * 60_000).toISOString(),
      read: false,
      targetRole: 'all',
      severity: 'critical',
    },
  ];

  const auditLogs: AuditLogEntry[] = [
    {
      id: 'aud-1',
      timestamp: new Date(baseNowMs - 22 * 60_000).toISOString(),
      actorName: 'محمد ولد المختار',
      actorRole: 'customer',
      action: 'CREATE_TICKET',
      entityType: 'ticket',
      entityRef: 'NVT-2026-2500',
      detail: 'إنشاء شكوى انقطاع إنترنت منزلي (بيئة عرض افتراضية).',
    },
    {
      id: 'aud-2',
      timestamp: new Date(baseNowMs - 21 * 60_000).toISOString(),
      actorName: 'Flow AI (محاكاة)',
      actorRole: 'system',
      action: 'AI_CLASSIFY',
      entityType: 'ticket',
      entityRef: 'NVT-2026-2500',
      detail: 'تصنيف: انقطاع الإنترنت | الأولوية: عالية | المشاعر: محبط | القسم: عمليات الشبكة.',
    },
    {
      id: 'aud-3',
      timestamp: new Date(baseNowMs - 15 * 60_000).toISOString(),
      actorName: 'ClientFlow Automation',
      actorRole: 'system',
      action: 'LINK_INCIDENT',
      entityType: 'incident',
      entityRef: 'INC-2026-081',
      detail: 'ربط التذكرة بحادثة تفرغ زينه لتجميع الشكاوى المتشابهة.',
    },
  ];

  return {
    version: 1,
    lang: 'ar',
    theme: 'light',
    activeRole: 'agent',
    activeCustomerId: 'cust-0001',
    activeAgentId: 'agt-01',
    activeSupervisorId: 'sup-01',
    simulatedNowIso: BASE_DEMO_NOW,
    simulatedOffsetMinutes: 0,
    departments: DEPARTMENTS,
    staff,
    customers,
    tickets,
    incidents,
    articles: KNOWLEDGE_BASE_ARTICLES,
    slaPolicies: DEFAULT_SLA_POLICIES,
    automations: DEFAULT_AUTOMATIONS,
    automationExecutions,
    notifications,
    auditLogs,
    settings: DEFAULT_SETTINGS,
    permissions: DEFAULT_PERMISSIONS,
    lastResetAt: BASE_DEMO_NOW,
  };
}
