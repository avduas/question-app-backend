const express = require('express');
const router = express.Router();
const { postQuestion, getQnA, getAllOwnerQuestions, postNameGroup, getGroups, deleteGroup } = require('../middlewares/q&a_middleware');
const { auth } = require('../middlewares/auth');

router.use(auth);

router.post('/postnewgroup', postNameGroup);
router.get('/getgroups', getGroups);
router.delete('/deletegroup/:group_id', deleteGroup)
router.post('/:group_id/postnewquestion', postQuestion);
router.get('/getquestion', getQnA);
router.get('/:group_id/getallquestions', getAllOwnerQuestions);

module.exports = router;