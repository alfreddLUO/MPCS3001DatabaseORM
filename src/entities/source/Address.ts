import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    OneToMany,
} from "typeorm";
import { City } from "./City";
import { Store } from "./Store";

@Entity({ name: "address" })
export class Address {
    @PrimaryGeneratedColumn({ name: "address_id" })
    id: number;

    @Column()
    address: string;

    @Column({ nullable: true })
    address2: string;

    @Column()
    district: string;

    @ManyToOne(() => City, (city) => city.addresses)
    @JoinColumn({ name: "city_id" })
    city: City;

    @Column({ name: "postal_code", nullable: true })
    postalCode: string;

    @Column()
    phone: string;

    @Column({ name: "last_update", type: "datetime" })
    lastUpdate: Date;

    @OneToMany(() => Store, (store) => store.address)
    stores: Store[];
}