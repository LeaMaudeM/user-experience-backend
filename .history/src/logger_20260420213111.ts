import pino from "pino";

const streams = [
  { stream: process.stdout },
  { stream: pino.destination("logs/server-log") },
];
const logger = pino(
  {
    level: "trace",
  },
  pino.multistream(streams),
);

export default logger;
