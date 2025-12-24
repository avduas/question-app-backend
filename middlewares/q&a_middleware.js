const db = require('../config/db');

async function postNameGroup(req, res) {
  try {
    const owner_id = req.user.owner_id;
    const { group_name } = req.body;

    if (!group_name || typeof group_name !== 'string') {
      return res.status(400).json({ error: "Group name is invalid" });
    }

    const groupNameResult = await db.one(
      `
      INSERT INTO pool.groups (owner_id, group_name)
      VALUES ($1, $2)
      RETURNING group_id
      `,
      [owner_id, group_name]
    );

    res.status(201).json({
      message: 'Group name saved',
      group_id: groupNameResult.group_id
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function getGroups(req, res) {
  try {
    const owner_id = req.user.owner_id;

    const groups = await db.any(
      `
      SELECT group_id, group_name
      FROM pool.groups
      WHERE owner_id = $1
      ORDER BY group_id DESC
      `,
      [owner_id]
    );

    res.json(groups);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function deleteGroup(req, res) {
  const owner_id = req.user.owner_id;
  const group_id = Number(req.params.group_id);

  if (!group_id) {
    return res.status(400).json({ message: "Invalid group_id" });
  }

  try {
    const result = await db.tx(async (t) => {

      // 1️⃣ answers
      await t.none(
        `
        DELETE FROM pool.answers a
        USING pool.questions q
        WHERE a.question_id = q.id
        AND q.owner_id = $1
        AND q.group_id = $2;
        `,
        [owner_id, group_id]
      );

      // 2️⃣ questions
      const deletedQuestions = await t.result(
        `
        DELETE FROM pool.questions
        WHERE owner_id = $1 AND group_id = $2
        `,
        [owner_id, group_id]
      );

      // 3️⃣ groups
      const deletedGroup = await t.oneOrNone(
        `
        DELETE FROM pool.groups
        WHERE owner_id = $1 AND group_id = $2
        RETURNING *
        `,
        [owner_id, group_id]
      );

      if (!deletedGroup) {
        throw new Error("NOT_FOUND");
      }

      return {
        deletedGroup,
        questionsCount: deletedQuestions.rowCount,
      };
    });

    res.json({
      message: "Group and related data deleted",
      group: result.deletedGroup,
      deletedQuestions: result.questionsCount,
    });

  } catch (err) {
    if (err.message === "NOT_FOUND") {
      return res.status(404).json({
        message: "Group not found or access denied",
      });
    }

    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
}


async function postQuestion(req, res) {
  try {
    const owner_id = req.user.owner_id;
    const group_id = Number(req.params.group_id);

    const { question, answers = [], typeQuestion } = req.body;

    if (!question || typeof question !== "string") {
      return res.status(400).json({ error: "Question is invalid" });
    }

    if (!typeQuestion || typeof typeQuestion !== "string") {
      return res.status(400).json({ error: "typeQuestion is required" });
    }

    if (
      typeQuestion !== "text" &&
      (!Array.isArray(answers) || answers.length < 2)
    ) {
      return res.status(400).json({
        error: "At least 2 answers required"
      });
    }

    const questionResult = await db.one(
      `
      INSERT INTO pool.questions (owner_id, group_id, question_text, type_question)
      VALUES ($1, $2, $3, $4)
      RETURNING id
      `,
      [owner_id, group_id, question.trim(), typeQuestion]
    );

    const question_id = questionResult.id;

    const insertAnswerQuery = `
      INSERT INTO pool.answers (owner_id, group_id, question_id, answer_text)
      VALUES ($1, $2, $3, $4)
    `;

    for (const answer of answers) {
      if (typeof answer !== 'string' || !answer.trim()) continue;

      await db.none(insertAnswerQuery, [
        owner_id,
        group_id,
        question_id,
        answer.trim()
      ]);
    }

    return res.status(201).json({
      message: "Question created",
      question_id
    });

  } catch (err) {
    console.error("postQuestion error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function getQnA(req, res) {
  try {
    const { question_id } = req.query;

    if (!question_id) {
      return res.status(400).json({ error: "question_id is required" });
    }

    const query = `
      SELECT
        q.id,
        q.question_text,
        q.type_question,
        a.answer_text
      FROM pool.questions q
      LEFT JOIN pool.answers a ON q.id = a.question_id
      WHERE q.id = $1
    `;

    const result = await db.any(query, [question_id]);

    if (result.length === 0) {
      return res.status(404).json({ error: "Question not found" });
    }

    const question = {
      id: result[0].id,
      question_text: result[0].question_text,
      type_question: result[0].type_question,
      answers: result
        .map(r => r.answer_text)
        .filter(Boolean),
    };

    res.json(question);
  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}


async function getAllOwnerQuestions(req, res) {
  try {
    const owner_id = req.user.owner_id;
    const { group_id } = req.params;

    const query = `
      SELECT id, question_text
      FROM pool.questions
      WHERE owner_id = $1 AND group_id = $2
    `;

    const result = await db.any(query, [owner_id, group_id]);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

module.exports = { postNameGroup, getGroups, postQuestion, getQnA, getAllOwnerQuestions, deleteGroup };
