import { Entity, PrimaryGeneratedColumn, Column, Index } from "typeorm";

@Entity({ name: "dim_customer" })
export class DimCustomer {
    @PrimaryGeneratedColumn({ name: "customer_key" })
    customerKey: number;

    @Index()
    @Column({ name: "customer_id" })
    customerId: number;

    @Column({ name: "first_name" })
    firstName: string;

    @Column({ name: "last_name" })
    lastName: string;

    @Column()
    active: number;

    @Column()
    city: string;

    @Column()
    country: string;

    @Column({ name: "last_update", type: "date" })
    lastUpdate: Date;
}