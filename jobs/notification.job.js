import cron from "node-cron";

import Event from "../modules/events/event.model.js";

import Notification from "../modules/notifications/notification.model.js";

import Booking from "../modules/bookings/booking.model.js";

export const notificationJob =
  () => {
    cron.schedule(
      "0 */6 * * *",
      async () => {
        try {
          const upcomingEvents =
            await Event.find({
              status:
                "upcoming",
            });

          for (const event of upcomingEvents) {
            const bookings =
              await Booking.find({
                event:
                  event._id,
              });

            for (const booking of bookings) {
              await Notification.create(
                {
                  user:
                    booking.user,

                  title:
                    "Upcoming Event",

                  message: `${event.title} is coming soon.`,

                  type:
                    "reminder",
                }
              );
            }
          }

          console.log(
            "Notification Job Executed"
          );
        } catch (error) {
          console.error(
            "Notification Job Error:",
            error.message
          );
        }
      }
    );
  };