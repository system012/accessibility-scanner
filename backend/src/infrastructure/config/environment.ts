export interface EnvironmentConfig {
  nodeEnv: string;
  port: number;
  mongodb: {
    uri: string;
  };
  redis: {
    host: string;
    port: number;
  };
  puppeteer: {
    executablePath: string | undefined;
    headless: boolean;
  };
  queue: {
    concurrency: number;
    maxRetries: number;
  };
}

export class Environment {
  private static config: EnvironmentConfig;

  public static load(): EnvironmentConfig {
    if (this.config) {
      return this.config;
    }

    this.config = {
      nodeEnv: process.env.NODE_ENV || 'development',
      port: parseInt(process.env.PORT || '3001', 10),
      mongodb: {
        uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/accessibility_scanner',
      },
      redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
      },
      puppeteer: {
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
        headless: process.env.PUPPETEER_HEADLESS !== 'false',
      },
      queue: {
        concurrency: parseInt(process.env.QUEUE_CONCURRENCY || '1', 10),
        maxRetries: parseInt(process.env.QUEUE_MAX_RETRIES || '3', 10),
      },
    };

    this.validateConfig();
    return this.config;
  }

  private static validateConfig(): void {
    if (!this.config.mongodb.uri) {
      throw new Error('MONGODB_URI is required');
    }

    if (!this.config.redis.host) {
      throw new Error('REDIS_HOST is required');
    }

    if (isNaN(this.config.port) || this.config.port < 1 || this.config.port > 65535) {
      throw new Error('PORT must be a valid port number');
    }

    if (isNaN(this.config.redis.port) || this.config.redis.port < 1 || this.config.redis.port > 65535) {
      throw new Error('REDIS_PORT must be a valid port number');
    }
  }

  public static get(): EnvironmentConfig {
    if (!this.config) {
      return this.load();
    }
    return this.config;
  }
}
