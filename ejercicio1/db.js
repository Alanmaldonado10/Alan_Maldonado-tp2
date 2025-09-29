import mysql from "mysql2/promise";

export const pool = mysql.createPool({
  host: "localhost",
  user: "root",    
  password: "db_pass",     
  database: "rectangulos_db"
});
