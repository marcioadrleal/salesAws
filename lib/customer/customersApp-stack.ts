import * as cdk from 'aws-cdk-lib'
import { Construct } from 'constructs';
import * as dynamoDb from 'aws-cdk-lib/aws-dynamodb'
import * as lambdaNodeJs from 'aws-cdk-lib/aws-lambda-nodejs'
import * as lambda from 'aws-cdk-lib/aws-lambda'

interface customerStackProps extends cdk.StackProps {
    database: dynamoDb.Table
}


export class CustomerAppStack extends cdk.Stack {
    readonly customerHandle: lambdaNodeJs.NodejsFunction;
    constructor(scope: Construct, id: string, props: customerStackProps) {
        super(scope, id, props);
        this.customerHandle = new lambdaNodeJs.NodejsFunction(this, "CustomerAppFunction", {
              runtime: lambda.Runtime.NODEJS_22_X,
              functionName: "CustomerAppFunction",
              entry: "lambda/customers/customerAppFunction.ts",
              handler: "handler",
              memorySize: 512,
              timeout: cdk.Duration.seconds(2),
              bundling: {
                minify: true,
                sourceMap: false
              },
              environment: {
                PRODUCTS_DATABASE: props.database.tableName
              }
            });
            props.database.grantReadWriteData(this.customerHandle);

    }

}