const mongoose = require('mongoose');

const birdSchema = new mongoose.Schema({
  bird: {
    name: String,
    species: String,
    scientificName: String,
    description: String,
    rarity: String,
  },
  location: {
    city: String,
    postcode: String,
    coordinates: {
      lat: Number,
      lng: Number,
    },
  },
  image: String,
  username: { type: String, required: true },
  timestamp: {
    type: Date,
    default: Date.now
  },
  username: {
    type: String,
    required: true
  }
});

const Bird = mongoose.model('Bird', birdSchema);
module.exports = Bird;
