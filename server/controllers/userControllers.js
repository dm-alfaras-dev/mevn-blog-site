const User = require("../models/User");
const bcrypt = require("bcrypt");
const auth = require("../auth");
const { errorHandler } = auth;

// Validate input fields and register a new user with a hashed password
module.exports.registerUser = (req, res) => {
  if (!req.body.email.includes("@")) {
    return res.status(400).send({ error: "Email invalid" });
  } else if (req.body.mobileNo.length !== 11) {
    return res.status(400).send({ error: "Mobile number invalid" });
  } else if (req.body.password.length < 8) {
    return res.status(400).send({ error: "Password must be at least 8 characters" });
  } else {
    let newUser = new User({
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      email: req.body.email,
      mobileNo: req.body.mobileNo,
      password: bcrypt.hashSync(req.body.password, 10),
    });

    return newUser
      .save()
      .then(() => res.status(201).send({ message: "Registered Successfully" }))
      .catch((error) => errorHandler(error, req, res));
  }
};

// Authenticate user credentials and return a signed JWT access token
module.exports.loginUser = (req, res) => {
  if (!req.body.email.includes("@")) {
    return res.status(400).send({ error: "Invalid Email" });
  }

  return User.findOne({ email: req.body.email })
    .then((result) => {
      if (result == null) {
        return res.status(404).send({ error: "No Email Found" });
      } else {
        const isPasswordCorrect = bcrypt.compareSync(req.body.password, result.password);

        if (isPasswordCorrect) {
          return res.status(200).send({ message: "Login successful", access: auth.createAccessToken(result) });
        } else {
          return res.status(401).send({ error: "Email and password do not match" });
        }
      }
    })
    .catch((error) => errorHandler(error, req, res));
};

// Retrieve the authenticated user's profile without exposing the password hash
module.exports.getProfile = (req, res) => {
  return User.findById(req.user.id)
    .select("-password")
    .then((user) => {
      if (!user) {
        return res.status(404).send({ error: "User not found" });
      }
      return res.status(200).send({ details: user });
    })
    .catch((error) => errorHandler(error, req, res));
};

// Update the authenticated user's password after checking length and uniqueness
module.exports.updatePassword = (req, res) => {
  if (!req.body.newPassword || req.body.newPassword.length < 8) {
    return res.status(400).send({ error: "Password must be at least 8 characters long" });
  }

  return User.findById(req.user.id)
    .then((user) => {
      if (!user) {
        return res.status(404).send({ error: "User not found" });
      }

      const isSamePassword = bcrypt.compareSync(req.body.newPassword, user.password);
      if (isSamePassword) {
        return res.status(400).send({ error: "New password must be different from the old password" });
      }

      user.password = bcrypt.hashSync(req.body.newPassword, 10);
      return user.save().then(() => {
        return res.status(200).send({ message: "Password reset successfully" });
      });
    })
    .catch((error) => errorHandler(error, req, res));
};
