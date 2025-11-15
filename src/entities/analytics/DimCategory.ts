import { Entity, PrimaryGeneratedColumn, Column, Index } from "typeorm";

@Entity({ name: "dim_category" })
export class DimCategory {
    @PrimaryGeneratedColumn({ name: "category_key" })
    categoryKey: number;

    @Index()
    @Column({ name: "category_id" })
    categoryId: number;

    @Column()
    name: string;

    @Column({ name: "last_update", type: "date" })
    lastUpdate: Date;
}