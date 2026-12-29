import {
  generateEventIdeaService,
  chatAssistantService,
  generateTitleService,
  generateDescriptionService,
  planBudgetService,
  planScheduleService,
} from "./ai.service.js";

export const handleChatAssistant = async (req, res) => {
  try {
    const { message, context } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, message: "Message is required" });
    }
    const result = await chatAssistantService(message, context);
    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const generateEventIdea =
  async (req, res) => {
    try {
      const { prompt } = req.body;

      const result =
        await generateEventIdeaService(
          prompt
        );

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

export const generateDescription =
  async (req, res) => {
    try {
      const description = await generateDescriptionService(req.body);

      return res.status(200).json({
        success: true,
        data: { generated: description, type: "description" },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

export const generateTitle = async (req, res) => {
  try {
    if (!req.body.category?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Event category is required",
      });
    }

    const result = await generateTitleService(req.body);
    if (typeof result.title !== "string" || !result.title.trim()) {
      throw new Error("AI returned an invalid title");
    }

    return res.status(200).json({
      success: true,
      data: { generated: result.title, type: "title" },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const planBudget = async (req, res) => {
  try {
    const { eventType, attendees, location, duration } = req.body;
    if (
      !eventType?.trim() ||
      !location?.trim() ||
      !Number.isFinite(Number(attendees)) ||
      Number(attendees) < 1 ||
      !Number.isFinite(Number(duration)) ||
      Number(duration) < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Event type, location, attendees, and duration are required",
      });
    }

    const result = await planBudgetService(req.body);
    if (
      !Number.isFinite(result.totalBudget) ||
      typeof result.breakdown !== "object" ||
      result.breakdown === null ||
      Array.isArray(result.breakdown) ||
      !Object.values(result.breakdown).every(Number.isFinite) ||
      !Array.isArray(result.recommendations) ||
      !result.recommendations.every((item) => typeof item === "string")
    ) {
      throw new Error("AI returned an invalid budget plan");
    }

    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const planSchedule = async (req, res) => {
  try {
    const { eventTitle, eventDate, eventDuration, activities } = req.body;
    if (
      !eventTitle?.trim() ||
      !eventDate ||
      !Number.isFinite(Number(eventDuration)) ||
      Number(eventDuration) < 1 ||
      !Array.isArray(activities)
    ) {
      return res.status(400).json({
        success: false,
        message: "Event title, date, duration, and activities are required",
      });
    }

    const result = await planScheduleService(req.body);
    if (
      !Array.isArray(result.schedule) ||
      result.schedule.length === 0 ||
      !Array.isArray(result.tips) ||
      !result.tips.every((item) => typeof item === "string") ||
      result.schedule.some(
        (item) =>
          !item ||
          typeof item.time !== "string" ||
          typeof item.activity !== "string" ||
          !Number.isFinite(item.duration)
      )
    ) {
      throw new Error("AI returned an invalid event schedule");
    }

    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};