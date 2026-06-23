import app from './app';
import config from './config';
import logger from './utils/logger';

app.listen(config.PORT, () => {
  logger.info(`🚀 Server running in ${config.NODE_ENV} mode on port ${config.PORT}`);
  logger.info(`🔗 Health check available at http://localhost:${config.PORT}/api/health`);
});
