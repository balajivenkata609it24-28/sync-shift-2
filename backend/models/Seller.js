import mongoose from 'mongoose';

const SellerSchema = new mongoose.Schema({
    uid: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    phone: {
        type: String
    },
    idProofUrl: {
        type: String
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    role: {
        type: String,
        default: 'seller'
    },
    profileImage: {
        type: String
    }
}, {
    timestamps: true
});

const Seller = mongoose.model('Seller', SellerSchema);
export default Seller;
