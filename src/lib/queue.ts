import "server-only"
import { Queue } from "bullmq"
import { ConnectionOptions } from "bullmq"

const connection: ConnectionOptions = {
  host: process.env.UPSTASH_REDIS_REST_URL,
  port: parseInt(process.env.UPSTASH_REDIS_REST_PORT || "6379"),
  password: process.env.UPSTASH_REDIS_REST_TOKEN,
}

export const conversionQueue = new Queue("conversion", {
  connection,
})