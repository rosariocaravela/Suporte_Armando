import bcrypt from "bcryptjs";
import type { RowDataPacket } from "mysql2";
import { pool } from "../../server/database/connection.js";

const SEED_SERVICES = [
  {
    id: "aplicacoes-web",
    name: "Desenvolvimento de aplicações web",
    category: "digital",
    description: "Da ideia à aplicação: soluções intuitivas que funcionam à medida do seu negócio.",
    problem: "Processos dispersos e ferramentas que não acompanham o seu dia a dia.",
    benefits: [
      "Uma solução adaptada à sua realidade",
      "Acesso em diferentes dispositivos",
      "Possibilidade de evolução",
    ],
    audience: "Pequenos negócios, profissionais independentes e empreendedores.",
    imageUrl: "/images/shop-software.png",
    sortOrder: 1,
  },
  {
    id: "sistemas-gestao",
    name: "Sistemas de gestão e stock",
    category: "digital",
    description: "Produtos, roupas, vendas e stock organizados num só lugar.",
    problem: "Dificuldade em acompanhar produtos, existências e tarefas do negócio.",
    benefits: ["Informação organizada", "Maior controlo de stock", "Menos tarefas repetitivas"],
    audience: "Pequenos comerciantes, lojas e negócios locais.",
    imageUrl: "/images/shop-software.png",
    sortOrder: 2,
  },
  {
    id: "reservas",
    name: "Reservas e agendamentos",
    category: "digital",
    description: "Uma agenda mais simples, para si e para os seus clientes.",
    problem: "Marcações dispersas e conflitos de horários.",
    benefits: ["Agenda centralizada", "Melhor organização", "Experiência de marcação simples"],
    audience: "Prestadores de serviços e pequenos espaços de atendimento.",
    imageUrl: "/images/shop-software.png",
    sortOrder: 3,
  },
  {
    id: "websites",
    name: "Websites institucionais e comerciais",
    category: "digital",
    description: "Uma presença online profissional que conta a história do seu negócio.",
    problem: "Falta de uma presença digital clara e acessível.",
    benefits: ["Design responsivo", "Serviços bem apresentados", "Contacto facilitado"],
    audience: "Iniciativas, profissionais e pequenos negócios.",
    imageUrl: "/images/shop-software.png",
    sortOrder: 4,
  },
  {
    id: "academica",
    name: "Aplicações para lojas e floristas",
    category: "digital",
    description:
      "Acompanhe encomendas, clientes e entregas numa aplicação adaptada ao seu comércio.",
    problem: "Pedidos em mensagens dispersas e dificuldade em saber o que falta entregar.",
    benefits: [
      "Encomendas num único lugar",
      "Estados de preparação e entrega",
      "Catálogo organizado por produto",
    ],
    audience: "Floristas, papelarias, pequenos mercados e lojas de bairro.",
    imageUrl: "/images/shop-software.png",
    sortOrder: 5,
  },
  {
    id: "automatizacao",
    name: "Aplicações personalizadas e automatização",
    category: "digital",
    description: "Digitalizamos os seus processos e simplificamos tarefas repetitivas.",
    problem: "Tempo perdido em tarefas manuais que podem ser simplificadas.",
    benefits: ["Fluxos à medida", "Menos repetição", "Mais tempo para o que importa"],
    audience: "Profissionais e equipas com necessidades específicas.",
    imageUrl: "/images/shop-software.png",
    sortOrder: 6,
  },
  {
    id: "monitorizacao",
    name: "Aplicações de monitorização",
    category: "digital",
    description: "Acompanhe indicadores, atividades e informação importante do seu negócio.",
    problem: "Uma necessidade técnica que exige acompanhamento centralizado e visibilidade.",
    benefits: [
      "Avaliação inicial clara",
      "Configuração ajustada à utilização",
      "Orientação e acompanhamento",
    ],
    audience: "Particulares, profissionais e pequenos negócios.",
    imageUrl: "/images/shop-software.png",
    sortOrder: 7,
  },
  {
    id: "cadastros",
    name: "Sistemas de cadastro e bases de dados",
    category: "digital",
    description: "Centralize registos e informação numa aplicação feita para a sua realidade.",
    problem: "Registos em folhas soltas ou ficheiros difíceis de pesquisar e manter.",
    benefits: [
      "Base de dados estruturada",
      "Pesquisa rápida e segura",
      "Relatórios e exportação simples",
    ],
    audience: "Particulares, profissionais e pequenos negócios.",
    imageUrl: "/images/shop-software.png",
    sortOrder: 8,
  },
  {
    id: "manutencao",
    name: "Manutenção preventiva e diagnóstico",
    category: "assistencia",
    description: "Cuidamos do seu computador para que possa continuar a trabalhar.",
    problem: "Falhas recorrentes e dúvidas sobre o estado do equipamento.",
    benefits: [
      "Diagnóstico explicado com clareza",
      "Prevenção de problemas",
      "Recomendações adequadas",
    ],
    audience: "Particulares, estudantes e pequenos escritórios.",
    imageUrl: "/images/home-support.png",
    sortOrder: 9,
  },
  {
    id: "sistemas",
    name: "Formatação e instalação de programas",
    category: "assistencia",
    description:
      "Formatação, reinstalação do sistema operativo e configuração dos programas de que precisa.",
    problem: "Dificuldades na instalação ou configuração do computador.",
    benefits: [
      "Avaliação e cópia dos dados antes da formatação, quando possível",
      "Reinstalação e configuração do sistema",
      "Programas com licenças válidas e orientação de utilização",
    ],
    audience: "Quem precisa de preparar ou reinstalar o seu computador.",
    imageUrl: "/images/maintenance.png",
    sortOrder: 10,
  },
  {
    id: "dados",
    name: "Recuperação de dados e backups",
    category: "assistencia",
    description: "Ajudamos a proteger os seus ficheiros e a avaliar a recuperação de dados.",
    problem: "Ficheiros perdidos ou ausência de cópias de segurança.",
    benefits: [
      "Avaliação de recuperação, sujeita a diagnóstico",
      "Organização de ficheiros",
      "Plano de cópias de segurança",
    ],
    audience: "Pessoas e pequenos negócios que valorizam os seus dados.",
    imageUrl: "/images/documents.png",
    sortOrder: 11,
  },
  {
    id: "otimizacao",
    name: "Otimização de desempenho",
    category: "assistencia",
    description: "Mais fluidez e menos esperas no uso diário do seu computador.",
    problem: "Computador lento e programas que demoram a responder.",
    benefits: [
      "Análise de desempenho",
      "Otimização de configurações",
      "Orientação sobre melhorias",
    ],
    audience: "Utilizadores de computadores pessoais e de trabalho.",
    imageUrl: "/images/maintenance.png",
    sortOrder: 12,
  },
  {
    id: "formacao",
    name: "Formação e orientação informática",
    category: "assistencia",
    description: "Aprenda a usar a tecnologia com mais autonomia e confiança.",
    problem: "Dúvidas com ferramentas digitais e tarefas informáticas.",
    benefits: ["Explicações simples", "Ritmo adaptado a si", "Aprendizagem prática"],
    audience: "Estudantes, profissionais e utilizadores iniciantes.",
    imageUrl: "/images/home-support.png",
    sortOrder: 13,
  },
  {
    id: "redes",
    name: "Configuração de redes Wi-Fi",
    category: "assistencia",
    description:
      "Configuração de conectividade local, acesso seguro e ligação dos seus equipamentos.",
    problem: "Ligações instáveis ou equipamentos sem acesso à rede local.",
    benefits: [
      "Avaliação inicial clara",
      "Configuração segura da rede",
      "Orientação e acompanhamento",
    ],
    audience: "Particulares, profissionais e pequenos escritórios.",
    imageUrl: "/images/home-support.png",
    sortOrder: 14,
  },
  {
    id: "impressoras",
    name: "Instalação e configuração de impressoras",
    category: "assistencia",
    description:
      "Ligamos a impressora ao computador ou à rede, instalamos os controladores e testamos a utilização.",
    problem: "Dificuldades ao ligar impressoras por cabo, Wi-Fi ou rede partilhada.",
    benefits: [
      "Controladores atualizados",
      "Teste de impressão e digitalização",
      "Partilha em rede local",
    ],
    audience: "Particulares, estudantes e pequenos negócios.",
    imageUrl: "/images/maintenance.png",
    sortOrder: 15,
  },
  {
    id: "camaras-ip",
    name: "Configuração de câmaras IP",
    category: "assistencia",
    description:
      "Configuramos câmaras de rede e acesso às aplicações, sem instalação elétrica ou reparação eletrónica.",
    problem: "Dificuldade em ligar câmaras IP ao Wi-Fi ou visualizar no telemóvel.",
    benefits: [
      "Configuração de acesso seguro",
      "Ligação à aplicação móvel",
      "Orientação de utilização",
    ],
    audience: "Particulares e pequenos negócios.",
    imageUrl: "/images/home-support.png",
    sortOrder: 16,
  },
  {
    id: "suporte-remoto",
    name: "Suporte técnico remoto",
    category: "assistencia",
    description:
      "Orientação à distância para problemas compatíveis com assistência remota, mediante autorização.",
    problem: "Problemas urgentes de software ou configuração que não exigem deslocação.",
    benefits: [
      "Atendimento rápido à distância",
      "Acesso autorizado e transparente",
      "Resolução guiada passo a passo",
    ],
    audience: "Particulares, profissionais e pequenos negócios.",
    imageUrl: "/images/maintenance.png",
    sortOrder: 17,
  },
  {
    id: "drivers",
    name: "Windows, drivers e configuração",
    category: "assistencia",
    description: "Instalação de Windows com licença válida, drivers e configurações essenciais.",
    problem: "Sistema desatualizado ou falta de controladores corretos após formatação.",
    benefits: [
      "Instalação limpa com licença válida",
      "Drivers oficiais configurados",
      "Programas essenciais prontos a usar",
    ],
    audience: "Particulares e pequenos escritórios.",
    imageUrl: "/images/maintenance.png",
    sortOrder: 18,
  },
  {
    id: "dashboards",
    name: "Dashboards e indicadores",
    category: "dados",
    description:
      "Veja vendas, despesas, stock e desempenho do seu negócio num painel simples de compreender.",
    problem:
      "Informação dispersa e decisões tomadas sem uma visão clara do que acontece no negócio.",
    benefits: [
      "Indicadores fáceis de interpretar",
      "Decisões apoiadas em informação",
      "Solução adaptada aos dados disponíveis",
    ],
    audience:
      "Profissionais, comerciantes e pequenos negócios que querem compreender melhor a sua atividade.",
    imageUrl: "/images/studio.png",
    sortOrder: 19,
  },
  {
    id: "analise-dados",
    name: "Análise de dados do negócio",
    category: "dados",
    description:
      "Transformamos folhas de cálculo e registos dispersos em informação útil para tomar decisões.",
    problem:
      "Informação dispersa e decisões tomadas sem uma visão clara do que acontece no negócio.",
    benefits: [
      "Indicadores fáceis de interpretar",
      "Decisões apoiadas em informação",
      "Solução adaptada aos dados disponíveis",
    ],
    audience:
      "Profissionais, comerciantes e pequenos negócios que querem compreender melhor a sua atividade.",
    imageUrl: "/images/studio.png",
    sortOrder: 20,
  },
  {
    id: "previsoes",
    name: "Previsões e tendências",
    category: "dados",
    description:
      "Identifique padrões e crie estimativas de procura, vendas ou necessidades de stock com base nos dados disponíveis.",
    problem: "Dificuldade em antecipar épocas de maior procura ou ruturas de stock.",
    benefits: [
      "Padrões sazonais claros",
      "Estimativas apoiadas no histórico",
      "Menos desperdício e ruturas",
    ],
    audience: "Comerciantes e pequenos negócios.",
    imageUrl: "/images/studio.png",
    sortOrder: 21,
  },
  {
    id: "relatorios",
    name: "Relatórios automatizados",
    category: "dados",
    description: "Receba resumos claros e periódicos sem repetir cálculos e tarefas manuais.",
    problem: "Tempo perdido todas as semanas a copiar valores entre folhas de cálculo.",
    benefits: [
      "Resumos automáticos periódicos",
      "Consistência nos cálculos",
      "Poupança de tempo semanal",
    ],
    audience: "Profissionais independentes e pequenos negócios.",
    imageUrl: "/images/studio.png",
    sortOrder: 22,
  },
  {
    id: "qualidade-dados",
    name: "Organização e qualidade de dados",
    category: "dados",
    description:
      "Limpamos, estruturamos e validamos os dados para que sejam mais consistentes e fáceis de utilizar.",
    problem: "Registos duplicados, incompletos ou inconsistentes entre ficheiros.",
    benefits: ["Dados padronizados e fiáveis", "Remoção de duplicados", "Base pronta para análise"],
    audience: "Pequenos negócios e equipas administrativas.",
    imageUrl: "/images/studio.png",
    sortOrder: 23,
  },
];

const SEED_PRICES = [
  {
    name: "Diagnóstico informático",
    area: "Assistência",
    publicGroup: "Configuração e suporte",
    valueEur: 15,
    qualifier: "desde",
    unit: "intervenção",
    showPublic: true,
    sortOrder: 1,
  },
  {
    name: "Instalação de programas",
    area: "Assistência",
    publicGroup: "Configuração e suporte",
    valueEur: 15,
    qualifier: "desde",
    unit: "intervenção",
    showPublic: true,
    sortOrder: 2,
  },
  {
    name: "Configuração de impressora",
    area: "Assistência",
    publicGroup: "Configuração e suporte",
    valueEur: 20,
    qualifier: "desde",
    unit: "equipamento",
    showPublic: true,
    sortOrder: 3,
  },
  {
    name: "Backup de documentos",
    area: "Assistência",
    publicGroup: "Configuração e suporte",
    valueEur: 20,
    qualifier: "desde",
    unit: "intervenção",
    showPublic: false,
    sortOrder: 4,
  },
  {
    name: "Configuração de rede Wi-Fi",
    area: "Assistência",
    publicGroup: "Configuração e suporte",
    valueEur: 25,
    qualifier: "desde",
    unit: "intervenção",
    showPublic: true,
    sortOrder: 5,
  },
  {
    name: "Configuração de câmara IP",
    area: "Assistência",
    publicGroup: "Configuração e suporte",
    valueEur: 25,
    qualifier: "desde",
    unit: "equipamento",
    showPublic: true,
    sortOrder: 6,
  },
  {
    name: "Formatação e configuração",
    area: "Assistência",
    publicGroup: "Configuração e suporte",
    valueEur: 35,
    qualifier: "desde",
    unit: "equipamento",
    showPublic: true,
    sortOrder: 7,
  },
  {
    name: "Dashboard básico",
    area: "Dados",
    publicGroup: "Software e dados",
    valueEur: 120,
    qualifier: "desde",
    unit: "projeto",
    showPublic: true,
    sortOrder: 8,
  },
  {
    name: "Análise inicial de dados",
    area: "Dados",
    publicGroup: "Software e dados",
    valueEur: 80,
    qualifier: "desde",
    unit: "análise",
    showPublic: true,
    sortOrder: 9,
  },
  {
    name: "Relatório automatizado",
    area: "Dados",
    publicGroup: "Software e dados",
    valueEur: 100,
    qualifier: "desde",
    unit: "projeto",
    showPublic: false,
    sortOrder: 10,
  },
  {
    name: "Previsões e automatizações",
    area: "Dados",
    publicGroup: "Software e dados",
    valueEur: null,
    qualifier: "sob orçamento",
    unit: "projeto",
    showPublic: true,
    sortOrder: 11,
  },
  {
    name: "Website institucional",
    area: "Desenvolvimento",
    publicGroup: "Software e dados",
    valueEur: 250,
    qualifier: "desde",
    unit: "projeto",
    showPublic: true,
    sortOrder: 12,
  },
  {
    name: "Aplicação de vendas e stock",
    area: "Desenvolvimento",
    publicGroup: "Software e dados",
    valueEur: 450,
    qualifier: "desde",
    unit: "projeto",
    showPublic: false,
    sortOrder: 13,
  },
  {
    name: "Aplicação de monitorização",
    area: "Desenvolvimento",
    publicGroup: "Software e dados",
    valueEur: 550,
    qualifier: "desde",
    unit: "projeto",
    showPublic: false,
    sortOrder: 14,
  },
  {
    name: "Aplicação de gestão",
    area: "Desenvolvimento",
    publicGroup: "Software e dados",
    valueEur: null,
    qualifier: "sob orçamento",
    unit: "projeto",
    showPublic: true,
    sortOrder: 15,
  },
  {
    name: "Hospedagem",
    area: "Desenvolvimento",
    publicGroup: "Software e dados",
    valueEur: 15,
    qualifier: "desde",
    unit: "mês",
    showPublic: false,
    sortOrder: 16,
  },
  {
    name: "Manutenção de aplicação",
    area: "Desenvolvimento",
    publicGroup: "Software e dados",
    valueEur: 25,
    qualifier: "desde",
    unit: "mês",
    showPublic: false,
    sortOrder: 17,
  },
];

const SEED_PROJECTS = [
  {
    id: "gestock",
    name: "Papelaria+",
    category: "Vendas & stock · Papelarias e minimercados",
    description:
      "Um balcão digital para papelarias e pequenos mercados: produtos, stock e vendas num só lugar.",
    status: "Protótipo",
    tech: ["React", "TypeScript", "Node.js", "MySQL"],
    demoType: "stock",
    sortOrder: 1,
  },
  {
    id: "agenda-mais",
    name: "Dia a Dia",
    category: "Agenda · Profissionais e pequenos negócios",
    description:
      "Organize os compromissos, planeie as tarefas e saiba o que tem para fazer em cada dia.",
    status: "Em desenvolvimento",
    tech: ["React", "TypeScript", "Express", "MySQL"],
    demoType: "calendar",
    sortOrder: 2,
  },
  {
    id: "essencia",
    name: "Florir",
    category: "Encomendas · Floristas e lojas locais",
    description:
      "Do primeiro pedido à entrega: uma aplicação para acompanhar encomendas de flores e pequenos arranjos.",
    status: "Concluído",
    tech: ["React", "TypeScript", "Vite", "MySQL"],
    demoType: "website",
    sortOrder: 3,
  },
];

export async function seedDatabase(): Promise<void> {
  // 1. Seed default admin and sample client users if none exist
  const [userRows] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) AS cnt FROM users");
  let clientUserId: number | null = null;
  if (Number(userRows[0].cnt) === 0) {
    const adminPassword = process.env.SEED_ADMIN_PASSWORD;
    const clientPassword = process.env.SEED_CLIENT_PASSWORD;
    if (!adminPassword || !clientPassword) {
      throw new Error(
        "Configure SEED_ADMIN_PASSWORD e SEED_CLIENT_PASSWORD antes de criar as contas iniciais.",
      );
    }
    const adminHash = await bcrypt.hash(adminPassword, 10);
    const clientHash = await bcrypt.hash(clientPassword, 10);

    await pool.query(
      "INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'admin')",
      ["Armando Silva (Admin)", "admin@suporte-trabalhos.pt", "+351 910 000 001", adminHash],
    );

    const [clientRes] = await pool.query<any>(
      "INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'client')",
      ["Mariana Costa", "cliente@suporte-trabalhos.pt", "+351 912 345 678", clientHash],
    );
    clientUserId = clientRes.insertId;
  } else {
    const [existingClient] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM users WHERE role = 'client' ORDER BY id ASC LIMIT 1",
    );
    clientUserId = existingClient[0]?.id ?? null;
  }

  // 2. Seed services
  for (const s of SEED_SERVICES) {
    await pool.query(
      `INSERT IGNORE INTO services (id, name, category, description, problem, benefits_json, audience, image_url, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        s.id,
        s.name,
        s.category,
        s.description,
        s.problem,
        JSON.stringify(s.benefits),
        s.audience,
        s.imageUrl,
        s.sortOrder,
      ],
    );
  }

  // 3. Seed price_items
  for (const p of SEED_PRICES) {
    await pool.query(
      `INSERT IGNORE INTO price_items (name, area, public_group, value_eur, qualifier, unit, show_public, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        p.name,
        p.area,
        p.publicGroup,
        p.valueEur,
        p.qualifier,
        p.unit,
        p.showPublic ? 1 : 0,
        p.sortOrder,
      ],
    );
  }

  // 4. Seed portfolio_projects
  for (const pr of SEED_PROJECTS) {
    await pool.query(
      `INSERT IGNORE INTO portfolio_projects (id, name, category, description, status, tech_json, demo_type, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        pr.id,
        pr.name,
        pr.category,
        pr.description,
        pr.status,
        JSON.stringify(pr.tech),
        pr.demoType,
        pr.sortOrder,
      ],
    );
  }

  // 5. Seed initial service requests & notifications
  const [reqRows] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS cnt FROM service_requests",
  );
  if (Number(reqRows[0].cnt) === 0) {
    const [r1] = await pool.query<any>(
      `INSERT INTO service_requests
       (code, client_user_id, client_name, client_email, client_phone, service_id, service_name, category, status, quoted_amount)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        "ST-1001",
        clientUserId,
        "Mariana Costa",
        "cliente@suporte-trabalhos.pt",
        "+351 912 345 678",
        "sistemas-gestao",
        "Aplicação de vendas e stock",
        "digital",
        "proposta_enviada",
        450.0,
      ],
    );

    await pool.query(
      `INSERT INTO request_messages (request_id, sender_user_id, sender_role, sender_name, body)
       VALUES (?, ?, 'client', ?, ?)`,
      [
        r1.insertId,
        clientUserId,
        "Mariana Costa",
        "Tenho uma pequena papelaria e procuro uma aplicação para gerir vendas e acompanhar o stock em tempo real.",
      ],
    );

    await pool.query(
      `INSERT INTO request_messages (request_id, sender_role, sender_name, body, quoted_amount_snapshot)
       VALUES (?, 'admin', ?, ?, ?)`,
      [
        r1.insertId,
        "Equipa Suporte-Trabalhos",
        "Olá Mariana! Analisámos o seu pedido e preparámos uma proposta inicial para um painel web de vendas e controlo de stock adaptado à sua papelaria, com formação incluída.",
        450.0,
      ],
    );

    const [r2] = await pool.query<any>(
      `INSERT INTO service_requests
       (code, client_user_id, client_name, client_email, client_phone, service_id, service_name, category, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        "ST-1002",
        clientUserId,
        "Mariana Costa",
        "cliente@suporte-trabalhos.pt",
        "+351 912 345 678",
        "sistemas",
        "Formatação e instalação de programas",
        "assistencia",
        "novo",
      ],
    );

    await pool.query(
      `INSERT INTO request_messages (request_id, sender_user_id, sender_role, sender_name, body)
       VALUES (?, ?, 'client', ?, ?)`,
      [
        r2.insertId,
        clientUserId,
        "Mariana Costa",
        "O meu portátil está lento. Preciso de formatar, preservar os documentos de trabalho e instalar o Office. Podemos combinar a entrega?",
      ],
    );

    await pool.query(
      `INSERT INTO notifications (audience_role, request_id, title, body, is_read)
       VALUES ('admin', ?, ?, ?, 0)`,
      [
        r2.insertId,
        "Novo pedido aguarda resposta",
        "O pedido ST-1002 (Formatação e instalação de programas) aguarda análise e proposta.",
      ],
    );

    if (clientUserId) {
      await pool.query(
        `INSERT INTO notifications (user_id, audience_role, request_id, title, body, is_read)
         VALUES (?, 'client', ?, ?, ?, 0)`,
        [
          clientUserId,
          r1.insertId,
          "Proposta disponível para ST-1001",
          "A equipa Suporte-Trabalhos enviou uma proposta de 450,00 € para a sua aplicação de vendas e stock.",
        ],
      );
    }
  }

  // 6. Seed interactive portfolio demo data
  await seedDemoDataIfEmpty();
}

export async function seedDemoDataIfEmpty(forceReset = false): Promise<void> {
  if (forceReset) {
    await pool.query("DELETE FROM demo_stock_products");
    await pool.query("DELETE FROM demo_appointments");
    await pool.query("DELETE FROM demo_flower_orders");
  }

  const [stockCnt] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS cnt FROM demo_stock_products",
  );
  if (Number(stockCnt[0].cnt) === 0) {
    const products = [
      ["PAP-001", "Caderno A5 pautado", "Papelaria", 42, 3.5],
      ["PAP-002", "Caneta azul · caixa 12", "Escrita", 18, 4.8],
      ["PAP-003", "Resma de papel A4", "Impressão", 7, 6.9],
      ["PAP-004", "Pasta de arquivo", "Organização", 26, 2.4],
    ];
    for (const [code, name, category, stock, price] of products) {
      await pool.query(
        "INSERT INTO demo_stock_products (code, name, category, stock, price) VALUES (?, ?, ?, ?, ?)",
        [code, name, category, stock, price],
      );
    }
  }

  const [apptCnt] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS cnt FROM demo_appointments",
  );
  if (Number(apptCnt[0].cnt) === 0) {
    const appts = [
      [12, "09:00", "Preparar encomendas", "Organização da loja"],
      [12, "11:30", "Reunião com fornecedor", "Papel & Companhia"],
      [12, "15:00", "Entrega de material", "Centro de formação"],
      [13, "10:00", "Verificação de stock", "Tarefa interna"],
      [14, "14:00", "Visita técnica", "Cliente de demonstração"],
    ];
    for (const [dayNum, timeSlot, title, clientName] of appts) {
      await pool.query(
        "INSERT INTO demo_appointments (day_num, time_slot, title, client_name) VALUES (?, ?, ?, ?)",
        [dayNum, timeSlot, title, clientName],
      );
    }
  }

  const [orderCnt] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS cnt FROM demo_flower_orders",
  );
  if (Number(orderCnt[0].cnt) === 0) {
    const orders = [
      ["FL-1042", "Mariana S.", "Ramo de flores da época", "12 out · 10:30", "Em preparação", 28.0],
      ["FL-1041", "João M.", "Arranjo de mesa", "12 out · 14:00", "A entregar", 45.0],
      ["FL-1040", "Sofia A.", "Ramo de rosas", "12 out · 09:00", "Entregue", 32.0],
    ];
    for (const [id, clientName, item, dateLabel, status, price] of orders) {
      await pool.query(
        "INSERT INTO demo_flower_orders (id, client_name, item, date_label, status, price) VALUES (?, ?, ?, ?, ?, ?)",
        [id, clientName, item, dateLabel, status, price],
      );
    }
  }
}
