import express from "express";

import {
  generateEventIdea,
  generateDescription,
  handleChatAssistant,
  generateTitle,
  planBudget,
  planSchedule,
} from "./ai.controller.js";

import {
  validatePrompt,
  validateTitle,
} from "./ai.validation.js";

const router = express.Router();

router.post(
  "/assistant",
  handleChatAssistant
);

router.post(
  "/event-idea",
  validatePrompt,
  generateEventIdea
);

router.post(
  "/description",
  validateTitle,
  generateDescription
);

router.post("/generate-title", generateTitle);
router.post("/generate-description", validateTitle, generateDescription);
router.post("/plan-budget", planBudget);
router.post("/plan-schedule", planSchedule);

export default router;