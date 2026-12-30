import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

import User from "./modules/auth/auth.model.js";
import Event from "./modules/events/event.model.js";

dotenv.config();

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ai-events-organiser";

// =========================
// 22 REALISTIC INDIAN EVENTS (ALL CATEGORIES, IDEMPOTENT BY TITLE)
// =========================

const events = [
  {
    title: "Aarav's 1st Birthday Wonderland",
    category: "Birthday Party",
    description:
      "A joyful jungle-themed first birthday party featuring magic show, balloon decor, kids play zone, live cake cutting, and multi-cuisine buffet.",
    bannerImage:
      "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&q=80",
    eventDate: new Date("2027-01-18T17:00:00"),
    eventTime: "17:00",
    venue: "The Orchid Lawn",
    city: "Pune",
    location: "The Orchid Lawn, Pune",
    budget: 85000,
    ticketPrice: 0,
    guestCount: 120,
    totalSeats: 120,
    availableSeats: 120,
    status: "upcoming",
  },
  {
    title: "Priya's 25th Silver Birthday Bash",
    category: "Birthday Party",
    description:
      "Rooftop evening birthday celebration with DJ night, neon photo booth, mocktail bar, custom dessert counter, and live acoustic set.",
    bannerImage:
      "https://images.unsplash.com/photo-1464349153735-7db50ed83c84?w=800&q=80",
    eventDate: new Date("2027-02-14T19:30:00"),
    eventTime: "19:30",
    venue: "Skyline Terrace Lounge",
    city: "Mumbai",
    location: "Skyline Terrace Lounge, Mumbai",
    budget: 140000,
    ticketPrice: 0,
    guestCount: 80,
    totalSeats: 80,
    availableSeats: 80,
    status: "upcoming",
  },
  {
    title: "Royal Rajasthani Wedding Celebration",
    category: "Wedding",
    description:
      "Grand destination wedding featuring Mehendi, Sangeet, Baraat procession, Mandap pheras, folk dancers, and royal Marwari dinner.",
    bannerImage:
      "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80",
    eventDate: new Date("2027-02-22T18:00:00"),
    eventTime: "18:00",
    venue: "Rambagh Heritage Courtyard",
    city: "Jaipur",
    location: "Rambagh Heritage Courtyard, Jaipur",
    budget: 1850000,
    ticketPrice: 0,
    guestCount: 450,
    totalSeats: 450,
    availableSeats: 450,
    status: "upcoming",
  },
  {
    title: "Lakefront South Indian Wedding",
    category: "Wedding",
    description:
      "Traditional Muhurtham ceremony with Nadaswaram music, jasmine floral mandapam, silk saree showcase, and authentic banana-leaf Sadya feast.",
    bannerImage:
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&q=80",
    eventDate: new Date("2027-03-08T09:00:00"),
    eventTime: "09:00",
    venue: "Leela Palace Grounds",
    city: "Udaipur",
    location: "Leela Palace Grounds, Udaipur",
    budget: 1450000,
    ticketPrice: 0,
    guestCount: 350,
    totalSeats: 350,
    availableSeats: 350,
    status: "upcoming",
  },
  {
    title: "India Tech Leadership Summit 2027",
    category: "Corporate Event",
    description:
      "Annual enterprise summit bringing together CTOs, AI architects, and startup founders for keynotes, panel discussions, and executive networking.",
    bannerImage:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80",
    eventDate: new Date("2027-03-20T09:30:00"),
    eventTime: "09:30",
    venue: "BIEC Convention Hall",
    city: "Bengaluru",
    location: "BIEC Convention Hall, Bengaluru",
    budget: 650000,
    ticketPrice: 1499,
    guestCount: 500,
    totalSeats: 500,
    availableSeats: 440,
    status: "upcoming",
  },
  {
    title: "FinTech Founders & Investors Forum",
    category: "Corporate Event",
    description:
      "Full-day corporate conference featuring live pitch sessions, regulatory roundtables, product showcases, and curated networking lunch.",
    bannerImage:
      "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&q=80",
    eventDate: new Date("2027-04-06T10:00:00"),
    eventTime: "10:00",
    venue: "Taj Lands End Ballroom",
    city: "Mumbai",
    location: "Taj Lands End Ballroom, Mumbai",
    budget: 520000,
    ticketPrice: 1999,
    guestCount: 250,
    totalSeats: 250,
    availableSeats: 210,
    status: "upcoming",
  },
  {
    title: "Sharma Golden 50th Anniversary Gala",
    category: "Anniversary",
    description:
      "Warm family celebration honoring 50 wonderful years together with live ghazal evening, memory photo wall, toast speeches, and royal dinner.",
    bannerImage:
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&q=80",
    eventDate: new Date("2027-04-18T19:00:00"),
    eventTime: "19:00",
    venue: "The Grand Imperial Hall",
    city: "New Delhi",
    location: "The Grand Imperial Hall, New Delhi",
    budget: 320000,
    ticketPrice: 0,
    guestCount: 180,
    totalSeats: 180,
    availableSeats: 180,
    status: "upcoming",
  },
  {
    title: "Candlelight 10th Anniversary Soiree",
    category: "Anniversary",
    description:
      "Intimate garden anniversary dinner with fairy lights, live violin duo, curated continental menu, and personalized keepsake gifts.",
    bannerImage:
      "https://images.unsplash.com/photo-1469371670807-013ccf25f16a?w=800&q=80",
    eventDate: new Date("2027-05-02T20:00:00"),
    eventTime: "20:00",
    venue: "Olive Courtyard",
    city: "Hyderabad",
    location: "Olive Courtyard, Hyderabad",
    budget: 120000,
    ticketPrice: 0,
    guestCount: 60,
    totalSeats: 60,
    availableSeats: 60,
    status: "upcoming",
  },
  {
    title: "Pastel Blossom Baby Shower",
    category: "Baby Shower",
    description:
      "Traditional Godh Bharai blended with pastel floral brunch, fun family games, custom baby wishes board, and gourmet cupcake tower.",
    bannerImage:
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800&q=80",
    eventDate: new Date("2027-05-15T11:30:00"),
    eventTime: "11:30",
    venue: "ITC Gardenia Pavilion",
    city: "Bengaluru",
    location: "ITC Gardenia Pavilion, Bengaluru",
    budget: 95000,
    ticketPrice: 0,
    guestCount: 75,
    totalSeats: 75,
    availableSeats: 75,
    status: "upcoming",
  },
  {
    title: "Royal Godh Bharai Celebration",
    category: "Baby Shower",
    description:
      "Graceful morning celebration welcoming the little one with marigold drapes, dholak songs, blessings ceremony, and festive Indian lunch.",
    bannerImage:
      "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=800&q=80",
    eventDate: new Date("2027-06-05T10:30:00"),
    eventTime: "10:30",
    venue: "Courtyard Banquet",
    city: "Ahmedabad",
    location: "Courtyard Banquet, Ahmedabad",
    budget: 110000,
    ticketPrice: 0,
    guestCount: 100,
    totalSeats: 100,
    availableSeats: 100,
    status: "upcoming",
  },
  {
    title: "Ananya & Rohan Ring Ceremony",
    category: "Engagement",
    description:
      "Glamorous engagement evening with crystal stage decor, couple dance entry, champagne tower, candid photography, and live DJ afterparty.",
    bannerImage:
      "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=800&q=80",
    eventDate: new Date("2027-06-19T18:30:00"),
    eventTime: "18:30",
    venue: "Hyatt Regency Ballroom",
    city: "Gurugram",
    location: "Hyatt Regency Ballroom, Gurugram",
    budget: 480000,
    ticketPrice: 0,
    guestCount: 220,
    totalSeats: 220,
    availableSeats: 220,
    status: "upcoming",
  },
  {
    title: "Garden Twilight Engagement Party",
    category: "Engagement",
    description:
      "Outdoor botanical-themed Sagai celebration with live fusion band, glowing fairy canopy, gourmet chaat counter, and artisan desserts.",
    bannerImage:
      "https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=800&q=80",
    eventDate: new Date("2027-07-04T19:00:00"),
    eventTime: "19:00",
    venue: "Clarks Amer Gardens",
    city: "Jaipur",
    location: "Clarks Amer Gardens, Jaipur",
    budget: 360000,
    ticketPrice: 0,
    guestCount: 160,
    totalSeats: 160,
    availableSeats: 160,
    status: "upcoming",
  },
  {
    title: "Udaan Annual College Fest 2027",
    category: "College Fest",
    description:
      "Three-day inter-college cultural and technical extravaganza with hackathon, battle of bands, fashion walk, dance face-off, and celebrity night.",
    bannerImage:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80",
    eventDate: new Date("2027-07-24T10:00:00"),
    eventTime: "10:00",
    venue: "Main Campus Amphitheatre",
    city: "Pune",
    location: "Main Campus Amphitheatre, Pune",
    budget: 450000,
    ticketPrice: 299,
    guestCount: 1200,
    totalSeats: 1200,
    availableSeats: 1080,
    status: "upcoming",
  },
  {
    title: "IIT Tech & Cultural Euphoria",
    category: "College Fest",
    description:
      "Student-led mega fest showcasing robotics competitions, AI workshops, stand-up comedy night, food street, and live EDM concert.",
    bannerImage:
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&q=80",
    eventDate: new Date("2027-08-14T09:00:00"),
    eventTime: "09:00",
    venue: "Central Auditorium Grounds",
    city: "Kanpur",
    location: "Central Auditorium Grounds, Kanpur",
    budget: 580000,
    ticketPrice: 399,
    guestCount: 1500,
    totalSeats: 1500,
    availableSeats: 1350,
    status: "upcoming",
  },
  {
    title: "Batch of 2027 Grand Farewell",
    category: "Farewell",
    description:
      "Memorable send-off night for graduating seniors featuring red carpet walk, award titles, nostalgic video reel, live music, and gala dinner.",
    bannerImage:
      "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=800&q=80",
    eventDate: new Date("2027-08-29T18:00:00"),
    eventTime: "18:00",
    venue: "Radisson Blu Banquet",
    city: "Noida",
    location: "Radisson Blu Banquet, Noida",
    budget: 180000,
    ticketPrice: 499,
    guestCount: 240,
    totalSeats: 240,
    availableSeats: 210,
    status: "upcoming",
  },
  {
    title: "Senior Executive Farewell Dinner",
    category: "Farewell",
    description:
      "Dignified corporate farewell evening celebrating decades of leadership with tribute speeches, souvenir unveiling, and fine dining.",
    bannerImage:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=800&q=80",
    eventDate: new Date("2027-09-10T19:30:00"),
    eventTime: "19:30",
    venue: "The Oberoi Ballroom",
    city: "Kolkata",
    location: "The Oberoi Ballroom, Kolkata",
    budget: 210000,
    ticketPrice: 0,
    guestCount: 90,
    totalSeats: 90,
    availableSeats: 90,
    status: "completed",
  },
  {
    title: "Arijit-Style Bollywood Live Night",
    category: "Music Concert",
    description:
      "Open-air Bollywood musical night featuring top playback singers, full symphony orchestra, laser light show, and gourmet food stalls.",
    bannerImage:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80",
    eventDate: new Date("2027-09-25T19:00:00"),
    eventTime: "19:00",
    venue: "JLN Stadium Arena",
    city: "New Delhi",
    location: "JLN Stadium Arena, New Delhi",
    budget: 950000,
    ticketPrice: 999,
    guestCount: 2000,
    totalSeats: 2000,
    availableSeats: 1820,
    status: "upcoming",
  },
  {
    title: "Indie Rock & Sufi Music Carnival",
    category: "Music Concert",
    description:
      "Soulful weekend concert bringing together India's finest indie rock bands and Sufi vocalists under the stars with craft food trucks.",
    bannerImage:
      "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=800&q=80",
    eventDate: new Date("2027-10-12T17:30:00"),
    eventTime: "17:30",
    venue: "Gachibowli Amphitheatre",
    city: "Hyderabad",
    location: "Gachibowli Amphitheatre, Hyderabad",
    budget: 720000,
    ticketPrice: 799,
    guestCount: 900,
    totalSeats: 900,
    availableSeats: 780,
    status: "upcoming",
  },
  {
    title: "Grand Diwali Utsav & Light Mela",
    category: "Festival Event",
    description:
      "Festive evening with thousands of earthen diyas, rangoli competition, garba & folk dance, artisan market, and authentic Indian sweets.",
    bannerImage:
      "https://images.unsplash.com/photo-1574169208507-84376144848b?w=800&q=80",
    eventDate: new Date("2027-10-29T18:00:00"),
    eventTime: "18:00",
    venue: "Sabarmati Riverfront Park",
    city: "Ahmedabad",
    location: "Sabarmati Riverfront Park, Ahmedabad",
    budget: 420000,
    ticketPrice: 399,
    guestCount: 1000,
    totalSeats: 1000,
    availableSeats: 920,
    status: "upcoming",
  },
  {
    title: "Navratri Dandiya Raas Night",
    category: "Festival Event",
    description:
      "Energetic traditional Garba and Dandiya night with live dhol orchestra, best-dressed prizes, Gujarati thali stalls, and colorful lights.",
    bannerImage:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&q=80",
    eventDate: new Date("2027-10-08T19:00:00"),
    eventTime: "19:00",
    venue: "Surat Expo Grounds",
    city: "Surat",
    location: "Surat Expo Grounds, Surat",
    budget: 380000,
    ticketPrice: 299,
    guestCount: 1100,
    totalSeats: 1100,
    availableSeats: 980,
    status: "completed",
  },
  {
    title: "Lucknow Food & Craft Exhibition",
    category: "Other Events",
    description:
      "Weekend community festival showcasing Awadhi street food, Chikankari artisans, pottery workshops, and evening cultural performances.",
    bannerImage:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
    eventDate: new Date("2027-11-20T11:00:00"),
    eventTime: "11:00",
    venue: "Janeshwar Mishra Grounds",
    city: "Lucknow",
    location: "Janeshwar Mishra Grounds, Lucknow",
    budget: 260000,
    ticketPrice: 199,
    guestCount: 600,
    totalSeats: 600,
    availableSeats: 540,
    status: "upcoming",
  },
  {
    title: "Charity Winter Wellness Marathon",
    category: "Other Events",
    description:
      "Community charity run featuring 5K and 10K categories, yoga warm-up session, health check booths, medals, and healthy breakfast.",
    bannerImage:
      "https://images.unsplash.com/photo-1513593771513-7b58b6c4af38?w=800&q=80",
    eventDate: new Date("2027-12-05T06:00:00"),
    eventTime: "06:00",
    venue: "Sukhna Lake Promenade",
    city: "Chandigarh",
    location: "Sukhna Lake Promenade, Chandigarh",
    budget: 220000,
    ticketPrice: 249,
    guestCount: 400,
    totalSeats: 400,
    availableSeats: 360,
    status: "cancelled",
  },
];

// =========================
// IDEMPOTENT SEED FUNCTION (NO DELETION, NO DUPLICATES)
// =========================

async function seed() {
  try {
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
      family: 4,
    });

    console.log("Connected to MongoDB:", MONGO_URI);

    // 1. UPSERT DEMO USERS (preserves existing accounts)
    const usersToEnsure = [
      {
        name: "AI Events Organizer",
        email: "organizer@aievents.com",
        passwordPlain: "Organizer@123",
        phone: "9876543210",
        location: "New Delhi, India",
        bio: "Official organizer managing weddings, corporate events, concerts and festivals across India.",
        role: "organizer",
      },
      {
        name: "Admin User",
        email: "admin@aievents.com",
        passwordPlain: "Admin@123",
        phone: "9876543211",
        location: "Bengaluru, India",
        bio: "Platform administrator for AI Events Organiser.",
        role: "admin",
      },
      {
        name: "Demo Attendee",
        email: "user@aievents.com",
        passwordPlain: "User@123",
        phone: "9876543212",
        location: "Mumbai, India",
        bio: "Event enthusiast and regular attendee.",
        role: "user",
      },
    ];

    let organizerUser = null;
    let usersInserted = 0;

    for (const u of usersToEnsure) {
      let existing = await User.findOne({ email: u.email });
      if (!existing) {
        const hashedPassword = await bcrypt.hash(u.passwordPlain, 10);
        existing = await User.create({
          name: u.name,
          email: u.email,
          password: hashedPassword,
          phone: u.phone,
          location: u.location,
          bio: u.bio,
          role: u.role,
        });
        usersInserted += 1;
      }
      if (u.email === "organizer@aievents.com") {
        organizerUser = existing;
      }
    }

    // 2. UPSERT 22 EVENTS BY TITLE (safe to re-run, zero duplicates, preserves existing data)
    let createdCount = 0;
    let updatedCount = 0;

    for (const eventData of events) {
      const existingEvent = await Event.findOne({ title: eventData.title });
      if (existingEvent) {
        await Event.updateOne(
          { _id: existingEvent._id },
          {
            $set: {
              ...eventData,
              organizer: existingEvent.organizer || organizerUser._id,
            },
          }
        );
        updatedCount += 1;
      } else {
        await Event.create({
          ...eventData,
          organizer: organizerUser._id,
        });
        createdCount += 1;
      }
    }

    const totalEvents = await Event.countDocuments();
    const totalUsers = await User.countDocuments();

    console.log("\n=== IDEMPOTENT SEED SUMMARY ===");
    console.log(`New users created   : ${usersInserted} (Total users: ${totalUsers})`);
    console.log(`New events created  : ${createdCount}`);
    console.log(`Existing updated    : ${updatedCount}`);
    console.log(`Total events in DB  : ${totalEvents}`);
    console.log("\nDemo Logins:");
    console.log("  Admin     : admin@aievents.com     / Admin@123");
    console.log("  Organizer : organizer@aievents.com / Organizer@123");
    console.log("  User      : user@aievents.com      / User@123");
  } catch (error) {
    console.error("Seed Error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("\nMongoDB disconnected");
  }
}

seed();
