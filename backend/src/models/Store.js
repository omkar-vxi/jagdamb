import mongoose from 'mongoose';

const storeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, default: 'श्री गणेश किराणा & जनरल स्टोअर' },
    nameMr: { type: String, default: '' },
    owner: { type: String, default: 'राजेश पाटील' },
    ownerMr: { type: String, default: '' },
    address: { type: String, default: '' },
    addressMr: { type: String, default: '' },
    phone: { type: String, default: '+919876543210' },
    whatsapp: { type: String, default: '919876543210' },
    email: { type: String, default: 'contact@kirana-store.com' },
    timings: { type: String, default: 'सकाळी 7:00 - रात्री 9:00 (दररोज)' },
    timingsMr: { type: String, default: '' },
    about: { type: String, default: '' },
    aboutMr: { type: String, default: '' },
    tagline: { type: String, default: 'Fresh groceries delivered to your doorstep' },
    taglineMr: { type: String, default: 'ताज्या किराणा सामानाची घरपोच सेवा' },
    mapUrl: { type: String, default: 'https://maps.google.com/maps?q=Sangli,Maharashtra,India&z=13&output=embed' },
    freeDeliveryMin: { type: Number, default: 500 },
  },
  { timestamps: true }
);

const Store = mongoose.model('Store', storeSchema);
export default Store;
