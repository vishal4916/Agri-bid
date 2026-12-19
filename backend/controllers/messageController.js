import pool from '../config/db.js';

// Auto responses from seeded farmers/buyers to make the app feel alive and interactive
const MOCK_REPLIES = [
    "Hello! Yes, this batch is completely organic and was harvested just last week. Feel free to place a bid!",
    "Hi there! The crop is stored in a clean, dry warehouse. We can coordinate delivery through platform-approved logistics once the auction ends.",
    "Greetings. We strictly maintain Grade A quality. The website verifiers have inspected the moisture content and certified it. You can review their notes!",
    "Thanks for reaching out! We are willing to deliver across states if the bid exceeds the reserve price.",
    "Hello. Yes, the quantity listed (in Quintals) is exact and ready for immediate loading upon payment clearance."
];

export const sendMessage = async (req, res) => {
    const { receiverId, cropId, message } = req.body;
    const senderId = req.user.id;

    if (!receiverId || !message || !message.trim()) {
        return res.status(400).json({ message: 'Receiver ID and message content are required.' });
    }

    try {
        // Insert message
        const [result] = await pool.query(
            'INSERT INTO Messages (sender_id, receiver_id, crop_id, message) VALUES (?, ?, ?, ?)',
            [senderId, receiverId, cropId || null, message.trim()]
        );

        const newMessage = {
            id: result.insertId,
            sender_id: senderId,
            receiver_id: parseInt(receiverId),
            crop_id: cropId || null,
            message: message.trim(),
            created_at: new Date()
        };

        // If the receiver is a mock seeded user (ID >= 10, or ID === 2), simulate a live response!
        // Seeded accounts in seed.js: Buyer ID = 2, Farmers IDs = 10 to 20
        const parsedReceiverId = parseInt(receiverId);
        if (parsedReceiverId === 2 || (parsedReceiverId >= 10 && parsedReceiverId <= 25)) {
            // Auto reply after 1.5 seconds
            setTimeout(async () => {
                try {
                    const randomReply = MOCK_REPLIES[Math.floor(Math.random() * MOCK_REPLIES.length)];
                    await pool.query(
                        'INSERT INTO Messages (sender_id, receiver_id, crop_id, message) VALUES (?, ?, ?, ?)',
                        [parsedReceiverId, senderId, cropId || null, `[Auto-Reply] ${randomReply}`]
                    );
                } catch (err) {
                    console.error("Auto reply simulation error:", err);
                }
            }, 1500);
        }

        res.status(201).json(newMessage);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

export const getMessages = async (req, res) => {
    const userId = req.user.id;
    const partnerId = req.query.partnerId;

    if (!partnerId) {
        return res.status(400).json({ message: 'Partner ID is required.' });
    }

    try {
        const query = `
            SELECT Messages.*, Sender.name AS sender_name, Receiver.name AS receiver_name
            FROM Messages
            JOIN Users AS Sender ON Messages.sender_id = Sender.id
            JOIN Users AS Receiver ON Messages.receiver_id = Receiver.id
            WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
            ORDER BY Messages.created_at ASC
        `;
        const [messages] = await pool.query(query, [userId, partnerId, partnerId, userId]);
        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

export const getChatPartners = async (req, res) => {
    const userId = req.user.id;

    try {
        // Fetch all distinct users the current user has exchanged messages with
        const query = `
            SELECT DISTINCT 
                Partner.id AS id,
                Partner.name AS name,
                Partner.role AS role,
                Partner.phone AS phone,
                Partner.location AS location
            FROM Messages
            JOIN Users AS Partner ON Partner.id = IF(Messages.sender_id = ?, Messages.receiver_id, Messages.sender_id)
            WHERE Messages.sender_id = ? OR Messages.receiver_id = ?
        `;
        const [partners] = await pool.query(query, [userId, userId, userId]);
        res.json(partners);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};
