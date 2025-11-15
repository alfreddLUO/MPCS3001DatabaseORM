import "reflect-metadata";
import { DataSource } from "typeorm";
import { DimFilm } from "./entities/analytics/DimFilm";
import { DimStore } from "./entities/analytics/DimStore";
import { DimCustomer } from "./entities/analytics/DimCustomer";
import { DimDate } from "./entities/analytics/DimDate";
import { FactRental } from "./entities/analytics/FactRental";
import { FactPayment } from "./entities/analytics/FactPayment";
import { SyncState } from "./entities/analytics/SyncState";
import { DimActor } from "./entities/analytics/DimActor";
import { DimCategory } from "./entities/analytics/DimCategory";
import { BridgeFilmActor } from "./entities/analytics/BridgeFilmActor";
import { BridgeFilmCategory } from "./entities/analytics/BridgeFilmCategory";

export const sqliteAnalytics = new DataSource({
    type: "sqlite",
    database: "analytics.db",
    entities: [
        DimFilm,
        DimStore,
        DimCustomer,
        DimDate,
        FactRental,
        FactPayment,
        SyncState,
        DimActor,
        DimCategory,
        BridgeFilmActor,
        BridgeFilmCategory,
    ],
    synchronize: true,
});