
export type UserRole =
    | "admin"
    | "fermier"
    | "veterinaire";

export type CrudAction =
    | "create"
    | "read"
    | "update"
    | "delete";

export type QueryContext = {
    userId: number;

    user: {
        id: number;
        role: UserRole;
        niveau_id?: number | null;
        actif?: boolean;
    };

    enableAccess: boolean;
};

export type AccessRule = {
    joins?: string[];

    // Condition SQL facultative
    where?: string;

    // Valeurs SQL facultatives
    values?: (context: QueryContext) => unknown[];
};

export type RolePermissions = {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
};

export type AccessConfig = {

    // Ancien système de filtrage
    field?: string;
    joins?: string[];

    // Filtrage par rôle
    byRole?: Partial<
        Record<UserRole, AccessRule>
    >;

    // Autorisations CRUD
    permissions?: Partial<
        Record<UserRole, RolePermissions>
    >;
};
