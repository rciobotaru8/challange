# Tests

## Prerequisites

1. Make sure the server is running on `localhost:3000`
2. Make sure Redis is running and accessible

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- cache.test.ts
npm test -- rateLimit.test.ts
```

## Test Files

### cache.test.ts

Tests the caching functionality:

- Makes a first request and measures time (cache miss)
- Makes a second request and verifies it's faster (cache hit)
- Verifies the response data is the same

### rateLimit.test.ts

Tests the rate limiting functionality:

- Sends 10 requests with the same user_id header
- Verifies first 5 requests succeed
- Verifies requests 6-10 are rate limited (429 status)
