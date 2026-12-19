// Indian GSTIN State Code Directory Mapping (first 2 digits)
const GST_STATE_CODES = {
    "01": "Jammu & Kashmir", "02": "Himachal Pradesh", "03": "Punjab", "04": "Chandigarh",
    "05": "Uttarakhand", "06": "Haryana", "07": "Delhi", "08": "Rajasthan", "09": "Uttar Pradesh",
    "10": "Bihar", "11": "Sikkim", "12": "Arunachal Pradesh", "13": "Nagaland", "14": "Manipur",
    "15": "Mizoram", "16": "Tripura", "17": "Meghalaya", "18": "Assam", "19": "West Bengal",
    "20": "Jharkhand", "21": "Odisha", "22": "Chhattisgarh", "23": "Madhya Pradesh",
    "24": "Gujarat", "25": "Daman & Diu", "26": "Dadra & Nagar Haveli", "27": "Maharashtra",
    "28": "Andhra Pradesh (Old)", "29": "Karnataka", "30": "Goa", "31": "Lakshadweep",
    "32": "Kerala", "33": "Tamil Nadu", "34": "Puducherry", "35": "Andaman & Nicobar Islands",
    "36": "Telangana", "37": "Andhra Pradesh (New)", "38": "Ladakh"
};

/**
 * Simulates looking up a GSTIN against the official government portal.
 * Returns state name and metadata matching the GSTIN.
 */
export const verifyGSTIN = async (gstin) => {
    if (!gstin) return { verified: false, message: 'GSTIN is required.' };
    
    const formatted = gstin.trim().toUpperCase();
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    
    if (!gstRegex.test(formatted)) {
        return { verified: false, message: 'Invalid GSTIN format structure.' };
    }
    
    const stateCode = formatted.substring(0, 2);
    const stateName = GST_STATE_CODES[stateCode];
    
    if (!stateName) {
        return { verified: false, message: `Invalid GSTIN. State code '${stateCode}' does not exist.` };
    }
    
    // Decode PAN component for detail display
    const pan = formatted.substring(2, 12);
    
    return {
        verified: true,
        gstin: formatted,
        state: stateName,
        pan: pan,
        entityType: formatted[12] === '1' ? 'Proprietorship / Individual' : 'Partnership / Corporate Entity',
        message: 'GSTIN successfully verified with the central registry.'
    };
};

/**
 * Simulates Twilio SMS Gateway dispatch by printing structured logs in console
 */
export const sendSMSOTP = async (phone, otp) => {
    const cleanedPhone = phone.replace(/\D/g, '');
    
    console.log(`
=========================================
[TWILIO SMS GATEWAY DISPATCH LOG]
-----------------------------------------
Message SID: SM${Math.floor(10000000 + Math.random() * 90000000)}
Account SID: AC${Math.floor(10000000 + Math.random() * 90000000)}
Timestamp:   ${new Date().toISOString()}
From:        +18884918239 (Agri-Bid Gateway)
To:          +91 ${cleanedPhone}
Status:      Delivered (Sandbox Mode)
-----------------------------------------
Message Body:
"Your Agri-Bid security authorization code is: ${otp}. 
Valid for 10 minutes. Do not share this code."
=========================================
`);
    return { success: true, gateway: 'twilio', messageId: `SM${otp}` };
};

/**
 * Simulates SendGrid Email Gateway dispatch by printing structured logs in console
 */
export const sendEmailOTP = async (email, otp) => {
    console.log(`
=========================================
[SENDGRID EMAIL GATEWAY DISPATCH LOG]
-----------------------------------------
Message ID:  msg_${Math.floor(10000000 + Math.random() * 90000000)}@sendgrid.net
Timestamp:   ${new Date().toISOString()}
From:        verification@agri-bid-direct.org (Agri-Bid Admin)
To:          ${email}
Subject:     Verify Your Agri-Bid Credentials
Status:      Sent & Accepted by Receiver Server
-----------------------------------------
HTML Template Render:
Dear Member,
Welcome to the Agri-Bid-Direct platform. Your identity 
verification OTP security key is:

      >>>  [  ${otp}  ]  <<<

If you did not initiate this registration, please secure your credentials.
=========================================
`);
    return { success: true, gateway: 'sendgrid', messageId: `msg_${otp}` };
};
