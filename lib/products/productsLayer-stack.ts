import * as cdk from 'aws-cdk-lib'
import { Construct } from 'constructs';
import * as lambda from 'aws-cdk-lib/aws-lambda'
import * as ssm from "aws-cdk-lib/aws-ssm"


export class ProductsLayerStack extends cdk.Stack{

    constructor( scope : Construct , id : string , props?: cdk.StackProps){
        super(scope,id,props);
        const productsLayer = new lambda.LayerVersion(this,"MainProductsLayer",{
           code: lambda.Code.fromAsset('lambda/products/productLayer') ,
           compatibleRuntimes : [ lambda.Runtime.NODEJS_22_X ] ,
           layerVersionName: "MainProductsLayer",
           removalPolicy: cdk.RemovalPolicy.RETAIN 
        });
        new ssm.StringParameter(this,"MainProductsLayerVersionArn" , {
            parameterName: "MainProductsLayerVersionArn" ,
            stringValue: productsLayer.layerVersionArn 
        })
    }
}