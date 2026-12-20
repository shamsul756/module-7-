import express, { Application, Request, Response } from "express";
import { Pool } from "pg";
import config from "./config";
const app: Application = express();

app.use(express.json());

const pool = new Pool({
  connectionString: config.connection_string,
});
// console.log(pool);
const initDB = async () => {
  try {
    await pool.query(
      `
            CREATE TABLE IF NOT EXISTS users(
            id SERIAL PRIMARY KEY ,
            name VARCHAR(255),
            email VARCHAR(255) UNIQUE NOT NULL,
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
app.post("/api/v1/users", async (req: Request, res: Response) => {
  try {
    const { name, email, password, age } = req.body;
    const result = await pool.query(
      `
    INSERT INTO users (name, email, password, age ) VALUES  ($1, $2, $3, $4) RETURNING *
    `,
      [name, email, password, age]
    );
    res.status(201).json({
      success: true,
      message: "user created successfully !!!!!!!",
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
});

app.get("/api/v1/users", async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `
      SELECT  * FROM users
      
      `
    );
    res.status(200).json({
      success: true,
      message: "data retrieved successfully",
      data: result.rows,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
});

app.get("/api/v1/users/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `
      SELECT  * FROM users WHERE id = $1
      
      `,
      [id]
    );
    res.status(200).json({
      success: true,
      message: "data retrieved successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
});

app.put("/api/v1/users/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, password, age } = req.body;
    const result = await pool.query(
      `
      UPDATE users 
      SET 
      name = COALESCE($1, name),
      password= COALESCE($2, password),
      age = COALESCE($3, age)
      WHERE id = $4 RETURNING * 
      `,
      [name ?? null, password ?? null, age ?? null, id]
    );

    res.status(200).json({
      success: true,
      message: "user updated successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
});

app.delete("/api/v1/users/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `
      DELETE FROM users WHERE id = $1
      `,
      [id]
    );
    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "users not found",
      });
    }
    res.status(200).json({
      success: true,
      message: "users deleted successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
});

initDB();
app.listen(config.port, () => {
  console.log(`Example app listening on port ${config.port}`);
});
