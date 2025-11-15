import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
} from "typeorm";
import { Store } from "./Store";
import { Address } from "./Address";

@Entity({ name: "customer" })
export class Customer {
    @PrimaryGeneratedColumn({ name: "customer_id" })
    id: number;

    @ManyToOne(() => Store)
    @JoinColumn({ name: "store_id" })
    store: Store;

    @ManyToOne(() => Address)
    @JoinColumn({ name: "address_id" })
    address: Address;

    @Column({ name: "first_name" })
    firstName: string;

    @Column({ name: "last_name" })
    lastName: string;

    @Column()
    email: string;

    // TINYINT(1)
    @Column()
    active: number;

    @Column({ name: "create_date", type: "datetime" })
    createDate: Date;

    @Column({ name: "last_update", type: "datetime" })
    lastUpdate: Date;
}