import { Request, Response } from "express";
import { geocodingService } from "../services/geocoding";
import { weatherService } from "../services/weather";
import { cacheService } from "../services/cache";

const CACHE_EXPIRATION_SECONDS = 60;

export class WeatherController {
  async getWeather(req: Request, res: Response): Promise<void> {
    try {
      const { city } = req.query;

      if (!city || typeof city !== "string") {
        res.status(400).json({
          error: "City query parameter is required",
        });
        return;
      }

      // lowercase city
      const normalizedCity = city.toLowerCase().trim();
      const cacheKey = `weather:${normalizedCity}`;

      // cache
      const cachedData = await cacheService.get(cacheKey);
      if (cachedData) {
        const weatherData = JSON.parse(cachedData);
        res.status(200).json(weatherData);
        return;
      }

      // get coord
      const coordinates = await geocodingService.searchCity(normalizedCity);

      // get weather
      const weather = await weatherService.getWeatherByCoordinates(
        coordinates.lat,
        coordinates.lon
      );

      const weatherData = {
        temperature: weather.temperature,
        windspeed: weather.windspeed,
        winddirection: weather.winddirection,
      };

      // save in redis
      await cacheService.set(
        cacheKey,
        JSON.stringify(weatherData),
        CACHE_EXPIRATION_SECONDS
      );

      res.status(200).json(weatherData);
    } catch (error) {
      console.error("Error in getWeather:", error);

      if (res.headersSent) {
        return;
      }

      if (error instanceof Error) {
        if (error.message.includes("No locations found")) {
          res.status(404).json({
            error: error.message,
          });
          return;
        }
        if (
          error.message.includes("Geocoding API error") ||
          error.message.includes("Weather API error")
        ) {
          res.status(502).json({
            error: error.message,
          });
          return;
        }
      }

      res.status(500).json({
        error: error instanceof Error ? error.message : "Internal server error",
      });
    }
  }
}

export const weatherController = new WeatherController();
