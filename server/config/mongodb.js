import mongoose from "mongoose"

const connectDB = async() => {
    try {
        const connection = await mongoose.connect(`${process.env.MONGODB_URI}/authorization`);
        console.log(`MongoDB connected!! DB HOST: ${connection.connection.host}`)
    } catch (error) {
        console.log('MONGODB CONNECTION ERROR',error);
        process.exit(1);
    }
}

export default connectDB