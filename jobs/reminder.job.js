import cron from "node-cron";
import Event from "../modules/events/event.model.js";
import Booking from "../modules/bookings/booking.model.js";
import { sendEmail } from "../common/services/email.service.js";

export const reminderJob = () => {
  cron.schedule("0 * * * *", async () => {
    try {
      const tomorrow = new Date();

      tomorrow.setDate(
        tomorrow.getDate() + 1
      );

      const events = await Event.find({
        eventDate: {
          $gte: new Date(
            tomorrow.setHours(
              0,
              0,
              0,
              0
            )
          ),
          $lte: new Date(
            tomorrow.setHours(
              23,
              59,
              59,
              999
            )
          ),
        },
      });

      for (const event of events) {
        const bookings =
          await Booking.find({
            event: event._id,
          }).populate(
            "user",
            "email name"
          );

        for (const booking of bookings) {
          await sendEmail({
            to: booking.user.email,
            subject:
              "Event Reminder",
            html: `
              <h2>Hello ${booking.user.name}</h2>
              <p>Your event "${event.title}" starts tomorrow.</p>
            `,
          });
        }
      }

      console.log(
        "Reminder Job Executed"
      );
    } catch (error) {
      console.error(
        "Reminder Job Error:",
        error.message
      );
    }
  });
};