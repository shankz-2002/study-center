import type { Response } from "express";
import type { AuthRequest } from "../types/authRequest.js";
import {  learningAssistantService } from "../service/learningAssistant.service.js";

export class learningAssistantController {
  static askLearningAssistant = async (req: AuthRequest, res: Response) => {
    const { question } = req.body;
    const answer = await learningAssistantService.generateLearningAnswer(question);
    res.status(200).json({
      success: true,
      answer,
    });
  };
}
