import commonAPI, { baseUrl } from "./commonApi";

export const learningAssistant = async (question:string,topicId:string,levelId?:string) => {
  return await commonAPI("POST", `${baseUrl}/ai/ask`,{question,topicId,levelId});
};