import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from "typeorm";
import { Learning } from "./learning.js";

@Entity()
export class LearningChunk {
  @PrimaryGeneratedColumn("uuid")
  id: string;
  @Column({ type: "text" })
  content: string;
  @Column({ type: "int" })
  chunkIndex: number;
  @Column("vector", { length: 1536 })
  embedding: number[];
  @ManyToOne(() => Learning, {
    onDelete: "CASCADE",
  })
  learning: Relation<Learning>;
  @CreateDateColumn()
  createdAt: Date;
}
