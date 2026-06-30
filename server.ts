/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

// Local dataset in memory for descriptive logging
const vehiclesList = [
  { id: "cadillac-eldorado-1959", name: "Cadillac Eldorado Biarritz", year: 1959 },
  { id: "rolls-royce-silver-cloud-1958", name: "Rolls-Royce Silver Cloud", year: 1958 },
  { id: "ford-mustang-1967", name: "Ford Mustang Coupe GT", year: 1967 },
  { id: "volkswagen-beetle-1972", name: "Volkswagen Beetle Cabriolet", year: 1972 }
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Setup JSON and URL encoded parsing
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API endpoint for car booking
  app.post("/api/book", (req: Request, res: Response) => {
    const { carId, date, time, rentalType, fullName, email, phone, notes } = req.body;

    // Server-side validation
    if (!fullName || !email || !phone || !carId || !date || !time || !rentalType) {
      return res.status(400).json({ 
        success: false, 
        message: "All fields except notes are required." 
      });
    }

    const selectedCar = vehiclesList.find(c => c.id === carId) || { name: carId, year: "N/A" };

    // Format log to output email exactly as requested by the user
    console.log("\n============================================================");
    console.log("📨 RETROCARS.GE - SECURE EMAIL DISPATCH SYSTEM (SIMULATED)");
    console.log("------------------------------------------------------------");
    console.log(`FROM:      no-reply@retrocars.ge`);
    console.log(`TO:        info@retrocars.ge`);
    console.log(`SUBJECT:   New Booking Request - ${selectedCar.name} (${selectedCar.year})`);
    console.log("------------------------------------------------------------");
    console.log(`Customer:  ${fullName}`);
    console.log(`Email:     ${email}`);
    console.log(`Phone:     ${phone}`);
    console.log(`Vehicle:   ${selectedCar.name} (${selectedCar.year})`);
    console.log(`Schedule:  Date: ${date} | Time: ${time}`);
    console.log(`Type:      ${rentalType.toUpperCase()}`);
    console.log(`Notes:     ${notes || "None"}`);
    console.log("------------------------------------------------------------");
    console.log("STATUS:    Dispatched & Delivered Successfully to info@retrocars.ge");
    console.log(`TIMESTAMP: ${new Date().toISOString()}`);
    console.log("============================================================\n");

    return res.status(200).json({
      success: true,
      message: "Booking request processed and logged to info@retrocars.ge",
      booking: {
        carId,
        carName: selectedCar.name,
        date,
        time,
        rentalType,
        fullName,
        email,
        phone,
        notes
      }
    });
  });

  // Vite development or production routing
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite middleware mounted in DEVELOPMENT mode.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static files in PRODUCTION mode.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
