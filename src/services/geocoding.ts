import axios, { AxiosInstance } from "axios";
import { NominatimLocation, LocationCoordinates } from "../types/nominatim";

export class GeocodingService {
  private client: AxiosInstance;
  private readonly baseUrl = "https://nominatim.openstreetmap.org";

  constructor() {
    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: 10000,
      headers: {
        "User-Agent": "Express-TypeScript-App/1.0",
      },
    });
  }

  async searchCity(city: string): Promise<LocationCoordinates> {
    try {
      const response = await this.client.get<NominatimLocation[]>("/search", {
        params: {
          q: city,
          format: "json",
        },
      });

      if (!response.data || response.data.length === 0) {
        throw new Error(`No locations found for city: ${city}`);
      }

      const location = response.data[0];
      if (!location.lat || !location.lon) {
        throw new Error(`Invalid location data for city: ${city}`);
      }

      return {
        lat: location.lat,
        lon: location.lon,
      };
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes("No locations found")
      ) {
        throw error;
      }
      if (axios.isAxiosError(error)) {
        throw new Error(`Geocoding API error: ${error.message}`);
      }
      throw new Error("Unknown error occurred while fetching geocoding data");
    }
  }
}

export const geocodingService = new GeocodingService();
