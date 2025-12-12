const express = require("express");
const router = express.Router();
const axios = require("axios");
const User = require("../models/User");

router.get("/airtable/callback", async (req, res) => {
  const code = req.query.code;
  try {
    // Exchange code for token
    const tokenResp = await axios.post("https://airtable.com/oauth2/token", {
      grant_type: "authorization_code",
      code,
      client_id: process.env.AIRTABLE_CLIENT_ID,
      client_secret: process.env.AIRTABLE_CLIENT_SECRET,
      redirect_uri: process.env.AIRTABLE_REDIRECT_URI
    });

    const { access_token, refresh_token } = tokenResp.data;

    // Fetch user profile
    const profileResp = await axios.get("https://api.airtable.com/v0/meta/me", {
      headers: { Authorization: `Bearer ${access_token}` }
    });

    const profile = profileResp.data;

    // Save to MongoDB
    let user = await User.findOne({ airtableUserId: profile.id });
    if (!user) user = new User({ airtableUserId: profile.id });
    user.name = profile.name;
    user.email = profile.email;
    user.accessToken = access_token;
    user.refreshToken = refresh_token;
    user.loginAt = new Date();
    await user.save();

    res.send("Logged in successfully!");
  } catch (err) {
    console.error(err.response?.data || err);
    res.status(500).send("OAuth failed");
  }
});

module.exports = router;
