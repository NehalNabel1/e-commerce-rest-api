
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import path from 'path'
import {Types} from 'mongoose'
import type  {InferSchemaType}  from 'mongoose'

const __dirname = path.resolve();
dotenv.config({ path: path.join(__dirname, '.env') });
//dotenv.config({path : '.env'});
const DB_URL = process.env.DB_URL;
if(! DB_URL){
    throw new Error('DB_URL is not defined in .env');
}
//create schema
const requiredString =  { type : String , required :true } ;
const requiredNumber = { type : Number , required :true };
const productSchema = new mongoose.Schema({    
    name :   requiredString ,
    price : requiredNumber ,
    category :  requiredString,
    image : {type : {url: requiredString , publicId : requiredString } , required: true },
    description :  requiredString

});
//create model
const Product = mongoose.model('product',productSchema , 'Products');

type ProductType = InferSchemaType< typeof productSchema> & {
    readonly _id : Types.ObjectId;
};
type NewProductType  = Omit< ProductType , '_id'>;
//function to get all products
export const getAllProducts =async(limit :number , skip : number) : Promise<ProductType[]>=>{
try{
      
    const products = await Product.find({},{'__v' : false}).limit(limit).skip(skip);    
    return products;
}


catch(error){
    console.log('Error connected to db',error);
    throw error;
}
}

export const getProductsByCategory= async(category : string ,limit :number , skip : number) : Promise<ProductType[]>=>{
    try{
       
        const products = await Product.find({category : category},{'__v' : false}).limit(limit).skip(skip);
       
        return products;
    }
    catch(error){
        console.log('Error connected to db',error);
        throw error;
    }
}

export const getProductsById= async(id : string ) : Promise<ProductType | null> =>{
    try{
        
        const product = await Product.findById(id,{'__v' : false});
       
        return product;
    }
    catch(error){
        console.log('Error connected to db',error);
        throw error;
    }
}

export const getFirstProduct= async() : Promise< ProductType | null> =>{
    try{
        
        const product = await Product.findOne({},{'__v' : false});
       
        return product;
    }
    catch(error){
        console.log('Error connected to db',error);
        throw error;
    }
}

export const addProduct = async(data :  NewProductType)=>{
    try{
        const product = new Product(data);
        const savedProduct = product.save();
        return savedProduct;

    }
    catch(error){
        console.log('Error connected to db',error);
        throw error;
    }
}

export const deleteProductsById= async(id : string ) : Promise<ProductType | null> =>{
    try{
        
        const product = await Product.findByIdAndDelete(id);       
        return product;
    }
    catch(error){
        console.log('Error connected to db',error);
        throw error;
    }
}

export const updateProduct= async(id : string , data : Partial<ProductType> ) : Promise<ProductType | null> =>{
    try{
        
        const product = await Product.findByIdAndUpdate(id , data, {new :true // return updated document
        , runValidators: true  // apply schema validation
         } );
       
        return product;
    }
    catch(error){
        console.log('Error in db',error);
        throw error;
    }
}

