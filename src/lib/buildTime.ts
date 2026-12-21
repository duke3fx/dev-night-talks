export const buildTime = process.env.NODE_ENV === "production" ? Number(process.env.BUILD_TIME) : Date.now()
