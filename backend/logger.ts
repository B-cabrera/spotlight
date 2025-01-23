import { createLogger, format, Logger, transports } from 'winston';

export const LoggerFactory = (() => {
  let instance: Logger;

  function createLoggerInstance() {
    return createLogger({
      format: format.combine(
        format.timestamp({
          format: 'YYYY-MM-DD:HH:MM:SS',
        }),
        format.colorize(),
        format.printf((info) => `${info.timestamp} ${info.level} [${info.caller}] ${info.message}`),
      ),
      transports: [new transports.Console()],
    });
  }

  return {
    get: (caller: string) => {
      if (!instance) instance = createLoggerInstance();

      return instance.child({ caller });
    },
  };
})();
