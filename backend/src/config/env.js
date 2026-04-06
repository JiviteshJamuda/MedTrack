import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 5000),
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  jwtSecret: process.env.JWT_SECRET || "dev-secret",
  consultationFee: Number(process.env.CONSULTATION_FEE || 500),
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    database: process.env.DB_NAME || "medtrack",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || ""
  }
};
