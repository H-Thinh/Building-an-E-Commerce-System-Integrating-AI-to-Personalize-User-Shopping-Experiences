import { Request, Response } from "express";
import { parseUserQuery } from "../services/ai/ai.service";
import { AuthenticatedRequest } from "../types/express";

export const aiSearch = async (req: Request, res: Response) => {
  const user = (req as AuthenticatedRequest).user;
  
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ message: "Thiếu nội dung tin nhắn." });
    }

    const userId = user?.userId;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { message: msg, data, type } = await parseUserQuery(message, userId);

    res.json({ success: true, message: msg, data, role: "assistant", type });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "AI error" });
  }
};
