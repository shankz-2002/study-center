import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from "typeorm";
import { Fields } from "./fields.js";
import { Topic } from "./topic.js";

@Entity()
export class Category {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar", unique: true })
  categoryName: string;

  @Column({ type: "varchar" })
  description: string;

  @CreateDateColumn()
  createdAt: Date;

 @ManyToOne(() => Fields, (field) => field.categories, {
  onDelete: "CASCADE",
})
field: Relation<Fields>;
  @OneToMany(() => Topic, (topic) => topic.category)
  topics: Topic[];
}
