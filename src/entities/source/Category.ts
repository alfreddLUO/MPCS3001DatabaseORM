import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToMany,
} from "typeorm";
import { Film } from "./Film";

@Entity({ name: "category" })
export class Category {
    @PrimaryGeneratedColumn({ name: "category_id" })
    id: number;

    @Column({ name: "name" })
    name: string;

    @Column({ name: "last_update", type: "datetime" })
    lastUpdate: Date;

    @ManyToMany(() => Film, (film) => film.categories)
    films: Film[];
}