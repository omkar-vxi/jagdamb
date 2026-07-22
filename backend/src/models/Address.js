import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    alternatePhone: { type: String, default: '' },
    address: { type: String, required: true },
    village: { type: String, default: '' },
    landmark: { type: String, default: '' },
    pincode: { type: String, required: true },
    isDefault: { type: Boolean, default: false },
    label: { type: String, enum: ['home', 'work', 'other'], default: 'home' },
  },
  { timestamps: true }
);

const Address = mongoose.model('Address', addressSchema);
export default Address;
