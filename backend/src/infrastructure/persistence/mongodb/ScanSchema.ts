import mongoose, { Schema, Document, Types } from "mongoose";

export interface IScanDocument extends Document {
  _id: Types.ObjectId;
  urls: string[];
  status: string;
  results: IScanResultDocument[];
  error?: string;
  jobId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IScanResultDocument {
  url: string;
  status: string;
  violations: IAccessibilityViolationDocument[];
  passes: number;
  timestamp: Date;
  error?: string;
}

export interface IAccessibilityViolationDocument {
  id: string;
  impact: "minor" | "moderate" | "serious" | "critical";
  description: string;
  help: string;
  helpUrl: string;
  nodes: Array<{
    html: string;
    target: any[];
  }>;
}

const AccessibilityViolationSchema =
  new Schema<IAccessibilityViolationDocument>({
    id: { type: String, required: true },
    impact: {
      type: String,
      enum: ["minor", "moderate", "serious", "critical"],
      required: true,
    },
    description: { type: String, required: true },
    help: { type: String, required: true },
    helpUrl: { type: String, required: true },
    nodes: [
      {
        html: { type: String, required: true },
        target: [{ type: Schema.Types.Mixed }],
      },
    ],
  });

const ScanResultSchema = new Schema<IScanResultDocument>({
  url: { type: String, required: true },
  status: {
    type: String,
    enum: ["pending", "running", "completed", "failed"],
    default: "pending",
    required: true,
  },
  violations: [AccessibilityViolationSchema],
  passes: { type: Number, required: true },
  timestamp: { type: Date, required: true },
  error: { type: String },
});

const ScanSchema = new Schema<IScanDocument>(
  {
    urls: [{ type: String, required: true }],
    status: {
      type: String,
      enum: ["pending", "running", "completed", "failed"],
      default: "pending",
      required: true,
    },
    results: [ScanResultSchema],
    error: { type: String },
    jobId: { type: String },
  },
  {
    timestamps: true,
  }
);

export const ScanModel = mongoose.model<IScanDocument>("Scan", ScanSchema);
