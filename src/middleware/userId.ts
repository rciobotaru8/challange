import { Request, Response, NextFunction } from "express";
import { cacheService } from "../services/cache";

const LIMIT_TIME = 60000;
const NUMBER_OF_REQUESTS = 5;
export const userIdMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const userId = req.headers["user_id"] as string | undefined;
  console.log("userId", userId);
  req.userId = userId;

  if (userId) {
    try {
      const timestamps = await cacheService.get(`user_id:${userId}`);
      if (timestamps) {
        const timestampsArray = JSON.parse(timestamps) as number[];
        let index = 0;
        while (timestampsArray[index] < new Date().getTime() - LIMIT_TIME) {
          index++;
        }
        timestampsArray.splice(0, index);
        if (timestampsArray.length >= NUMBER_OF_REQUESTS) {
          res.status(429).json({ error: "Too many requests" });
          return;
        }
        timestampsArray.push(new Date().getTime());
        await cacheService.set(
          `user_id:${userId}`,
          JSON.stringify(timestampsArray),
          120
        );
        return next();
      } else {
        const timestamps = [new Date().getTime()];
        await cacheService.set(
          `user_id:${userId}`,
          JSON.stringify(timestamps),
          120
        );
        return next();
      }
    } catch (error) {
      console.error("Error fetching from cache:", error);

      if (!res.headersSent) {
        res.status(500).json({ error: "Internal server error" });
      }
      return;
    }
  }

  return next();
};
