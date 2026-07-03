const { z } = require('zod');

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production']).default('development'),
  PORT: z.string().default('3000'),
  MONGO_URI: z.string().min(1, 'MONGO_URI is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  CLIENT_URL: z.string().default('http://localhost:5173'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:');
  const { fieldErrors } = parsed.error.flatten();
  Object.entries(fieldErrors).forEach(([field, errors]) => {
    console.error(`  ${field}: ${errors.join(', ')}`);
  });
  process.exit(1);
}

Object.assign(process.env, parsed.data);

module.exports = parsed.data;
