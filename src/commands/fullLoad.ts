import { mysqlSource } from "../datasource-mysql";
import { sqliteAnalytics } from "../datasource-sqlite";

import { Film } from "../entities/source/Film";
import { Store } from "../entities/source/Store";
import { Customer } from "../entities/source/Customer";
import { Rental } from "../entities/source/Rental";
import { Payment } from "../entities/source/Payment";
import { Actor } from "../entities/source/Actor";
import { Category } from "../entities/source/Category";

import { DimFilm } from "../entities/analytics/DimFilm";
import { DimStore } from "../entities/analytics/DimStore";
import { DimCustomer } from "../entities/analytics/DimCustomer";
import { DimDate } from "../entities/analytics/DimDate";
import { DimActor } from "../entities/analytics/DimActor";
import { DimCategory } from "../entities/analytics/DimCategory";
import { FactRental } from "../entities/analytics/FactRental";
import { FactPayment } from "../entities/analytics/FactPayment";
import { BridgeFilmActor } from "../entities/analytics/BridgeFilmActor";
import { BridgeFilmCategory } from "../entities/analytics/BridgeFilmCategory";
import { SyncState } from "../entities/analytics/SyncState";

function toDateKey(d: Date): number {
    return Number(d.toISOString().slice(0, 10).replace(/-/g, ""));
}

export async function fullLoadCommand() {
    await mysqlSource.initialize();
    await sqliteAnalytics.initialize();

    await sqliteAnalytics.transaction(async (manager) => {
        await manager.query("DELETE FROM fact_payment");
        await manager.query("DELETE FROM fact_rental");
        await manager.query("DELETE FROM bridge_film_actor");
        await manager.query("DELETE FROM bridge_film_category");
        await manager.query("DELETE FROM dim_customer");
        await manager.query("DELETE FROM dim_store");
        await manager.query("DELETE FROM dim_film");
        await manager.query("DELETE FROM dim_actor");
        await manager.query("DELETE FROM dim_category");
        await manager.query("DELETE FROM dim_date");
        await manager.query("DELETE FROM sync_state");

        const filmRepo = mysqlSource.getRepository(Film);
        const storeRepo = mysqlSource.getRepository(Store);
        const customerRepo = mysqlSource.getRepository(Customer);
        const rentalRepo = mysqlSource.getRepository(Rental);
        const paymentRepo = mysqlSource.getRepository(Payment);
        const actorRepo = mysqlSource.getRepository(Actor);
        const categoryRepo = mysqlSource.getRepository(Category);

        const dimFilmRepo = manager.getRepository(DimFilm);
        const dimStoreRepo = manager.getRepository(DimStore);
        const dimCustomerRepo = manager.getRepository(DimCustomer);
        const dimDateRepo = manager.getRepository(DimDate);
        const dimActorRepo = manager.getRepository(DimActor);
        const dimCategoryRepo = manager.getRepository(DimCategory);
        const factRentalRepo = manager.getRepository(FactRental);
        const factPaymentRepo = manager.getRepository(FactPayment);
        const bridgeFilmActorRepo = manager.getRepository(BridgeFilmActor);
        const bridgeFilmCategoryRepo = manager.getRepository(BridgeFilmCategory);
        const syncRepo = manager.getRepository(SyncState);

        const films = await filmRepo.find({ relations: ["language"] });
        for (const f of films) {
            const dim = dimFilmRepo.create({
                filmId: f.id,
                title: f.title,
                rating: f.rating,
                length: f.length,
                language: f.language?.name ?? "",
                releaseYear: f.releaseYear,
                lastUpdate: f.lastUpdate,
            });
            await dimFilmRepo.save(dim);
        }

        const stores = await storeRepo.find({
            relations: ["address", "address.city", "address.city.country"],
        });

        for (const s of stores) {
            const cityName = s.address?.city?.city ?? "";
            const countryName = s.address?.city?.country?.country ?? "";

            const dim = dimStoreRepo.create({
                storeId: s.id,
                city: cityName,
                country: countryName,
                lastUpdate: s.lastUpdate,
            });

            await dimStoreRepo.save(dim);
        }

        const storeDims = await dimStoreRepo.find();
        const storeMap = new Map<number, number>();
        for (const ds of storeDims) {
            storeMap.set(ds.storeId, ds.storeKey);
        }

        const customers = await customerRepo.find({
            relations: ["store", "address", "address.city", "address.city.country"],
        });

        for (const c of customers) {
            const cityName = c.address?.city?.city ?? "";
            const countryName = c.address?.city?.country?.country ?? "";

            const dim = dimCustomerRepo.create({
                customerId: c.id,
                firstName: c.firstName,
                lastName: c.lastName,
                active: c.active,
                city: cityName,
                country: countryName,
                lastUpdate: c.lastUpdate,
            });
            await dimCustomerRepo.save(dim);
        }

        const actors = await actorRepo.find({ relations: ["films"] });
        for (const a of actors) {
            const dim = dimActorRepo.create({
                actorId: a.id,
                firstName: a.firstName,
                lastName: a.lastName,
                lastUpdate: a.lastUpdate,
            });
            await dimActorRepo.save(dim);
        }

        const categories = await categoryRepo.find({ relations: ["films"] });
        for (const c of categories) {
            const dim = dimCategoryRepo.create({
                categoryId: c.id,
                name: c.name,
                lastUpdate: c.lastUpdate,
            });
            await dimCategoryRepo.save(dim);
        }

        const seenDates = new Set<number>();
        const ensureDate = async (d: Date) => {
            const key = toDateKey(d);
            if (seenDates.has(key)) return key;
            seenDates.add(key);

            const year = d.getUTCFullYear();
            const month = d.getUTCMonth() + 1;
            const day = d.getUTCDate();
            const dayOfWeek = d.getUTCDay();
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
            const quarter = Math.floor((month - 1) / 3) + 1;

            const dim = dimDateRepo.create({
                dateKey: key,
                date: d.toISOString().slice(0, 10),
                year,
                quarter,
                month,
                day,
                dayOfWeek,
                isWeekend,
            });
            await dimDateRepo.save(dim);
            return key;
        };

        const filmDims = await dimFilmRepo.find();
        const filmMap = new Map<number, number>();
        for (const df of filmDims) {
            filmMap.set(df.filmId, df.filmKey);
        }

        const customerDims = await dimCustomerRepo.find();
        const customerMap = new Map<number, number>();
        for (const dc of customerDims) {
            customerMap.set(dc.customerId, dc.customerKey);
        }

        const actorDims = await dimActorRepo.find();
        const actorMap = new Map<number, number>();
        for (const da of actorDims) {
            actorMap.set(da.actorId, da.actorKey);
        }

        const categoryDims = await dimCategoryRepo.find();
        const categoryMap = new Map<number, number>();
        for (const dc of categoryDims) {
            categoryMap.set(dc.categoryId, dc.categoryKey);
        }

        for (const a of actors) {
            const actorKey = actorMap.get(a.id);
            if (!actorKey) continue;
            for (const f of a.films || []) {
                const filmKey = filmMap.get(f.id);
                if (!filmKey) continue;
                const bridge = bridgeFilmActorRepo.create({
                    filmKey,
                    actorKey,
                });
                await bridgeFilmActorRepo.save(bridge);
            }
        }

        for (const c of categories) {
            const categoryKey = categoryMap.get(c.id);
            if (!categoryKey) continue;
            for (const f of c.films || []) {
                const filmKey = filmMap.get(f.id);
                if (!filmKey) continue;
                const bridge = bridgeFilmCategoryRepo.create({
                    filmKey,
                    categoryKey,
                });
                await bridgeFilmCategoryRepo.save(bridge);
            }
        }

        const rentalInfoRows: { rentalId: number; filmId: number; staffId: number; storeId: number }[] =
            await rentalRepo.query(`
                SELECT r.rental_id AS rentalId,
                       i.film_id   AS filmId,
                       r.staff_id  AS staffId,
                       i.store_id  AS storeId
                FROM rental r
                         JOIN inventory i ON r.inventory_id = i.inventory_id
            `);

        const rentalFilmMap = new Map<number, number>();
        const rentalStaffMap = new Map<number, number>();
        const rentalStoreIdMap = new Map<number, number>();
        for (const row of rentalInfoRows) {
            const fk = filmMap.get(row.filmId);
            if (fk !== undefined) {
                rentalFilmMap.set(row.rentalId, fk);
            }
            rentalStaffMap.set(row.rentalId, row.staffId);
            rentalStoreIdMap.set(row.rentalId, row.storeId);
        }

        const staffRows: { staffId: number; storeId: number }[] =
            await paymentRepo.query(`
                SELECT staff_id AS staffId,
                       store_id AS storeId
                FROM staff
            `);

        const staffStoreIdMap = new Map<number, number>();
        for (const row of staffRows) {
            staffStoreIdMap.set(row.staffId, row.storeId);
        }

        const rentals = await rentalRepo.find({
            relations: ["customer"],
        });

        for (const r of rentals) {
            const dateKeyRented = await ensureDate(r.rentalDate);
            const dateKeyReturned = r.returnDate
                ? await ensureDate(r.returnDate)
                : null;

            let customerKey = 0;
            if (r.customer) {
                customerKey = customerMap.get(r.customer.id) ?? 0;
            }

            const filmKey = rentalFilmMap.get(r.id) ?? 0;
            const staffId = rentalStaffMap.get(r.id) ?? 0;
            const storeId = rentalStoreIdMap.get(r.id);
            const storeKey = storeId ? (storeMap.get(storeId) ?? 0) : 0;

            const rentalDurationDays =
                r.returnDate == null
                    ? 0
                    : Math.round(
                        (r.returnDate.getTime() - r.rentalDate.getTime()) /
                        (1000 * 60 * 60 * 24),
                    );

            const fact = factRentalRepo.create({
                rentalId: r.id,
                dateKeyRented,
                dateKeyReturned,
                filmKey,
                storeKey,
                customerKey,
                staffId,
                rentalDurationDays,
            });

            await factRentalRepo.save(fact);
        }

        const payments = await paymentRepo.find({ relations: ["customer"] });

        for (const p of payments) {
            const dateKeyPaid = await ensureDate(p.paymentDate);

            const customerKey = customerMap.get(p.customer.id) ?? 0;
            const staffStoreId = staffStoreIdMap.get(p.staffId);
            const storeKey = staffStoreId ? (storeMap.get(staffStoreId) ?? 0) : 0;

            const fact = factPaymentRepo.create({
                paymentId: p.id,
                dateKeyPaid,
                storeKey,
                customerKey,
                staffId: p.staffId,
                amount: p.amount,
            });
            await factPaymentRepo.save(fact);
        }

        const tables = [
            { name: "film", repo: filmRepo },
            { name: "store", repo: storeRepo },
            { name: "customer", repo: customerRepo },
            { name: "rental", repo: rentalRepo },
            { name: "payment", repo: paymentRepo },
            { name: "actor", repo: actorRepo },
            { name: "category", repo: categoryRepo },
        ];

        for (const t of tables) {
            const rows = await t.repo.find();
            const max = rows.reduce(
                (acc: Date | null, r: any) =>
                    !acc || r.lastUpdate > acc ? r.lastUpdate : acc,
                null as Date | null,
            );
            const s = syncRepo.create({
                tableName: t.name,
                lastSyncedAt: max,
            });
            await syncRepo.save(s);
        }
    });

    console.log("[FULL-LOAD] done");
}