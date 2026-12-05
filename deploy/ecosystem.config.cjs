const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');
const SERVER_DIR = path.join(ROOT_DIR, 'server');
const LOG_DIR = path.join(ROOT_DIR, 'logs');

module.exports = {
  apps: [
    {
      name: 'ahmad-hanif-portfolio-api',
      script: './src/index.js',
      cwd: SERVER_DIR,
      // Single fork instance preserves in-process async mutex serialization for local JSON storage.
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '300M',
      kill_timeout: 5000,
      listen_timeout: 5000,
      env: {
        NODE_ENV: 'production',
        PORT: 5000,
        STORAGE_DIR: './storage',
        CORS_ORIGIN: 'http://localhost:5173,http://127.0.0.1:5173',
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 5000,
        STORAGE_DIR: './storage',
        // Override with your deployed domain origin(s) before starting in production.
        CORS_ORIGIN: 'https://portfolio.example.com',
      },
      out_file: path.join(LOG_DIR, 'portfolio-api-out.log'),
      error_file: path.join(LOG_DIR, 'portfolio-api-error.log'),
      merge_logs: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    },
  ],
};
