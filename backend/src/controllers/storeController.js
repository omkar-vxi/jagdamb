import Store from '../models/Store.js';

const getDefaults = () => ({
  name: process.env.STORE_NAME || 'श्री गणेश किराणा & जनरल स्टोअर',
  owner: process.env.STORE_OWNER || 'राजेश पाटील',
  address: process.env.STORE_ADDRESS || 'मुख्य बाजार रोड, गावठाण',
  phone: process.env.STORE_PHONE || '+919876543210',
  whatsapp: process.env.STORE_WHATSAPP || '919876543210',
  email: process.env.STORE_EMAIL || 'contact@kirana-store.com',
  timings: process.env.STORE_TIMINGS || 'सकाळी 7:00 - रात्री 9:00 (दररोज)',
  about: process.env.STORE_ABOUT || '',
  aboutMr: process.env.STORE_ABOUT_MR || '',
  tagline: 'Fresh groceries delivered to your doorstep',
  taglineMr: 'ताज्या किराणा सामानाची घरपोच सेवा',
  mapUrl: 'https://maps.google.com/maps?q=Sangli,Maharashtra,India&z=13&output=embed',
  freeDeliveryMin: 500,
});

export const getStoreInfo = async (req, res) => {
  let store = await Store.findOne();
  if (!store) {
    store = await Store.create(getDefaults());
  }
  res.json(store);
};

export const updateStoreInfo = async (req, res) => {
  let store = await Store.findOne();
  if (!store) {
    store = await Store.create(getDefaults());
  }

  const fields = [
    'name', 'nameMr', 'owner', 'ownerMr', 'address', 'addressMr',
    'phone', 'whatsapp', 'email', 'timings', 'timingsMr',
    'about', 'aboutMr', 'tagline', 'taglineMr', 'mapUrl', 'freeDeliveryMin',
  ];

  fields.forEach((field) => {
    if (req.body[field] !== undefined) store[field] = req.body[field];
  });

  const updated = await store.save();
  res.json(updated);
};
