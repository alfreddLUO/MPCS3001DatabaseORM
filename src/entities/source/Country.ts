import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { City } from "./City";

@Entity({ name: "country" })
export class Country {
    @PrimaryGeneratedColumn({ name: "country_id" })
    id: number;

    @Column({ name: "country" })
    country: string;

    @Column({ name: "last_update", type: "datetime" })
    lastUpdate: Date;

    @OneToMany(() => City, (city) => city.country)
    cities: City[];
}