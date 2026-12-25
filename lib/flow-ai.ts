import { CATEGORY_LABELS, DEPT_LABELS, PRIORITY_LABELS, SENTIMENT_LABELS } from './i18n';
import type {
  DepartmentId,
  FlowAiAnalysis,
  KnowledgeArticle,
  LocalizedText,
  Sentiment,
  Ticket,
  TicketCategory,
  TicketPriority,
} from './types';

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[\u064B-\u065F]/g, '');
}

const KEYWORD_RULES: {
  category: TicketCategory;
  departmentId: DepartmentId;
  issueTitle: LocalizedText;
  keywords: string[];
  basePriority: TicketPriority;
}[] = [
  {
    category: 'internet_outage',
    departmentId: 'network_ops',
    issueTitle: {
      ar: 'انقطاع خدمة الإنترنت',
      fr: 'Panne de service Internet',
      en: 'Internet service outage',
    },
    keywords: [
      'مقطوع',
      'انقطاع',
      'لا يعمل',
      'منقطع',
      'فاصل',
      'توقف الانترنت',
      'los',
      'outage',
      'disconnected',
      'no internet',
      'down',
      'panne',
      'coupure',
      'coupe',
    ],
    basePriority: 'high',
  },
  {
    category: 'slow_internet',
    departmentId: 'technical_support',
    issueTitle: {
      ar: 'بطء وتذبذب سرعة الإنترنت',
      fr: 'Lenteur / instabilité Internet',
      en: 'Slow or unstable internet',
    },
    keywords: ['بطيء', 'بطء', 'ضعيف', 'تقطيع', 'lag', 'slow', 'lent', 'debit', 'latency', 'ping'],
    basePriority: 'medium',
  },
  {
    category: 'billing_dispute',
    departmentId: 'billing',
    issueTitle: {
      ar: 'نزاع أو خطأ في الفاتورة',
      fr: 'Contestation de facture',
      en: 'Billing dispute / invoice error',
    },
    keywords: [
      'فاتوره',
      'مبلغ',
      'خصم',
      'دفع',
      'استرداد',
      'زائد',
      'مرتفعه',
      'invoice',
      'billing',
      'charge',
      'refund',
      'facture',
      'paiement',
      'montant',
      'mru',
    ],
    basePriority: 'medium',
  },
  {
    category: 'installation_request',
    departmentId: 'installations',
    issueTitle: {
      ar: 'طلب تركيب أو نقل خط',
      fr: 'Demande d’installation fibre',
      en: 'New installation / relocation',
    },
    keywords: [
      'تركيب',
      'توصيل',
      'تغطيه',
      'نقل خط',
      'عنوان جديد',
      'install',
      'installation',
      'setup',
      'relocation',
      'demenagement',
    ],
    basePriority: 'medium',
  },
  {
    category: 'subscription_problem',
    departmentId: 'technical_support',
    issueTitle: {
      ar: 'مشكلة في الاشتراك أو الباقة',
      fr: 'Problème d’abonnement ou forfait',
      en: 'Subscription or plan problem',
    },
    keywords: [
      'اشتراك',
      'باقه',
      'شريحه',
      'رصيد',
      'تجديد',
      'مسبق',
      'sim',
      'plan',
      'subscription',
      'prepaid',
      'bundle',
      'abonnement',
      'forfait',
      'recharge',
    ],
    basePriority: 'medium',
  },
  {
    category: 'service_cancellation',
    departmentId: 'billing',
    issueTitle: {
      ar: 'طلب إلغاء أو تجميد الخدمة',
      fr: 'Demande de résiliation',
      en: 'Service cancellation request',
    },
    keywords: ['الغاء', 'ايقاف', 'انهاء', 'تجميد', 'cancel', 'terminate', 'close account', 'resiliation', 'arreter'],
    basePriority: 'high',
  },
  {
    category: 'technical_issue',
    departmentId: 'technical_support',
    issueTitle: {
      ar: 'عطل تقني أو مشكلة جهاز',
      fr: 'Problème technique / équipement',
      en: 'Technical or hardware issue',
    },
    keywords: ['راوتر', 'مودم', 'واي فاي', 'شبكه', 'اعدادات', 'dns', 'router', 'modem', 'wifi', 'technical', 'erreur', 'technique'],
    basePriority: 'medium',
  },
];

const FRUSTRATED_TERMS = [
  'اكثر من مره',
  'مرتين',
  'يومين',
  'اسبوع',
  'غاضب',
  'مستاء',
  'سيء',
  'غير مقبول',
  'لم يتم حل',
  'اتصلت',
  'متكرر',
  'repeated',
  'unacceptable',
  'days',
  'still broken',
  'angry',
  'frustrated',
  'inacceptable',
  'plusieurs fois',
  'toujours rien',
  'aucune reponse',
];

const URGENT_TERMS = [
  'حرج',
  'عاجل',
  'فوري',
  'توقف كامل',
  'شركه',
  'مؤسسه',
  'بنك',
  'critical',
  'urgent',
  'emergency',
  'corporate',
  'enterprise',
  'critique',
  'entreprise',
];

const POSITIVE_TERMS = ['شكرا', 'ممتاز', 'جيد جدا', 'merci', 'parfait', 'thank', 'great', 'awesome'];

function detectSentiment(text: string): Sentiment {
  const norm = normalize(text);
  if (FRUSTRATED_TERMS.some((term) => norm.includes(normalize(term)))) return 'frustrated';
  if (
    norm.includes('مشكله') ||
    norm.includes('خطا') ||
    norm.includes('فشل') ||
    norm.includes('problem') ||
    norm.includes('error') ||
    norm.includes('souci')
  ) {
    return 'negative';
  }
  if (POSITIVE_TERMS.some((term) => norm.includes(normalize(term)))) return 'positive';
  return 'neutral';
}

function matchArticles(text: string, category: TicketCategory, articles: KnowledgeArticle[]): KnowledgeArticle[] {
  const norm = normalize(text);
  const scored = articles
    .map((article) => {
      let score = 0;
      for (const tag of article.tags) {
        if (norm.includes(normalize(tag))) score += 3;
      }
      if (category === 'internet_outage' && article.category === 'internet_troubleshooting') score += 4;
      if (category === 'slow_internet' && article.category === 'internet_troubleshooting') score += 3;
      if (category === 'billing_dispute' && article.category === 'billing') score += 4;
      if (category === 'installation_request' && article.category === 'fiber_installation') score += 4;
      if (category === 'subscription_problem' && article.category === 'mobile_subscriptions') score += 4;
      if (category === 'service_cancellation' && article.category === 'account_management') score += 4;
      if (normalize(article.title.ar).split(' ').some((w) => w.length > 3 && norm.includes(w))) {
        score += 2;
      }
      return { article, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 3).map((item) => item.article);
}

export function analyzeTextWithFlowAi(params: {
  text: string;
  customerSegment?: 'consumer' | 'smb' | 'corporate' | 'vip';
  explicitCategory?: TicketCategory;
  existingTickets?: Ticket[];
  customerId?: string;
  city?: string;
  articles: KnowledgeArticle[];
}): FlowAiAnalysis {
  const { text, customerSegment, explicitCategory, existingTickets = [], customerId, city, articles } = params;
  const norm = normalize(text);

  const scoredRules = KEYWORD_RULES.map((rule) => {
    const score = rule.keywords.reduce(
      (acc, kw) => (norm.includes(normalize(kw)) ? acc + (kw.length > 5 ? 3 : 2) : acc),
      0
    );
    return { rule, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  let matchedRule = scoredRules[0]?.rule;

  // Respect explicitCategory when keyword signal is absent or tied
  if (explicitCategory && explicitCategory !== 'general_inquiry') {
    const explicitRule = KEYWORD_RULES.find((rule) => rule.category === explicitCategory);
    if (explicitRule && (!matchedRule || scoredRules[0].score <= 2)) {
      matchedRule = explicitRule;
    }
  }

  const category: TicketCategory = matchedRule?.category ?? explicitCategory ?? 'general_inquiry';
  const departmentId: DepartmentId =
    customerSegment === 'corporate' || customerSegment === 'vip'
      ? category === 'internet_outage'
        ? 'network_ops'
        : 'corporate_vip'
      : (matchedRule?.departmentId ?? 'technical_support');

  const sentiment = detectSentiment(text);
  const isUrgent = URGENT_TERMS.some((term) => norm.includes(normalize(term)));

  let priority: TicketPriority = matchedRule?.basePriority ?? 'low';
  if (isUrgent || (category === 'internet_outage' && (customerSegment === 'corporate' || customerSegment === 'vip'))) {
    priority = 'critical';
  } else if (
    category === 'internet_outage' ||
    sentiment === 'frustrated' ||
    customerSegment === 'corporate' ||
    customerSegment === 'vip'
  ) {
    priority = 'high';
  } else if (category === 'general_inquiry') {
    priority = 'low';
  }

  // Repeated complaint detection
  const relatedTickets = existingTickets.filter((t) => {
    if (customerId && t.customerId === customerId && t.category === category) return true;
    if (city && category === 'internet_outage' && t.city === city && t.category === 'internet_outage' && t.status !== 'closed') {
      return true;
    }
    return false;
  });

  const repeatedComplaintDetected =
    relatedTickets.length >= 2 ||
    norm.includes('اكثر من مره') ||
    norm.includes('اتصلت') ||
    norm.includes('مكرر') ||
    norm.includes('repeated') ||
    norm.includes('plusieurs fois');

  if (repeatedComplaintDetected && priority === 'medium') priority = 'high';

  const matchedArticles = matchArticles(text, category, articles);
  const fallbackToHuman = matchedArticles.length === 0 || category === 'general_inquiry';
  const recommendedEscalation =
    priority === 'critical' ||
    (priority === 'high' && sentiment === 'frustrated') ||
    repeatedComplaintDetected ||
    fallbackToHuman;

  const confidence = matchedRule ? (sentiment === 'frustrated' || repeatedComplaintDetected ? 93 : 87) : 58;

  const categoryLabel = CATEGORY_LABELS[category];
  const deptLabel = DEPT_LABELS[departmentId];
  const priorityLabel = PRIORITY_LABELS[priority];
  const sentimentLabel = SENTIMENT_LABELS[sentiment];

  const slaRiskLevel: FlowAiAnalysis['slaRiskLevel'] =
    priority === 'critical'
      ? 'critical'
      : priority === 'high'
        ? repeatedComplaintDetected
          ? 'critical'
          : 'high'
        : priority === 'medium'
          ? 'moderate'
          : 'low';

  const issueTitle: LocalizedText = matchedRule?.issueTitle ?? {
    ar: 'استفسار يحتاج مراجعة بشرية',
    fr: 'Demande nécessitant une revue humaine',
    en: 'Inquiry requiring human review',
  };

  const explanation: LocalizedText = {
    ar: `صنّف Flow AI (محاكاة محلية) الرسالة ضمن «${categoryLabel.ar}» بأولوية «${priorityLabel.ar}» ومشاعر «${sentimentLabel.ar}»، ووجّهها إلى قسم «${deptLabel.ar}»${repeatedComplaintDetected ? ' مع رصد مؤشر شكوى متكررة يتطلب متابعة خاصة.' : '.'}`,
    fr: `Flow AI (simulation locale) a classé ce message en « ${categoryLabel.fr} », priorité « ${priorityLabel.fr} », sentiment « ${sentimentLabel.fr} », vers « ${deptLabel.fr} »${repeatedComplaintDetected ? ' avec détection de réclamation répétée.' : '.'}`,
    en: `Flow AI (local simulation) classified this message under "${categoryLabel.en}" with "${priorityLabel.en}" priority and "${sentimentLabel.en}" sentiment, routing it to "${deptLabel.en}"${repeatedComplaintDetected ? ' with repeated complaint detection flagged.' : '.'}`,
  };

  const suggestedReply: LocalizedText =
    category === 'internet_outage'
      ? {
          ar: `مرحباً بك في نوفا تيليكوم، نعتذر بشدة عن انقطاع خدمة الإنترنت والإزعاج الذي تسبب فيه ذلك. تم تصنيف طلبك بأولوية ${priorityLabel.ar} وتحويله مباشرة إلى فريق ${deptLabel.ar} للتحقق من خطك ومنطقتك الآن. سنقوم بتحديثك بنتيجة الفحص الفني خلال أقرب وقت ضمن التزام اتفاقية الخدمة.`,
          fr: `Bonjour, nous vous prions sincèrement d’excuser cette interruption Internet. Votre demande a été classée en priorité ${priorityLabel.fr} et transmise immédiatement à l’équipe ${deptLabel.fr} pour vérification technique de votre ligne. Nous reviendrons vers vous dans les plus brefs délais.`,
          en: `Hello from Nova Telecom. We sincerely apologize for the internet outage and the inconvenience caused. Your ticket has been prioritized as ${priorityLabel.en} and routed directly to ${deptLabel.en} to verify your line and neighborhood status immediately. We will share a technical update within our SLA target.`,
        }
      : category === 'billing_dispute'
        ? {
            ar: `شكراً لتواصلك مع نوفا تيليكوم. نقدر ملاحظتك بشأن الفاتورة وقد قمنا بإحالة الطلب إلى فريق الفوترة والحسابات لمراجعة جميع البنود والتأكد من دقتها، وسنوافيك بتفصيل المراجعة والتسوية المقترحة قريباً.`,
            fr: `Merci d’avoir contacté Nova Telecom. Nous avons transmis votre demande concernant la facture au service Facturation afin de vérifier chaque ligne et vous communiquer une réponse claire rapidement.`,
            en: `Thank you for contacting Nova Telecom. We have forwarded your billing inquiry to our Billing Support team to review every invoice line item and provide a clear resolution shortly.`,
          }
        : category === 'installation_request'
          ? {
              ar: `أهلاً بك في نوفا تيليكوم. تم استلام طلب التركيب بنجاح وإرساله إلى فريق التركيبات الميدانية للتحقق من جاهزية التغطية وتأكيد الموعد الأنسب لك خلال 48 ساعة عمل.`,
              fr: `Bienvenue chez Nova Telecom. Votre demande d’installation a bien été transmise à l’équipe Terrain pour vérifier l’éligibilité et confirmer votre rendez-vous sous 48h ouvrées.`,
              en: `Welcome to Nova Telecom. Your installation request has been sent to Field Installations to confirm coverage readiness and schedule your appointment within 48 business hours.`,
            }
          : fallbackToHuman
            ? {
                ar: `شكراً لتواصلك معنا. لم نجد إجراءً مطابقاً تماماً في قاعدة المعرفة، لذا تم تحويل طلبك لمراجعة مختص دعم بشري للتأكد من تقديم أدق إجابة لك.`,
                fr: `Merci de votre message. Aucune procédure exacte n’a été trouvée dans la base de connaissances ; votre demande a été transférée à un agent humain pour vérification.`,
                en: `Thank you for reaching out. Because no exact matching procedure was found in our knowledge base, your request is flagged for human specialist review to ensure an accurate answer.`,
              }
            : {
                ar: `مرحباً بك في نوفا تيليكوم. تم استلام طلبك وتوجيهه إلى فريق ${deptLabel.ar} لمتابعته بأولوية ${priorityLabel.ar}. سنوافيك بالتحديث التالي فور اكتمال الفحص.`,
                fr: `Bonjour, votre demande a été transmise à l’équipe ${deptLabel.fr} avec la priorité ${priorityLabel.fr}. Nous vous informerons dès l’avancement du diagnostic.`,
                en: `Hello from Nova Telecom. Your request has been routed to ${deptLabel.en} with ${priorityLabel.en} priority. We will share an update as soon as our review completes.`,
              };

  const suggestedNextActions: LocalizedText[] = [
    ...(matchedArticles.length > 0
      ? [
          {
            ar: `مراجعة إجراء قاعدة المعرفة: ${matchedArticles[0].code}`,
            fr: `Consulter la procédure KB : ${matchedArticles[0].code}`,
            en: `Review KB procedure: ${matchedArticles[0].code}`,
          },
        ]
      : []),
    ...(repeatedComplaintDetected
      ? [
          {
            ar: 'ربط التذكرة بحادثة شبكة أو التحقق من شكاوى نفس الحي',
            fr: 'Lier le ticket à un incident ou vérifier le quartier',
            en: 'Link to active network incident or inspect neighborhood cluster',
          },
        ]
      : []),
    ...(recommendedEscalation
      ? [
          {
            ar: 'تصعيد الحالة للمشرف المناوب وتفعيل متابعة SLA مشددة',
            fr: 'Escalader au superviseur et surveiller le SLA',
            en: 'Escalate to duty supervisor and enable strict SLA watch',
          },
        ]
      : [
          {
            ar: 'مراجعة الرد المقترح واعتماده لإرساله داخل المحاكاة',
            fr: 'Relire et approuver la réponse simulée',
            en: 'Review and approve the simulated reply',
          },
        ]),
  ];

  return {
    category,
    categoryLabel,
    issueTitle,
    priority,
    sentiment,
    departmentId,
    confidence,
    explanation,
    suggestedReply,
    recommendedEscalation,
    escalationReason: recommendedEscalation
      ? {
          ar: fallbackToHuman
            ? 'لا توجد مقالة كافية في قاعدة المعرفة — يُوصى بالتدخل البشري'
            : repeatedComplaintDetected
              ? 'تم رصد شكوى متكررة أو إحباط مرتفع من العميل'
              : 'أولوية التذكرة تتطلب متابعة إشرافية فورية',
          fr: fallbackToHuman
            ? 'Couverture KB insuffisante — revue humaine recommandée'
            : repeatedComplaintDetected
              ? 'Réclamation répétée ou frustration élevée détectée'
              : 'La priorité exige un suivi superviseur immédiat',
          en: fallbackToHuman
            ? 'Insufficient KB match — human review recommended'
            : repeatedComplaintDetected
              ? 'Repeated complaint or high customer frustration detected'
              : 'Ticket priority requires immediate supervisor oversight',
        }
      : undefined,
    slaRiskLevel,
    repeatedComplaintDetected,
    relatedTicketNumbers: relatedTickets.slice(0, 4).map((t) => t.ticketNumber),
    matchedArticles,
    suggestedNextActions,
    fallbackToHuman,
  };
}

export function summarizeConversation(ticket: Ticket): LocalizedText {
  const customerMsgs = ticket.messages.filter((m) => m.authorType === 'customer').length;
  const agentMsgs = ticket.messages.filter(
    (m) => m.authorType === 'agent' || m.authorType === 'supervisor'
  ).length;
  const lastMsg = ticket.messages[ticket.messages.length - 1];
  const lastSnippet = lastMsg ? lastMsg.body.slice(0, 90) : ticket.description.slice(0, 90);

  return {
    ar: `التذكرة ${ticket.ticketNumber}: ${customerMsgs} رسائل عميل و${agentMsgs} ردود دعم. آخر تحديث: «${lastSnippet}${lastSnippet.length >= 90 ? '…' : ''}».`,
    fr: `Ticket ${ticket.ticketNumber} : ${customerMsgs} message(s) client, ${agentMsgs} réponse(s) agent. Dernier point : « ${lastSnippet}${lastSnippet.length >= 90 ? '…' : ''} ».`,
    en: `Ticket ${ticket.ticketNumber}: ${customerMsgs} customer message(s), ${agentMsgs} staff reply(ies). Latest: "${lastSnippet}${lastSnippet.length >= 90 ? '…' : ''}".`,
  };
}
