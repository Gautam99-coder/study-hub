require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// Routes
// app.use('/api/users', require('./routes/users'));
// app.use('/api/groups', require('./routes/groups'));
// app.use('/api/resources', require('./routes/resources'));

app.get('/', (req, res) => {
  res.send('Study Hub API is running');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
