import mongoose from "mongoose";

const ruleSchema = new mongoose.Schema(
  {
    ruleName: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    steps: [
      {
        type: {
          type: String,
          enum: ["intent", "action"],
          required: true,
        },
        value: {
          type: String,
          required: true,
          trim: true,
        },
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
    },
  },
  { timestamps: true }
);

const Rule = mongoose.model("Rule", ruleSchema);

export default Rule;
