const express = require("express");
const fs = require("fs");
const app = express();
const PORT = 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

app.post("/user", (req, res) => {
  const { username, email, age } = req.body;

  fs.readFile("users.json", "utf-8", (err, data) => {
    if (err) {
      res.status(500).send({
        message: "Error reading users.json",
      });
      return;
    }

    const users = JSON.parse(data);
    const isEmailExist = users.some((user) => user.email === email);

    if (isEmailExist) {
      res.status(400).send({
        message: "Email already exists",
      });
      return;
    }

    const id = Date.now().toString();

    users.push({ id, username, email, age });

    fs.writeFile("users.json", JSON.stringify(users), (err) => {
      if (err) {
        res.status(500).send({
          message: "Error writing to users.json",
        });
        return;
      }
      res.status(201).send({
        message: "User added successfully",
      });
    });
  });
});

app.patch("/user/:id", (req, res) => {
  const { id } = req.params;
  const { username, email, age } = req.body;

  fs.readFile("users.json", "utf-8", (err, data) => {
    if (err) {
      res.status(500).send({
        message: "Error reading users.json",
      });
      return;
    }

    const users = JSON.parse(data);

    const isEmailExist = users.some(
      (user) => user.email === email && user.id != id,
    );
    const userId = users.findIndex((user) => user.id === id);

    if (isEmailExist) {
      res.status(400).send({
        message: "Email already exists",
      });
      return;
    }
    if (userId === -1) {
      return res.status(404).send({
        message: "User not found",
      });
    }

    users[userId] = {
      ...users[userId],
      ...req.body,
      id: users[userId].id,
    };

    fs.writeFile("users.json", JSON.stringify(users, null, 2), (err) => {
      if (err) {
        return res.status(500).send("Error updating user");
      }

      res.status(200).json({
        message: "User updated successfully",
        user: users[userId],
      });
    });
  });
});

app.delete("/user/:id", (req, res) => {
  const id = Number(req.params.id);

  fs.readFile("users.json", "utf-8", (err, data) => {
    if (err) {
      return res.status(500).send({
        message: "Error reading users.json",
      });
    }

    const users = JSON.parse(data);

    const userId = users.findIndex((user) => user.id == id);

    if (userId === -1) {
      return res.status(404).send({
        message: "User not found",
      });
    }

    users.splice(userId, 1);

    fs.writeFile("users.json", JSON.stringify(users, null, 2), (err) => {
      if (err) {
        return res.status(500).send({
          message: "Error deleting user",
        });
      }

      return res.status(200).json({
        message: "User deleted successfully",
      });
    });
  });
});

app.get("/user/getByName", (req, res) => {
  const { username } = req.query;

  fs.readFile("users.json", "utf-8", (err, data) => {
    if (err) {
      return res.status(500).send({
        message: "Error reading users.json",
      });
    }

    const users = JSON.parse(data);
    const foundUsers = users.filter((user) => user.username.includes(username));

    return res.status(200).json({
      users: foundUsers,
    });
  });
});

app.get("/users", (req, res) => {
  fs.readFile("users.json", "utf-8", (err, data) => {
    if (err) {
      return res.status(500).send({
        message: "Error reading users.json",
      });
    }

    const users = JSON.parse(data);
    return res.status(200).json({
      users: users,
    });
  });
});

app.get("/user/filter", (req, res) => {
  const minAge = Number(req.query.minAge);

  fs.readFile("users.json", "utf-8", (err, data) => {
    if (err) {
      return res.status(500).send({
        message: "Error reading users.json",
      });
    }

    const users = JSON.parse(data);
    const filteredUsers = users.filter((user) => user.age >= minAge);

    return res.status(200).json({
      users: filteredUsers,
    });
  });
});

app.get("/user/:id", (req, res) => {
  const id = req.params.id;

  fs.readFile("users.json", "utf-8", (err, data) => {
    if (err) {
      return res.status(500).send({
        message: "Error reading users.json",
      });
    }

    const users = JSON.parse(data);
    const user = users.find((user) => user.id === id);

    if (!user) {
      return res.status(404).send({
        message: "User not found",
      });
    }

    return res.status(200).json({
      user: user,
    });
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
