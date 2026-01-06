const mongoose = require('mongoose');

const observationSchema = new mongoose.Schema({
  user: {
    username: { type: String, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, required: true }
  },
  bird: {
    name: { type: String, required: true },
    species: { type: String, required: true },
    scientificName: { type: String, required: true },
    description: String,
    rarity: {
      type: String,
      enum: ['common', 'rare', 'unusual'],
      required: true
    },
  },
  location: {
    postcode: { type: String, required: true },
    city: { type: String, required: true },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    }
  },
  timestamp: { type: Date, required: true },
  image: String,
});

const Observation = mongoose.model('Observation', observationSchema);

module.exports = Observation;
