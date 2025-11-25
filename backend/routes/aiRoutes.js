const express = require("express");

const { chatWithAI } = require("../ai/aiController.js");


const router = express.Router();

router.post("/chat", chatWithAI);

module.exports = router;

