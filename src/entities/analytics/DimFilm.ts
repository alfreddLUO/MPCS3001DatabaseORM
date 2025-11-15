import { Entity, PrimaryGeneratedColumn, Column, Index } from "typeorm";

@Entity({ name: "dim_film" })
export class DimFilm {
    @PrimaryGeneratedColumn({ name: "film_key" })
    filmKey: number;

    @Index()
    @Column({ name: "film_id" })
    filmId: number;

    @Column()
    title: string;

    @Column()
    rating: string;

    @Column()
    length: number;

    @Column()
    language: string;

    @Column({ name: "release_year", nullable: true })
    releaseYear: number;

    @Column({ name: "last_update", type: "date" })
    lastUpdate: Date;
}