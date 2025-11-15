import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Film } from "./Film";

@Entity({ name: "language" })
export class Language {
    @PrimaryGeneratedColumn({ name: "language_id" })
    id: number;

    @Column()
    name: string;

    @OneToMany(() => Film, (f) => f.language)
    films: Film[];
}