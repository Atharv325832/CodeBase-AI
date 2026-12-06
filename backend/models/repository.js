const mongoose =require( "mongoose");

const repositorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },

        owner: {
            type: String,
            required: true,
        },

        fullName: {
            type: String,
            required: true,
        },

        description: {
            type: String,
            default: "",
        },

        githubUrl: {
            type: String,
            required: true,
        },

        language: {
            type: String,
            default: "Unknown",
        },

        stars: {
            type: Number,
            default: 0,
        },

        defaultBranch: {
            type: String,
            default: "main",
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "auth",
            required: true,
        },

        status: {
            type: String,
            enum: ["Not indexed", "Processing", "Indexed"],
            default: "Not indexed",
        },
    },
    { timestamps: true }
);

// A user cannot connect the same repository twice.
repositorySchema.index(
    { user: 1, fullName: 1 },
    { unique: true }
);

const Repository = mongoose.model("Repository", repositorySchema);

module.exports = Repository;
