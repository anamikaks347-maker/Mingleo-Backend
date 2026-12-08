const mongoose = require('mongoose')

mongoose.connect(process.env.CONNECTION_STRING)
.then(()=>{
    console.log('MongoDB Connection Successfully')
})
.catch((err)=>{
    console.log('MongoDB Connection Failed:',err)
})