// import "dotenv/config";
// import { AppDataSource } from "../database/config.js";
// import { learningAssistantService } from "../service/learningAssistant.service.js";

// const testLearningAnswer = async () => {
//   try {
//     await AppDataSource.initialize();
//     console.log("Database connected");

//     const question =
//       "What is cross-site scripting and how does it work?";

//     console.log("\nStudent question:", question);

//     const answer = await learningAssistantService.generateLearningAnswer(question);

//     console.log("\nGenerated answer:");
//     console.log(answer);
//   } catch (error) {
//     console.error("Answer generation failed:", error);
//   } finally {
//     if (AppDataSource.isInitialized) {
//       await AppDataSource.destroy();
//     }
//   }
// };

// testLearningAnswer();