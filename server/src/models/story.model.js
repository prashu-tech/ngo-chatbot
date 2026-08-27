import mongoose from "mongoose";

const storyStepSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: {
        values: ["intent", "action"],
        message: "Step type must be either intent or action",
      },
      required: [true, "Step type is required"],
    },
    value: {
      type: String,
      required: [true, "Step value is required"],
      trim: true,
    },
  },
  { _id: true }
);

const storySchema = new mongoose.Schema(
  {
    storyName: {
      type: String,
      required: [true, "Story name is required"],
      trim: true,
    },
    storyNameNormalized: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    steps: {
      type: [storyStepSchema],
      validate: {
        validator: function (value) {
          return Array.isArray(value) && value.length > 0;
        },
        message: "At least one story step is required",
      },
    },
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

storySchema.pre("validate", function (next) {
  if (this.storyName) {
    this.storyName = this.storyName.trim();
    this.storyNameNormalized = this.storyName.toLowerCase();
  }
  next();
});

const Story = mongoose.model("Story", storySchema);

export default Story;