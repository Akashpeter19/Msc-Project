const mongoose = require('mongoose');

const WatcherSchema = new mongoose.Schema({
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    username: { type: String, unique: true, required: true },
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    profilePicture: { type: String },
    phoneNumber: { type: String },
    bio: { type: String },
    experienceLevel: { type: String },
    specialInterests: [{ type: String }],
    favoriteBirdSpecies: [{ type: String }],
    age: { type: Number },
    fieldNotes: { type: String },
    role: { type: String, default: 'user' },
});

module.exports = mongoose.model('Watcher', WatcherSchema);
