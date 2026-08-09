import express from 'express';
import Seller from '../models/Seller.js';

const router = express.Router();

// GET seller profile by firebase uid
router.get('/:uid', async (req, res) => {
    try {
        const seller = await Seller.findOne({ uid: req.params.uid });
        if (!seller) {
            return res.status(404).json({ message: 'Seller profile not found' });
        }
        const obj = seller.toObject();
        obj.id = obj._id.toString();
        res.json(obj);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST create/upsert seller profile
router.post('/', async (req, res) => {
    try {
        const { uid, name, email, phone, idProofUrl, isVerified, role, profileImage } = req.body;
        
        // Find existing seller or create new one
        let seller = await Seller.findOne({ uid });
        if (seller) {
            seller.name = name || seller.name;
            seller.email = email || seller.email;
            seller.phone = phone || seller.phone;
            seller.idProofUrl = idProofUrl || seller.idProofUrl;
            seller.profileImage = profileImage || seller.profileImage;
            if (isVerified !== undefined) seller.isVerified = isVerified;
        } else {
            seller = new Seller({
                uid,
                name,
                email,
                phone,
                idProofUrl,
                isVerified: isVerified || false,
                role: role || 'seller',
                profileImage
            });
        }

        const savedSeller = await seller.save();
        const obj = savedSeller.toObject();
        obj.id = obj._id.toString();
        res.status(201).json(obj);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// PUT update seller profile by uid
router.put('/:uid', async (req, res) => {
    try {
        const updatedSeller = await Seller.findOneAndUpdate(
            { uid: req.params.uid },
            req.body,
            { new: true, runValidators: true }
        );
        if (!updatedSeller) {
            return res.status(404).json({ message: 'Seller profile not found' });
        }
        const obj = updatedSeller.toObject();
        obj.id = obj._id.toString();
        res.json(obj);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

export default router;
