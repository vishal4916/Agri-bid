import pool from './config/db.js';
import bcrypt from 'bcrypt';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const initialCrops = [
  { name: "Wheat (Sharbati)", farmer: "Ramesh Patel", email: "ramesh@test.com", location: "Gujarat", qty: "500 Qt", base: 2200, currentBid: 2450 },
  { name: "Basmati Rice", farmer: "Gurpreet Singh", email: "gurpreet@test.com", location: "Punjab", qty: "300 Qt", base: 3500, currentBid: 3800 },
  { name: "Fresh Tomatoes", farmer: "Anita Devi", email: "anita@test.com", location: "Maharashtra", qty: "200 Qt", base: 1800, currentBid: 2100 },
  { name: "Potatoes", farmer: "Suresh Kumar", email: "suresh@test.com", location: "UP", qty: "400 Qt", base: 1200, currentBid: 1350 },
  { name: "Onions", farmer: "Manoj Jadhav", email: "manoj@test.com", location: "Nashik", qty: "350 Qt", base: 1500, currentBid: 1700 },
  { name: "Sugarcane", farmer: "Vikram Reddy", email: "vikram@test.com", location: "Karnataka", qty: "1000 Qt", base: 350, currentBid: 400 },
  { name: "Cotton", farmer: "Bhagwati Lal", email: "bhagwati@test.com", location: "Rajasthan", qty: "200 Qt", base: 6500, currentBid: 6800 },
  { name: "Soybean", farmer: "Dinesh Yadav", email: "dinesh@test.com", location: "MP", qty: "250 Qt", base: 4200, currentBid: 4500 },
  { name: "Cereals Mix", farmer: "Pradeep Sharma", email: "pradeep@test.com", location: "Haryana", qty: "600 Qt", base: 1800, currentBid: 2050 },
  { name: "Wheat Grains", farmer: "Kamlesh Verma", email: "kamlesh@test.com", location: "Punjab", qty: "800 Qt", base: 2500, currentBid: 2750 },
  { name: "Basmati Special", farmer: "Harjit Kaur", email: "harjit@test.com", location: "Amritsar", qty: "150 Qt", base: 4800, currentBid: 5100 },
];

async function seed() {
    try {
        console.log("Starting database rebuild and seed...");
        
        // 1. Drop existing tables to enforce schema update
        await pool.query("SET FOREIGN_KEY_CHECKS = 0");
        await pool.query("DROP TABLE IF EXISTS Reviews");
        await pool.query("DROP TABLE IF EXISTS Bids");
        await pool.query("DROP TABLE IF EXISTS Crops");
        await pool.query("DROP TABLE IF EXISTS Users");
        await pool.query("SET FOREIGN_KEY_CHECKS = 1");
        
        console.log("Existing tables dropped.");

        // 2. Read and execute database_schema.sql
        const schemaPath = path.join(__dirname, 'database_schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');
        
        // Split SQL statements by semicolon (ignoring semicolons inside parentheses or quotes is handled by basic split in standard SQL structures)
        const statements = schemaSql
            .split(';')
            .map(st => st.trim())
            .filter(st => st.length > 0);

        for (const statement of statements) {
            await pool.query(statement);
        }
        
        console.log("Database schema successfully applied.");

        const defaultPasswordHash = await bcrypt.hash("Password@123", 10);

        // 3. Create a test Buyer
        await pool.query(
            "INSERT INTO Users (id, name, email, role, phone, gst_number, location, password) VALUES (2, 'Priya Foods', 'buyer1@test.com', 'buyer', '9876543299', '27AAAAA1111A1Z1', 'Maharashtra', ?)",
            [defaultPasswordHash]
        );

        // 4. Seed all farmers and crops
        for (let i = 0; i < initialCrops.length; i++) {
            const crop = initialCrops[i];
            const farmerId = i + 10; 
            const phone = `98765432${String(i).padStart(2, '0')}`;
            
            // Insert Farmer
            await pool.query(
                "INSERT INTO Users (id, name, email, role, phone, location, password) VALUES (?, ?, ?, 'farmer', ?, ?, ?)",
                [farmerId, crop.farmer, crop.email, phone, crop.location, defaultPasswordHash]
            );
            
            // Insert Crop
            const status = crop.currentBid > crop.base ? 'active' : 'ended';
            await pool.query(
                "INSERT INTO Crops (farmer_id, name, description, qty, base_price, current_bid, status) VALUES (?, ?, 'Premium Quality', ?, ?, ?, ?)",
                [farmerId, crop.name, crop.qty, crop.base, crop.currentBid, status]
            );
        }
        
        console.log("Seed complete! Database tables rebuilt and filled with secure mock data.");
    } catch (err) {
        console.error("Seed error:", err);
    } finally {
        process.exit();
    }
}

seed();
