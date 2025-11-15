import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
} from "typeorm";
import { Customer } from "./Customer";

@Entity({ name: "payment" })
export class Payment {
    @PrimaryGeneratedColumn({ name: "payment_id" })
    id: number;

    @ManyToOne(() => Customer)
    @JoinColumn({ name: "customer_id" })
    customer: Customer;

    @Column({ name: "staff_id" })
    staffId: number;

    @Column("decimal", { precision: 5, scale: 2 })
    amount: number;

    @Column({ name: "payment_date", type: "timestamp" })
    paymentDate: Date;

    @Column({ name: "last_update", type: "timestamp" })
    lastUpdate: Date;
}