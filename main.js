const express = require("express");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
const ejs=require("ejs")

const app = express();
const PORT = 4000;

//middle wares
app.use(express.json());
dotenv.config();
app.set("view engine", "ejs")
app.use(express.urlencoded({extended:true}))//middle ware handle data come from form data

const secretKey = process.env.mySecretKey;

const users = [
  {
    id: "1",
    username: "mahesh",
    password: "mahesh",
    isAdmin: true,
  },
  {
    id: "2",
    username: "suresh",
    password: "suresh",
    isAdmin: false,
  },
];

//verify User middleware
const verifyUser=(req,res,next)=>{
   const userToken=req.headers.authorization
   if(userToken){
    const token =userToken.split(" ")[1]
    jwt.verify(token,secretKey,(err,user)=>{
        if(err){
            return res.status(403).json({err:"token is not valid"})
        }
        req.user=user
        next()
    })
   }
   else{
    res.status(401).json("you are not authenticated")
   }
}

//post route
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  const user = users.find((person) => {
    return person.username === username && person.password === password;
  });
  if (user) {
    const accessToken = jwt.sign(
      {
        id: user.id,
        username:user.username,
        isAdmin: user.isAdmin,
      },
      secretKey
    );
    res.json({
      username: user.username,
      isAdmin: user.isAdmin,
      accessToken,
    });
  } else {
    res.status(401).json("user crential not matched");
  }
});

//delete route
app.delete('/api/users/:userId',verifyUser,(req,res)=>{
   
    if(req.user.id === req.params.userId || req.user.isAdmin){
        res.status(200).json("user is deleted successfully")
    }
    else{
        res.status(401).json("you are not allowed to delete");
    }
})

//login routes
app.get('/admin',(req,res)=>{
    res.render("admin")
})

app.get('/user',(req,res)=>{
    res.render("user")
})

app.get('/api/login/:userId',(req,res)=>{
    const userId=req.params.userId
    if(userId){
      if(userId === "1"){
        res.redirect('/admin')
      }
      else if(userId === "2"){
        res.redirect('/user')
      }
    }
    else{
     res.status(403).json("user not found")
    }
})

//logout route
app.post('/api/logout',(req,res)=>{
    const userTokens=req.headers.authorization
    if(userTokens){
       const token =userTokens.split(" ")[1]
       if(token){
          let alltokens=[]
          const tokenIndex= alltokens.indexOf(token)
          if(tokenIndex !== -1){
            alltokens.slice(tokenIndex,1)
            res.status(200).json("logout Successfully")
            res.redirect('/')
          }
          else{
            res.status(400).json("you are not valid user")
          }
       }
       else{
         res.status(400).json("token not found")
       }
    }
    else{
         res.status(400).json('you are not authenticated')
    }
})

app.get('/api/logout',(req,res)=>{
    res.redirect('/')
})

app.get('/',(req,res)=>{
    res.render('welcome')
})


app.listen(PORT, () => {
  console.log(`Server Started and running ${PORT}`);
});
