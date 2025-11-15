import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    OneToMany,
    JoinColumn,
} from "typeorm";
import { Country } from "./Country";
import { Address } from "./Address";

@Entity({ name: "city" })
export class City {
    @PrimaryGeneratedColumn({ name: "city_id" })
    id: number;

    @Column({ name: "city" })
    city: string;

    @ManyToOne(() => Country, (country) => country.cities)
    @JoinColumn({ name: "country_id" })
    country: Country;

    @Column({ name: "last_update", type: "datetime" })
    lastUpdate: Date;

    @OneToMany(() => Address, (addr) => addr.city)
    addresses: Address[];
}