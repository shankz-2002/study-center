
import "dotenv/config";

import { AppDataSource } from "../database/config.js";
import { Learning } from "../entity/learning.js";
import { learningAssistantService } from "../service/learningAssistant.service.js";

const reindexLearnings = async () => {
  try {
    await AppDataSource.initialize();

    console.log("Database connected");

    const learningRepo = AppDataSource.getRepository(Learning);

    const learnings = await learningRepo.find({
      order: {
        createdAt: "ASC",
      },
    });

    console.log(`Found ${learnings.length} learning records`);

    let successful = 0;
    let failed = 0;

    for (let i = 0; i < learnings.length; i++) {
      const learning = learnings[i];

      console.log(
        `\n[${i + 1}/${learnings.length}] Indexing: ${learning.title}`
      );

      try {
        await learningAssistantService.ingestLearning(learning.id);

        successful++;
      } catch (error) {
        failed++;

        console.error(
          `Failed to index "${learning.title}":`,
          error
        );

        // Stop if a learning fails, so you can inspect the error.
        break;
      }
    }

    console.log("\n========== REINDEX SUMMARY ==========");
    console.log(`Total learnings: ${learnings.length}`);
    console.log(`Successfully indexed: ${successful}`);
    console.log(`Failed: ${failed}`);
    console.log("=====================================");
  } catch (error) {
    console.error("Reindexing failed:", error);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();

      console.log("Database connection closed");
    }
  }
};

reindexLearnings();
