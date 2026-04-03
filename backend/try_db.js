import mysql from "mysql2/promise";

const passwords = ["", "root", "admin", "1234", "password", "123456", "ShubhamSwayam30"];

async function check() {
  for (const p of passwords) {
    try {
      const conn = await mysql.createConnection({
        host: "localhost",
        user: "root",
        password: p
      });
      console.log("Success with password:", p);
      await conn.end();
      return;
    } catch (e) {
      // ignore
    }
  }
  console.log("All failed");
}
check();
