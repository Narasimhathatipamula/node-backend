


const User = require("../modals/modal");

const getDetails = async (req, res) => {
  try {
    const data = await User.find({});
    res.status(200).send({
      success: true,
      message: "Data of users",
      data
    });
  } catch (err) {
    res.status(500).send({
      success: false,
      message: "Internal server error",
      err
    });
  }
};

const postDetails = async (req, res) => {
  try {
    const { ownerId, airtableBaseId, airtableTableId, questions } = req.body;

    if (!ownerId || !airtableBaseId || !airtableTableId || !questions) {
      return res.status(400).send({
        success: false,
        message: "Each field is mandatory"
      });
    }

    await new User({
      ownerId,
      airtableBaseId,
      airtableTableId,
      questions
    }).save();

    res.status(201).send({
      success: true,
      message: "Data added successfully!"
    });
  } catch (err) {
    res.status(500).send({
      success: false,
      message: "Internal server error",
      err
    });
  }
};

const putDetails = async (req, res) => {
  try {
    const User_id = req.params.id;

    await User.updateOne({ _id: User_id }, { $set: req.body });

    res.status(200).send({
      success: true,
      message: "User was updated!"
    });
  } catch (err) {
    res.status(500).send({
      success: false,
      message: "Internal server error",
      err
    });
  }
};

const deleteDetails = async (req, res) => {
  try {
    const User_id = req.params.id;

    await User.deleteOne({ _id: User_id });

    res.status(200).send({
      success: true,
      message: "User was deleted!"
    });
  } catch (err) {
    res.status(500).send({
      success: false,
      message: "Internal server error",
      err
    });
  }
};

module.exports = { getDetails, postDetails, putDetails, deleteDetails };
