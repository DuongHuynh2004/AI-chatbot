require("dotenv").config();

const express = require("express");
const cors = require("cors");
const recipes = require("./recipes.json");

const app = express();
app.use(cors());
app.use(express.json());

/* =========================
   🔧 CHUẨN HÓA NGUYÊN LIỆU
========================= */
function normalizeIngredient(i) {
  const map = {
    "heo": "thịt heo",
    "ba rọi": "thịt heo",
    "lợn": "thịt heo",
    "bò": "thịt bò",
    "cà": "cà chua",
  };

  for (let key in map) {
    if (i.includes(key)) return map[key];
  }
  return i;
}

/* =========================
   🧠 "AI" HIỂU NGÔN NGỮ (rule-based NLP)
========================= */
function parseIngredients(message) {
  return message
    .toLowerCase()
    .replace(/tao có|tôi có|cho tôi|gợi ý|món|đi/g, "")
    .split(",")
    .map(i => normalizeIngredient(i.trim()))
    .filter(Boolean);
}

/* =========================
   🤖 AI CHẤM ĐIỂM (rule-based)
========================= */
function scoreDish(recipe, userIngredients) {
  let score = 0;

  // match nguyên liệu chính
  for (let i of recipe.required) {
    if (userIngredients.includes(i)) score += 3;
  }

  // match nguyên liệu phụ
  for (let i of recipe.optional) {
    if (userIngredients.includes(i)) score += 1;
  }

  return score;
}

/* =========================
   🍳 GỢI Ý MÓN
========================= */
function suggestDishes(userIngredients) {
  return recipes
    .map(r => ({
      name: r.name,
      score: scoreDish(r, userIngredients)
    }))
    .filter(r => r.score > 0) // phải có liên quan
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);
}

/* =========================
   🚀 API
========================= */
app.post("/chat", (req, res) => {
  try {
    const message = req.body.message;

    const userIngredients = parseIngredients(message);
    console.log("👉 Ingredients:", userIngredients);

    const result = suggestDishes(userIngredients);

    if (result.length === 0) {
      return res.json({
        reply: "Chưa đủ nguyên liệu để gợi ý 😢"
      });
    }

    const dishes = result.map(r => r.name);

    res.json({
      reply: `Bạn có thể nấu: ${dishes.join(", ")}`
    });

  } catch (err) {
    console.error(err);
    res.json({ reply: "Có lỗi xảy ra 😢" });
  }
});

/* =========================
   ROOT
========================= */
app.get("/", (req, res) => {
  res.send("AI chatbot đang chạy 🚀");
});

/* =========================
   START
========================= */
app.listen(3000, "0.0.0.0", () => {
  console.log("🔥 SERVER AI (RULE-BASED) CHẠY OK");
});