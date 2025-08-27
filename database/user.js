const mongoose= require('mongoose')
const PLM= require('passport-local-mongoose')

mongoose.connect("mongodb://127.0.0.1:27017/pinterest")

const userschema= new mongoose.Schema({

    username:{
        type:String,
        require:true
    },
    password:{
        type:String,
        require:true
    },
    email:{
        type:String,
        require:true
    },
    posts:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:'posts',
        default:[]
    }]
})

userschema.plugin(PLM)

module.exports= mongoose.model('users', userschema)