import { GoogleGenAI } from "@google/genai";
import { AppDataSource } from "../database/config.js";
import { chunkRepository, learningRepository } from "../utils/repository.js";
import { ApiError } from "../utils/ApiError.js";
import { chunkText } from "../utils/chunkText.js";
import { generateEmbedding } from "./embedding.service.js";

interface RetrievedChunk {
  id: string;
  content: string;
  distance: number;
}

export class learningAssistantService {
  private static ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });

  // 1. INGESTION: Split learning content and store embeddings.
  static async ingestLearning(learningId: string): Promise<void> {
    const learning = await learningRepository.findOneBy({
      id: learningId,
    });

    if (!learning) {
      throw new ApiError(404, "Learning not found");
    }

    const chunks = chunkText(learning.content);
    const chunkRecords = [];

    console.log(`Processing "${learning.title}" - ${chunks.length} chunks`);

    for (let i = 0; i < chunks.length; i++) {
      console.log(
        `Generating embedding: ${learning.title} - Chunk ${i + 1}/${chunks.length}`,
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

    // Replace old chunks after generating all new embeddings.
    await chunkRepository.delete({
      learning: { id: learningId },
    });

    if (chunkRecords.length > 0) {
      await chunkRepository.save(chunkRecords);
    }

    console.log(`Successfully indexed: ${learning.title}`);
  }

  // 2. RETRIEVAL: Find relevant learning chunks.
  static async retrieveRelevantChunks(
    question: string,
    topicId: string,
    levelId?: string,
  ): Promise<RetrievedChunk[]> {
    const questionEmbedding = await generateEmbedding(question);

    const vector = `[${questionEmbedding.join(",")}]`;

    const query = `
    SELECT
      lc.id,
      lc.content,
      lc.embedding <=> $1::vector AS distance
    FROM learning_chunk lc
    INNER JOIN learning l ON l.id = lc."learningId"
    INNER JOIN level lv ON lv.id = l."levelId"
    WHERE lv."topicId" = $2
    ${levelId ? "AND lv.id = $3" : ""}
    ORDER BY lc.embedding <=> $1::vector
    LIMIT 5
  `;

    const parameters = levelId ? [vector, topicId, levelId] : [vector, topicId];

    return AppDataSource.query(query, parameters);
  }

  // 3. GENERATION: Generate an answer using retrieved context.
  static async generateLearningAnswer(
    question: string,
    topicId: string,
    levelId?: string,
  ): Promise<string> {
    const retrievedChunks = await this.retrieveRelevantChunks(
      question,
      topicId,
      levelId,
    );

    if (retrievedChunks.length === 0) {
      throw new ApiError(
        500,
        "I couldn't find relevant information in the available learning materials",
      );
    }

    const context = retrievedChunks
      .map((chunk, index) => `Source ${index + 1}:\n${chunk.content}`)
      .join("\n\n");

    const response = await this.ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `
You are a helpful study assistant.

Answer the student's question using the provided learning context.

Instructions:
- Explain concepts in simple, student-friendly language.
- Use the provided context as your source of information.
- If the context does not contain enough information, clearly say so.
- Do not invent facts.

Learning context:
${context}

Student question:
${question}
`,
    });

    const answer = response.text;

    if (!answer) {
      throw new ApiError(500, "Failed to generate an answer");
    }

    return answer;
  }
}
