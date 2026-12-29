import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

import User from "./modules/auth/auth.model.js";
import Event from "./modules/events/event.model.js";
import Booking from "./modules/bookings/booking.model.js";
import Payment from "./modules/payments/payment.model.js";
import Notification from "./modules/notifications/notification.model.js";
import Ticket from "./src/models/Ticket.js";

dotenv.config();

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ai-events-organiser";

// =========================
// 20 EVENTS DATA (1-YEAR SCHEDULE: JAN 2027 - DEC 2027)
// =========================

const events = [
  {
    title: "AI Future Technology Workshop",
    description:
      "Learn about generative AI, automation, machine learning, AI tools and the future of technology through practical sessions.",
    category: "Workshop",
    eventDate: new Date("2027-01-20T10:00:00"),
    location: "Pune, Maharashtra",
    ticketPrice: 899,
    totalSeats: 300,
    availableSeats: 280,
    status: "upcoming",
    bannerImage:
      "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&q=80",
  },
  {
    title: "Cybersecurity Awareness Seminar",
    description:
      "Understand modern cyber threats, data protection, password security, phishing attacks and basic cybersecurity practices.",
    category: "Seminar",
    eventDate: new Date("2027-02-05T10:00:00"),
    location: "Noida, Uttar Pradesh",
    ticketPrice: 199,
    totalSeats: 300,
    availableSeats: 245,
    status: "upcoming",
    bannerImage:
      "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80",
  },
  {
    title: "Photography Masterclass",
    description:
      "Learn professional photography techniques including composition, lighting, portrait photography and photo editing.",
    category: "Workshop",
    eventDate: new Date("2027-02-20T09:00:00"),
    location: "Goa",
    ticketPrice: 699,
    totalSeats: 150,
    availableSeats: 125,
    status: "upcoming",
    bannerImage:
      "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=800&q=80",
  },
  {
    title: "Holi Color Festival",
    description:
      "Celebrate Holi with vibrant colors, Bollywood music, DJ performances, dance, delicious food and exciting activities.",
    category: "Festival",
    eventDate: new Date("2027-03-22T10:00:00"),
    location: "New Delhi, Delhi",
    ticketPrice: 599,
    totalSeats: 1200,
    availableSeats: 1150,
    status: "upcoming",
    bannerImage:
      "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&q=80",
  },
  {
    title: "React and Next.js Developer Meetup",
    description:
      "A developer meetup covering React, Next.js, TypeScript, Node.js, APIs, performance optimization and modern web development.",
    category: "Meetup",
    eventDate: new Date("2027-04-12T10:00:00"),
    location: "Bangalore, Karnataka",
    ticketPrice: 399,
    totalSeats: 300,
    availableSeats: 250,
    status: "upcoming",
    bannerImage:
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&q=80",
  },
  {
    title: "Indian Literature Seminar",
    description:
      "Explore Indian literature, poetry, storytelling and modern writing with authors, poets and literary experts.",
    category: "Seminar",
    eventDate: new Date("2027-04-25T11:00:00"),
    location: "New Delhi, Delhi",
    ticketPrice: 249,
    totalSeats: 400,
    availableSeats: 330,
    status: "upcoming",
    bannerImage:
      "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800&q=80",
  },
  {
    title: "Startup Networking Meetup",
    description:
      "Connect with entrepreneurs, developers, investors and business professionals in a focused startup networking environment.",
    category: "Meetup",
    eventDate: new Date("2027-05-10T17:00:00"),
    location: "Lucknow, Uttar Pradesh",
    ticketPrice: 299,
    totalSeats: 250,
    availableSeats: 180,
    status: "upcoming",
    bannerImage:
      "https://images.unsplash.com/photo-1515169067868-5387ec356754?w=800&q=80",
  },
  {
    title: "Cloud Computing Workshop",
    description:
      "Learn AWS, Azure and Google Cloud fundamentals with practical exercises covering deployment, cloud infrastructure and DevOps.",
    category: "Workshop",
    eventDate: new Date("2027-06-10T09:00:00"),
    location: "Chennai, Tamil Nadu",
    ticketPrice: 499,
    totalSeats: 100,
    availableSeats: 68,
    status: "upcoming",
    bannerImage:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80",
  },
  {
    title: "Monsoon Music Carnival",
    description:
      "Enjoy live music, energetic performances, food stalls and a colorful carnival atmosphere with friends and family.",
    category: "Concert",
    eventDate: new Date("2027-07-18T17:00:00"),
    location: "Bangalore, Karnataka",
    ticketPrice: 899,
    totalSeats: 900,
    availableSeats: 820,
    status: "upcoming",
    bannerImage:
      "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=800&q=80",
  },
  {
    title: "Web Development Bootcamp",
    description:
      "An intensive workshop covering React, Next.js, Node.js, Express and MongoDB. Participants will build a complete full-stack project.",
    category: "Workshop",
    eventDate: new Date("2027-08-14T09:00:00"),
    location: "Mumbai, Maharashtra",
    ticketPrice: 599,
    totalSeats: 100,
    availableSeats: 72,
    status: "upcoming",
    bannerImage:
      "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&q=80",
  },
  {
    title: "Digital Marketing Seminar",
    description:
      "Learn SEO, social media marketing, content marketing, Google Ads and modern digital marketing strategies from industry experts.",
    category: "Seminar",
    eventDate: new Date("2027-08-28T10:00:00"),
    location: "Noida, Uttar Pradesh",
    ticketPrice: 299,
    totalSeats: 250,
    availableSeats: 190,
    status: "upcoming",
    bannerImage:
      "https://images.unsplash.com/photo-1432888622747-4eb9a8efeb07?w=800&q=80",
  },
  {
    title: "Bollywood Night Concert",
    description:
      "Live Bollywood music performances by popular artists with dance, lights, food and entertainment under the open sky.",
    category: "Concert",
    eventDate: new Date("2027-09-21T19:00:00"),
    location: "New Delhi, Delhi",
    ticketPrice: 999,
    totalSeats: 500,
    availableSeats: 498,
    status: "upcoming",
    bannerImage:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80",
  },
  {
    title: "Tech Innovation Summit 2027",
    description:
      "Explore artificial intelligence, cloud computing, cybersecurity, blockchain and the latest technology trends with industry experts.",
    category: "Conference",
    eventDate: new Date("2027-10-05T09:30:00"),
    location: "Bangalore, Karnataka",
    ticketPrice: 1499,
    totalSeats: 800,
    availableSeats: 765,
    status: "upcoming",
    bannerImage:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80",
  },
  {
    title: "AI and Machine Learning Summit",
    description:
      "Discover the latest developments in artificial intelligence, machine learning, generative AI and large language models.",
    category: "Conference",
    eventDate: new Date("2027-10-18T10:00:00"),
    location: "Hyderabad, Telangana",
    ticketPrice: 1199,
    totalSeats: 600,
    availableSeats: 540,
    status: "upcoming",
    bannerImage:
      "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&q=80",
  },
  {
    title: "Diwali Cultural Festival",
    description:
      "Celebrate Diwali with traditional music, dance, rangoli competitions, delicious food, cultural performances and beautiful decorations.",
    category: "Festival",
    eventDate: new Date("2027-10-29T18:00:00"),
    location: "Jaipur, Rajasthan",
    ticketPrice: 399,
    totalSeats: 1000,
    availableSeats: 920,
    status: "upcoming",
    bannerImage:
      "https://images.unsplash.com/photo-1574169208507-84376144848b?w=800&q=80",
  },
  {
    title: "Startup Founders Meetup",
    description:
      "Meet startup founders, entrepreneurs, investors and technology professionals. Share ideas, build connections and explore new opportunities.",
    category: "Meetup",
    eventDate: new Date("2027-11-15T18:00:00"),
    location: "Gurugram, Haryana",
    ticketPrice: 199,
    totalSeats: 200,
    availableSeats: 145,
    status: "upcoming",
    bannerImage:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=800&q=80",
  },
  {
    title: "Classical Music Night",
    description:
      "Enjoy an enchanting evening of Indian classical music featuring talented artists performing sitar, tabla, flute and vocal music.",
    category: "Concert",
    eventDate: new Date("2027-11-22T19:30:00"),
    location: "Lucknow, Uttar Pradesh",
    ticketPrice: 799,
    totalSeats: 400,
    availableSeats: 280,
    status: "upcoming",
    bannerImage:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&q=80",
  },
  {
    title: "Food and Culture Festival",
    description:
      "Experience delicious Indian cuisine, traditional recipes, folk performances, handicrafts and cultural activities from different states.",
    category: "Festival",
    eventDate: new Date("2027-12-02T11:00:00"),
    location: "Varanasi, Uttar Pradesh",
    ticketPrice: 299,
    totalSeats: 700,
    availableSeats: 645,
    status: "upcoming",
    bannerImage:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
  },
  {
    title: "Entrepreneur Leadership Forum",
    description:
      "A professional conference focused on leadership, business growth, fundraising, team building and entrepreneurship.",
    category: "Conference",
    eventDate: new Date("2027-12-18T09:30:00"),
    location: "Ahmedabad, Gujarat",
    ticketPrice: 1499,
    totalSeats: 150,
    availableSeats: 110,
    status: "upcoming",
    bannerImage:
      "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&q=80",
  },
  {
    title: "New Year Music Festival",
    description:
      "Celebrate the New Year with live music, DJ performances, dance, fireworks, food and an unforgettable entertainment experience.",
    category: "Concert",
    eventDate: new Date("2027-12-31T19:00:00"),
    location: "Mumbai, Maharashtra",
    ticketPrice: 1999,
    totalSeats: 1500,
    availableSeats: 1425,
    status: "upcoming",
    bannerImage:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80",
  },
];

// =========================
// SEED FUNCTION
// =========================

async function seed() {
  try {
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
      family: 4,
    });

    console.log("Connected to MongoDB:", MONGO_URI);

    // 1. CLEAR EXISTING COLLECTIONS
    await Promise.all([
      Ticket.deleteMany({}),
      Payment.deleteMany({}),
      Booking.deleteMany({}),
      Notification.deleteMany({}),
      Event.deleteMany({}),
      User.deleteMany({}),
    ]);
    console.log("Cleared old collections");

    // 2. CREATE USERS (WITH REAL BCRYPT PASSWORDS)
    const [organizerPassword, adminPassword, userPassword] = await Promise.all([
      bcrypt.hash("Organizer@123", 10),
      bcrypt.hash("Admin@123", 10),
      bcrypt.hash("User@123", 10),
    ]);

    const insertedUsers = await User.insertMany([
      {
        name: "AI Events Organizer",
        email: "organizer@aievents.com",
        password: organizerPassword,
        phone: "9876543210",
        location: "New Delhi, India",
        bio: "Official organizer managing tech summits, workshops, concerts and cultural festivals across India.",
        role: "organizer",
      },
      {
        name: "Admin User",
        email: "admin@aievents.com",
        password: adminPassword,
        phone: "9876543211",
        location: "Bangalore, India",
        bio: "Platform administrator for AI Events Organiser.",
        role: "admin",
      },
      {
        name: "Demo Attendee",
        email: "user@aievents.com",
        password: userPassword,
        phone: "9876543212",
        location: "Mumbai, India",
        bio: "Tech enthusiast and regular event attendee.",
        role: "user",
      },
    ]);

    const [organizer, admin, demoUser] = insertedUsers;
    console.log(`Inserted ${insertedUsers.length} users`);

    // 3. INSERT 20 EVENTS (1-YEAR UPCOMING SCHEDULE)
    const eventsWithOrganizer = events.map((event) => ({
      ...event,
      organizer: organizer._id,
    }));
    const insertedEvents = await Event.insertMany(eventsWithOrganizer);
    console.log(`Inserted ${insertedEvents.length} events`);

    // 4. INSERT BOOKINGS (8 LINKED RECORDS)
    const bookingDefs = [
      {
        user: demoUser,
        event: insertedEvents[0],
        quantity: 2,
        status: "paid",
        bookingStatus: "paid",
        paymentStatus: "success",
        ticketGenerated: true,
        orderId: "order_seed_001",
        paymentId: "pay_seed_001",
      },
      {
        user: demoUser,
        event: insertedEvents[4],
        quantity: 1,
        status: "confirmed",
        bookingStatus: "confirmed",
        paymentStatus: "paid",
        ticketGenerated: true,
        orderId: "order_seed_002",
        paymentId: "pay_seed_002",
      },
      {
        user: demoUser,
        event: insertedEvents[11],
        quantity: 3,
        status: "paid",
        bookingStatus: "paid",
        paymentStatus: "success",
        ticketGenerated: true,
        orderId: "order_seed_003",
        paymentId: "pay_seed_003",
      },
      {
        user: admin,
        event: insertedEvents[12],
        quantity: 1,
        status: "confirmed",
        bookingStatus: "confirmed",
        paymentStatus: "paid",
        ticketGenerated: true,
        orderId: "order_seed_004",
        paymentId: "pay_seed_004",
      },
      {
        user: admin,
        event: insertedEvents[13],
        quantity: 2,
        status: "paid",
        bookingStatus: "paid",
        paymentStatus: "success",
        ticketGenerated: true,
        orderId: "order_seed_005",
        paymentId: "pay_seed_005",
      },
      {
        user: demoUser,
        event: insertedEvents[1],
        quantity: 1,
        status: "pending",
        bookingStatus: "pending",
        paymentStatus: "pending",
        ticketGenerated: false,
        orderId: "order_seed_006",
        paymentId: "",
      },
      {
        user: demoUser,
        event: insertedEvents[7],
        quantity: 1,
        status: "cancelled",
        bookingStatus: "cancelled",
        paymentStatus: "refunded",
        ticketGenerated: false,
        orderId: "order_seed_007",
        paymentId: "pay_seed_007",
      },
      {
        user: organizer,
        event: insertedEvents[19],
        quantity: 2,
        status: "confirmed",
        bookingStatus: "confirmed",
        paymentStatus: "success",
        ticketGenerated: true,
        orderId: "order_seed_008",
        paymentId: "pay_seed_008",
      },
    ];

    const insertedBookings = [];
    for (const def of bookingDefs) {
      const totalAmount = def.event.ticketPrice * def.quantity;
      const booking = await Booking.create({
        user: def.user._id,
        userId: def.user._id.toString(),
        event: def.event._id,
        eventId: def.event._id.toString(),
        quantity: def.quantity,
        totalAmount,
        status: def.status,
        bookingStatus: def.bookingStatus,
        paymentStatus: def.paymentStatus,
        razorpayOrderId: def.orderId,
        razorpayPaymentId: def.paymentId,
        attendeeInfo: [
          {
            name: def.user.name,
            email: def.user.email,
            phone: def.user.phone || "9876543210",
          },
        ],
        ticketGenerated: def.ticketGenerated,
      });
      insertedBookings.push({ booking, def });
    }
    console.log(`Inserted ${insertedBookings.length} bookings`);

    // 5. INSERT PAYMENTS (LINKED TO BOOKINGS)
    const paymentDocs = insertedBookings
      .filter(({ def }) => def.paymentStatus !== "pending")
      .map(({ booking, def }, idx) => ({
        user: def.user._id,
        booking: booking._id,
        amount: booking.totalAmount,
        currency: "INR",
        paymentMethod: idx % 2 === 0 ? "razorpay" : "upi",
        paymentStatus: def.paymentStatus === "refunded" ? "refunded" : "success",
        razorpayOrderId: def.orderId,
        razorpayPaymentId: def.paymentId,
        razorpaySignature: `sig_seed_${idx + 1}`,
        upiId: process.env.UPI_ID || "7275567974@axl",
        upiVpa: process.env.UPI_ID || "7275567974@axl",
        description: `Payment for ${def.event.title} (${def.quantity} ticket${def.quantity > 1 ? "s" : ""})`,
        refundAmount: def.paymentStatus === "refunded" ? booking.totalAmount : 0,
        refundStatus:
          def.paymentStatus === "refunded" ? "Refunded" : "Not Refunded",
        transactionReference: `TXN-SEED-${String(idx + 1).padStart(4, "0")}`,
        transactionId: `TXNID-${Date.now()}-${idx + 1}`,
      }));

    const insertedPayments = await Payment.insertMany(paymentDocs);
    console.log(`Inserted ${insertedPayments.length} payments`);

    // 6. INSERT TICKETS (FOR ALL GENERATED BOOKINGS)
    const ticketDocs = insertedBookings
      .filter(({ def }) => def.ticketGenerated)
      .map(({ booking, def }, idx) => ({
        user: def.user._id,
        booking: booking._id,
        ticketNumber: `TKT-2027-${String(idx + 1).padStart(4, "0")}`,
        issuedAt: new Date(),
        valid: true,
        checkedIn: false,
      }));

    const insertedTickets = await Ticket.insertMany(ticketDocs);
    console.log(`Inserted ${insertedTickets.length} tickets`);

    // 7. INSERT NOTIFICATIONS
    const notificationDocs = [
      {
        user: demoUser._id,
        title: "Booking Confirmed",
        message: `Your booking for ${insertedEvents[0].title} is confirmed. Your ticket is ready to download.`,
        type: "booking",
        isRead: false,
      },
      {
        user: demoUser._id,
        title: "Upcoming Event Reminder",
        message: `${insertedEvents[4].title} is coming up on ${insertedEvents[4].eventDate.toDateString()} in ${insertedEvents[4].location}.`,
        type: "reminder",
        isRead: false,
      },
      {
        user: demoUser._id,
        title: "Payment Pending",
        message: `Complete your payment for ${insertedEvents[1].title} to confirm your seat.`,
        type: "booking",
        isRead: false,
      },
      {
        user: demoUser._id,
        title: "Refund Processed",
        message: `Your cancelled booking for ${insertedEvents[7].title} has been refunded.`,
        type: "system",
        isRead: true,
      },
      {
        user: organizer._id,
        title: "20 Events Published",
        message: "All 20 events for the 2027 annual schedule are live and open for bookings.",
        type: "event",
        isRead: false,
      },
      {
        user: organizer._id,
        title: "New Ticket Bookings Received",
        message: "Attendees have started booking tickets for upcoming 2027 events.",
        type: "booking",
        isRead: false,
      },
      {
        user: admin._id,
        title: "Database Seeded Successfully",
        message: "All collections (users, events, bookings, payments, tickets, notifications) are synced.",
        type: "system",
        isRead: true,
      },
      {
        user: admin._id,
        title: "Annual Health Check Ready",
        message: "MongoDB connection and 1-year event calendar are configured and active.",
        type: "system",
        isRead: false,
      },
    ];

    const insertedNotifications = await Notification.insertMany(notificationDocs);
    console.log(`Inserted ${insertedNotifications.length} notifications`);

    console.log("\n=== SEED SUMMARY ===");
    console.log(`Users         : ${insertedUsers.length}`);
    console.log(`Events        : ${insertedEvents.length}`);
    console.log(`Bookings      : ${insertedBookings.length}`);
    console.log(`Payments      : ${insertedPayments.length}`);
    console.log(`Tickets       : ${insertedTickets.length}`);
    console.log(`Notifications : ${insertedNotifications.length}`);
    console.log("\nDemo Logins:");
    console.log("  Organizer : organizer@aievents.com / Organizer@123");
    console.log("  Admin     : admin@aievents.com     / Admin@123");
    console.log("  User      : user@aievents.com      / User@123");
  } catch (error) {
    console.error("Seed Error:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("\nMongoDB disconnected");
  }
}

seed();
