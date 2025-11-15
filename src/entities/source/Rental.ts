import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
} from "typeorm";
import { Customer } from "./Customer";
import { Store } from "./Store";

@Entity({ name: "rental" })
export class Rental {
    @PrimaryGeneratedColumn({ name: "rental_id" })
    id: number;

    @Column({ name: "rental_date", type: "timestamp" })
    rentalDate: Date;

    @Column({ name: "return_date", type: "timestamp", nullable: true })
    returnDate: Date | null;

    @ManyToOne(() => Customer)
    @JoinColumn({ name: "customer_id" })
    customer: Customer;

    @ManyToOne(() => Store)
    @JoinColumn({ name: "inventory_id" }) // 严格来说要 join inventory->store，这里简化
    store: Store;

    @Column({ name: "last_update", type: "timestamp" })
    lastUpdate: Date;
}