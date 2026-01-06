import { Router, Request, Response } from "express";
import { weatherController } from "../controllers/weather.controller";

const router = Router();

router.get("/", (req: Request, res: Response) => {
  res.json({ message: "Hello, World! Express with TypeScript is working!" });
});

router.get("/weather", (req: Request, res: Response) => {
  weatherController.getWeather(req, res);
});

export default router;
