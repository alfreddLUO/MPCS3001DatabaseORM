import { Entity, PrimaryColumn, Column } from "typeorm";

@Entity({ name: "dim_date" })
export class DimDate {
    @PrimaryColumn({ name: "date_key" })
    dateKey: number; // YYYYMMDD

    @Column({ type: "date" })
    date: string;

    @Column()
    year: number;

    @Column()
    quarter: number;   // ← 新增：季度（1-4）

    @Column()
    month: number;

    @Column()
    day: number;

    @Column({ name: "day_of_week" })
    dayOfWeek: number;

    @Column({ name: "is_weekend" })
    isWeekend: boolean;
}