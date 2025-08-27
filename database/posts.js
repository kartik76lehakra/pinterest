const mongoose= require('mongoose')

mongoose.connect("mongodb://127.0.0.1:27017/pinterest")

const userschema= new mongoose.Schema({

    posttext:{
        type:String,
        required:true
    },
    image:{
       type:String
    },
    date:{
        type:Date,
        default:Date.now
    },
    users:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:'users',
        default:[]
    }]
})


module.exports= mongoose.model('posts', userschema)