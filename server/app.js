const express = require("express");

const activityController = require("./controller/activity");
const stepController = require("./controller/step");

const app = express();
const port = 8888;

app.use(express.json());
app.use("/activity", activityController);
app.use("/step", stepController);

app.listen(port, () => {
  console.log(`XPlanner backend listening on port ${port}`);
});