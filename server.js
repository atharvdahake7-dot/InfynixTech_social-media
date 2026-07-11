const express = require("express");
const mongoose = require("mongoose");
const User = require("./models/User");
const bcrypt = require("bcrypt");
const session = require("express-session");
const Post = require("./models/Post");
const Comment = require("./models/Comment");
const app = express();

mongoose.connect(
"mongodb+srv://atharvadk:1234atharv@socialmedia.rgiusel.mongodb.net/?appName=socialmedia"
)
.then(()=>console.log("MongoDB Connected"))
.catch(err=>console.log(err));

app.use(express.urlencoded({extended:true}));
app.use(express.static("public"));
app.set("view engine","ejs");


app.use(session({
    secret: "socialmedia",
    resave: false,
    saveUninitialized: false
}));

// app.get("/home", async (req, res) => {

//     const posts = await Post.find()
//         .populate("author");

//     res.render("home", { posts });

// });


app.get("/home", async (req, res) => {

    if(!req.session.userId){
        return res.redirect("/login");
    }

    const posts = await Post.find()
        .populate("author");

    res.render("home", { posts });

});


app.get("/create-post",(req,res)=>{
    res.render("create-post");
});


// console.log(req.session);

app.post("/create-post", async(req,res)=>{

    console.log("Session:", req.session);

    const userId = req.session.userId;

    console.log("User ID:", userId);

    const post = new Post({
        content:req.body.content,
        author:userId
    });

    await post.save();

    res.redirect("/home");
});


app.get("/register",(req,res)=>{
    res.render("register");
});

app.post("/register", async(req,res)=>{

    const {username,email,password} = req.body;

    const hashedPassword = await bcrypt.hash(password,10);

    const user = new User({
        username,
        email,
        password:hashedPassword
    });

    await user.save();

    res.redirect("/login");

});



app.get("/login",(req,res)=>{
    res.render("login");
});

app.post("/login", async(req,res)=>{

    const {email,password} = req.body;

    const user = await User.findOne({email});

    console.log(user);

    if(!user){
        return res.send("User Not Found");
    }

    const match = await bcrypt.compare(password,user.password);

    if(!match){
        return res.send("Wrong Password");
    }

    req.session.userId = user._id;

    console.log("Login Successful");

    res.redirect("/home");
});

app.get("/logout", (req, res) => {

    req.session.destroy((err) => {

        if (err) {
            return res.send("Error logging out");
        }

        res.redirect("/login");

    });

});


app.get("/like/:id",async(req,res)=>{

const post = await Post.findById(req.params.id);

if(!post.likes.includes(req.session.userId)){
post.likes.push(req.session.userId);
}

await post.save();

res.redirect("/home");

});



app.post("/comment/:postId",async(req,res)=>{

const comment = new Comment({

text:req.body.text,

user:req.session.userId,

post:req.params.postId

});

await comment.save();

res.redirect("/home");

});


app.get("/follow/:id",async(req,res)=>{

const user = await User.findById(req.params.id);

if(!user.followers.includes(req.session.userId)){

user.followers.push(req.session.userId);

}

await user.save();

res.redirect("/home");

});

app.listen(3000,()=>{
    console.log("Server Running");
});