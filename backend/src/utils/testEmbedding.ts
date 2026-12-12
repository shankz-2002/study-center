import { generateEmbedding } from "../service/embedding.service.js";

const test = async () => {
  const result = await generateEmbedding(
    "Photosynthesis is the process by which plants prepare food using sunlight."
  );

  console.log("Embedding dimensions:", result.length);
  console.log("First five values:", result.slice(0, 5));
};

test().catch(console.error);