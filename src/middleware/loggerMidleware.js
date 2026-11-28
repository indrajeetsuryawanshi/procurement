import morgan from "morgan";
import logger from "../utils/logger.js";

// Create a stream for Morgan to send logs to Winston
const stream = {
  write: (message) => logger.info(message.trim()),
};

// Morgan setup (HTTP logs)
 const morganMiddleware = morgan("combined", { stream });

export default morganMiddleware;
