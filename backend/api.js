const express = require('express');
const serverless = require('serverless-http');

const app = express();
app.use(express.json());

// Sample /auth endpoint
app.post('/auth', (req, res) => {
  const { email, password, type } = req.body;
  console.log("Received:", email, password, type);

  res.json({
    status: "success",
    message: `Received ${type} login for ${email}`
  });
});

// Export Lambda handler
module.exports.handler = serverless(app);
