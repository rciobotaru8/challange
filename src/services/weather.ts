import axios, { AxiosInstance } from "axios";
import { OpenMeteoResponse, CurrentWeather } from "../types/openmeteo";

export class WeatherService {
  private client: AxiosInstance;
  private readonly baseUrl = "https://api.open-meteo.com/v1";

  constructor() {
    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: 10000,
    });
  }

  async getWeatherByCoordinates(
    latitude: string,
    longitude: string
  ): Promise<CurrentWeather> {
    try {
      const response = await this.client.get<OpenMeteoResponse>("/forecast", {
        params: {
          latitude,
          longitude,
          current_weather: true,
        },
      });

      return response.data.current_weather;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Weather API error: ${error.message}`);
      }
      throw new Error("Unknown error occurred while fetching weather data");
    }
  }
}

export const weatherService = new WeatherService();
