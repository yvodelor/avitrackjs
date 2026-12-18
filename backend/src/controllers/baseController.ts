
import { Request, Response, NextFunction, RequestHandler } from "express";
import { Pool, PoolClient } from "pg";
import { pool } from "../config/db";

// ======================================================
// TYPES
// ======================================================

type UserRole = "admin" | "fermier" | "veterinaire";

interface AuthUser {
    id?: number;
    sub?: string | number;
    userId?: number;
    role: UserRole;
    niveau_id: number
}

interface AccessContext {
    userId: number;
    role: UserRole;
}

interface RoleAccess {
    joins?: string[];
    where?: string;
    values?: (context: AccessContext) => unknown[];
}

interface AccessConfig {
    byRole: Partial<Record<UserRole, RoleAccess>>;

    permissions: Partial<
        Record<UserRole, {
            create: boolean;
            read: boolean;
            update: boolean;
            delete: boolean;
        }>
    >;
}

interface BaseControllerConfig {
    table: string;
    fields: string[];
    access?: AccessConfig;
    searchableFields?: string[];
    defaultLimit?: number;
    maxLimit?: number;
}

interface RequestWithUser extends Request {
    user?: AuthUser;
}

// ======================================================
// HELPERS
// ======================================================

const quoteIdentifier = (value: string): string => {
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(value)) {
        throw new Error(`Identifiant SQL invalide : ${value}`);
    }

    return `"${value}"`;
};

const quoteTable = (value: string): string => {
    return value.split(".").map(quoteIdentifier).join(".");
};

const getUserContext = (req: Request): AccessContext => {
    const user = (req as RequestWithUser).user;

    if (!user) {
        throw new Error("Utilisateur non authentifié");
    }

    const userId = Number(user.userId ?? user.id ?? user.sub);

    if (!Number.isInteger(userId) || userId <= 0) {
        throw new Error("Identifiant utilisateur invalide");
    }

    return {
        userId,
        role: user.role
    };
};

const getPayload = (
    body: Record<string, unknown>,
    fields: string[],
    isUpdate = false
): Record<string, unknown> => {

    const allowedFields = isUpdate
        ? fields.filter(field => field !== "id")
        : fields.filter(field => field !== "id");

    const unknownFields = Object.keys(body).filter(
        field => !allowedFields.includes(field)
    );

    if (unknownFields.length > 0) {
        throw new Error(
            `Champs non autorisés : ${unknownFields.join(", ")}`
        );
    }

    const payload: Record<string, unknown> = {};

    for (const field of allowedFields) {
        if (Object.prototype.hasOwnProperty.call(body, field)) {
            payload[field] = body[field];
        }
    }

    return payload;
};

// ======================================================
// BASE CONTROLLER
// ======================================================

export const createBaseController = (
    config: BaseControllerConfig
) => {

    const {
        table,
        fields,
        access,
        searchableFields = fields.filter(field => field !== "id"),
        defaultLimit = 20,
        maxLimit = 100
    } = config;

    const tableName = quoteTable(table);

    // Alias utilisé dans les jointures
    const alias = table.split(".").pop()!;

    quoteIdentifier(alias);

    // Vérification des champs autorisés
    fields.forEach(quoteIdentifier);

    // --------------------------------------------------
    // ACCESS CONTROL
    // --------------------------------------------------

    const getAccess = (req: Request) => {

        const context = getUserContext(req);

        const rule = access?.byRole[context.role];

        if (access && !rule) {
            throw new Error("Accès interdit");
        }

        const joins = rule?.joins ?? [];

        const values = rule?.values
            ? rule.values(context)
            : rule?.where?.includes("$USER")
                ? [context.userId]
                : [];

        const where = rule?.where
            ? rule.where.replace(/\$USER/g, "$1")
            : "";

        return {
            context,
            joins,
            where,
            values
        };
    };

    // --------------------------------------------------
    // PERMISSIONS
    // --------------------------------------------------

    const checkPermission = (
        req: Request,
        action: "create" | "read" | "update" | "delete"
    ) => {

        const { role } = getUserContext(req);

        if (!access) return;

        const permission = access.permissions[role];

        if (!permission || !permission[action]) {
            throw new Error("Permission refusée");
        }
    };

    // --------------------------------------------------
    // SQL SCOPE
    // --------------------------------------------------

    const buildScope = (
        req: Request,
        offset = 0
    ) => {

        const { joins, where, values } = getAccess(req);

        const condition = where.replace(
            /\$(\d+)/g,
            (_, number) => `$${Number(number) + offset}`
        );

        return {
            joins: joins.join(" "),
            where: condition,
            values
        };
    };

    // ==================================================
    // GET ALL
    // ==================================================

    const getAll: RequestHandler = async (req, res, next) => {

        try {
            checkPermission(req, "read");

            const scope = buildScope(req);

            const limit = Math.min(
                Math.max(Number(req.query.limit) || defaultLimit, 1),
                maxLimit
            );

            const page = Math.max(
                Number(req.query.page) || 1,
                1
            );

            const offset = (page - 1) * limit;

            const where = scope.where
                ? `WHERE ${scope.where}`
                : "";

            const sql = `
                SELECT DISTINCT "${alias}".*
                FROM ${tableName} AS "${alias}"
                ${scope.joins}
                ${where}
                ORDER BY "${alias}"."id" DESC
                LIMIT $${scope.values.length + 1}
                OFFSET $${scope.values.length + 2}
            `;

            const result = await pool.query(sql, [
                ...scope.values,
                limit,
                offset
            ]);

            res.json({
                data: result.rows,
                pagination: {
                    page,
                    limit,
                    count: result.rowCount
                }
            });

        } catch (error) {
            next(error);
        }
    };

    // ==================================================
    // GET BY ID
    // ==================================================

    const getById: RequestHandler = async (req, res, next) => {
        try {
            checkPermission(req, "read");

            const id = Number(req.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                res.status(400).json({
                    message: "Identifiant invalide"
                });
                return;
            }

            // Récupérer les restrictions d'accès
            const scope = buildScope(req, 1);

            // Construire la condition WHERE
            const conditions = [
                `"${alias}"."id" = $1`
            ];

            if (scope.where) {
                conditions.push(`(${scope.where})`);
            }

            const sql = `
                SELECT DISTINCT "${alias}".*
                FROM ${tableName} AS "${alias}"
                ${scope.joins}
                WHERE ${conditions.join(" AND ")}
            `;

            // Construire les paramètres
            const params = [
                id,
                ...scope.values
            ];

            console.log("GET BY ID SQL:", sql);
            console.log("GET BY ID PARAMS:", params);

            const result = await pool.query(sql, params);

            if (result.rows.length === 0) {
                res.status(404).json({
                    message: "Enregistrement introuvable ou accès refusé"
                });
                return;
            }
            
            console.log("REPONSE ENVOYEE :", result.rows[0]);
            res.status(200).json(result.rows[0]);

        } catch (error) {
            console.error("Erreur getById:", error);
            next(error);
        }
    };

    // ==================================================
    // GET BY FIELD
    // ==================================================

    const getByField: RequestHandler = async (req, res, next) => {
        try {
            checkPermission(req, "read");

            const field = String(req.query.field ?? "");
            const value = req.query.value;

            // Vérifier le champ
            if (!searchableFields.includes(field)) {
                res.status(400).json({
                    message: "Champ de recherche non autorisé"
                });
                return;
            }

            // Vérifier la valeur
            if (
                value === undefined ||
                typeof value !== "string" ||
                value.trim() === ""
            ) {
                res.status(400).json({
                    message: "Valeur de recherche invalide"
                });
                return;
            }

            // Vérifier l'identifiant SQL
            const safeField = quoteIdentifier(field);

            const scope = buildScope(req);

            const conditions: string[] = [];

            if (scope.where) {
                conditions.push(`(${scope.where})`);
            }

            // Recherche exacte
            conditions.push(
                `"${alias}".${safeField} = $${scope.values.length + 1}`
            );

            const sql = `
                SELECT DISTINCT "${alias}".*
                FROM ${tableName} AS "${alias}"
                ${scope.joins}
                WHERE ${conditions.join(" AND ")}
                ORDER BY "${alias}"."id" DESC
            `;

            const params = [
                ...scope.values,
                value.trim()
            ];

            console.log("GET BY FIELD SQL:", sql);
            console.log("GET BY FIELD PARAMS:", params);

            const result = await pool.query(sql, params);

            res.status(200).json({
                data: result.rows,
                count: result.rows.length
            });

        } catch (error) {
            console.error("Erreur getByField:", error);
            next(error);
        }
    };


    // ==================================================
    // SEARCH (RECHERCHE MULTICRITÈRES)
    // ==================================================


    // ==================================================
    // SEARCH (RECHERCHE MULTICRITÈRES AVEC OPÉRATEURS)
    // ==================================================

    type SearchOperator = "=" | "!=" | "<" | ">" | "<=" | ">=";

    interface SearchCondition {
        operator: SearchOperator;
        value: string | number;
    }

    const search: RequestHandler = async (req, res, next) => {
        try {
            checkPermission(req, "read");

            const allowedOperators: SearchOperator[] = [
                "=",
                "!=",
                "<",
                ">",
                "<=",
                ">="
            ];

            const excludedParams = ["page", "limit"];

            const filters = Object.entries(req.query).filter(
                ([field]) => !excludedParams.includes(field)
            );

            if (!filters.length) {
                res.status(400).json({
                    message: "Aucun critère de recherche fourni"
                });
                return;
            }

            const scope = buildScope(req);

            const conditions: string[] = [];

            // Restrictions d'accès
            if (scope.where) {
                conditions.push(`(${scope.where})`);
            }

            const searchValues: unknown[] = [];

            for (const [field, rawValue] of filters) {

                // Vérification du champ
                if (!searchableFields.includes(field)) {
                    res.status(400).json({
                        message: `Champ de recherche non autorisé : ${field}`
                    });
                    return;
                }

                if (
                    typeof rawValue !== "string" ||
                    rawValue.trim() === ""
                ) {
                    res.status(400).json({
                        message: `Valeur invalide pour le champ ${field}`
                    });
                    return;
                }

                let operator: SearchOperator = "=";
                let value: string | number = rawValue.trim();

                // Vérifier si la valeur contient un opérateur
                try {
                    const parsed: unknown = JSON.parse(rawValue);

                    if (
                        typeof parsed === "object" &&
                        parsed !== null &&
                        "operator" in parsed &&
                        "value" in parsed
                    ) {
                        const condition = parsed as SearchCondition;

                        if (
                            !allowedOperators.includes(condition.operator)
                        ) {
                            res.status(400).json({
                                message: `Opérateur non autorisé : ${condition.operator}`
                            });
                            return;
                        }

                        operator = condition.operator;
                        value = condition.value;

                        if (
                            typeof value !== "string" &&
                            typeof value !== "number"
                        ) {
                            res.status(400).json({
                                message: `Valeur invalide pour ${field}`
                            });
                            return;
                        }

                        if (
                            typeof value === "number" &&
                            !Number.isFinite(value)
                        ) {
                            res.status(400).json({
                                message: `Valeur numérique invalide pour ${field}`
                            });
                            return;
                        }

                        if (
                            typeof value === "string" &&
                            value.trim() === ""
                        ) {
                            res.status(400).json({
                                message: `Valeur vide pour ${field}`
                            });
                            return;
                        }
                    }
                } catch {
                    // Valeur simple : recherche avec "="
                }

                const safeField = quoteIdentifier(field);

                searchValues.push(
                    typeof value === "string" ? value.trim() : value
                );

                const position =
                    scope.values.length + searchValues.length;

                conditions.push(
                    `"${alias}".${safeField} ${operator} $${position}`
                );
            }

            // Pagination
            const limit = Math.min(
                Math.max(Number(req.query.limit) || defaultLimit, 1),
                maxLimit
            );

            const page = Math.max(
                Number(req.query.page) || 1,
                1
            );

            const offset = (page - 1) * limit;

            const whereClause = conditions.length
                ? `WHERE ${conditions.join(" AND ")}`
                : "";

            const sql = `
                SELECT DISTINCT "${alias}".*
                FROM ${tableName} AS "${alias}"
                ${scope.joins}
                ${whereClause}
                ORDER BY "${alias}"."id" DESC
                LIMIT $${scope.values.length + searchValues.length + 1}
                OFFSET $${scope.values.length + searchValues.length + 2}
            `;

            const params = [
                ...scope.values,
                ...searchValues,
                limit,
                offset
            ];

            console.log("SEARCH SQL:", sql);
            console.log("SEARCH PARAMS:", params);

            const result = await pool.query(sql, params);

            res.status(200).json({
                success: true,
                data: result.rows,
                count: result.rows.length,
                pagination: {
                    page,
                    limit
                }
            });

        } catch (error) {
            console.error("Erreur search:", error);
            next(error);
        }
    };



    // ==================================================
    // CREATE
    // ==================================================

    const create: RequestHandler = async (req, res, next) => {

        let client: PoolClient | undefined;

        try {
            checkPermission(req, "create");

            const payload = getPayload(req.body, fields);

            const columns = Object.keys(payload);

            if (!columns.length) {
                res.status(400).json({
                    message: "Aucune donnée à enregistrer"
                });
                return;
            }

            client = await pool.connect();

            await client.query("BEGIN");

            const columnNames = columns.map(quoteIdentifier).join(", ");

            const placeholders = columns.map(
                (_, index) => `$${index + 1}`
            ).join(", ");

            const sql = `
                INSERT INTO ${tableName} (${columnNames})
                VALUES (${placeholders})
                RETURNING *
            `;
            console.log(sql)
            console.log('value', payload)

            const result = await client.query(
                sql,
                columns.map(field => payload[field])
            ); 
           
            const inserted = result.rows[0];

            // Vérifier que la ressource créée est accessible
            const scope = buildScope(req, 1);

            const where = scope.where
                ? `AND (${scope.where})`
                : "";

            const verification = await client.query(
                `
                    SELECT "${alias}"."id"
                    FROM ${tableName} AS "${alias}"
                    ${scope.joins}
                    WHERE "${alias}"."id" = $1
                    ${where}
                `,
                [inserted.id, ...scope.values]
            );

            if (!verification.rows.length) {
                await client.query("ROLLBACK");

                res.status(403).json({
                    message: "Vous ne pouvez pas créer cette ressource dans cette zone"
                });

                return;
            }

            await client.query("COMMIT");

            res.status(201).json(inserted);

        } catch (error) {

            if (client) {
                await client.query("ROLLBACK");
            }

            next(error);

        } finally {
            client?.release();
        }
    };

    // ==================================================
    // UPDATE
    // ==================================================


const update: RequestHandler = async (req, res, next) => {

    try {
        checkPermission(req, "update");

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({
                message: "Identifiant invalide"
            });
            return;
        }

        const payload = getPayload(req.body, fields, true);

        const columns = Object.keys(payload);

        if (!columns.length) {
            res.status(400).json({
                message: "Aucune donnée à modifier"
            });
            return;
        }

        const values = columns.map(field => payload[field]);

        const setClause = columns.map(
            (field, index) =>
                `${quoteIdentifier(field)} = $${index + 1}`
        ).join(", ");

        // Position du paramètre ID
        const idPosition = values.length + 1;

        // Correction du décalage des paramètres
        const scope = buildScope(req, idPosition);

        const where = scope.where
            ? `AND (${scope.where})`
            : "";

        const sql = `
            UPDATE ${tableName}
            SET ${setClause}
            WHERE "${alias}"."id" = $${idPosition}
            AND "${alias}"."id" IN (
                SELECT "${alias}"."id"
                FROM ${tableName} AS "${alias}"
                ${scope.joins}
                WHERE "${alias}"."id" = $${idPosition}
                ${where}
            )
            RETURNING *
        `;

        const params = [
            ...values,
            id,
            ...scope.values
        ];

        console.log("UPDATE SQL :", sql);
        console.log("UPDATE PARAMS :", params);

        const result = await pool.query(sql, params);

        if (!result.rows.length) {
            res.status(404).json({
                message: "Enregistrement introuvable ou accès refusé"
            });
            return;
        }

        res.json(result.rows[0]);

    } catch (error) {
        next(error);
    }
};


    // ==================================================
    // DELETE
    // ==================================================

    const remove: RequestHandler = async (req, res, next) => {

        try {
            checkPermission(req, "delete");

            const id = Number(req.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                res.status(400).json({
                    message: "Identifiant invalide"
                });
                return;
            }

            const scope = buildScope(req, 1);

            const where = scope.where
                ? `AND (${scope.where})`
                : "";

            const sql = `
                DELETE FROM ${tableName}
                WHERE id = $1
                AND id IN (
                    SELECT "${alias}"."id"
                    FROM ${tableName} AS "${alias}"
                    ${scope.joins}
                    WHERE "${alias}"."id" = $1
                    ${where}
                )
                RETURNING *
            `;

            const result = await pool.query(sql, [
                id,
                ...scope.values
            ]);

            if (!result.rows.length) {
                res.status(404).json({
                    message: "Enregistrement introuvable ou accès refusé"
                });
                return;
            }

            res.json({
                message: "Suppression réussie",
                data: result.rows[0]
            });

        } catch (error) {
            next(error);
        }
    };

    // ==================================================
    // EXPORT
    // ==================================================

    return {
        getAll,
        getById,
        getByField,
        search,
        create,
        update,
        delete: remove
    };
};
