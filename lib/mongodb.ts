import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;

declare global {
  var mongooseConnection: Promise<typeof mongoose> | undefined;
}

export async function connectDB() {
  if (!uri) throw new Error("MONGODB_URI is not configured");
  if (mongoose.connection.readyState === 1) return mongoose;
  if (!global.mongooseConnection) {
    global.mongooseConnection = mongoose.connect(uri, {
      dbName: process.env.MONGODB_DB_NAME || "ark_glass",
    });
  }
  return global.mongooseConnection;
}
