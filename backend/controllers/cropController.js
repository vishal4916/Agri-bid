import pool from '../config/db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper: Secure Crop Image Validation
const isValidCropImage = (imageUrl) => {
    if (!imageUrl) return true; // Image is optional
    if (typeof imageUrl !== 'string') return false;
    
    // Support safe HTTP/HTTPS image urls
    const httpRegex = /^https?:\/\/[^\s$.?#].[^\s]*$/i;
    
    if (imageUrl.startsWith('data:')) {
        const commaIdx = imageUrl.indexOf(',');
        if (commaIdx === -1) return false;
        
        const header = imageUrl.substring(0, commaIdx + 1);
        // Restrict strictly to jpeg, png, webp formats
        const isHeaderValid = /^data:image\/(jpeg|png|webp);base64,$/.test(header);
        
        const dataContent = imageUrl.substring(commaIdx + 1);
        // Simple base64 content validation: shouldn't contain spaces and must be valid length
        const isValidBase64Content = /^[A-Za-z0-9+/=]+$/.test(dataContent.trim());
        
        return isHeaderValid && isValidBase64Content && dataContent.length > 0;
    }
    
    return httpRegex.test(imageUrl);
};

export const getAllCrops = async (req, res) => {
    try {
        const query = `
            SELECT Crops.*, Users.name AS farmer, Users.location 
            FROM Crops
            JOIN Users ON Crops.farmer_id = Users.id
            ORDER BY Crops.created_at DESC
        `;
        const [crops] = await pool.query(query);
        res.json(crops);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

export const createCrop = async (req, res) => {
    // SECURITY FIX: Extract userId and role from verified JWT req.user instead of insecure body parameters
    const { id: userId, role } = req.user;
    const { name, description, qty, base_price, image_url, ends_at } = req.body;
    
    if (!name || !qty || base_price === undefined) {
        return res.status(400).json({ message: 'Crop name, quantity, and base price are required.' });
    }

    // Role Enforcement (Double check)
    if (role !== 'farmer') {
        return res.status(403).json({ message: 'Access Denied. Only farmers can list crops.' });
    }

    // SECURITY FIX: Validate crop image types and formats
    if (!isValidCropImage(image_url)) {
        return res.status(400).json({ 
            message: 'Invalid image format. Only JPEG, PNG, and WEBP image uploads or secure image URLs are allowed.' 
        });
    }

    try {
        let savedImagePath = image_url || null;

        // Decode Base64 image and save to disk locally
        if (image_url && image_url.startsWith('data:')) {
            const commaIdx = image_url.indexOf(',');
            if (commaIdx !== -1) {
                const header = image_url.substring(0, commaIdx + 1);
                const dataContent = image_url.substring(commaIdx + 1);
                
                // Determine file extension
                let extension = 'png';
                if (header.includes('jpeg') || header.includes('jpg')) {
                    extension = 'jpg';
                } else if (header.includes('webp')) {
                    extension = 'webp';
                }
                
                const filename = `crop_${Date.now()}_${Math.floor(Math.random() * 1000)}.${extension}`;
                // Save inside backend/uploads directory
                const targetPath = path.join(__dirname, '..', 'uploads', filename);
                
                fs.writeFileSync(targetPath, Buffer.from(dataContent, 'base64'));
                savedImagePath = `/uploads/${filename}`;
            }
        }

        const [result] = await pool.query(
            'INSERT INTO Crops (farmer_id, name, description, qty, base_price, current_bid, image_url, ends_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [userId, name, description || '', qty, base_price, base_price, savedImagePath, ends_at || null]
        );
        res.status(201).json({ message: 'Crop created successfully', id: result.insertId, image_url: savedImagePath });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

export const placeBid = async (req, res) => {
    // SECURITY FIX: Extract userId and role from verified JWT req.user instead of insecure body parameters
    const { id: userId, role } = req.user;
    const { amount } = req.body;
    const cropId = req.params.id;

    if (!amount || isNaN(amount)) {
        return res.status(400).json({ message: 'A valid bid amount is required.' });
    }

    // Role Enforcement (Double check)
    if (role !== 'buyer') {
        return res.status(403).json({ message: 'Access Denied. Only buyers can place bids.' });
    }

    try {
        // Validate crop and bid amount
        const [crops] = await pool.query('SELECT * FROM Crops WHERE id = ?', [cropId]);
        if (crops.length === 0) return res.status(404).json({ message: 'Crop not found' });
        
        const crop = crops[0];
        
        // Prevent farmers from bidding on their own crops
        if (crop.farmer_id === userId) {
            return res.status(400).json({ message: 'Farmers cannot bid on their own crop listings.' });
        }

        if (crop.status === 'ended') return res.status(400).json({ message: 'Auction has ended' });
        if (amount <= crop.current_bid) return res.status(400).json({ message: 'Bid must be higher than current bid' });

        // Insert Bid
        await pool.query('INSERT INTO Bids (crop_id, buyer_id, amount) VALUES (?, ?, ?)', [cropId, userId, amount]);
        
        // Update Crop
        await pool.query('UPDATE Crops SET current_bid = ? WHERE id = ?', [amount, cropId]);

        // Get total bid count
        const [bidCountResult] = await pool.query('SELECT COUNT(*) AS count FROM Bids WHERE crop_id = ?', [cropId]);
        const bidsCount = bidCountResult[0].count;

        // Broadcast to connected sockets in real-time
        const io = req.app.get('socketio');
        if (io) {
            io.emit('crop:bid_update', {
                id: parseInt(cropId),
                current_bid: parseFloat(amount),
                bids: bidsCount
            });
        }

        res.json({ message: 'Bid placed successfully!' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// Crop Quality Verification
export const verifyCropQuality = async (req, res) => {
    const cropId = req.params.id;
    const { quality_status, verifier_notes } = req.body;

    if (!quality_status || !['unverified', 'pending', 'verified'].includes(quality_status)) {
        return res.status(400).json({ message: 'A valid quality status (unverified, pending, verified) is required.' });
    }

    try {
        await pool.query(
            'UPDATE Crops SET quality_status = ?, verifier_notes = ?, verified_at = CURRENT_TIMESTAMP WHERE id = ?',
            [quality_status, verifier_notes || null, cropId]
        );
        res.json({ message: 'Crop quality status updated successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};
