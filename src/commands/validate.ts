// src/commands/validate.ts
import { mysqlSource } from "../datasource-mysql";
import { sqliteAnalytics } from "../datasource-sqlite";

function rowsToMap(
    rows: any[],
    keyCol: string,
    valCol: string,
): Map<number, number> {
    const m = new Map<number, number>();
    for (const r of rows) {
        const k = Number(r[keyCol]);
        const v = Number(r[valCol]);
        if (!Number.isFinite(k)) continue;
        if (!Number.isFinite(v)) continue;
        m.set(k, v);
    }
    return m;
}

function logDiff(
    label: string,
    src: number,
    tgt: number,
    warnThresholdAbs = 0,
    warnThresholdRel = 0.001, // 0.1%
) {
    const diff = tgt - src;
    const rel = src === 0 ? 0 : Math.abs(diff) / src;
    console.log(
        `[VALIDATE] ${label}: src=${src}, tgt=${tgt}, diff=${diff}, rel=${(
            rel * 100
        ).toFixed(3)}%`,
    );
    if (Math.abs(diff) > warnThresholdAbs && rel > warnThresholdRel) {
        console.warn(`  ⚠️  ${label} mismatch above threshold!`);
    } else if (diff === 0) {
        console.log(`  ✅ ${label} OK (exact match)`);
    } else {
        console.log(`  ✅ ${label} within tolerance`);
    }
}

export async function validateCommand() {
    await mysqlSource.initialize();
    await sqliteAnalytics.initialize();

    console.log("=== [VALIDATE] Starting validation between MySQL(sakila) and SQLite(analytics) ===");

    const srcRentalTotalRows: any[] = await mysqlSource.query(
        "SELECT COUNT(*) AS cnt FROM rental",
    );
    const tgtRentalTotalRows: any[] = await sqliteAnalytics.query(
        "SELECT COUNT(*) AS cnt FROM fact_rental",
    );

    const srcRentalTotal = Number(srcRentalTotalRows[0]?.cnt ?? 0);
    const tgtRentalTotal = Number(tgtRentalTotalRows[0]?.cnt ?? 0);

    logDiff("Total rentals (rows)", srcRentalTotal, tgtRentalTotal);


    const srcPaymentTotalRows: any[] = await mysqlSource.query(
        "SELECT COUNT(*) AS cnt FROM payment",
    );
    const tgtPaymentTotalRows: any[] = await sqliteAnalytics.query(
        "SELECT COUNT(*) AS cnt FROM fact_payment",
    );

    const srcPaymentTotal = Number(srcPaymentTotalRows[0]?.cnt ?? 0);
    const tgtPaymentTotal = Number(tgtPaymentTotalRows[0]?.cnt ?? 0);

    logDiff("Total payments (rows)", srcPaymentTotal, tgtPaymentTotal);

    const srcRentalByStoreRows: any[] = await mysqlSource.query(`
        SELECT i.store_id AS store_id,
               COUNT(*)   AS rental_count
        FROM rental r
        JOIN inventory i ON r.inventory_id = i.inventory_id
        GROUP BY i.store_id
        ORDER BY i.store_id
    `);

    const tgtRentalByStoreRows: any[] = await sqliteAnalytics.query(`
        SELECT ds.store_id        AS store_id,
               COUNT(*)           AS rental_count
        FROM fact_rental fr
        JOIN dim_store ds ON fr.store_key = ds.store_key
        GROUP BY ds.store_id
        ORDER BY ds.store_id
    `);

    const srcRentalByStore = rowsToMap(
        srcRentalByStoreRows,
        "store_id",
        "rental_count",
    );
    const tgtRentalByStore = rowsToMap(
        tgtRentalByStoreRows,
        "store_id",
        "rental_count",
    );

    console.log(
        "\n[VALIDATE] Rentals per store (count): comparing source vs target",
    );
    for (const [storeId, srcVal] of srcRentalByStore.entries()) {
        const tgtVal = tgtRentalByStore.get(storeId) ?? 0;
        logDiff(`  store ${storeId} rentals`, srcVal, tgtVal, 0, 0.001);
    }

    //
    // 4. 每个门店的 payment 总金额对比
    //    - Source：payment -> staff -> store_id
    //    - Target：fact_payment.store_key -> dim_store.store_id
    //
    const srcPayByStoreRows: any[] = await mysqlSource.query(`
        SELECT s.store_id       AS store_id,
               SUM(p.amount)    AS total_amount
        FROM payment p
        JOIN staff s ON p.staff_id = s.staff_id
        GROUP BY s.store_id
        ORDER BY s.store_id
    `);

    const tgtPayByStoreRows: any[] = await sqliteAnalytics.query(`
        SELECT ds.store_id        AS store_id,
               SUM(fp.amount)     AS total_amount
        FROM fact_payment fp
        JOIN dim_store ds ON fp.store_key = ds.store_key
        GROUP BY ds.store_id
        ORDER BY ds.store_id
    `);

    const srcPayByStore = rowsToMap(
        srcPayByStoreRows,
        "store_id",
        "total_amount",
    );
    const tgtPayByStore = rowsToMap(
        tgtPayByStoreRows,
        "store_id",
        "total_amount",
    );

    console.log(
        "\n[VALIDATE] Payment total amount per store: comparing source vs target",
    );
    for (const [storeId, srcVal] of srcPayByStore.entries()) {
        const tgtVal = tgtPayByStore.get(storeId) ?? 0;
        logDiff(`  store ${storeId} payment amount`, srcVal, tgtVal, 0.01, 0.005);
    }

    console.log("\n=== [VALIDATE] Finished. Check any ⚠️ lines above for large mismatches. ===");
}