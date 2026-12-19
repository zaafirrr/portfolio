/* =====================================================================
   PROJECTS — used by the homepage (latest 3) and projects.html (all)

   To add a project, copy one { ... } block and fill it in.
     date:   "YYYY-MM"   (newest projects appear first)
     status: "done" | "wip" | "ongoing" | "plan"
     cat:    a key from CATS below
     with:   a key from WITH below
     emoji:  one emoji shown after the title (optional)
     label:  short type label shown at the top of the card
     tags:   tools used (the card shows 5, then "+N")
     repo:   GitHub link (optional) — shows the GitHub button on the card
     live:   link to a live demo (optional) — shows an "Open live demo" button in the pop-up
     study:  optional case study with problem, built, result, learned and limits
             (each { en, fr }). When present, the pop-up shows it as sections.
   Every piece of text has an English (en) and French (fr) version.
   ===================================================================== */

const CATS = {
  ai:    { en:"AI & Automation",     fr:"IA & Automatisation" },
  sec:   { en:"Cybersecurity",       fr:"Cybersécurité" },
  cloud: { en:"Cloud & Microsoft",   fr:"Cloud & Microsoft" },
  infra: { en:"IT & Infrastructure", fr:"IT & Infrastructure" },
  data:  { en:"Data & Programming",  fr:"Données & Programmation" },
  web:   { en:"Web & Design",        fr:"Web & Design" },
};

const WITH = {
  personal:       { en:"Personal",       fr:"Personnel",   chip:{ en:"Personal project", fr:"Projet personnel" } },
  client:         { en:"Client",         fr:"Client",      chip:{ en:"Client · via Zinath Solutions", fr:"Client · via Zinath Solutions" } },
  zinath:         { en:"Zinath",         fr:"Zinath",      chip:{ en:"Zinath Solutions", fr:"Zinath Solutions" } },
  apprenticeship: { en:"Apprenticeship", fr:"Alternance", chip:{ en:"AI & Automation Apprenticeship", fr:"Alternance IA & Automatisation" } },
  education:      { en:"Coursework / School Work", fr:"Travaux scolaires", chip:{ en:"Coursework / School Work", fr:"Travaux scolaires" } },
};

const PROJECTS = [
  /* ---------------- 2026 ---------------- */
  { date:"2026-12", status:"wip", cat:"data", with:"personal", emoji:"🏎️", repo:"", live:"",
    label:{ en:"Strategy Tool", fr:"Outil de stratégie" },
    title:{ en:"Pit Wall: Pit Stop Strategy Planner", fr:"Pit Wall : planificateur de stratégie d'arrêts aux stands" },
    desc:{ en:"A planner for race pit stop strategy. It compares tyre strategies lap by lap with a model you can read, then runs many simulated races with random safety cars to show which plan holds up.",
           fr:"Un planificateur de stratégie d'arrêts aux stands. Il compare des stratégies de pneus tour par tour avec un modèle lisible, puis simule de nombreuses courses avec des voitures de sécurité aléatoires pour voir quel plan tient le mieux." },
    tags:["React","TypeScript","Monte Carlo simulation","OpenF1","Data visualisation"],
    study:{
      problem:{ en:"Pit stop calls look like magic on the broadcast. I wanted to see why one strategy beats another, and how that changes the moment a safety car comes out.",
                fr:"Les arrêts aux stands semblent relever de la magie à la télévision. Je voulais comprendre pourquoi une stratégie en bat une autre, et ce qui change dès qu'une voiture de sécurité entre en piste." },
      built:{ en:"A model of tyre wear and pit stop time loss, lap by lap, with a strategy builder and a timing-screen style interface in English and French. A Monte Carlo run simulates many races with random safety cars and shows how often each plan comes out ahead. Every result can be traced back to an assumption on screen.",
              fr:"Un modèle d'usure des pneus et de temps perdu aux stands, tour par tour, avec un constructeur de stratégies et une interface façon écrans de chronométrage, en anglais et en français. Une simulation de Monte Carlo rejoue de nombreuses courses avec des voitures de sécurité aléatoires et montre à quelle fréquence chaque plan sort gagnant. Chaque résultat peut être relié à une hypothèse affichée à l'écran." },
      result:{ en:"A working prototype. Weather is the next step. A mode that loads real sessions from the OpenF1 service is built and still being tested.",
               fr:"Un prototype fonctionnel. La météo est la prochaine étape. Un mode qui charge de vraies sessions depuis le service OpenF1 est développé et encore en cours de test." },
      learned:{ en:"How Monte Carlo simulation works in practice, why a model should stay explainable rather than look precise, and how much tuning it takes before the default strategies behave sensibly.",
                fr:"Comment fonctionne concrètement une simulation de Monte Carlo, pourquoi un modèle doit rester explicable plutôt que paraître précis, et combien de réglages sont nécessaires pour que les stratégies par défaut se comportent de façon crédible." },
      limits:{ en:"This is a teaching model, not a prediction tool. Tyre and pit stop values are simplified estimates, not team data.",
               fr:"C'est un modèle pédagogique, pas un outil de prédiction. Les valeurs des pneus et des arrêts sont des estimations simplifiées, pas des données d'équipe." } } },

  { date:"2026-12", status:"wip", cat:"web", with:"personal", emoji:"🌅", repo:"", live:"",
    label:{ en:"Photography Tool", fr:"Outil de photographie" },
    title:{ en:"Golden Hour Planner", fr:"Planificateur d'heure dorée" },
    desc:{ en:"Finds the best light for photography. It shows golden hour and blue hour for any place and date, with a sky view of where the sun sits and a chart of its height through the day.",
           fr:"Trouve la meilleure lumière pour la photographie. Il affiche l'heure dorée et l'heure bleue pour n'importe quel lieu et n'importe quelle date, avec une vue du ciel montrant la position du soleil et un graphique de sa hauteur au fil de la journée." },
    tags:["React","TypeScript","Solar position maths","Time zones","Data visualisation"],
    study:{
      problem:{ en:"Most light apps give one sunrise time and nothing about how long the good light actually lasts. I wanted to see the whole window and plan around it.",
                fr:"La plupart des applications donnent une heure de lever du soleil et rien sur la durée réelle de la belle lumière. Je voulais voir toute la plage horaire et m'organiser en conséquence." },
      built:{ en:"A planner that calculates the sun's position from standard solar formulas. Golden hour is the sun between 4 degrees below and 6 degrees above the horizon, and blue hour is between 4 and 8 degrees below. It works for a city or typed coordinates, uses the right local time zone, and runs in English and French.",
              fr:"Un planificateur qui calcule la position du soleil avec des formules solaires standard. L'heure dorée correspond au soleil entre 4 degrés sous l'horizon et 6 degrés au-dessus, et l'heure bleue entre 4 et 8 degrés sous l'horizon. Il fonctionne avec une ville ou des coordonnées saisies, utilise le bon fuseau horaire et existe en anglais et en français." },
      result:{ en:"Still in progress. So far, for the places I tested, the times agree with the astral Python library to within about three minutes.",
               fr:"Toujours en cours. Pour l'instant, sur les lieux testés, les horaires concordent avec la bibliothèque Python astral à environ trois minutes près." },
      learned:{ en:"Solar position maths, handling time zones properly with Intl, and checking my own code against an independent library. Sources define golden and blue hour slightly differently, so I documented the thresholds I chose.",
                fr:"Les calculs de position du soleil, la gestion correcte des fuseaux horaires avec Intl, et la vérification de mon code avec une bibliothèque indépendante. Les sources définissent l'heure dorée et l'heure bleue de façons légèrement différentes, j'ai donc documenté les seuils retenus." },
      limits:{ en:"Weather is not included, so it shows when the light is low, not whether the sky will be clear.",
               fr:"La météo n'est pas prise en compte : l'outil indique quand la lumière est basse, pas si le ciel sera dégagé." } } },

  { date:"2026-12", status:"done", cat:"infra", with:"personal", emoji:"🎫", repo:"https://github.com/zaafirrr/IT-Ticket-Manager", live:"https://zaafirrr.github.io/IT-Ticket-Manager/",
    label:{ en:"Service Desk Tool", fr:"Outil de service desk" },
    title:{ en:"IT Ticket Manager", fr:"Gestionnaire de tickets IT" },
    desc:{ en:"A service desk ticket manager that runs entirely in the browser. Create, assign, update and close tickets, with undo and redo, bulk actions, a focus mode and 500 generated demo tickets to try it with.",
           fr:"Un gestionnaire de tickets de service desk qui fonctionne entièrement dans le navigateur. Créer, assigner, mettre à jour et clôturer des tickets, avec annuler et rétablir, actions groupées, mode concentration et 500 tickets de démonstration générés pour l'essayer." },
    tags:["React","TypeScript","Vite","localStorage","Vitest","Playwright"],
    study:{
      problem:{ en:"On a service desk, tickets scattered across inboxes and notes make it hard to see who owns what, and closing one leaves no trace. I wanted a small, fast tool that follows a ticket from submission to closure, based on how I work day to day.",
                fr:"Sur un service desk, des tickets éparpillés entre boîtes mail et notes rendent difficile de savoir qui s'occupe de quoi, et la clôture ne laisse aucune trace. Je voulais un outil petit et rapide qui suit un ticket de sa soumission à sa clôture, à partir de ma façon de travailler au quotidien." },
      built:{ en:"A single-page app that takes a ticket from submission through assignment and updates to closure. It has bulk actions, undo and redo, and a focus mode for working one ticket at a time. 500 generated demo tickets let anyone explore it straight away. There is no account and no server, and no AI: everything stays in the browser.",
              fr:"Une application d'une seule page qui accompagne un ticket de la soumission à la clôture, en passant par l'assignation et les mises à jour. Elle propose des actions groupées, annuler et rétablir, et un mode concentration pour traiter un ticket à la fois. 500 tickets de démonstration générés permettent de l'explorer tout de suite. Pas de compte, pas de serveur et pas d'IA : tout reste dans le navigateur." },
      result:{ en:"Live on GitHub Pages, so anyone with a browser can try it. It is tested with Vitest for the logic and Playwright for full end-to-end flows.",
               fr:"En ligne sur GitHub Pages : n'importe qui peut l'essayer avec un navigateur. Il est testé avec Vitest pour la logique et Playwright pour les parcours complets." },
      learned:{ en:"How to design state so undo and redo stay reliable, how to support bulk and keyboard-heavy work, and how to test an interface end to end. Feedback so far comes from design reviews, not real users, so the next step is watching someone else work a queue in it.",
                fr:"Comment concevoir l'état pour que annuler et rétablir restent fiables, comment prendre en charge le travail groupé et au clavier, et comment tester une interface de bout en bout. Les retours viennent pour l'instant de revues de conception et non d'utilisateurs réels : la suite sera d'observer quelqu'un d'autre traiter une file de tickets avec l'outil." },
      limits:{ en:"Data is stored in one browser's localStorage, so it is built for one person on one device and cannot be shared between analysts. The demo tickets are generated and fictional.",
               fr:"Les données sont stockées dans le localStorage d'un seul navigateur : l'outil est pensé pour une personne sur un appareil et ne peut pas être partagé entre analystes. Les tickets de démonstration sont générés et fictifs." } } },

  { date:"2026-10", status:"wip", cat:"cloud", with:"zinath", emoji:"🛠️", repo:"",
    label:{ en:"Endpoint Management", fr:"Gestion de postes" },
    title:{ en:"Intune App Deployment", fr:"Déploiement d'application Intune" },
    desc:{ en:"Configured and deployed an application through Microsoft Intune, including a post-install step that edits the config file and generates an XML datastore. Diagnosed a failure in the post-install script and tested the fix safely on a test machine before rolling out.",
           fr:"Configuration et déploiement d'une application via Microsoft Intune, avec une étape post-installation qui modifie le fichier de configuration et génère un fichier XML. Diagnostic d'un échec du script post-installation et test du correctif sur une machine de test avant déploiement." },
    tags:["Microsoft Intune","Windows","App deployment","XML config","Test machine"] },

  { date:"2026-10", status:"done", cat:"sec", with:"apprenticeship", emoji:"📧", repo:"",
    label:{ en:"Security Tool", fr:"Outil de sécurité" },
    title:{ en:"DMARC Domain Scanner", fr:"Scanner de domaines DMARC" },
    desc:{ en:"An automated tool that checks a domain's SPF, DKIM and DMARC records through DNS lookups and produces a clear report of the findings. Built with AI-assisted development using Claude, drawing on my email security work at Zinath Solutions.",
           fr:"Un outil automatisé qui vérifie les enregistrements SPF, DKIM et DMARC d'un domaine via des requêtes DNS et produit un rapport clair. Développé avec l'aide de l'IA Claude, à partir de mon expérience en sécurité des e-mails chez Zinath Solutions." },
    tags:["Claude","DNS","SPF","DKIM","DMARC","GitHub"] },

  { date:"2026-10", status:"ongoing", cat:"cloud", with:"zinath", emoji:"☁️", repo:"",
    label:{ en:"Day-to-Day Administration", fr:"Administration quotidienne" },
    title:{ en:"Microsoft 365 & Endpoint Management", fr:"Microsoft 365 et gestion des postes" },
    desc:{ en:"Managing Microsoft 365 administration, identity management, device configuration, application deployment and endpoint troubleshooting for business clients on a day-to-day basis.",
           fr:"Gestion quotidienne de l'administration Microsoft 365, de la gestion des identités, de la configuration des appareils, du déploiement d'applications et du dépannage des postes pour des clients." },
    tags:["Microsoft 365","Entra ID","Intune","Defender","Exchange Online","Windows"] },

  { date:"2026-09", status:"done", cat:"cloud", with:"client", emoji:"🔑", repo:"",
    label:{ en:"Identity & Licensing", fr:"Identité et licences" },
    title:{ en:"Entra ID Licence Management", fr:"Gestion des licences Entra ID" },
    desc:{ en:"Managed Microsoft Entra ID Plan 1 licence assignments across a client tenant, handling user provisioning and ongoing licence administration.",
           fr:"Gestion des attributions de licences Microsoft Entra ID Plan 1 sur un tenant client, avec le provisionnement des utilisateurs et l'administration continue des licences." },
    tags:["Entra ID","Entra ID P1","Microsoft 365 admin","Licensing"] },

  { date:"2026-08", status:"done", cat:"ai", with:"personal", emoji:"🤖", repo:"",
    label:{ en:"AI Agent", fr:"Agent IA" },
    title:{ en:"Sales Analyser AI Agent", fr:"Agent IA Sales Analyser" },
    desc:{ en:"Built an AI agent in Microsoft Foundry that analyses Northwind Traders sales data in Excel and generates business insights. I configured the model, model routing and the agent's instructions, and it successfully analysed the data.",
           fr:"Création d'un agent IA dans Microsoft Foundry qui analyse les données de ventes Northwind Traders sous Excel et en tire des enseignements. J'ai configuré le modèle, le routage et les instructions de l'agent, qui a analysé les données avec succès." },
    tags:["Microsoft Foundry","GPT-5-mini","Model routing","AI agents","Excel"] },

  { date:"2026-06", status:"done", cat:"sec", with:"client", emoji:"🛡️", repo:"",
    label:{ en:"Compliance Assessment", fr:"Évaluation de conformité" },
    title:{ en:"Aramco CCC Cybersecurity Assessment", fr:"Évaluation de cybersécurité Aramco CCC" },
    desc:{ en:"Delivered an Aramco CCC (Cybersecurity Compliance Certificate) assessment for a client covering 33 controls — assigned tasks, collected evidence and tracked progress through to completion.",
           fr:"Réalisation d'une évaluation Aramco CCC (certificat de conformité en cybersécurité) pour un client couvrant 33 contrôles — attribution des tâches, collecte des preuves et suivi de l'avancement jusqu'à la fin." },
    tags:["Excel","Microsoft 365","Entra ID","Control documentation","Evidence tracking"] },

  { date:"2026-04", status:"plan", cat:"ai", with:"apprenticeship", emoji:"⚙️", repo:"",
    label:{ en:"Workflow Automation", fr:"Automatisation de flux" },
    title:{ en:"Power Automate Business Workflow", fr:"Flux métier Power Automate" },
    desc:{ en:"A workflow that processes requests, validates the information, routes approvals and records the outcome, documented before and after with test cases.",
           fr:"Un flux qui traite les demandes, valide les informations, gère les approbations et enregistre le résultat, documenté avant et après avec des cas de test." },
    tags:["Power Automate","Connectors","Approvals","Microsoft Forms"] },

  { date:"2026-04", status:"done", cat:"cloud", with:"personal", emoji:"🧪", repo:"",
    label:{ en:"Identity Lab", fr:"Laboratoire d'identité" },
    title:{ en:"Entra ID Identity & Access Lab", fr:"Laboratoire Entra ID identité et accès" },
    desc:{ en:"Built a hands-on lab environment for identity management and access control — created test users and groups, configured role assignments and set up identity policies in Entra ID.",
           fr:"Création d'un environnement de laboratoire pratique pour la gestion des identités et le contrôle d'accès — création d'utilisateurs et groupes de test, attribution de rôles et mise en place de politiques d'identité dans Entra ID." },
    tags:["Entra ID","Test users & groups","Access control","Identity config"] },

  { date:"2026-04", status:"done", cat:"web", with:"zinath", emoji:"🎨", repo:"",
    label:{ en:"Portal Customisation", fr:"Personnalisation de portail" },
    title:{ en:"Freshservice Portal Customisation", fr:"Personnalisation du portail Freshservice" },
    desc:{ en:"Customised the Freshservice service desk portal with CSS to improve its branding, styling and user experience. The customisation is live.",
           fr:"Personnalisation du portail service desk Freshservice en CSS pour améliorer l'image de marque, le style et l'expérience utilisateur. La personnalisation est en ligne." },
    tags:["Freshservice","CSS","UI customisation"] },

  /* ---------------- 2025 ---------------- */
  { date:"2025-12", status:"done", cat:"infra", with:"personal", emoji:"🐧", repo:"",
    label:{ en:"Linux Lab", fr:"Laboratoire Linux" },
    title:{ en:"Linux Foundations Virtual Lab", fr:"Laboratoire virtuel Linux Foundations" },
    desc:{ en:"Built an Ubuntu virtual machine environment and worked through Linux terminal commands, Bash scripting and system administration as part of the HackPath Linux Foundations bootcamp.",
           fr:"Création d'un environnement de machine virtuelle Ubuntu et mise en pratique des commandes du terminal Linux, du scripting Bash et de l'administration système dans le cadre du bootcamp HackPath Linux Foundations." },
    tags:["Linux","Ubuntu VM","Terminal","Bash"] },

  { date:"2025-09", status:"ongoing", cat:"data", with:"zinath", emoji:"📊", repo:"",
    label:{ en:"Business Operations", fr:"Opérations de l'entreprise" },
    title:{ en:"IT Operations & Financial Administration", fr:"Opérations IT et administration financière" },
    desc:{ en:"Managing business operations including expense reports, invoices, VAT-related administration, documentation and spreadsheet-based tracking.",
           fr:"Gestion des opérations de l'entreprise : notes de frais, factures, administration de la TVA, documentation et suivi sur tableur." },
    tags:["Excel","Microsoft 365","Odoo","Documentation"] },

  { date:"2025-08", status:"ongoing", cat:"web", with:"client", emoji:"🌐", repo:"",
    label:{ en:"Websites", fr:"Sites web" },
    title:{ en:"Website Development & Maintenance", fr:"Création et maintenance de sites web" },
    desc:{ en:"Creating and maintaining Wix websites for business clients, including content and presentation updates.",
           fr:"Création et maintenance de sites Wix pour des entreprises clientes, avec la mise à jour du contenu et de la présentation." },
    tags:["Wix","Content management","Web design"] },

  { date:"2025-07", status:"done", cat:"web", with:"education", emoji:"🖌️", repo:"",
    label:{ en:"Web & Graphics", fr:"Web et graphisme" },
    title:{ en:"Web Development & Graphic Design", fr:"Développement web et design graphique" },
    desc:{ en:"Coursework covering website development, digital graphics and 2D/3D design.",
           fr:"Travaux sur le développement de sites web, les graphismes numériques et le design 2D/3D." },
    tags:["HTML","Adobe Photoshop","Adobe Illustrator","Autodesk Maya"] },

  /* ---------------- 2024 ---------------- */
  { date:"2024-10", status:"done", cat:"data", with:"personal", emoji:"📈", repo:"",
    label:{ en:"Dashboard", fr:"Tableau de bord" },
    title:{ en:"IT Service Desk Analytics Dashboard", fr:"Tableau de bord analytique du service desk" },
    desc:{ en:"Built an Excel dashboard that organises and visualises service desk data, giving the team clear operational reporting and performance analysis at a glance.",
           fr:"Création d'un tableau de bord Excel qui organise et visualise les données du service desk, offrant à l'équipe un reporting opérationnel et une analyse de performance en un coup d'œil." },
    tags:["Excel","Formulas","Charts","Data organisation"] },

  { date:"2024-05", status:"done", cat:"data", with:"education", emoji:"🗃️", repo:"",
    label:{ en:"Databases", fr:"Bases de données" },
    title:{ en:"Database & Spreadsheet Modelling", fr:"Bases de données et modélisation sur tableur" },
    desc:{ en:"Coursework on database management, organising information and spreadsheet modelling.",
           fr:"Travaux sur la gestion de bases de données, l'organisation de l'information et la modélisation sur tableur." },
    tags:["Microsoft Access","Excel","Queries","Formulas"] },

  { date:"2024-02", status:"done", cat:"data", with:"education", emoji:"🐍", repo:"",
    label:{ en:"Programming", fr:"Programmation" },
    title:{ en:"Python Programming Coursework", fr:"Travaux de programmation Python" },
    desc:{ en:"Programming coursework covering Python fundamentals, completed as part of my BTEC Level 3 National Extended Diploma in IT.",
           fr:"Travaux de programmation sur les bases de Python, réalisés dans le cadre de mon BTEC Level 3 National Extended Diploma en informatique." },
    tags:["Python","Programming fundamentals"] },
];

/* Newest first */
PROJECTS.sort((a, b) => b.date.localeCompare(a.date));
