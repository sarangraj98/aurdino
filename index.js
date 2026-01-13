const express = require("express");
const fs = require("fs");
const app = express();
const PORT = 3000;

app.use(require("cors")());

const DATA_FILE = "pressure_data.json";

app.use(require("cors")());
app.use(express.static("public")); // 👈 SERVES HTML

/* Create file if missing */
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([]));
}

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/index.html");
});

/* GET endpoint (matches Arduino style) */
app.get("/pressure", (req, res) => {
  const {
    pressure1,
    pressure2,
    pressure3,
    motor_speed
  } = req.query;

  if (!pressure1 || !pressure2 || !pressure3) {
    return res.status(400).send("Missing parameters");
  }

  const record = {
    pressure1: Number(pressure1),
    pressure2: Number(pressure2),
    pressure3: Number(pressure3),
    motor_speed: Number(motor_speed),
    timestamp: new Date().toISOString()
  };

  const data = JSON.parse(fs.readFileSync(DATA_FILE));
  data.push(record);
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

  console.log("Received:", record);
  res.send("OK");
});

app.get("/pressure/latest", (req, res) => {
  const data = JSON.parse(fs.readFileSync(DATA_FILE));
  if (data.length === 0) return res.json({});

  res.json(data[data.length - 1]);
});

app.get("/pressure/clear", (req, res) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify([]));
  res.send("Data cleared");
});

app.get("/pressure/download", (req, res) => {
  res.download(DATA_FILE, "pressure_data.json");
});

app.listen(PORT, () => {
  console.log(`🚀 Express server running on http://localhost:${PORT}`);
});
