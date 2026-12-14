import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Pin the suite to a timezone with daylight saving time, so the calendar
    // maths is tested against real 23-hour days.
    env: { TZ: 'America/New_York' }
  }
});
