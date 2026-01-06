const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const WatcherModel = require('./models/Watcher');
const Bird = require('./models/Bird');
const Observation = require('./models/Observation');
const Post = require('./models/Post');
const { Client } = require('@googlemaps/google-maps-services-js');
const client = new Client({});
const session = require('express-session');
const bcrypt = require('bcryptjs');
const MongoStore = require('connect-mongo');

const app = express();
const port = 3004;

app.use(express.json());
app.use(cors({
  origin: 'http://localhost:5173', // Adjust according to your front-end URL
  credentials: true,
}));

// Session setup
app.use(session({
  secret: 'locklock',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: 'mongodb://127.0.0.1:27017/watcher',
    collectionName: 'sessions',
  }),
  cookie: {
    secure: false, // Set to true if using HTTPS in production
    httpOnly: true,
    maxAge: 3600000, // 1 hour
    sameSite: 'lax',
  },
}));

mongoose.connect("mongodb://127.0.0.1:27017/watcher")
  .then(() => console.log('MongoDB connected...'))
  .catch(err => console.error(err));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

function isSuperAdmin(req, res, next) {
  if (req.session.user && req.session.user.role === 'superadmin') {
    next();
  } else {
    res.status(403).json({ message: "Access denied: Superadmin role required" });
  }
}

app.get('/api/session-check', (req, res) => {
  if (req.session.user) {
    res.json({ user: req.session.user });
  } else {
    res.status(401).json({ error: 'Not authenticated' });
  }
});

app.post("/login", async (req, res) => {
  const { identifier, password } = req.body;
  const query = identifier.includes('@') ? { email: identifier } : { username: identifier };
  try {
    const watcher = await WatcherModel.findOne(query);
    if (watcher && await bcrypt.compare(password, watcher.password)) {
      req.session.user = {
        userId: watcher._id,
        username: watcher.username,
        role: watcher.role
      };
      res.json({
        success: true,
        user: {
          username: watcher.username,
          firstName: watcher.firstName,
          lastName: watcher.lastName,
          role: watcher.role
        }
      });
    } else {
      res.status(401).json({ error: 'Authentication failed' });
    }
  } catch (err) {
    console.error('Error during authentication', err);
    res.status(500).json({ error: 'Server error during authentication' });
  }
});

app.get('/api/watchers', async (req, res) => {
  try {
    const watchers = await WatcherModel.find({});
    res.json(watchers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.put('/api/watchers/:id/role', async (req, res) => {
  try {
    const updatedWatcher = await WatcherModel.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true });
    res.json(updatedWatcher);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.delete('/api/watchers/:id', async (req, res) => {
  try {
    await WatcherModel.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});



// New route for handling bird watch form submissions
app.post('/api/bird-watch', upload.single('image'), async (req, res) => {
  // console.log('Request body:', req.body);
  const username = req.body.username || req.session.username;
  // console.log('Session data on form submission:', req.session);   // Log session data
  // console.log('Parsed Username:', username);  // Log the username that you're trying to use
  const { birdName, species, scientificTerm, birdInfo, location, rarity, postcode } = req.body;

  if (!username) {
    console.error('Username not found in session.');
    return res.status(400).json({ error: 'User not logged in or username not found in session.' });
  }

  const image = req.file ? req.file.filename : null;

  try {
    const coordinates = await geocodePostcode(postcode);
    const newBird = new Bird({
      bird: {
        name: birdName,
        species: species,
        scientificName: scientificTerm,
        description: birdInfo,
        rarity: rarity,
      },
      location: {
        city: req.body.city,
        postcode: postcode,
        coordinates: coordinates,
      },
      image: image,
      username: username,
    });

    const savedBird = await newBird.save();
    console.log('Bird saved:', savedBird);
    res.status(201).json(savedBird);
  } catch (err) {
    console.error('Error saving bird:', err);
    res.status(500).json({ error: 'Error saving bird' });
  }
});

app.get('/api/test-session', (req, res) => {
  res.json({ session: req.session });
});

// Register route
app.post('/register', async (req, res) => {
  const { firstName, lastName, username, email, password } = req.body;
  try {
    // Check if username or email already exists
    const existingWatcher = await WatcherModel.findOne({ $or: [{ email }, { username }] });
    if (existingWatcher) {
      return res.status(400).json({ error: "Email or Username already exists" });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create a new watcher
    const newWatcher = new WatcherModel({
      firstName,
      lastName,
      username,
      email,
      password: hashedPassword
    });

    // Save the watcher to the database
    await newWatcher.save();

    // Respond with a success message
    res.status(201).json({ message: "Registration successful", user: newWatcher });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: "Registration failed", details: err.message });
  }
});


// API to fetch all birds
app.get('/api/birds', async (req, res) => {
  try {
    const birds = await Bird.find({});

    // Transform data to match the mockup format
    const transformedBirds = birds.map(bird => ({
      _id: bird._id.toString(), // Convert ObjectId to String
      bird: {
        name: bird.bird.name,
        species: bird.bird.species,
        scientificName: bird.bird.scientificName,
        description: bird.bird.description,
        rarity: bird.bird.rarity,
      },
      location: {
        city: bird.location.city,
        postcode: bird.location.postcode,
        coordinates: {
          lat: bird.location.coordinates.lat,
          lng: bird.location.coordinates.lng,
        }
      },
      image: bird.image,
      username: bird.username,
      timestamp: bird.timestamp.toISOString(), // Format timestamp to ISO string
      __v: bird.__v
    }));

    res.status(200).json(transformedBirds);
  } catch (err) {
    console.error('Error fetching birds:', err);
    res.status(500).json({ error: 'Error fetching birds' });
  }
});


// Geolocation handler
async function geocodePostcode(postcode) {
  const response = await client.geocode({
    params: {
      address: postcode,
      key: 'AIzaSyCRje-M-cyT9QCyqeYuZ2YcaAYo6d_xsxg',
    },
    timeout: 1000, // milliseconds
  });
  return response.data.results[0].geometry.location; // returns { lat, lng }
}

// API to explore birds based on search criteria
app.get('/api/explore', async (req, res) => {
  const { bird, location } = req.query;
  try {
    const query = {};
    if (bird) {
      query['bird.name'] = { $regex: bird, $options: 'i' }; // Case insensitive search for bird name
    }
    if (location) {
      query['location.postcode'] = { $regex: location, $options: 'i' }; // Case insensitive search for location
    }
    const birds = await Bird.find(query);
    res.status(200).json(birds);
  } catch (err) {
    console.error('Error fetching birds:', err);
    res.status(500).json({ error: 'Server error while fetching birds' });
  }
});

// API endpoint to fetch all observations
app.get('/api/observations', async (req, res) => {
  try {
    // Simulated data
    const observations = [
      { species: 'Cardinal', timestamp: new Date(), location: 'Park', count: 3 },
      { species: 'Blue Jay', timestamp: new Date(), location: 'Forest', count: 5 },
      { species: 'Eagle', timestamp: new Date(), location: 'Mountain', count: 2 }
    ];

    res.json(observations);  // This ensures the client always receives an array
  } catch (err) {
    console.error('Failed to fetch observations:', err);
    res.status(500).json({ message: "Error fetching observations", error: err });
  }
});

// Routes to handle news posts
app.get('/api/post', async (req, res) => {
  try {
    const posts = await Post.find();
    res.status(200).send(posts);
  } catch (error) {
    res.status(500).send(error);
  }
});

app.post('/api/post', async (req, res) => {
  console.log(req.body);
  const { title, source, description, imageUrl, author, date, username } = req.body;
  const newPost = new Post({
    title,
    source,
    description,
    imageUrl,
    author,
    date: date || new Date(),
    username
  });
  try {
    const savedPost = await newPost.save();
    res.status(201).json(savedPost);
  } catch (error) {
    console.error('Failed to save post:', error);
    res.status(500).json({ message: "Error saving post", error });
  }
});

// Authentication middleware
function authenticate(req, res, next) {
  if (req.session && req.session.userId) {
    next();
  } else {
    res.status(401).json({ message: "Unauthorized" });
  }
}

// Profile page
app.put('/updateProfile', upload.single('profilePicture'), async (req, res) => {
  try {
    const {
      username,
      phoneNumber,
      bio,
      experienceLevel,
      specialInterests,
      favoriteBirdSpecies,
      age,
      fieldNotes,
    } = req.body;

    const profilePicture = req.file ? req.file.filename : undefined;

    let updateData = {
      phoneNumber,
      bio,
      experienceLevel,
      specialInterests: specialInterests ? specialInterests.split(',').map(item => item.trim()) : [],
      favoriteBirdSpecies: favoriteBirdSpecies ? favoriteBirdSpecies.split(',').map(item => item.trim()) : [],
      age,
      fieldNotes,
    };

    if (profilePicture) {
      updateData.profilePicture = profilePicture;
    }

    const updatedWatcher = await WatcherModel.findOneAndUpdate(
      { username },
      updateData,
      { new: true }
    );

    res.status(200).json({ message: 'Profile updated successfully', user: updatedWatcher });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Profile update failed', details: err });
  }
});

app.get('/api/watchers/:username', async (req, res) => {
  const username = req.params.username;
  try {
    const user = await WatcherModel.findOne({ username });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});


// Dashboard function
app.get('/api/observations/aggregate', async (req, res) => {
  const { username } = req.query; // Get the username from query params

  try {
    const userStats = await Bird.aggregate([
      { $match: { username: username } }, // Match only the logged-in user's data
      {
        $group: {
          _id: {
            username: "$username",
            rarity: "$bird.rarity"
          },
          total: { $sum: 1 },
          sightings: {
            $push: {
              timestamp: "$timestamp",
              location: "$location.postcode",
              city: "$location.city",
              rarity: "$bird.rarity"
            }
          }
        }
      },
      {
        $sort: { "_id.username": 1, "_id.rarity": 1 }
      }
    ]);

    // Also fetch data for all other users for global comparison
    const globalStats = await Bird.aggregate([
      { $match: { username: { $ne: username } } },
      {
        $group: {
          _id: {
            rarity: "$bird.rarity"
          },
          total: { $sum: 1 }
        }
      },
      {
        $sort: { "_id.rarity": 1 }
      }
    ]);

    res.json([...userStats, ...globalStats]);
  } catch (err) {
    console.error('Failed to fetch aggregated observations:', err);
    res.status(500).json({ message: "Error fetching aggregated observations", error: err });
  }
});





// Secure route example
app.get('/api/secure-data', authenticate, (req, res) => {
  res.json({ data: 'Sensitive data' });
});

// Logout function
app.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      return res.status(500).json({ message: "Logout failed" });
    }
    res.clearCookie('connect.sid');
    res.status(200).json({ message: "Logged out" });
  });
});

// Start the server
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});