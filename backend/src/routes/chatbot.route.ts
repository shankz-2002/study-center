import express from 'express';
import {  learningAssistantController } from '../controller/learningAssistant.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
const chatbotRoute=express.Router();
chatbotRoute.use(authMiddleware.authenticate)
chatbotRoute.post("/ask",learningAssistantController.askLearningAssistant)


export default chatbotRoute;