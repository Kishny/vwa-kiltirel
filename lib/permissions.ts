// lib/permissions.ts
// =========================================================
// Matrice de rôles et de permissions de l'espace
// d'administration.
//
// Principe du moindre privilège : chaque rôle ne reçoit que
// les permissions dont il a besoin. Toute vérification est
// faite côté serveur ; l'interface ne fait que refléter le
// résultat, elle ne l'autorise jamais.
// =========================================================

export const ROLES = [
  "presidence",
  "secretariat",
  "tresorerie",
  "admin",
] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  presidence: "Présidence",
  secretariat: "Secrétariat général",
  tresorerie: "Trésorerie",
  admin: "Administration technique",
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  presidence:
    "Supervise et valide les partenariats, accède à l'ensemble des informations.",
  secretariat:
    "Traite les demandes, gère les partenaires, les conventions et les documents.",
  tresorerie:
    "Suit les contributions financières et les informations comptables autorisées.",
  admin:
    "Accès technique complet, gestion des comptes et des réglages du site.",
};

/**
 * Permissions atomiques. On nomme une capacité, jamais une page :
 * l'interface peut changer, la règle métier reste.
 */
export const PERMISSIONS = [
  // Partenaires publics
  "partners:read",
  "partners:write",
  "partners:publish",
  // Demandes de partenariat (CRM)
  "requests:read",
  "requests:write",
  "requests:assign",
  "requests:delete",
  "requests:export",
  // Contributions
  "contributions:read",
  "contributions:read_financial",
  "contributions:write",
  // Programmation
  "events:read",
  "events:write",
  "events:publish",
  // Documents et conventions
  "documents:read",
  "documents:write",
  // Contenu public administrable
  "content:write",
  // Modules historiques du back-office
  "inscriptions:read",
  "inscriptions:write",
  "newsletter:read",
  "newsletter:write",
  // Comptes et réglages
  "users:read",
  "users:write",
  "settings:write",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const SECRETARIAT_PERMISSIONS: Permission[] = [
  "events:read",
  "events:write",
  "partners:read",
  "partners:write",
  "requests:read",
  "requests:write",
  "requests:assign",
  "requests:export",
  "contributions:read",
  "contributions:write",
  "documents:read",
  "documents:write",
  "content:write",
  "inscriptions:read",
  "inscriptions:write",
  "newsletter:read",
  "newsletter:write",
];

const TRESORERIE_PERMISSIONS: Permission[] = [
  "events:read",
  "partners:read",
  "requests:read",
  "contributions:read",
  "contributions:read_financial",
  "contributions:write",
  "documents:read",
];

const PRESIDENCE_PERMISSIONS: Permission[] = [
  ...SECRETARIAT_PERMISSIONS,
  "events:publish",
  "partners:publish",
  "contributions:read_financial",
  "requests:delete",
  "users:read",
];

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  presidence: PRESIDENCE_PERMISSIONS,
  secretariat: SECRETARIAT_PERMISSIONS,
  tresorerie: TRESORERIE_PERMISSIONS,
  // Le rôle technique conserve l'accès complet : c'est celui de
  // l'administrateur défini par variables d'environnement, qui
  // existait avant l'introduction des rôles.
  admin: PERMISSIONS,
};

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

export function permissionsForRole(role: Role): readonly Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

export function roleHasPermission(role: Role, permission: Permission): boolean {
  return permissionsForRole(role).includes(permission);
}

/**
 * Vérifie une permission à partir d'une session déjà validée.
 * Renvoie false pour toute session absente ou de rôle inconnu,
 * de sorte qu'une erreur de configuration refuse l'accès au lieu
 * de l'ouvrir.
 */
export function sessionHasPermission(
  session: { role?: string } | null | undefined,
  permission: Permission
): boolean {
  if (!session?.role || !isRole(session.role)) return false;
  return roleHasPermission(session.role, permission);
}
