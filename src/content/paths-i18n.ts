import type { LangCode } from "@/lib/i18n";

/** Translated text for the learning paths. Course lists stay in paths.ts. */
export interface PathText {
  title: string;
  role: string;
  summary: string;
  level: string;
  competencies: string[];
}

const LEVEL: Record<string, Record<string, string>> = {
  pt: { Foundation: "Base", Intermediate: "Intermédio", Advanced: "Avançado" },
  ar: { Foundation: "أساسي", Intermediate: "متوسط", Advanced: "متقدم" },
};

const TEXT: Record<string, Record<string, Omit<PathText, "level">>> = {
  pt: {
    "business-management": { title: "Gestão de Empresas", role: "Gestores novos e futuros gestores", summary: "As bases práticas para gerir uma parte do negócio: clientes, projetos, números, pessoas e operações.", competencies: ["Comunicação clara no trabalho", "Planear e conduzir projetos", "Trabalhar com dados do negócio", "Gerir pessoas no dia a dia"] },
    "executive-leadership": { title: "Liderança Executiva", role: "Quadros superiores e diretores", summary: "Liderar equipas na mudança, conduzir conversas difíceis, comunicar ao nível da administração e decidir na incerteza.", competencies: ["Liderar e desenvolver equipas", "Gerir conflitos e feedback difícil", "Comunicação executiva", "Liderar a mudança", "Tomada de decisão estruturada"] },
    "finance-professional": { title: "Profissional de Finanças", role: "Equipas de finanças e contabilidade", summary: "Trabalhar com números, reportar em IFRS, tratar impostos e salários em Angola, controlar o risco e construir modelos.", competencies: ["Análise em folhas de cálculo", "Relato financeiro IFRS", "Impostos e salários em Angola", "Controlo interno e auditoria", "Modelação financeira"] },
    "sales-professional": { title: "Profissional de Vendas", role: "Equipas de vendas, grandes contas e clientes", summary: "Do bom atendimento ao cliente à gestão do pipeline, das grandes contas e de negócios complexos.", competencies: ["Atendimento e retenção de clientes", "Gestão do pipeline", "Planeamento de grandes contas", "Qualificação de negócios complexos", "Posicionamento da marca"] },
    "supply-chain-specialist": { title: "Especialista em Cadeia de Abastecimento", role: "Compras, logística e planeamento", summary: "Comprar, importar, transportar, armazenar e planear stock: a cadeia completa para importadores e distribuidores.", competencies: ["Bases da cadeia de abastecimento", "Seleção de fornecedores e contratos", "Importação e Incoterms", "Transporte e armazenagem", "Planeamento da procura e S&OP"] },
    "data-analyst": { title: "Analista de Dados", role: "Analistas e equipas de reporte", summary: "Ler dados, analisá-los em Excel e SQL, prever a procura e construir modelos que apoiam decisões.", competencies: ["Literacia de dados", "Análise em Excel", "Consultas SQL", "Previsão", "Modelação"] },
    "operations-manager": { title: "Gestor de Operações", role: "Gestores de operações e de instalações", summary: "Conduzir operações seguras e eficientes: processos, projetos, stock, planeamento e a equipa no terreno.", competencies: ["Melhoria de processos", "Execução de projetos", "Controlo de inventário", "Segurança no trabalho", "Liderar equipas de turno"] },
    "hr-professional": { title: "Profissional de Recursos Humanos", role: "Equipas de RH e de pessoas", summary: "Gerir pessoas, desempenho e salários, manter o local de trabalho seguro e apoiar o negócio na mudança.", competencies: ["Gestão de pessoas", "Avaliações de desempenho", "Salários em Angola", "Relações laborais", "Saúde e segurança", "Apoio à mudança"] },
  },
  ar: {
    "business-management": { title: "إدارة الأعمال", role: "المديرون الجدد والطامحون", summary: "الأساسيات العملية لإدارة جزء من الأعمال: العملاء والمشاريع والأرقام والأفراد والعمليات.", competencies: ["تواصل واضح في العمل", "تخطيط المشاريع وإدارتها", "العمل ببيانات الأعمال", "إدارة الأفراد يوميًا"] },
    "executive-leadership": { title: "القيادة التنفيذية", role: "كبار المديرين والمديرون", summary: "قيادة الفرق خلال التغيير، وإدارة المحادثات الصعبة، والتواصل على مستوى مجلس الإدارة، واتخاذ القرار في ظل عدم اليقين.", competencies: ["قيادة الفرق وتطويرها", "إدارة النزاعات والملاحظات الصعبة", "التواصل التنفيذي", "قيادة التغيير", "اتخاذ القرار المنهجي"] },
    "finance-professional": { title: "محترف المالية", role: "فرق المالية والمحاسبة", summary: "العمل بالأرقام، وإعداد التقارير وفق IFRS، والتعامل مع الضرائب والرواتب في أنغولا، وضبط المخاطر وبناء النماذج.", competencies: ["التحليل بجداول البيانات", "التقارير وفق IFRS", "الضرائب والرواتب في أنغولا", "الرقابة الداخلية والتدقيق", "النمذجة المالية"] },
    "sales-professional": { title: "محترف المبيعات", role: "فرق المبيعات والحسابات الرئيسية والعملاء", summary: "من خدمة العملاء بإتقان إلى إدارة مسار المبيعات والحسابات الرئيسية والفوز بالصفقات المعقدة.", competencies: ["خدمة العملاء والاحتفاظ بهم", "إدارة مسار المبيعات", "تخطيط الحسابات الرئيسية", "تأهيل الصفقات المعقدة", "تموضع العلامة التجارية"] },
    "supply-chain-specialist": { title: "أخصائي سلسلة الإمداد", role: "المشتريات واللوجستيات والتخطيط", summary: "الشراء والاستيراد والنقل والتخزين وتخطيط المخزون: السلسلة الكاملة للمستوردين والموزعين.", competencies: ["أساسيات سلسلة الإمداد", "اختيار الموردين والعقود", "الاستيراد وشروط Incoterms", "الشحن والتخزين", "تخطيط الطلب وS&OP"] },
    "data-analyst": { title: "محلل البيانات", role: "المحللون وفرق التقارير", summary: "قراءة البيانات وتحليلها في Excel وSQL، والتنبؤ بالطلب، وبناء نماذج تدعم القرارات.", competencies: ["الإلمام بالبيانات", "التحليل في Excel", "استعلامات SQL", "التنبؤ", "النمذجة"] },
    "operations-manager": { title: "مدير العمليات", role: "مديرو العمليات والمواقع", summary: "إدارة عمليات آمنة وفعالة: العمليات والمشاريع والمخزون والتخطيط وفريق العمل الميداني.", competencies: ["تحسين العمليات", "تنفيذ المشاريع", "مراقبة المخزون", "السلامة في مكان العمل", "قيادة فرق المناوبات"] },
    "hr-professional": { title: "محترف الموارد البشرية", role: "فرق الموارد البشرية والأفراد", summary: "إدارة الأفراد والأداء والرواتب، والحفاظ على سلامة مكان العمل، ودعم المؤسسة خلال التغيير.", competencies: ["إدارة الأفراد", "تقييمات الأداء", "الرواتب في أنغولا", "علاقات الموظفين", "الصحة والسلامة", "دعم التغيير"] },
  },
};

/** Returns the path text in the chosen language, or null to keep the English source. */
export function pathText(slug: string, level: string, lang: LangCode): PathText | null {
  const t = TEXT[lang]?.[slug];
  if (!t) return null;
  const map = LEVEL[lang] ?? {};
  return { ...t, level: level.replace(/Foundation|Intermediate|Advanced/g, (m) => map[m] ?? m) };
}
