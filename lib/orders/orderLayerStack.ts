import * as cdk from 'aws-cdk-lib'
import { Construct } from 'constructs';
import * as lambda from 'aws-cdk-lib/aws-lambda'
import * as ssm from "aws-cdk-lib/aws-ssm"


export class OrdersLayerStack extends cdk.Stack{

    constructor( scope : Construct , id : string , props?: cdk.StackProps){
        super(scope,id,props);
        const ordersLayer = new lambda.LayerVersion(this,"MainOrdersLayer",{
           code: lambda.Code.fromAsset('lambda/orders/ordersLayer') ,
           compatibleRuntimes : [ lambda.Runtime.NODEJS_22_X ] ,
           layerVersionName: "MainOrdersLayer",
           removalPolicy: cdk.RemovalPolicy.RETAIN 
        });
        new ssm.StringParameter(this,"MainOrdersLayerVersionArn" , {
            parameterName: "MainOrdersLayerVersionArn" ,
            stringValue: ordersLayer.layerVersionArn 
        })
    }
}