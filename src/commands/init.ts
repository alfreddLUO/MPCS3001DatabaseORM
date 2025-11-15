import { mysqlSource } from "../datasource-mysql";
import { sqliteAnalytics } from "../datasource-sqlite";

export async function initCommand() {
    await mysqlSource.initialize();
    console.log("MySQL connected");

    await sqliteAnalytics.initialize();
    await sqliteAnalytics.synchronize();
    console.log("SQLite analytics initialized");

    await sqliteAnalytics.transaction(async (manager) => {
        await manager.query(`
            CREATE INDEX IF NOT EXISTS idx_dim_film_film_id
            ON dim_film (film_id)
        `);

        await manager.query(`
            CREATE INDEX IF NOT EXISTS idx_dim_store_store_id
            ON dim_store (store_id)
        `);

        await manager.query(`
            CREATE INDEX IF NOT EXISTS idx_dim_customer_customer_id
            ON dim_customer (customer_id)
        `);

        await manager.query(`
            CREATE INDEX IF NOT EXISTS idx_fact_rental_store_key
            ON fact_rental (store_key)
        `);

        await manager.query(`
            CREATE INDEX IF NOT EXISTS idx_fact_rental_customer_key
            ON fact_rental (customer_key)
        `);

        await manager.query(`
            CREATE INDEX IF NOT EXISTS idx_fact_rental_film_key
            ON fact_rental (film_key)
        `);

        await manager.query(`
            CREATE INDEX IF NOT EXISTS idx_fact_rental_date_rented
            ON fact_rental (date_key_rented)
        `);

        await manager.query(`
            CREATE INDEX IF NOT EXISTS idx_fact_payment_store_key
            ON fact_payment (store_key)
        `);

        await manager.query(`
            CREATE INDEX IF NOT EXISTS idx_fact_payment_customer_key
            ON fact_payment (customer_key)
        `);

        await manager.query(`
            CREATE INDEX IF NOT EXISTS idx_fact_payment_date_paid
            ON fact_payment (date_key_paid)
        `);
    });

    console.log("[INIT] SQLite indexes ensured");
}