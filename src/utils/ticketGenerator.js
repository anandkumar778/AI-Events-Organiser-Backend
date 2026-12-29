import PDFDocument from "pdfkit";

export const generateTicketPdfBuffer = async (booking, ticket) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: "A5", layout: "landscape" });
    const buffers = [];

    doc.on("data", (chunk) => buffers.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(buffers)));
    doc.on("error", reject);

    doc
      .rect(20, 20, doc.page.width - 40, doc.page.height - 40)
      .fillAndStroke("#eff6ff", "#2563eb")
      .fillColor("#0f172a");

    doc.fontSize(24).text("AI Events Organiser", { align: "center" });
    doc.moveDown(1);
    doc.fontSize(18).fillColor("#1d4ed8").text("Event Ticket", { align: "center" });
    doc.moveDown(1);

    doc.fontSize(12).fillColor("#0f172a");
    doc.text(`Ticket Number: ${ticket.ticketNumber}`);
    doc.text(`Booking Reference: ${booking._id}`);
    doc.text(`Event: ${booking.event?.title || "Unknown"}`);
    doc.text(`Quantity: ${booking.quantity}`);
    doc.text(`Total Amount: ₹${booking.totalAmount}`);
    doc.text(`Status: ${booking.bookingStatus.toUpperCase()}`);
    doc.text(`Issued To: ${booking.user?.name || "Guest"}`);
    doc.text(`Issued On: ${new Date(ticket.issuedAt).toLocaleString()}`);

    doc.moveDown(1);
    doc.fontSize(10).fillColor("#334155").text(
      "This ticket is valid only after successful payment. Please present this ticket at the venue entry.",
      { align: "left" }
    );

    doc.end();
  });
};
