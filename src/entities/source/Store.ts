import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
} from "typeorm";
import { Address } from "./Address";

@Entity({ name: "store" })
export class Store {
    @PrimaryGeneratedColumn({ name: "store_id" })
    id: number;

    @Column({ name: "manager_staff_id" })
    managerStaffId: number;

    @ManyToOne(() => Address, (addr) => addr.stores)
    @JoinColumn({ name: "address_id" })
    address: Address;

    @Column({ name: "last_update", type: "datetime" })
    lastUpdate: Date;
}