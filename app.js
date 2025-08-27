const express= require('express')
const app=express()
const session=require('express-session')
const ejs=require('ejs')
const posts= require('./database/posts')
const users=require('./database/user')
const passport=require('passport')
const localstrategy=require('passport-local')
const { deserializeUser, findByIdAndRemove, findByIdAndDelete } = require('./database/posts')
const flash = require('connect-flash')
const upload= require('./multer')
const mongoose=require('mongoose')
const fs= require('fs')
const { isNull } = require('util')


passport.use(new localstrategy(users.authenticate()))

app.use(session({
    saveUninitialized:false,
    resave:false,
    secret:"kartik"
}))

app.use(flash())
app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use(passport.initialize())
app.use(passport.session())
app.use(express.static('public'))
passport.serializeUser(users.serializeUser())
passport.deserializeUser(users.deserializeUser())

app.set('view engine', 'ejs')


//Register page

app.get('/register',(req,res)=>{
    res.render('register')
})


app.post('/register',(req,res)=>{

    const user = new users({
        username:req.body.username,
        email:req.body.email
    })

    users.register(user,req.body.password).then(function(){
        passport.authenticate("local")(req,res,()=>{

            res.redirect('/profile')

        })
    })

})

//login page

app.post('/login',passport.authenticate('local',{
    successRedirect:'/profile',
    failureRedirect:'/login',
    failureFlash:true
}))


app.get('/login',(req,res)=>{
    const error = req.flash('error')
    res.render('login',{error:error})
})


//   Profile page

app.get('/profile',isloggedin,async(req,res)=>{
    const user=await users.findOne({_id:req.user._id}).populate('posts')
    // console.log(user)
    // console.log(req.user)
    // console.log(req.session.passport.user)
   
    res.render('profile',{user:user})
})

// show Posts

app.get('/allposts',isloggedin,async(req,res)=>{
    const user=req.user
    const data= await users.findOne({_id:user._id}).populate('posts')
    res.send(data)
    
})



// Uploads a File


app.get('/upload',isloggedin,(req,res)=>{

res.render('upload')

})

app.post('/upload',isloggedin,upload.single('file'),async(req,res)=>{

if(!req.file)
{
   res.status(404).send('error occured')
}

else{

const data = await users.findOne({username:req.user.username})

const postdata= await posts.create({
    posttext:req.body.posttext,
    image:req.file.filename,
    users:data._id
})


data.posts.push(postdata._id)

data.save()


console.log(`updated user is ${data}`)
console.log(`post data is ${postdata}`)
res.redirect('/profile')
}

})






app.post("/deletepost",isloggedin,async (req,res)=>{
try{
    console.log(`the post to delete is : ${req.body.posttodelete}`)
    const user = await users.findById(req.user._id)
    const posttodelete=new mongoose.Types.ObjectId(req.body.posttodelete)

    console.log(`the new object is : ${posttodelete}`)
        const imagetodelete = await posts.findById(req.body.posttodelete)
        const imagename=`public/images/${imagetodelete.image}`
        
      try{
        fs.unlinkSync(imagename)
        console.log(`the image path is ${imagename}`)
        console.log("image deleted successfully")
    }
    catch(error)
    {
        console.log(error)
    }

    
    // user.posts=user.posts.filter(check)
    user.posts = user.posts.filter((post) => String(post._id) !== String(posttodelete));


/*
    function check(postid){
        if (postid!==posttodelete){
            console.log(`${postid} and id is ${posttodelete}`)
         return postid
        }
    } */


    // console.log(user.posts)

    const del= await posts.findByIdAndDelete(req.body.posttodelete)



     await user.save()

    res.redirect("/profile")
}
catch(error)
{
    throw(error)
}
})





app.post('/deleteAll',isloggedin,async(req,res)=>{
    try{
    console.log(req.session.passport.user)
    
    const user= await users.findOne({username:req.user.username})

    console.log(user.posts)
    if (user.posts==null){
        res.redirect('/profile')
    }

    else{
    for(const post of user.posts){
        console.log(post._id)
        let newpost = await posts.findOne({_id:post._id})
        if(newpost!==null){
        if(newpost.image!==null)
        {
            console.log(newpost.image)
            const path = `public/images/${newpost.image}`
            fs.unlinkSync(path)
        }

        let posttodelete = await posts.findOneAndDelete({_id:post._id})
    }
    }


    user.posts=[]
    await user.save()
    console.log(user.posts)
    res.redirect('/profile') }

}   catch(error)
{
console.log(error)
}

}
)



app.get('/updatedetails',isloggedin,(req,res)=>{

    res.render('updatedetails')
    
    
    })



app.post('/updatedetails',isloggedin,async(req,res)=>{

let user= await users.findOne({_id:req.user._id})

console.log(user)


if(req.body.username){
user.username=req.body.username
console.log(`the username is updated to : ${user.username}`)
}
if(req.body.email){
user.email=req.body.email
console.log(`the email is updated to : ${user.email}`)
}
await user.save()

res.redirect('/profile')
})




//////////     Feed        //////////////


app.get('/feed', isloggedin,async (req,res)=>{


let user = await users.findOne({_id:req.user._id})
let feedposts=[]
feedposts = await posts.find().populate('users')

res.render('feed',{user,feedposts})


})























































app.get('/logout',isloggedin, function(req, res, next){
    req.logout(function(err) {
      if (err) { return next(err); }
      res.redirect('/login');
    });
  });



// Middleware to check Authentication

function isloggedin(req,res,next){

if(req.isAuthenticated())
return next()

else
res.redirect('/login')

}



















/*

app.post('/createpost',isloggedin,async(req,res)=>{

const newpost= new posts({
    posttext: req.body.posttext,
    users:req.user._id
})

await newpost.save()

const userdata= await users.findOne({email:req.user.email})
userdata.posts.push(newpost._id)

userdata.save()

console.log(req.user)
console.log(newpost)

res.json(newpost)

})


app.get("/createpost",isloggedin,(req,res)=>{
    const user= req.user
    res.render('createpost',{user:user})
})



app.get('/userposts',async (req,res)=>{

const data= await users.findOne({_id:'65644a3a4684d136004c733d'}).populate('posts')
console.log(data)
res.send(data)
})


app.get('/createuser',async(req,res)=>{
    
    const data= await users.create({
        username:'kartik',
        email:'kartik@test.com'
    })

    console.log(`${data} created`)
    res.send(data)

})

app.get('/register',async(req,res)=>{
    const data= await posts.create({
    posttext:"Hi this is my first post",
    users:'65644a3a4684d136004c733d'})

    const userdata= await users.findOne({_id:data.users})
    userdata.posts.push(data._id)
    let result = await userdata.save()
    console.log(result)
    res.send(result)
    
}) */











app.listen(5000,()=>{
    console.log("The server has started at 5000")
})