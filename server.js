require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");

const app = express(), PORT = process.env.PORT || 3001;
const SECRET = process.env.JWT_SECRET || "change-this-development-secret";
const DB_FILE = path.join(__dirname, "data.json");
app.use(cors()); app.use(express.json({limit:"2mb"})); app.use(express.static(path.join(__dirname,"public")));
function readDB(){if(!fs.existsSync(DB_FILE))fs.writeFileSync(DB_FILE,JSON.stringify({users:[],posts:[]},null,2));return JSON.parse(fs.readFileSync(DB_FILE,"utf8"))}
function writeDB(db){fs.writeFileSync(DB_FILE,JSON.stringify(db,null,2))}
function makeToken(u){return jwt.sign({id:u.id,email:u.email},SECRET,{expiresIn:"7d"})}
function auth(req,res,next){try{req.user=jwt.verify((req.headers.authorization||"").replace(/^Bearer\s+/i,""),SECRET);next()}catch{res.status(401).json({error:"Please sign in to do that."})}}
function publicUser(u){return {id:u.id,name:u.name,email:u.email,bio:u.bio||"Finding little moments worth sharing.",avatar:u.avatar||"🌿",followers:(u.followers||[]).length,following:(u.following||[]).length}}
app.get("/api/health",(req,res)=>res.json({status:"ok",app:"CodeAlpha Social Media Platform"}));
app.post("/api/auth/register",async(req,res)=>{const{name,email,password}=req.body||{};if(!name||!email||!password||password.length<6)return res.status(400).json({error:"Enter your name, email and a password of at least 6 characters."});const db=readDB();if(db.users.some(u=>u.email===email.toLowerCase()))return res.status(409).json({error:"Email already registered."});const u={id:Date.now(),name:name.trim(),email:email.toLowerCase(),password:await bcrypt.hash(password,10),bio:"Finding little moments worth sharing.",avatar:"🌿",followers:[],following:[]};db.users.push(u);writeDB(db);res.status(201).json({token:makeToken(u),user:publicUser(u)})});
app.post("/api/auth/login",async(req,res)=>{const{email,password}=req.body||{};const u=readDB().users.find(x=>x.email===String(email||"").toLowerCase());if(!u||!(await bcrypt.compare(password||"",u.password)))return res.status(401).json({error:"Email or password is incorrect."});res.json({token:makeToken(u),user:publicUser(u)})});
app.get("/api/auth/me",auth,(req,res)=>{const u=readDB().users.find(x=>x.id===req.user.id);if(!u)return res.status(404).json({error:"User not found"});res.json(publicUser(u))});
app.get("/api/users",(req,res)=>{const db=readDB();res.json(db.users.map(publicUser))});
app.get("/api/posts",(req,res)=>{const db=readDB();res.json(db.posts.slice().sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).map(p=>({...p,likedBy:undefined,likes:p.likes.length,likedByMe:req.user?false:false,user:publicUser(db.users.find(u=>u.id===p.userId)||{id:0,name:"Former member",email:"",followers:[],following:[]})})))});
app.get("/api/feed",auth,(req,res)=>{const db=readDB();res.json(db.posts.slice().sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).map(p=>({...p,likedBy:undefined,likes:p.likes.length,likedByMe:p.likes.includes(req.user.id),user:publicUser(db.users.find(u=>u.id===p.userId)||{id:0,name:"Former member",email:"",followers:[],following:[]})})))});
app.post("/api/posts",auth,(req,res)=>{const text=String(req.body.text||"").trim();if(!text)return res.status(400).json({error:"Write something before posting."});if(text.length>500)return res.status(400).json({error:"Posts can contain up to 500 characters."});const db=readDB(),p={id:Date.now(),userId:req.user.id,text,createdAt:new Date().toISOString(),likes:[],comments:[]};db.posts.push(p);writeDB(db);res.status(201).json({message:"Your post is live!"})});
app.post("/api/posts/:id/like",auth,(req,res)=>{const db=readDB(),p=db.posts.find(x=>x.id===Number(req.params.id));if(!p)return res.status(404).json({error:"Post not found"});p.likes=p.likes||[];const i=p.likes.indexOf(req.user.id);if(i>=0)p.likes.splice(i,1);else p.likes.push(req.user.id);writeDB(db);res.json({liked:i<0,likes:p.likes.length})});
app.post("/api/posts/:id/comments",auth,(req,res)=>{const text=String(req.body.text||"").trim();if(!text)return res.status(400).json({error:"Write a comment first."});const db=readDB(),p=db.posts.find(x=>x.id===Number(req.params.id));if(!p)return res.status(404).json({error:"Post not found"});p.comments.push({id:Date.now(),userId:req.user.id,name:db.users.find(u=>u.id===req.user.id).name,text,createdAt:new Date().toISOString()});writeDB(db);res.json({message:"Comment added."})});
app.post("/api/users/:id/follow",auth,(req,res)=>{const db=readDB(),target=db.users.find(u=>u.id===Number(req.params.id)),me=db.users.find(u=>u.id===req.user.id);if(!target)return res.status(404).json({error:"User not found"});if(target.id===me.id)return res.status(400).json({error:"You cannot follow yourself."});target.followers=target.followers||[];me.following=me.following||[];const i=me.following.indexOf(target.id);if(i>=0){me.following.splice(i,1);target.followers=target.followers.filter(x=>x!==me.id)}else{me.following.push(target.id);target.followers.push(me.id)}writeDB(db);res.json({following:i<0})});
app.put("/api/profile",auth,(req,res)=>{const db=readDB(),u=db.users.find(x=>x.id===req.user.id);u.bio=String(req.body.bio||"").slice(0,160);u.avatar=String(req.body.avatar||"🌿").slice(0,4);writeDB(db);res.json(publicUser(u))});
app.get("*",(req,res)=>res.sendFile(path.join(__dirname,"public","index.html")));
app.listen(PORT,()=>console.log(`Social Media Platform running at http://localhost:${PORT}`));
