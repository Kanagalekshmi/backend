const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/users", require("./Routers/UserRoutes"));
app.use("/api/auth", require("./Routers/UserRoutes"));
app.use("/api/contact", require("./Routers/ContactRoutes"));
app.use("/api/applications", require("./Routers/ApplicationRoutes"));

const PORT = process.env.PORT || process.env.port || 5000;

(async () => {
  // Prefer remote Atlas URI if provided, otherwise use local URI when available
  const connectionEnv = process.env.MONGO_URI ? 'MONGO_URI' : (process.env.MONGO_URI_LOCAL ? 'MONGO_URI_LOCAL' : null);
  const connectionUri = process.env.MONGO_URI || process.env.MONGO_URI_LOCAL;
  const maskUri = (u) => {
    try {
      return u.replace(/:\/\/.*@/, '://<credentials>@');
    } catch (e) {
      return u;
    }
  };

  try {
    if (!connectionUri) throw new Error('No MONGO_URI or MONGO_URI_LOCAL set in environment');

    console.log(`Connecting to MongoDB using ${connectionEnv}: ${maskUri(connectionUri)}`);
    await mongoose.connect(connectionUri);

    console.log('MongoDB Connected');

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message || err);

    // If we failed to connect using Atlas and a local URI is available, try it.
    if (process.env.MONGO_URI && process.env.MONGO_URI_LOCAL && connectionUri === process.env.MONGO_URI) {
      const local = process.env.MONGO_URI_LOCAL;
      try {
        console.log(`Attempting fallback MongoDB connection using MONGO_URI_LOCAL: ${maskUri(local)}`);
        await mongoose.connect(local);
        console.log('MongoDB Connected (fallback)');

        app.listen(PORT, () => {
          console.log(`Server running on port ${PORT}`);
        });
        return;
      } catch (err2) {
        console.error('Fallback connection failed:', err2.message || err2);
      }
    }

    process.exit(1);
  }
})();
