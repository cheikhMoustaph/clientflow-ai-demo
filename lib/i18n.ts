import type {
  CityId,
  DepartmentId,
  Language,
  LocalizedText,
  Sentiment,
  ServiceType,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from './types';

export function t(text: LocalizedText, lang: Language): string {
  return text[lang] || text.ar || text.en;
}

export function isRtl(lang: Language): boolean {
  return lang === 'ar';
}

export const STATUS_LABELS: Record<TicketStatus, LocalizedText> = {
  new: { ar: 'جديدة', fr: 'Nouveau', en: 'New' },
  open: { ar: 'مفتوحة', fr: 'Ouvert', en: 'Open' },
  in_progress: { ar: 'قيد المعالجة', fr: 'En cours', en: 'In Progress' },
  waiting_customer: {
    ar: 'بانتظار العميل',
    fr: 'En attente client',
    en: 'Waiting for Customer',
  },
  escalated: { ar: 'مصعّدة', fr: 'Escaladé', en: 'Escalated' },
  resolved: { ar: 'تم الحل', fr: 'Résolu', en: 'Resolved' },
  closed: { ar: 'مغلقة', fr: 'Fermé', en: 'Closed' },
  reopened: { ar: 'أُعيد فتحها', fr: 'Réouvert', en: 'Reopened' },
};

export const PRIORITY_LABELS: Record<TicketPriority, LocalizedText> = {
  critical: { ar: 'حرجة', fr: 'Critique', en: 'Critical' },
  high: { ar: 'عالية', fr: 'Haute', en: 'High' },
  medium: { ar: 'متوسطة', fr: 'Moyenne', en: 'Medium' },
  low: { ar: 'منخفضة', fr: 'Basse', en: 'Low' },
};

export const CATEGORY_LABELS: Record<TicketCategory, LocalizedText> = {
  internet_outage: { ar: 'انقطاع الإنترنت', fr: 'Panne Internet', en: 'Internet Outage' },
  slow_internet: { ar: 'بطء الإنترنت', fr: 'Internet lent', en: 'Slow Internet' },
  billing_dispute: { ar: 'نزاع فاتورة', fr: 'Contestation facture', en: 'Billing Dispute' },
  subscription_problem: {
    ar: 'مشكلة اشتراك',
    fr: 'Problème abonnement',
    en: 'Subscription Problem',
  },
  installation_request: {
    ar: 'طلب تركيب',
    fr: 'Demande installation',
    en: 'Installation Request',
  },
  technical_issue: { ar: 'مشكلة تقنية', fr: 'Problème technique', en: 'Technical Issue' },
  service_cancellation: {
    ar: 'إلغاء خدمة',
    fr: 'Résiliation service',
    en: 'Service Cancellation',
  },
  general_inquiry: { ar: 'استفسار عام', fr: 'Demande générale', en: 'General Inquiry' },
};

export const SENTIMENT_LABELS: Record<Sentiment, LocalizedText> = {
  frustrated: { ar: 'محبط', fr: 'Frustré', en: 'Frustrated' },
  negative: { ar: 'سلبي', fr: 'Négatif', en: 'Negative' },
  neutral: { ar: 'محايد', fr: 'Neutre', en: 'Neutral' },
  positive: { ar: 'إيجابي', fr: 'Positif', en: 'Positive' },
};

export const INVOICE_STATUS_LABELS: Record<'paid' | 'pending' | 'overdue', LocalizedText> = {
  paid: { ar: 'مدفوعة', fr: 'Payée', en: 'Paid' },
  pending: { ar: 'قيد الانتظار', fr: 'En attente', en: 'Pending' },
  overdue: { ar: 'متأخرة', fr: 'En retard', en: 'Overdue' },
};

export const SUBSCRIPTION_STATUS_LABELS: Record<'active' | 'degraded' | 'suspended', LocalizedText> = {
  active: { ar: 'نشط', fr: 'Actif', en: 'Active' },
  degraded: { ar: 'خدمة متأثرة', fr: 'Dégradé', en: 'Degraded' },
  suspended: { ar: 'موقوف', fr: 'Suspendu', en: 'Suspended' },
};

export const AGENT_STATUS_LABELS: Record<'online' | 'busy' | 'away' | 'offline', LocalizedText> = {
  online: { ar: 'متاح', fr: 'En ligne', en: 'Online' },
  busy: { ar: 'مشغول', fr: 'Occupé', en: 'Busy' },
  away: { ar: 'غير متاح مؤقتاً', fr: 'Absent', en: 'Away' },
  offline: { ar: 'غير متصل', fr: 'Hors ligne', en: 'Offline' },
};

export const INCIDENT_STATUS_LABELS: Record<'investigating' | 'identified' | 'monitoring' | 'resolved', LocalizedText> = {
  investigating: { ar: 'قيد التحقيق', fr: 'En investigation', en: 'Investigating' },
  identified: { ar: 'تم تحديد السبب', fr: 'Identifié', en: 'Identified' },
  monitoring: { ar: 'تحت المراقبة', fr: 'Surveillance', en: 'Monitoring' },
  resolved: { ar: 'تم الحل', fr: 'Résolu', en: 'Resolved' },
};

export const AUDIT_ACTION_LABELS: Record<string, LocalizedText> = {
  CREATE_TICKET: { ar: 'إنشاء تذكرة', fr: 'Création ticket', en: 'Create Ticket' },
  AI_CLASSIFY: { ar: 'تصنيف Flow AI', fr: 'Classification Flow AI', en: 'Flow AI Classify' },
  AI_APPROVE: { ar: 'اعتماد اقتراح AI', fr: 'Approbation IA', en: 'Approve AI Suggestion' },
  AI_EDIT: { ar: 'تعديل اقتراح AI', fr: 'Édition IA', en: 'Edit AI Suggestion' },
  AI_REJECT: { ar: 'رفض اقتراح AI', fr: 'Rejet IA', en: 'Reject AI Suggestion' },
  APPROVE_AI_REPLY: { ar: 'إرسال رد معتمد من AI', fr: 'Envoi réponse IA', en: 'Send AI-Approved Reply' },
  ADD_MESSAGE: { ar: 'إضافة رسالة', fr: 'Ajout message', en: 'Add Message' },
  LINK_INCIDENT: { ar: 'ربط بحادثة شبكة', fr: 'Liaison incident', en: 'Link Incident' },
  ESCALATE_TICKET: { ar: 'تصعيد التذكرة', fr: 'Escalade ticket', en: 'Escalate Ticket' },
  REASSIGN_TICKET: { ar: 'إعادة إسناد', fr: 'Réassignation', en: 'Reassign Ticket' },
  CHANGE_PRIORITY: { ar: 'تغيير الأولوية', fr: 'Changement priorité', en: 'Change Priority' },
  SUBMIT_CSAT: { ar: 'إرسال تقييم الرضا', fr: 'Envoi CSAT', en: 'Submit CSAT' },
  REOPEN_TICKET: { ar: 'إعادة فتح التذكرة', fr: 'Réouverture ticket', en: 'Reopen Ticket' },
  ADVANCE_SIMULATED_TIME: { ar: 'تقديم الوقت المحاكى', fr: 'Avance heure simulée', en: 'Advance Simulated Time' },
};

export const SERVICE_LABELS: Record<ServiceType, LocalizedText> = {
  mobile: { ar: 'باقات الهاتف المحمول', fr: 'Forfaits Mobile', en: 'Mobile Subscriptions' },
  fiber: { ar: 'الألياف البصرية المنزلية', fr: 'Fibre Optique', en: 'Fiber Internet' },
  business_internet: {
    ar: 'إنترنت الأعمال',
    fr: 'Internet Entreprise',
    en: 'Business Internet',
  },
  prepaid: { ar: 'خطوط مسبقة الدفع', fr: 'Prépayé', en: 'Prepaid Plans' },
  corporate: { ar: 'حسابات الشركات', fr: 'Comptes Corporate', en: 'Corporate Accounts' },
};

export const CITY_LABELS: Record<CityId, LocalizedText> = {
  nouakchott: { ar: 'نواكشوط', fr: 'Nouakchott', en: 'Nouakchott' },
  nouadhibou: { ar: 'نواذيبو', fr: 'Nouadhibou', en: 'Nouadhibou' },
  rosso: { ar: 'روصو', fr: 'Rosso', en: 'Rosso' },
  atar: { ar: 'أطار', fr: 'Atar', en: 'Atar' },
  kaedi: { ar: 'كيهيدي', fr: 'Kaédi', en: 'Kaédi' },
  kiffa: { ar: 'كيفه', fr: 'Kiffa', en: 'Kiffa' },
  zouerate: { ar: 'ازويرات', fr: 'Zouerate', en: 'Zouerate' },
};

export const DEPT_LABELS: Record<DepartmentId, LocalizedText> = {
  network_ops: {
    ar: 'عمليات الشبكة',
    fr: 'Opérations Réseau',
    en: 'Network Operations',
  },
  technical_support: {
    ar: 'الدعم الفني',
    fr: 'Support Technique',
    en: 'Technical Support',
  },
  billing: { ar: 'الفوترة والحسابات', fr: 'Facturation', en: 'Billing Support' },
  installations: {
    ar: 'التركيبات الميدانية',
    fr: 'Installations Terrain',
    en: 'Field Installations',
  },
  corporate_vip: {
    ar: 'حسابات الشركات وكبار العملاء',
    fr: 'Grands Comptes & VIP',
    en: 'Corporate & VIP',
  },
};

export const KB_CATEGORY_LABELS = {
  internet_troubleshooting: {
    ar: 'استكشاف أعطال الإنترنت',
    fr: 'Dépannage Internet',
    en: 'Internet Troubleshooting',
  },
  billing: { ar: 'الفوترة والمدفوعات', fr: 'Facturation', en: 'Billing' },
  mobile_subscriptions: {
    ar: 'اشتراكات الهاتف المحمول',
    fr: 'Abonnements Mobile',
    en: 'Mobile Subscriptions',
  },
  fiber_installation: {
    ar: 'تركيب الألياف البصرية',
    fr: 'Installation Fibre',
    en: 'Fiber Installation',
  },
  corporate_services: {
    ar: 'خدمات الشركات',
    fr: 'Services Entreprise',
    en: 'Corporate Services',
  },
  account_management: {
    ar: 'إدارة حساب العميل',
    fr: 'Gestion de compte',
    en: 'Account Management',
  },
  faq: { ar: 'الأسئلة الشائعة', fr: 'FAQ', en: 'FAQ' },
} satisfies Record<string, LocalizedText>;

export const COMMON_UI = {
  disclosure: {
    ar: 'هذه بيئة عرض تفاعلية ببيانات افتراضية. جميع المحادثات والعمليات الذكية محاكاة لأغراض العرض، ولا يتم إرسال رسائل حقيقية.',
    fr: 'Environnement de démonstration interactif avec des données fictives. Toutes les conversations et analyses IA sont simulées — aucun message réel n’est envoyé.',
    en: 'Interactive demonstration environment with fictional data. All conversations and AI operations are simulated for demo purposes — no real messages are sent.',
  },
  brandHeadline: {
    ar: 'كل طلب في مكانه، وكل عميل تحت المتابعة.',
    fr: 'Chaque demande à sa place, chaque client suivi en temps réel.',
    en: 'Every request in place, every customer continuously followed.',
  },
  brandSubheadline: {
    ar: 'منصة ذكية لإدارة طلبات العملاء والشكاوى وفرق الدعم، وتحليل الأداء وتحسين جودة الخدمة من مكان واحد.',
    fr: 'Une plateforme intelligente pour piloter les demandes clients, réclamations, équipes support, SLA et qualité de service depuis un seul espace.',
    en: 'An intelligent platform to manage customer requests, complaints, support teams, SLA policies, and service quality in one place.',
  },
  ctaTryNow: { ar: 'جرّب النظام الآن', fr: 'Essayer la plateforme', en: 'Try the System Now' },
  ctaExploreJourney: {
    ar: 'استكشف رحلة العميل',
    fr: 'Explorer le parcours client',
    en: 'Explore Customer Journey',
  },
  ctaCommercial: {
    ar: 'اطلب نظاماً لشركتك',
    fr: 'Demander pour votre entreprise',
    en: 'Request for Your Company',
  },
  attribution: {
    ar: 'Designed & Developed by Cheikh Moustaph',
    fr: 'Designed & Developed by Cheikh Moustaph',
    en: 'Designed & Developed by Cheikh Moustaph',
  },
  nav: {
    home: { ar: 'الرئيسية', fr: 'Accueil', en: 'Home' },
    features: { ar: 'المميزات', fr: 'Fonctions', en: 'Features' },
    solutions: { ar: 'الحلول', fr: 'Solutions', en: 'Solutions' },
    howItWorks: { ar: 'كيف يعمل', fr: 'Parcours', en: 'How It Works' },
    demo: { ar: 'مركز العرض', fr: 'Démo', en: 'Live Demo' },
    customer: { ar: 'بوابة العميل', fr: 'Client', en: 'Customer' },
    agent: { ar: 'مكتب الدعم', fr: 'Agent', en: 'Agent' },
    supervisor: { ar: 'المشرف', fr: 'Superviseur', en: 'Supervisor' },
    admin: { ar: 'الإدارة', fr: 'Admin', en: 'Admin' },
    contact: { ar: 'تواصل معنا', fr: 'Contact', en: 'Contact' },
  },
  actions: {
    resetDemo: { ar: 'إعادة ضبط العرض', fr: 'Réinitialiser la démo', en: 'Reset Demo' },
    simulatedTime: { ar: 'الوقت المحاكى', fr: 'Heure simulée', en: 'Simulated Time' },
    advanceTime: { ar: 'تقديم الوقت', fr: 'Avancer le temps', en: 'Advance Time' },
    search: { ar: 'بحث...', fr: 'Rechercher...', en: 'Search...' },
    save: { ar: 'حفظ', fr: 'Enregistrer', en: 'Save' },
    cancel: { ar: 'إلغاء', fr: 'Annuler', en: 'Cancel' },
    close: { ar: 'إغلاق', fr: 'Fermer', en: 'Close' },
    confirm: { ar: 'تأكيد', fr: 'Confirmer', en: 'Confirm' },
    submit: { ar: 'إرسال', fr: 'Envoyer', en: 'Submit' },
    approve: { ar: 'اعتماد', fr: 'Approuver', en: 'Approve' },
    reject: { ar: 'رفض', fr: 'Rejeter', en: 'Reject' },
    edit: { ar: 'تعديل', fr: 'Modifier', en: 'Edit' },
    escalate: { ar: 'تصعيد التذكرة', fr: 'Escalader', en: 'Escalate' },
    resolve: { ar: 'تحديد كمحلولة', fr: 'Marquer résolue', en: 'Mark Resolved' },
    reopen: { ar: 'إعادة فتح', fr: 'Réouvrir', en: 'Reopen' },
    reassign: { ar: 'إعادة إسناد', fr: 'Réassigner', en: 'Reassign' },
    print: { ar: 'طباعة / PDF', fr: 'Imprimer / PDF', en: 'Print / PDF' },
    exportExcel: { ar: 'تصدير Excel', fr: 'Exporter Excel', en: 'Export Excel' },
    exportCsv: { ar: 'تصدير CSV', fr: 'Exporter CSV', en: 'Export CSV' },
    darkMode: { ar: 'الوضع الداكن', fr: 'Mode sombre', en: 'Dark mode' },
    lightMode: { ar: 'الوضع الفاتح', fr: 'Mode clair', en: 'Light mode' },
    notifications: { ar: 'الإشعارات', fr: 'Notifications', en: 'Notifications' },
    markAllRead: { ar: 'تحديد الكل كمقروء', fr: 'Tout lire', en: 'Mark all read' },
  },
} as const;

export function formatMru(amount: number, lang: Language): string {
  const formatted = new Intl.NumberFormat(
    lang === 'ar' ? 'ar-MA' : lang === 'fr' ? 'fr-FR' : 'en-US',
    { maximumFractionDigits: 0 }
  ).format(amount);
  return lang === 'ar' ? `${formatted} أوقية` : `${formatted} MRU`;
}

export function formatDateTime(iso: string, lang: Language): string {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat(
      lang === 'ar' ? 'ar-MA' : lang === 'fr' ? 'fr-FR' : 'en-US',
      {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }
    ).format(d);
  } catch {
    return iso;
  }
}

export function formatShortDate(iso: string, lang: Language): string {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat(
      lang === 'ar' ? 'ar-MA' : lang === 'fr' ? 'fr-FR' : 'en-US',
      {
        month: 'short',
        day: 'numeric',
      }
    ).format(d);
  } catch {
    return iso;
  }
}
