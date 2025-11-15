// src/commands/incremental.ts
import { MoreThan } from "typeorm";

import { mysqlSource } from "../datasource-mysql";
import { sqliteAnalytics } from "../datasource-sqlite";

import { Film } from "../entities/source/Film";
import { Store } from "../entities/source/Store";
import { Customer } from "../entities/source/Customer";
import { Rental } from "../entities/source/Rental";
import { Payment } from "../entities/source/Payment";

import { DimFilm } from "../entities/analytics/DimFilm";
import { DimStore } from "../entities/analytics/DimStore";
import { DimCustomer } from "../entities/analytics/DimCustomer";
import { FactRental } from "../entities/analytics/FactRental";
import { FactPayment } from "../entities/analytics/FactPayment";
import { SyncState } from "../entities/analytics/SyncState";

function toDateKey(d: Date): number {
    return Number(d.toISOString().slice(0, 10).replace(/-/g, ""));
}

function toDateOnly(d: Date): Date {
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

function parseSyncDate(value: unknown): Date | null {
    if (!value) return null;
    if (value instanceof Date) return value;
    if (typeof value === "string") {
        const trimmed = value.trim();
        const d = new Date(trimmed);
        return isNaN(d.getTime()) ? null : d;
    }
    return null;
}

export async function incrementalCommand() {
    await mysqlSource.initialize();
    await sqliteAnalytics.initialize();

    await sqliteAnalytics.transaction(async (manager) => {
        const syncRepo = manager.getRepository(SyncState);

        const filmRepo = mysqlSource.getRepository(Film);
        const storeRepo = mysqlSource.getRepository(Store);
        const customerRepo = mysqlSource.getRepository(Customer);
        const rentalRepo = mysqlSource.getRepository(Rental);
        const paymentRepo = mysqlSource.getRepository(Payment);

        const dimFilmRepo = manager.getRepository(DimFilm);
        const dimStoreRepo = manager.getRepository(DimStore);
        const dimCustomerRepo = manager.getRepository(DimCustomer);
        const factRentalRepo = manager.getRepository(FactRental);
        const factPaymentRepo = manager.getRepository(FactPayment);

        let filmState =
            (await syncRepo.findOneBy({ tableName: "film" })) ||
            syncRepo.create({ tableName: "film", lastSyncedAt: null });

        const lastFilmSync = parseSyncDate(filmState.lastSyncedAt);
        const filmWhere = lastFilmSync
            ? { lastUpdate: MoreThan(lastFilmSync) }
            : {};
        const changedFilms = await filmRepo.find({
            where: filmWhere,
            relations: ["language"],
        });

        console.log(
            "[INCREMENTAL] film lastSyncedAt =",
            filmState.lastSyncedAt,
            "changed rows =",
            changedFilms.length,
        );

        let maxFilmLast: Date | null = lastFilmSync;
        for (const f of changedFilms) {
            let dim = await dimFilmRepo.findOne({
                where: { filmId: f.id },
            });
            if (!dim) {
                dim = dimFilmRepo.create({ filmId: f.id });
            }

            dim.title = f.title;
            dim.rating = f.rating;
            dim.length = f.length;
            dim.language = f.language?.name ?? "";
            dim.releaseYear = f.releaseYear;
            dim.lastUpdate = toDateOnly(f.lastUpdate);

            await dimFilmRepo.save(dim);

            if (!maxFilmLast || f.lastUpdate > maxFilmLast) {
                maxFilmLast = f.lastUpdate;
            }
        }
        filmState.lastSyncedAt = maxFilmLast;
        await syncRepo.save(filmState);

        console.log(
            "[INCREMENTAL] film new lastSyncedAt =",
            filmState.lastSyncedAt,
        );

        let storeState =
            (await syncRepo.findOneBy({ tableName: "store" })) ||
            syncRepo.create({ tableName: "store", lastSyncedAt: null });

        const lastStoreSync = parseSyncDate(storeState.lastSyncedAt);
        const storeWhere = lastStoreSync
            ? { lastUpdate: MoreThan(lastStoreSync) }
            : {};
        const changedStores = await storeRepo.find({
            where: storeWhere,
            relations: ["address", "address.city", "address.city.country"],
        });

        console.log(
            "[INCREMENTAL] store lastSyncedAt =",
            storeState.lastSyncedAt,
            "changed rows =",
            changedStores.length,
        );

        let maxStoreLast: Date | null = lastStoreSync;
        for (const s of changedStores) {
            let dim = await dimStoreRepo.findOne({
                where: { storeId: s.id },
            });
            if (!dim) {
                dim = dimStoreRepo.create({ storeId: s.id });
            }

            const cityName = s.address?.city?.city ?? "";
            const countryName = s.address?.city?.country?.country ?? "";

            dim.city = cityName;
            dim.country = countryName;
            dim.lastUpdate = toDateOnly(s.lastUpdate);

            await dimStoreRepo.save(dim);

            if (!maxStoreLast || s.lastUpdate > maxStoreLast) {
                maxStoreLast = s.lastUpdate;
            }
        }
        storeState.lastSyncedAt = maxStoreLast;
        await syncRepo.save(storeState);

        console.log(
            "[INCREMENTAL] store new lastSyncedAt =",
            storeState.lastSyncedAt,
        );

        let customerState =
            (await syncRepo.findOneBy({ tableName: "customer" })) ||
            syncRepo.create({ tableName: "customer", lastSyncedAt: null });

        const lastCustomerSync = parseSyncDate(customerState.lastSyncedAt);
        const customerWhere = lastCustomerSync
            ? { lastUpdate: MoreThan(lastCustomerSync) }
            : {};
        const changedCustomers = await customerRepo.find({
            where: customerWhere,
            relations: [
                "store",
                "address",
                "address.city",
                "address.city.country",
            ],
        });

        console.log(
            "[INCREMENTAL] customer lastSyncedAt =",
            customerState.lastSyncedAt,
            "changed rows =",
            changedCustomers.length,
        );

        let maxCustomerLast: Date | null = lastCustomerSync;
        for (const c of changedCustomers) {
            let dim = await dimCustomerRepo.findOne({
                where: { customerId: c.id },
            });
            if (!dim) {
                dim = dimCustomerRepo.create({ customerId: c.id });
            }

            const cityName = c.address?.city?.city ?? "";
            const countryName = c.address?.city?.country?.country ?? "";

            dim.firstName = c.firstName;
            dim.lastName = c.lastName;
            dim.active = c.active;
            dim.city = cityName;
            dim.country = countryName;
            dim.lastUpdate = toDateOnly(c.lastUpdate);

            await dimCustomerRepo.save(dim);

            if (!maxCustomerLast || c.lastUpdate > maxCustomerLast) {
                maxCustomerLast = c.lastUpdate;
            }
        }

        customerState.lastSyncedAt = maxCustomerLast;
        await syncRepo.save(customerState);

        console.log(
            "[INCREMENTAL] customer new lastSyncedAt =",
            customerState.lastSyncedAt,
        );

        const storeDims = await dimStoreRepo.find();
        const storeMap = new Map<number, number>();
        for (const ds of storeDims) {
            storeMap.set(ds.storeId, ds.storeKey);
        }

        const customerDims = await dimCustomerRepo.find();
        const customerMap = new Map<number, number>(); // customerId -> customerKey
        for (const dc of customerDims) {
            customerMap.set(dc.customerId, dc.customerKey);
        }

        let rentalState =
            (await syncRepo.findOneBy({ tableName: "rental" })) ||
            syncRepo.create({ tableName: "rental", lastSyncedAt: null });

        const lastRentalSync = parseSyncDate(rentalState.lastSyncedAt);
        const rentalWhere = lastRentalSync
            ? { lastUpdate: MoreThan(lastRentalSync) }
            : {};
        const newRentals = await rentalRepo.find({
            where: rentalWhere,
            relations: ["customer", "customer.store"],
        });

        console.log(
            "[INCREMENTAL] rental lastSyncedAt =",
            rentalState.lastSyncedAt,
            "changed rows =",
            newRentals.length,
        );

        let maxRentalLast: Date | null = lastRentalSync;
        for (const r of newRentals) {
            let fact = await factRentalRepo.findOne({
                where: { rentalId: r.id },
            });
            if (!fact) {
                fact = factRentalRepo.create({ rentalId: r.id });
            }

            const customerKey = customerMap.get(r.customer.id) ?? 0;
            const storeKey = storeMap.get(r.customer.store.id) ?? 0;

            const dateKeyRented = toDateKey(r.rentalDate);
            const dateKeyReturned = r.returnDate
                ? toDateKey(r.returnDate)
                : null;

            const rentalDurationDays =
                r.returnDate == null
                    ? 0
                    : Math.round(
                        (r.returnDate.getTime() - r.rentalDate.getTime()) /
                        (1000 * 60 * 60 * 24),
                    );

            fact.dateKeyRented = dateKeyRented;
            fact.dateKeyReturned = dateKeyReturned;
            fact.filmKey = fact.filmKey ?? 0;
            fact.storeKey = storeKey;
            fact.customerKey = customerKey;
            fact.staffId = fact.staffId ?? 0;
            fact.rentalDurationDays = rentalDurationDays;

            await factRentalRepo.save(fact);

            if (!maxRentalLast || r.lastUpdate > maxRentalLast) {
                maxRentalLast = r.lastUpdate;
            }
        }
        rentalState.lastSyncedAt = maxRentalLast;
        await syncRepo.save(rentalState);

        console.log(
            "[INCREMENTAL] rental new lastSyncedAt =",
            rentalState.lastSyncedAt,
        );

        let paymentState =
            (await syncRepo.findOneBy({ tableName: "payment" })) ||
            syncRepo.create({ tableName: "payment", lastSyncedAt: null });

        const lastPaymentSync = parseSyncDate(paymentState.lastSyncedAt);
        const paymentWhere = lastPaymentSync
            ? { lastUpdate: MoreThan(lastPaymentSync) }
            : {};
        const newPayments = await paymentRepo.find({
            where: paymentWhere,
            relations: ["customer", "customer.store"],
        });

        console.log(
            "[INCREMENTAL] payment lastSyncedAt =",
            paymentState.lastSyncedAt,
            "changed rows =",
            newPayments.length,
        );

        let maxPaymentLast: Date | null = lastPaymentSync;
        for (const p of newPayments) {
            let fact = await factPaymentRepo.findOne({
                where: { paymentId: p.id },
            });
            if (!fact) {
                fact = factPaymentRepo.create({ paymentId: p.id });
            }

            const customerKey = customerMap.get(p.customer.id) ?? 0;
            const storeKey = storeMap.get(p.customer.store.id) ?? 0;
            const dateKeyPaid = toDateKey(p.paymentDate);

            fact.dateKeyPaid = dateKeyPaid;
            fact.storeKey = storeKey;
            fact.customerKey = customerKey;
            fact.staffId = p.staffId;
            fact.amount = p.amount;

            await factPaymentRepo.save(fact);

            if (!maxPaymentLast || p.lastUpdate > maxPaymentLast) {
                maxPaymentLast = p.lastUpdate;
            }
        }

        paymentState.lastSyncedAt = maxPaymentLast;
        await syncRepo.save(paymentState);

        console.log(
            "[INCREMENTAL] payment new lastSyncedAt =",
            paymentState.lastSyncedAt,
        );
    });

    console.log("[INCREMENTAL] done");
}