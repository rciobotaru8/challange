import axios, { AxiosInstance } from "axios";

const BASE_URL = "http://localhost:3000";
const client: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

describe("Weather Endpoint - Caching Test", () => {
  const testCity = "london";

  test("First request should be slower (cache miss)", async () => {
    const startTime = Date.now();
    const response = await client.get("/weather", {
      params: { city: testCity },
    });
    const endTime = Date.now();
    const firstRequestTime = endTime - startTime;

    expect(response.status).toBe(200);
    expect(response.data).toHaveProperty("temperature");
    expect(response.data).toHaveProperty("windspeed");
    expect(response.data).toHaveProperty("winddirection");

    console.log(`First request time: ${firstRequestTime}ms`);

    await new Promise((resolve) => setTimeout(resolve, 100));

    const startTime2 = Date.now();
    const response2 = await client.get("/weather", {
      params: { city: testCity },
    });
    const endTime2 = Date.now();
    const secondRequestTime = endTime2 - startTime2;

    expect(response2.status).toBe(200);
    expect(response2.data).toEqual(response.data); // Same data from cache

    console.log(`Second request time: ${secondRequestTime}ms`);
    console.log(
      `Time difference: ${
        firstRequestTime - secondRequestTime
      }ms (should be positive)`
    );

    expect(secondRequestTime).toBeLessThan(firstRequestTime);
    expect(firstRequestTime - secondRequestTime).toBeGreaterThan(0);
  });
});
