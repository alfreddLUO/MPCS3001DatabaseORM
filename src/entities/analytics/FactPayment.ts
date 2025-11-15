import { Entity, PrimaryGeneratedColumn, Column, Index } from "typeorm";

@Entity({ name: "fact_payment" })
export class FactPayment {
    @PrimaryGeneratedColumn({ name: "fact_payment_key" })
    factPaymentKey: number;

    @Index()
    @Column({ name: "payment_id" })
    paymentId: number;

    @Index()
    @Column({ name: "date_key_paid" })
    dateKeyPaid: number;

    @Index()
    @Column({ name: "store_key" })
    storeKey: number;

    @Index()
    @Column({ name: "customer_key" })
    customerKey: number;

    @Column({ name: "staff_id" })
    staffId: number;

    @Column("decimal", { precision: 5, scale: 2 })
    amount: number;
}