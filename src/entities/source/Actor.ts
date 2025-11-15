import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToMany,
} from "typeorm";
import { Film } from "./Film";

@Entity({ name: "actor" })
export class Actor {
    @PrimaryGeneratedColumn({ name: "actor_id" })
    id: number;

    @Column({ name: "first_name" })
    firstName: string;

    @Column({ name: "last_name" })
    lastName: string;

    @Column({ name: "last_update", type: "datetime" })
    lastUpdate: Date;

    @ManyToMany(() => Film, (film) => film.actors)
    films: Film[];
}