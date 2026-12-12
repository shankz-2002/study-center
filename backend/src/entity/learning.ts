import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  type Relation,
} from "typeorm";

import { Level } from "./level.js";
import { LearningChunk } from "./learningChunk.js";

@Entity()
@Unique(["level", "order"])
export class Learning {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar" })
  title: string;

  @Column({ type: "text" })
  content: string;

  @Column({ type: "int" })
  order: number;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => Level, (level) => level.learning, {
    onDelete: "CASCADE",
  })
  level: Relation<Level>;
  @OneToMany(() => LearningChunk, (learningChunk) => learningChunk.learning)
  learningChunks: Relation<LearningChunk>[];
}
