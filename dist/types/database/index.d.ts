export interface DbExecutor {
    /** Executes one SQL statement and returns its result rows. */
    query<T = unknown>(sql: string, parameters?: unknown[]): Promise<T[]>;
    /** Runs a callback with an executor scoped to a database transaction. */
    transaction<T>(callback: (executor: DbExecutor) => Promise<T>): Promise<T>;
    /** Reports whether the underlying executor has been released. */
    isReleased(): boolean;
}
/** Minimal read-only SQL contract for persistence stores. */
export interface SqlQueryable {
    query<T = unknown>(sql: string, parameters?: unknown[]): Promise<T[]>;
}
