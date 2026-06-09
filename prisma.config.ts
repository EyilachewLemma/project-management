import 'dotenv/config'
import { defineConfig, env } from 'prisma/config'

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations:{
    seed: "tsx prisma/seed.ts", // Uses tsx to run the TypeScript file

  },
  datasource: {
    url: env('DIRECT_URL'),
  },
})