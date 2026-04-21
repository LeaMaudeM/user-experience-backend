import pino from "pino";

const streams = [
  { level: "trace", stream: process.stdout },
  { level: "trace", stream: pino.destination("logs/server-log") },
];
const logger = pino(
  {
    level: "trace",
  },
  pino.multistream(streams),
);

export default logger;
