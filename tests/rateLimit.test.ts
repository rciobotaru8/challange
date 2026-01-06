import axios, { AxiosInstance, AxiosError } from "axios";

const BASE_URL = "http://localhost:3000";
const client: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

describe("Weather Endpoint - Rate Limiting Test", () => {
  const testUserId = `test-user-${Date.now()}`;
  const testCity = "paris";

  test("Should block after 5 requests within 1 minute", async () => {
    let successCount = 0;
    let rateLimitedCount = 0;

    // send 10 req
    for (let i = 0; i < 10; i++) {
      try {
        const response = await client.get("/weather", {
          params: { city: testCity },
          headers: {
            user_id: testUserId,
          },
        });

        if (response.status === 200) {
          successCount++;
          console.log(`Request ${i + 1}: Success (200)`);
        }
      } catch (error) {
        const axiosError = error as AxiosError;
        if (axiosError.response?.status === 429) {
          rateLimitedCount++;
          expect(axiosError.response.data).toHaveProperty("error");
          expect((axiosError.response.data as any).error).toBe(
            "Too many requests"
          );
          console.log(`Request ${i + 1}: Rate Limited (429)`);
        } else {
          throw error;
        }
      }

      // delay to ensure redis is ok
      await new Promise((resolve) => setTimeout(resolve, 50));
    }

    console.log(`Successful requests: ${successCount}`);
    console.log(`Rate limited requests: ${rateLimitedCount}`);

    // 5 req should be success
    expect(successCount).toBe(5);

    // 5 req should be rate limited
    expect(rateLimitedCount).toBe(5);
  });
});
