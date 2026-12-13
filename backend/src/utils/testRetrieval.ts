
// import "dotenv/config";
// import { AppDataSource } from "../database/config.js";
// import { learningAssistantService } from "../service/learningAssistant.service.js";



// async function testRetrieval() {
//   try {
//     await AppDataSource.initialize();

//     console.log("Database connected");

//     const question = "What is cross-site scripting and how does it work?";

//     console.log("\nStudent question:", question);

//     const chunks = await learningAssistantService.retrieveRelevantChunks(question);

//     console.log("\nRetrieved chunks:");

//     chunks.forEach((chunk, index) => {
//       console.log(`\nResult ${index + 1}`);
//       console.log("Content:", chunk.content);
//       console.log("Distance:", chunk.distance);
//       console.log("Similarity:", 1 - Number(chunk.distance));
//     });
//   } catch (error) {
//     console.error("Retrieval test failed:", error);
//   } finally {
//     if (AppDataSource.isInitialized) {
//       await AppDataSource.destroy();
//     }
//   }
// }

// testRetrieval();
