export const SUPPORTED_LOCALES = ["en", "es", "pt", "fr", "de"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

type Dict = {
  nav: {
    dashboard: string;
    aiChat: string;
    projects: string;
    activity: string;
    users: string;
    todo: string;
    settings: string;
    help: string;
  };
  userMenu: {
    profile: string;
    settings: string;
    signOut: string;
  };
  profile: {
    title: string;
    subtitle: string;
    name: string;
    email: string;
    role: string;
    language: string;
    save: string;
    saved: string;
    saveError: string;
  };
  settings: {
    title: string;
    subtitle: string;
    appearance: string;
    theme: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
    security: string;
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
    changePassword: string;
    passwordChanged: string;
    passwordMismatch: string;
    passwordTooShort: string;
    currentRequired: string;
    incorrectPassword: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    export: string;
    searchPlaceholder: string;
    systemHealth: string;
    allSystemsNominal: string;
    cpuLoad: string;
    memory: string;
    network: string;
    activeUsers: string;
    fromLastHour: string;
    apiRequests: string;
    successRate: string;
    activeTasks: string;
    viewAll: string;
  };
  projects: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterPlaceholder: string;
    newProject: string;
    sortByActivity: string;
    statusFilter: string;
    techStackFilter: string;
    ownerFilter: string;
    statuses: { live: string; deploying: string; paused: string };
    noProjects: string;
    noProjectsHint: string;
    noDescription: string;
    openInVSCode: string;
    deleteProject: string;
    deleteConfirmTitle: string;
    deleteConfirmMessage: string;
    deleteConfirmLabel: string;
    cancel: string;
    create: string;
    creating: string;
    nameLabel: string;
    namePlaceholder: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    relativeJustNow: string;
    relativeRecently: string;
    relativeMinutes: string;
    relativeHours: string;
    relativeDays: string;
    failedToCreate: string;
    failedToStart: string;
    networkError: string;
  };
  brand: {
    tagline: string;
  };
  todo: {
    title: string;
    subtitle: string;
    addPlaceholder: string;
    add: string;
    empty: string;
    completed: string;
    pending: string;
    delete: string;
    newTask: string;
    filter: string;
    inProgress: string;
    scheduled: string;
    titleLabel: string;
    descriptionLabel: string;
    priorityLabel: string;
    statusLabel: string;
    dueDateLabel: string;
    cancel: string;
    save: string;
    priorities: { low: string; medium: string; high: string };
    statuses: { in_progress: string; scheduled: string; completed: string };
    today: string;
    tomorrow: string;
  };
};

const en: Dict = {
  nav: {
    dashboard: "Dashboard",
    aiChat: "AI Chat",
    projects: "Projects",
    activity: "Activity",
    users: "Users",
    todo: "Todo",
    settings: "Settings",
    help: "Help",
  },
  userMenu: { profile: "Profile", settings: "Settings", signOut: "Sign out" },
  brand: { tagline: "Soft Professional IDE" },
  todo: {
    title: "My Tasks",
    subtitle: "Manage and track your personal assignments.",
    addPlaceholder: "What do you need to do?",
    add: "Add",
    empty: "No tasks yet. Create your first one.",
    completed: "Completed",
    pending: "Pending",
    delete: "Delete",
    newTask: "New Task",
    filter: "Filter",
    inProgress: "In Progress",
    scheduled: "Scheduled",
    titleLabel: "Title",
    descriptionLabel: "Description",
    priorityLabel: "Priority",
    statusLabel: "Status",
    dueDateLabel: "Due date",
    cancel: "Cancel",
    save: "Save",
    priorities: { low: "Low", medium: "Medium", high: "High" },
    statuses: { in_progress: "In Progress", scheduled: "Scheduled", completed: "Completed" },
    today: "Today",
    tomorrow: "Tomorrow",
  },
  profile: {
    title: "Profile",
    subtitle: "Your personal information.",
    name: "Full name",
    email: "Email",
    role: "Role",
    language: "Language",
    save: "Save changes",
    saved: "Profile updated",
    saveError: "Could not save changes",
  },
  settings: {
    title: "Settings",
    subtitle: "Manage your account preferences.",
    appearance: "Appearance",
    theme: "Theme",
    themeLight: "Light",
    themeDark: "Dark",
    themeSystem: "System",
    security: "Security",
    currentPassword: "Current password",
    newPassword: "New password",
    confirmPassword: "Confirm new password",
    changePassword: "Change password",
    passwordChanged: "Password updated",
    passwordMismatch: "Passwords do not match",
    passwordTooShort: "Password must be at least 8 characters",
    currentRequired: "Current password is required",
    incorrectPassword: "Current password is incorrect",
  },
  dashboard: {
    title: "Executive Overview",
    subtitle: "Real-time system health and generation metrics.",
    export: "Export",
    searchPlaceholder: "Search...",
    systemHealth: "System Health",
    allSystemsNominal: "All Systems Nominal",
    cpuLoad: "CPU Load",
    memory: "Memory",
    network: "Network",
    activeUsers: "Active Users",
    fromLastHour: "from last hour",
    apiRequests: "API Requests / min",
    successRate: "Success Rate",
    activeTasks: "Active AI Generation Tasks",
    viewAll: "View All",
  },
  projects: {
    title: "Projects Hub",
    subtitle: "Manage and monitor your active deployments and workspaces.",
    searchPlaceholder: "Search...",
    filterPlaceholder: "Filter projects...",
    newProject: "New Project",
    sortByActivity: "Sort by Activity",
    statusFilter: "Status",
    techStackFilter: "Tech Stack",
    ownerFilter: "Owner",
    statuses: { live: "Live", deploying: "Deploying", paused: "Paused" },
    noProjects: "No projects yet",
    noProjectsHint: "Create your first project to get started.",
    noDescription: "No description.",
    openInVSCode: "Open in VSCode",
    deleteProject: "Delete project",
    deleteConfirmTitle: "Delete Project",
    deleteConfirmMessage: "Permanently delete {name}? This cannot be undone.",
    deleteConfirmLabel: "Delete",
    cancel: "Cancel",
    create: "Create Project",
    creating: "Creating…",
    nameLabel: "Project name",
    namePlaceholder: "my-awesome-project",
    descriptionLabel: "Description",
    descriptionPlaceholder: "What is this project for?",
    relativeJustNow: "Just now",
    relativeRecently: "Recently",
    relativeMinutes: "Updated {n}m ago",
    relativeHours: "Updated {n}h ago",
    relativeDays: "Updated {n}d ago",
    failedToCreate: "Failed to create",
    failedToStart: "Failed to start VS Code",
    networkError: "Network error",
  },
};

const es: Dict = {
  nav: {
    dashboard: "Panel",
    aiChat: "Chat IA",
    projects: "Proyectos",
    activity: "Actividad",
    users: "Usuarios",
    todo: "Tareas",
    settings: "Configuración",
    help: "Ayuda",
  },
  userMenu: { profile: "Perfil", settings: "Configuración", signOut: "Cerrar sesión" },
  brand: { tagline: "IDE Profesional" },
  todo: {
    title: "Mis Tareas",
    subtitle: "Gestioná y seguí tus asignaciones personales.",
    addPlaceholder: "¿Qué necesitás hacer?",
    add: "Agregar",
    empty: "Sin tareas todavía. Creá la primera.",
    completed: "Completadas",
    pending: "Pendientes",
    delete: "Eliminar",
    newTask: "Nueva Tarea",
    filter: "Filtrar",
    inProgress: "En Progreso",
    scheduled: "Programadas",
    titleLabel: "Título",
    descriptionLabel: "Descripción",
    priorityLabel: "Prioridad",
    statusLabel: "Estado",
    dueDateLabel: "Fecha límite",
    cancel: "Cancelar",
    save: "Guardar",
    priorities: { low: "Baja", medium: "Media", high: "Alta" },
    statuses: { in_progress: "En Progreso", scheduled: "Programada", completed: "Completada" },
    today: "Hoy",
    tomorrow: "Mañana",
  },
  profile: {
    title: "Perfil",
    subtitle: "Tu información personal.",
    name: "Nombre completo",
    email: "Correo",
    role: "Rol",
    language: "Idioma",
    save: "Guardar cambios",
    saved: "Perfil actualizado",
    saveError: "No se pudieron guardar los cambios",
  },
  settings: {
    title: "Configuración",
    subtitle: "Gestioná las preferencias de tu cuenta.",
    appearance: "Apariencia",
    theme: "Tema",
    themeLight: "Claro",
    themeDark: "Oscuro",
    themeSystem: "Sistema",
    security: "Seguridad",
    currentPassword: "Contraseña actual",
    newPassword: "Nueva contraseña",
    confirmPassword: "Confirmar nueva contraseña",
    changePassword: "Cambiar contraseña",
    passwordChanged: "Contraseña actualizada",
    passwordMismatch: "Las contraseñas no coinciden",
    passwordTooShort: "La contraseña debe tener al menos 8 caracteres",
    currentRequired: "La contraseña actual es obligatoria",
    incorrectPassword: "Contraseña actual incorrecta",
  },
  dashboard: {
    title: "Panel Ejecutivo",
    subtitle: "Métricas del sistema y generación en tiempo real.",
    export: "Exportar",
    searchPlaceholder: "Buscar...",
    systemHealth: "Estado del Sistema",
    allSystemsNominal: "Todos los Sistemas OK",
    cpuLoad: "CPU",
    memory: "Memoria",
    network: "Red",
    activeUsers: "Usuarios Activos",
    fromLastHour: "respecto a la hora anterior",
    apiRequests: "Solicitudes API / min",
    successRate: "Tasa de Éxito",
    activeTasks: "Tareas de Generación IA Activas",
    viewAll: "Ver Todo",
  },
  projects: {
    title: "Centro de Proyectos",
    subtitle: "Gestioná y monitoreá tus despliegues y workspaces activos.",
    searchPlaceholder: "Buscar...",
    filterPlaceholder: "Filtrar proyectos...",
    newProject: "Nuevo Proyecto",
    sortByActivity: "Ordenar por Actividad",
    statusFilter: "Estado",
    techStackFilter: "Stack",
    ownerFilter: "Owner",
    statuses: { live: "Activo", deploying: "Desplegando", paused: "Pausado" },
    noProjects: "Aún no hay proyectos",
    noProjectsHint: "Creá tu primer proyecto para comenzar.",
    noDescription: "Sin descripción.",
    openInVSCode: "Abrir en VSCode",
    deleteProject: "Eliminar proyecto",
    deleteConfirmTitle: "Eliminar Proyecto",
    deleteConfirmMessage: "¿Eliminar {name} permanentemente? No se puede deshacer.",
    deleteConfirmLabel: "Eliminar",
    cancel: "Cancelar",
    create: "Crear Proyecto",
    creating: "Creando…",
    nameLabel: "Nombre del proyecto",
    namePlaceholder: "mi-proyecto-genial",
    descriptionLabel: "Descripción",
    descriptionPlaceholder: "¿Para qué es este proyecto?",
    relativeJustNow: "Justo ahora",
    relativeRecently: "Hace poco",
    relativeMinutes: "Actualizado hace {n}m",
    relativeHours: "Actualizado hace {n}h",
    relativeDays: "Actualizado hace {n}d",
    failedToCreate: "No se pudo crear",
    failedToStart: "No se pudo iniciar VS Code",
    networkError: "Error de red",
  },
};

const pt: Dict = {
  nav: {
    dashboard: "Painel",
    aiChat: "Chat IA",
    projects: "Projetos",
    activity: "Atividade",
    users: "Usuários",
    todo: "Tarefas",
    settings: "Configurações",
    help: "Ajuda",
  },
  userMenu: { profile: "Perfil", settings: "Configurações", signOut: "Sair" },
  brand: { tagline: "IDE Profissional" },
  todo: {
    title: "Minhas Tarefas",
    subtitle: "Gerencie e acompanhe suas atribuições pessoais.",
    addPlaceholder: "O que você precisa fazer?",
    add: "Adicionar",
    empty: "Sem tarefas ainda. Crie a primeira.",
    completed: "Concluídas",
    pending: "Pendentes",
    delete: "Excluir",
    newTask: "Nova Tarefa",
    filter: "Filtrar",
    inProgress: "Em Andamento",
    scheduled: "Agendadas",
    titleLabel: "Título",
    descriptionLabel: "Descrição",
    priorityLabel: "Prioridade",
    statusLabel: "Status",
    dueDateLabel: "Data limite",
    cancel: "Cancelar",
    save: "Salvar",
    priorities: { low: "Baixa", medium: "Média", high: "Alta" },
    statuses: { in_progress: "Em Andamento", scheduled: "Agendada", completed: "Concluída" },
    today: "Hoje",
    tomorrow: "Amanhã",
  },
  profile: {
    title: "Perfil",
    subtitle: "Suas informações pessoais.",
    name: "Nome completo",
    email: "E-mail",
    role: "Função",
    language: "Idioma",
    save: "Salvar alterações",
    saved: "Perfil atualizado",
    saveError: "Não foi possível salvar",
  },
  settings: {
    title: "Configurações",
    subtitle: "Gerencie as preferências da sua conta.",
    appearance: "Aparência",
    theme: "Tema",
    themeLight: "Claro",
    themeDark: "Escuro",
    themeSystem: "Sistema",
    security: "Segurança",
    currentPassword: "Senha atual",
    newPassword: "Nova senha",
    confirmPassword: "Confirmar nova senha",
    changePassword: "Alterar senha",
    passwordChanged: "Senha atualizada",
    passwordMismatch: "As senhas não coincidem",
    passwordTooShort: "A senha deve ter pelo menos 8 caracteres",
    currentRequired: "A senha atual é obrigatória",
    incorrectPassword: "Senha atual incorreta",
  },
  dashboard: {
    title: "Painel Executivo",
    subtitle: "Métricas do sistema e geração em tempo real.",
    export: "Exportar",
    searchPlaceholder: "Buscar...",
    systemHealth: "Saúde do Sistema",
    allSystemsNominal: "Todos os Sistemas OK",
    cpuLoad: "CPU",
    memory: "Memória",
    network: "Rede",
    activeUsers: "Usuários Ativos",
    fromLastHour: "em relação à última hora",
    apiRequests: "Requisições API / min",
    successRate: "Taxa de Sucesso",
    activeTasks: "Tarefas de Geração IA Ativas",
    viewAll: "Ver Tudo",
  },
  projects: {
    title: "Central de Projetos",
    subtitle: "Gerencie e monitore seus deployments e workspaces ativos.",
    searchPlaceholder: "Buscar...",
    filterPlaceholder: "Filtrar projetos...",
    newProject: "Novo Projeto",
    sortByActivity: "Ordenar por Atividade",
    statusFilter: "Status",
    techStackFilter: "Stack",
    ownerFilter: "Owner",
    statuses: { live: "Ativo", deploying: "Implantando", paused: "Pausado" },
    noProjects: "Ainda não há projetos",
    noProjectsHint: "Crie seu primeiro projeto para começar.",
    noDescription: "Sem descrição.",
    openInVSCode: "Abrir no VSCode",
    deleteProject: "Excluir projeto",
    deleteConfirmTitle: "Excluir Projeto",
    deleteConfirmMessage: "Excluir {name} permanentemente? Não pode ser desfeito.",
    deleteConfirmLabel: "Excluir",
    cancel: "Cancelar",
    create: "Criar Projeto",
    creating: "Criando…",
    nameLabel: "Nome do projeto",
    namePlaceholder: "meu-projeto",
    descriptionLabel: "Descrição",
    descriptionPlaceholder: "Para que é este projeto?",
    relativeJustNow: "Agora mesmo",
    relativeRecently: "Recentemente",
    relativeMinutes: "Atualizado há {n}m",
    relativeHours: "Atualizado há {n}h",
    relativeDays: "Atualizado há {n}d",
    failedToCreate: "Falha ao criar",
    failedToStart: "Falha ao iniciar VS Code",
    networkError: "Erro de rede",
  },
};

const fr: Dict = {
  nav: {
    dashboard: "Tableau de bord",
    aiChat: "Chat IA",
    projects: "Projets",
    activity: "Activité",
    users: "Utilisateurs",
    todo: "Tâches",
    settings: "Paramètres",
    help: "Aide",
  },
  userMenu: { profile: "Profil", settings: "Paramètres", signOut: "Déconnexion" },
  brand: { tagline: "IDE Professionnel" },
  todo: {
    title: "Mes tâches",
    subtitle: "Gérez et suivez vos affectations personnelles.",
    addPlaceholder: "Que devez-vous faire ?",
    add: "Ajouter",
    empty: "Aucune tâche. Créez la première.",
    completed: "Terminées",
    pending: "En attente",
    delete: "Supprimer",
    newTask: "Nouvelle tâche",
    filter: "Filtrer",
    inProgress: "En cours",
    scheduled: "Planifiées",
    titleLabel: "Titre",
    descriptionLabel: "Description",
    priorityLabel: "Priorité",
    statusLabel: "Statut",
    dueDateLabel: "Échéance",
    cancel: "Annuler",
    save: "Enregistrer",
    priorities: { low: "Basse", medium: "Moyenne", high: "Haute" },
    statuses: { in_progress: "En cours", scheduled: "Planifiée", completed: "Terminée" },
    today: "Aujourd'hui",
    tomorrow: "Demain",
  },
  profile: {
    title: "Profil",
    subtitle: "Vos informations personnelles.",
    name: "Nom complet",
    email: "E-mail",
    role: "Rôle",
    language: "Langue",
    save: "Enregistrer",
    saved: "Profil mis à jour",
    saveError: "Impossible d'enregistrer",
  },
  settings: {
    title: "Paramètres",
    subtitle: "Gérez les préférences de votre compte.",
    appearance: "Apparence",
    theme: "Thème",
    themeLight: "Clair",
    themeDark: "Sombre",
    themeSystem: "Système",
    security: "Sécurité",
    currentPassword: "Mot de passe actuel",
    newPassword: "Nouveau mot de passe",
    confirmPassword: "Confirmer le nouveau mot de passe",
    changePassword: "Changer le mot de passe",
    passwordChanged: "Mot de passe mis à jour",
    passwordMismatch: "Les mots de passe ne correspondent pas",
    passwordTooShort: "Le mot de passe doit faire au moins 8 caractères",
    currentRequired: "Le mot de passe actuel est requis",
    incorrectPassword: "Mot de passe actuel incorrect",
  },
  dashboard: {
    title: "Vue d'ensemble exécutive",
    subtitle: "Indicateurs système et de génération en temps réel.",
    export: "Exporter",
    searchPlaceholder: "Rechercher...",
    systemHealth: "État du système",
    allSystemsNominal: "Tous les systèmes opérationnels",
    cpuLoad: "CPU",
    memory: "Mémoire",
    network: "Réseau",
    activeUsers: "Utilisateurs actifs",
    fromLastHour: "par rapport à l'heure précédente",
    apiRequests: "Requêtes API / min",
    successRate: "Taux de réussite",
    activeTasks: "Tâches IA actives",
    viewAll: "Voir tout",
  },
  projects: {
    title: "Hub de projets",
    subtitle: "Gérez et surveillez vos déploiements et espaces de travail.",
    searchPlaceholder: "Rechercher...",
    filterPlaceholder: "Filtrer les projets...",
    newProject: "Nouveau projet",
    sortByActivity: "Trier par activité",
    statusFilter: "Statut",
    techStackFilter: "Stack",
    ownerFilter: "Propriétaire",
    statuses: { live: "Actif", deploying: "Déploiement", paused: "En pause" },
    noProjects: "Aucun projet",
    noProjectsHint: "Créez votre premier projet pour commencer.",
    noDescription: "Aucune description.",
    openInVSCode: "Ouvrir dans VSCode",
    deleteProject: "Supprimer le projet",
    deleteConfirmTitle: "Supprimer le projet",
    deleteConfirmMessage: "Supprimer {name} définitivement ? Cette action est irréversible.",
    deleteConfirmLabel: "Supprimer",
    cancel: "Annuler",
    create: "Créer le projet",
    creating: "Création…",
    nameLabel: "Nom du projet",
    namePlaceholder: "mon-super-projet",
    descriptionLabel: "Description",
    descriptionPlaceholder: "À quoi sert ce projet ?",
    relativeJustNow: "À l'instant",
    relativeRecently: "Récemment",
    relativeMinutes: "Mis à jour il y a {n}m",
    relativeHours: "Mis à jour il y a {n}h",
    relativeDays: "Mis à jour il y a {n}j",
    failedToCreate: "Impossible de créer",
    failedToStart: "Impossible de démarrer VS Code",
    networkError: "Erreur réseau",
  },
};

const de: Dict = {
  nav: {
    dashboard: "Übersicht",
    aiChat: "KI-Chat",
    projects: "Projekte",
    activity: "Aktivität",
    users: "Benutzer",
    todo: "Aufgaben",
    settings: "Einstellungen",
    help: "Hilfe",
  },
  userMenu: { profile: "Profil", settings: "Einstellungen", signOut: "Abmelden" },
  brand: { tagline: "Professionelle IDE" },
  todo: {
    title: "Meine Aufgaben",
    subtitle: "Verwalte und verfolge deine persönlichen Aufgaben.",
    addPlaceholder: "Was möchtest du tun?",
    add: "Hinzufügen",
    empty: "Noch keine Aufgaben. Erstelle die erste.",
    completed: "Erledigt",
    pending: "Offen",
    delete: "Löschen",
    newTask: "Neue Aufgabe",
    filter: "Filter",
    inProgress: "In Bearbeitung",
    scheduled: "Geplant",
    titleLabel: "Titel",
    descriptionLabel: "Beschreibung",
    priorityLabel: "Priorität",
    statusLabel: "Status",
    dueDateLabel: "Fälligkeit",
    cancel: "Abbrechen",
    save: "Speichern",
    priorities: { low: "Niedrig", medium: "Mittel", high: "Hoch" },
    statuses: { in_progress: "In Bearbeitung", scheduled: "Geplant", completed: "Erledigt" },
    today: "Heute",
    tomorrow: "Morgen",
  },
  profile: {
    title: "Profil",
    subtitle: "Deine persönlichen Daten.",
    name: "Vollständiger Name",
    email: "E-Mail",
    role: "Rolle",
    language: "Sprache",
    save: "Speichern",
    saved: "Profil aktualisiert",
    saveError: "Speichern fehlgeschlagen",
  },
  settings: {
    title: "Einstellungen",
    subtitle: "Verwalte deine Kontoeinstellungen.",
    appearance: "Erscheinungsbild",
    theme: "Design",
    themeLight: "Hell",
    themeDark: "Dunkel",
    themeSystem: "System",
    security: "Sicherheit",
    currentPassword: "Aktuelles Passwort",
    newPassword: "Neues Passwort",
    confirmPassword: "Neues Passwort bestätigen",
    changePassword: "Passwort ändern",
    passwordChanged: "Passwort aktualisiert",
    passwordMismatch: "Passwörter stimmen nicht überein",
    passwordTooShort: "Das Passwort muss mindestens 8 Zeichen lang sein",
    currentRequired: "Aktuelles Passwort erforderlich",
    incorrectPassword: "Aktuelles Passwort ist falsch",
  },
  dashboard: {
    title: "Executive Übersicht",
    subtitle: "System- und Generierungs-Metriken in Echtzeit.",
    export: "Exportieren",
    searchPlaceholder: "Suchen...",
    systemHealth: "Systemstatus",
    allSystemsNominal: "Alle Systeme OK",
    cpuLoad: "CPU",
    memory: "Speicher",
    network: "Netzwerk",
    activeUsers: "Aktive Nutzer",
    fromLastHour: "gegenüber letzter Stunde",
    apiRequests: "API-Anfragen / Min.",
    successRate: "Erfolgsrate",
    activeTasks: "Aktive KI-Aufgaben",
    viewAll: "Alle anzeigen",
  },
  projects: {
    title: "Projekt-Hub",
    subtitle: "Verwalte und überwache deine Deployments und Workspaces.",
    searchPlaceholder: "Suchen...",
    filterPlaceholder: "Projekte filtern...",
    newProject: "Neues Projekt",
    sortByActivity: "Nach Aktivität sortieren",
    statusFilter: "Status",
    techStackFilter: "Stack",
    ownerFilter: "Eigentümer",
    statuses: { live: "Aktiv", deploying: "Deployment", paused: "Pausiert" },
    noProjects: "Noch keine Projekte",
    noProjectsHint: "Erstelle dein erstes Projekt, um zu beginnen.",
    noDescription: "Keine Beschreibung.",
    openInVSCode: "In VSCode öffnen",
    deleteProject: "Projekt löschen",
    deleteConfirmTitle: "Projekt löschen",
    deleteConfirmMessage: "{name} dauerhaft löschen? Kann nicht rückgängig gemacht werden.",
    deleteConfirmLabel: "Löschen",
    cancel: "Abbrechen",
    create: "Projekt erstellen",
    creating: "Erstellen…",
    nameLabel: "Projektname",
    namePlaceholder: "mein-projekt",
    descriptionLabel: "Beschreibung",
    descriptionPlaceholder: "Wofür ist dieses Projekt?",
    relativeJustNow: "Gerade eben",
    relativeRecently: "Kürzlich",
    relativeMinutes: "Aktualisiert vor {n}m",
    relativeHours: "Aktualisiert vor {n}h",
    relativeDays: "Aktualisiert vor {n}d",
    failedToCreate: "Erstellen fehlgeschlagen",
    failedToStart: "VS Code konnte nicht gestartet werden",
    networkError: "Netzwerkfehler",
  },
};

export const dictionaries: Record<Locale, Dict> = { en, es, pt, fr, de };
export type Dictionary = Dict;
