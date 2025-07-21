import path from 'path';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';

// Get __dirname equivalent in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from .env file based on NODE_ENV
config({
  path: path.resolve(
    __dirname,
    `.env.${process.env.NODE_ENV || 'development'}`,
  ),
});

export default {
  port: process.env.PORT,
};
