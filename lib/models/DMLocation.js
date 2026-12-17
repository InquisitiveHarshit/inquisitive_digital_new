import mongoose from "mongoose";

/**
 * A page in the Digital Marketing location tree:
 *   /digital-marketing/<country>                 (level: country)
 *   /digital-marketing/<country>/<state>         (level: state)
 *   /digital-marketing/<country>/<state>/<city>  (level: city)
 *
 * Content is blog-shaped (intro, sections with subsections, FAQs, hero, SEO) so it is
 * authored exactly like a blog post. A location may link to / import from a Blog.
 */
const imageShape = { url: { type: String }, alt: { type: String } };

const subsectionShape = {
  subheading: { type: String, trim: true },
  text: { type: String },
  listItems: [{ type: String }],
  image: imageShape,
};

const dmLocationSchema = new mongoose.Schema(
  {
    level: { type: String, enum: ["country", "state", "city"], required: true },
    name: { type: String, required: [true, "Location name is required"], trim: true },
    slug: { type: String, required: true, trim: true, lowercase: true },
    // e.g. "" for a country, "india" for a state, "india/uttar-pradesh" for a city
    parentPath: { type: String, default: "", trim: true, lowercase: true },
    // full URL path under /digital-marketing, e.g. "india/uttar-pradesh/noida"
    path: { type: String, unique: true, trim: true, lowercase: true },

    // Blog-shaped content
    title: { type: String, trim: true }, // H1
    intro: { type: String, trim: true },
    excerpt: { type: String, trim: true },
    sections: [
      {
        heading: { type: String, trim: true },
        subheading: { type: String, trim: true },
        text: { type: String },
        listItems: [{ type: String }],
        image: imageShape,
        subsections: [subsectionShape],
      },
    ],
    faqs: [
      {
        question: { type: String, trim: true },
        answer: { type: String, trim: true },
        tag: { type: String, trim: true, default: "FAQ" },
      },
    ],
    heroImage: { url: { type: String }, alt: { type: String }, filename: { type: String } },
    author: { type: String, trim: true, default: "Inquisitive Digital" },

    // Optional relationship to a blog post
    linkedBlogSlug: { type: String, trim: true, lowercase: true, default: "" },

    // SEO
    seoTitle: { type: String, trim: true },
    seoDescription: { type: String, trim: true },
    script: { type: String, trim: true, default: "" },

    isActive: { type: Boolean, default: true },
    priority: { type: Number, default: 0 },
  },
  { timestamps: true }
);

dmLocationSchema.pre("validate", function () {
  if (this.slug) this.path = this.parentPath ? `${this.parentPath}/${this.slug}` : this.slug;
});

dmLocationSchema.index({ level: 1, parentPath: 1, isActive: 1, priority: -1 });

const DMLocation = mongoose.models.DMLocation || mongoose.model("DMLocation", dmLocationSchema);
export default DMLocation;
