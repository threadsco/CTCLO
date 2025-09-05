import express from "express";
import bodyParser from "body-parser";
import fs from "fs";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());

const COOLDOWN = 30; // seconds cooldown
let plays = {}; // store IP play history in memory

app.post("/lotto-play", (req, res) => {
  const ip =
    req.headers["x-forwarded-for"]?.split(",")[0] ||
    req.socket.remoteAddress;

  const now = Date.now();
  const lastPlay = plays[ip] || 0;
  const elapsed = (now - lastPlay) / 1000;

  if (elapsed < COOLDOWN) {
    return res.json({
      status: "cooldown",
      remaining: Math.ceil(COOLDOWN - elapsed),
    });
  }

  // Mark play time
  plays[ip] = now;

  // 50% chance win
  const outcome = Math.random() < 0.5 ? "win" : "lose";

  // Log result
  const logLine = `${new Date().toISOString()} | IP: ${ip} | Outcome: ${outcome}\n`;
  fs.appendFileSync("lotto_logs.txt", logLine);

  res.json({ status: "ok", result: outcome });
});

app.listen(PORT, () => {
  console.log(`✅ Lotto server running on port ${PORT}`);
});
