import * as cdk from 'aws-cdk-lib'
import { Construct } from 'constructs';
import * as lambda from 'aws-cdk-lib/aws-lambda'
import * as ssm from "aws-cdk-lib/aws-ssm"


export class CustomersLayerStack extends cdk.Stack{

    constructor( scope : Construct , id : string , props?: cdk.StackProps){
        super(scope,id,props);
        const customersLayer = new lambda.LayerVersion(this,"MainCustomersLayer",{
           code: lambda.Code.fromAsset('lambda/customers/customerLayer') ,
           compatibleRuntimes : [ lambda.Runtime.NODEJS_22_X ] ,
           layerVersionName: "MainCustomersLayer",
           removalPolicy: cdk.RemovalPolicy.RETAIN 
        });
        new ssm.StringParameter(this,"MainCustomersLayerVersionArn" , {
            parameterName: "MainCustomersLayerVersionArn" ,
            stringValue: customersLayer.layerVersionArn 
        })
    }
}