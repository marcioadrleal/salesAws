import * as cdk from 'aws-cdk-lib'
import { Construct } from 'constructs';
import * as dynamoDb from 'aws-cdk-lib/aws-dynamodb'
import * as lambdaNodeJs from 'aws-cdk-lib/aws-lambda-nodejs'
import * as lambda from 'aws-cdk-lib/aws-lambda'

interface ProductStackProps extends cdk.StackProps {
  productDb: dynamoDb.Table
}


export class ProductsAppStack extends cdk.Stack {
  readonly productHandler: lambdaNodeJs.NodejsFunction;
  constructor(scope: Construct, id: string, props: ProductStackProps) {
    super(scope, id, props);
    this.productHandler = new lambdaNodeJs.NodejsFunction(this, "ProductAppFunction", {
      runtime: lambda.Runtime.NODEJS_22_X,
      functionName: "ProductAppFunction",
      entry: "lambda/products/productAppFunction.ts",
      handler: "handler",
      memorySize: 512,
      timeout: cdk.Duration.seconds(2),
      bundling: {
        minify: true,
        sourceMap: false
      },
      environment: {
        PRODUCTS_DATABASE: props.productDb.tableName
      }
    });
    props.productDb.grantReadWriteData(this.productHandler);
  }
} 