import pool from '../config/db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

// Helper: Normalize phone number to 10 digits
const normalizePhone = (phone) => {
    if (!phone) return '';
    let cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 12 && cleaned.startsWith('91')) {
        cleaned = cleaned.substring(2);
    }
    if (cleaned.length === 11 && cleaned.startsWith('0')) {
        cleaned = cleaned.substring(1);
    }
    return cleaned;
};

// Helper: Validate Indian phone number format (6-9 followed by 9 digits)
const isValidPhone = (phone) => {
    const re = /^[6-9]\d{9}$/;
    return re.test(phone);
};

// Helper: Validate email format
const isValidEmail = (email) => {
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(String(email).toLowerCase());
};

// Helper: Validate Indian GSTIN (15-digit alphanumeric)
const isValidGSTIN = (gstin) => {
    const re = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return re.test(String(gstin).toUpperCase());
};

// Helper: Validate password strength (min 8 chars, 1 upper, 1 lower, 1 digit, 1 special char)
const isStrongPassword = (password) => {
    const re = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
    return re.test(password);
};

export const registerUser = async (req, res) => {
    const { name, email, phone, location, role, password, gst_number } = req.body;
    
    // 1. Basic Presence Validation
    if (!name || !email || !phone || !role || !password) {
        return res.status(400).json({ message: 'All fields (name, email, phone, role, password) are required.' });
    }

    if (role !== 'farmer' && role !== 'buyer') {
        return res.status(400).json({ message: 'Invalid role. Must be farmer or buyer.' });
    }

    // 2. Format Validations
    if (!isValidEmail(email)) {
        return res.status(400).json({ message: 'Invalid email address format.' });
    }

    const cleanedPhone = normalizePhone(phone);
    if (!isValidPhone(cleanedPhone)) {
        return res.status(400).json({ message: 'Invalid phone number. Must be a valid 10-digit Indian number.' });
    }

    if (role === 'buyer') {
        if (!gst_number) {
            return res.status(400).json({ message: 'GST Identification Number (GSTIN) is required for buyers.' });
        }
        if (!isValidGSTIN(gst_number)) {
            return res.status(400).json({ message: 'Invalid GSTIN format. Must be a valid 15-digit Indian GST number.' });
        }
    }

    if (!isStrongPassword(password)) {
        return res.status(400).json({ 
            message: 'Password is too weak. It must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, one digit, and one special character.' 
        });
    }

    try {
        // 3. Uniqueness Checks (Email & Phone)
        const [emailExists] = await pool.query('SELECT * FROM Users WHERE email = ?', [email]);
        if (emailExists.length > 0) {
            return res.status(400).json({ message: 'User with this email already exists.' });
        }

        const [phoneExists] = await pool.query('SELECT * FROM Users WHERE phone = ?', [cleanedPhone]);
        if (phoneExists.length > 0) {
            return res.status(400).json({ message: 'User with this phone number already exists.' });
        }

        if (role === 'buyer' && gst_number) {
            const [gstExists] = await pool.query('SELECT * FROM Users WHERE gst_number = ?', [gst_number]);
            if (gstExists.length > 0) {
                return res.status(400).json({ message: 'Business with this GSTIN is already registered.' });
            }
        }

        // 4. Secure Password Hashing
        const passwordHash = await bcrypt.hash(password, 12);
        
        // 5. Database insertion
        const [result] = await pool.query(
            'INSERT INTO Users (name, email, role, phone, gst_number, location, password) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, email, role, cleanedPhone, role === 'buyer' ? gst_number.toUpperCase() : null, location || null, passwordHash]
        );
        
        res.status(201).json({
            id: result.insertId,
            name,
            email,
            role,
            phone: cleanedPhone,
            gst_number: role === 'buyer' ? gst_number.toUpperCase() : null,
            location
        });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

export const loginUser = async (req, res) => {
    const { contact, password } = req.body;

    if (!contact || !password) {
        return res.status(400).json({ message: 'Contact number and password are required.' });
    }

    const cleanedContact = normalizePhone(contact);

    try {
        const [users] = await pool.query('SELECT * FROM Users WHERE phone = ?', [cleanedContact]);
        
        if (users.length === 0) {
            return res.status(404).json({ message: 'No account found with this contact number. Please register.' });
        }

        const user = users[0];

        // Strict Password Verification (No Null Bypass)
        if (!user.password) {
            return res.status(401).json({ message: 'Account configuration error. Please contact support.' });
        }

        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ message: 'Invalid contact number or password.' });
        }

        // Generate Secure JWT (24-hour expiration)
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET || 'agri_bid_dummy_secret',
            { expiresIn: '24h' }
        );

        res.status(200).json({
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone,
                contact: user.phone,
                location: user.location,
                gst_number: user.gst_number,
                type: user.role
            },
            token
        });

    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};
