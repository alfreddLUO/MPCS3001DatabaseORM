import "reflect-metadata";
import { DataSource } from "typeorm";
import { Film } from "./entities/source/Film";
import { Customer } from "./entities/source/Customer";
import { Store } from "./entities/source/Store";
import { Rental } from "./entities/source/Rental";
import { Payment } from "./entities/source/Payment";
import { Language } from "./entities/source/Language";
import {Actor} from "./entities/source/Actor";
import {Category} from "./entities/source/Category";
import {Address} from "./entities/source/Address";
import {City} from "./entities/source/City";
import {Country} from "./entities/source/Country";

export const mysqlSource = new DataSource({
    type: "mysql",
    host: process.env.MYSQL_HOST || "localhost",
    port: Number(process.env.MYSQL_PORT || 3306),
    username: process.env.MYSQL_USER || "root",
    password: process.env.MYSQL_PASSWORD || "Lpy223111",
    database: process.env.MYSQL_DB || "sakila",
    entities: [Film, Customer, Store, Rental, Payment, Language, Actor, Category, Address, City, Country],
    synchronize: false,
});