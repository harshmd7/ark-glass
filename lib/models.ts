import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const categorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  },
  { timestamps: true }
);

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 0, validate: Number.isInteger },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    images: [{ type: String, required: true }],
    featured: { type: Boolean, default: false },
    visible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const adminSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

export type Category = InferSchemaType<typeof categorySchema>;
export type Product = InferSchemaType<typeof productSchema>;

export const CategoryModel =
  mongoose.models.Category || mongoose.model("Category", categorySchema);
export const ProductModel: Model<Product> =
  (mongoose.models.Product as Model<Product> | undefined) ||
  mongoose.model<Product>("Product", productSchema);
export const AdminModel =
  mongoose.models.Admin || mongoose.model("Admin", adminSchema);
