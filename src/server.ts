import express, { Application, Request, Response } from "express";
import { Pool } from "pg";
const app: Application = express();
const port = 3000;
app.use(express.json());

const pool = new Pool({
  connectionString:
    "postgresql://neondb_owner:npg_FyCEDpm0caB8@ep-proud-scene-bibc7l0l.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=false&channel_binding=require",
});
// console.log(pool);
const initDB = async () => {
  try {
    await pool.query(
      `
            CREATE TABLE IF NOT EXISTS users(
            id SERIAL PRIMARY KEY ,
            name VARCHAR(255),
            email VARCHAR(255) NOT NULL,
            password VARCHAR(255),
            age INT,
            is_Active BOOLEAN DEFAULT true,
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
    
            );
      `
    );
   
  } catch (error) {
    console.log(error);
  }
};

app.get("/", (req: Request, res: Response) => {
  res.send("Hello World!");
});
app.post("/", async (req: Request, res: Response) => {
  const body = req.body;

  res.status(200).json({
    success: true,
    message: "this is your rote",
    data: body,
  });
});
 initDB();
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
