
import { ApiError } from "../utils/ApiError.js";
import { chunkText } from "../utils/chunkText.js";
import {
  chunkRepository,
  learningRepository,
} from "../utils/repository.js";
import { generateEmbedding } from "./embedding.service.js";

export const ingestLearning = async (learningId: string) => {
  const learning = await learningRepository.findOneBy({
    id: learningId,
  });

  if (!learning) {
    throw new ApiError(404, "Learning not found");
  }

  // Split learning content into smaller chunks.
  const chunks = chunkText(learning.content);

  const chunkRecords = [];

  console.log(
    `Processing "${learning.title}" - ${chunks.length} chunks`
  );

  // Generate embeddings one at a time.
  for (let i = 0; i < chunks.length; i++) {
    console.log(
      `Generating embedding: ${learning.title} - Chunk ${i + 1}/${chunks.length}`
    );

    const embedding = await generateEmbedding(chunks[i]);

    const chunkRecord = chunkRepository.create({
      content: chunks[i],
      chunkIndex: i,
      embedding,
      learning,
    });

    chunkRecords.push(chunkRecord);
  }

  // Replace existing chunks only after all new embeddings succeed.
  await chunkRepository.delete({
    learning: { id: learningId },
  });

  if (chunkRecords.length > 0) {
    await chunkRepository.save(chunkRecords);
  }

  console.log(`Successfully indexed: ${learning.title}`);
};
