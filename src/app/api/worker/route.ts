import { Worker } from "bullmq"
import { redis } from "@/lib/redis"
import { logger } from "@/lib/logger"
import { convertSinglePlaylist } from "../convert/batch/route"

// This is a simplified worker, in production you'd run this in a separate process
const worker = new Worker(
  "conversion",
  async (job) => {
    const { playlistId, accessToken } = job.data
    const log = logger.info
    
    try {
      log(`Starting conversion for playlist ${playlistId}`, { playlistId })
      
      const result = await convertSinglePlaylist(playlistId, accessToken)
      
      log(`Finished conversion for playlist ${playlistId}`, { playlistId, result })
      
      // Store the result in Redis
      await redis.set(`conversion:${job.id}:result`, JSON.stringify(result))
    } catch (error) {
      logger.error(`Conversion failed for playlist ${playlistId}`, {
        playlistId,
        error: error instanceof Error ? error.message : "Unknown error",
      })
      throw error
    }
  },
  {
    connection: {
      host: process.env.UPSTASH_REDIS_REST_URL,
      port: parseInt(process.env.UPSTASH_REDIS_REST_PORT || "6379"),
      password: process.env.UPSTASH_REDIS_REST_TOKEN,
    },
  }
)

worker.on("failed", (job, err) => {
  if (job) {
    logger.error(`Job ${job.id} failed with error ${err.message}`, {
      jobId: job.id,
      playlistId: job.data.playlistId,
    })
  }
})

export async function GET() {
  // This endpoint is just to confirm the worker is running
  // In production, you would likely not expose this
  return new Response("Worker is running", { status: 200 })
}