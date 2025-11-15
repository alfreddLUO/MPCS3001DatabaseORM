import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    ManyToMany,
    JoinColumn,
    JoinTable,
} from "typeorm";
import { Language } from "./Language";
import { Actor } from "./Actor";
import { Category } from "./Category";

@Entity({ name: "film" })
export class Film {
    @PrimaryGeneratedColumn({ name: "film_id" })
    id: number;

    @Column()
    title: string;

    @Column({ nullable: true })
    description: string;

    @Column({ name: "release_year", nullable: true })
    releaseYear: number;

    @ManyToOne(() => Language, (lang) => lang.films)
    @JoinColumn({ name: "language_id" })
    language: Language;

    @Column()
    rating: string;

    @Column()
    length: number;

    @Column({ name: "last_update", type: "datetime" })
    lastUpdate: Date;

    // ====== ⭐ 多对多：film ↔ actor，对应 sakila.film_actor ======
    @ManyToMany(() => Actor, (actor) => actor.films)
    @JoinTable({
        name: "film_actor", // 中间表名字
        joinColumn: {
            name: "film_id",          // 中间表里的列名
            referencedColumnName: "id", // 对应 Film.id
        },
        inverseJoinColumn: {
            name: "actor_id",           // 中间表里的列名
            referencedColumnName: "id", // 对应 Actor.id
        },
    })
    actors: Actor[];

    // ====== ⭐ 多对多：film ↔ category，对应 sakila.film_category ======
    @ManyToMany(() => Category, (category) => category.films)
    @JoinTable({
        name: "film_category",
        joinColumn: {
            name: "film_id",
            referencedColumnName: "id",
        },
        inverseJoinColumn: {
            name: "category_id",
            referencedColumnName: "id",
        },
    })
    categories: Category[];
}