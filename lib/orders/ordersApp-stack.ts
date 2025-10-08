import * as cdk from 'aws-cdk-lib';
import * as dynamoDb from 'aws-cdk-lib/aws-dynamodb'
import { Construct } from 'constructs';
import * as lambdaNodeJs from 'aws-cdk-lib/aws-lambda-nodejs'
import * as lambda from 'aws-cdk-lib/aws-lambda'
import * as sqs from "aws-cdk-lib/aws-sqs"


interface orderProps extends cdk.StackProps {
  database_product: dynamoDb.Table;
  database_customer: dynamoDb.Table;
  database_order: dynamoDb.Table;

}


export class OrdersAppStack extends cdk.Stack {

  readonly orderHandler: lambdaNodeJs.NodejsFunction;
  

  constructor(scope: Construct, id: string, props: orderProps) {
    super(scope, id, props);

//arn:aws:sqs:us-east-1:576463325238:PaymentECommerceQueue

   
     const orderQueue = sqs.Queue.fromQueueArn(
      this,
      'ImportedOrderQueue',
      'arn:aws:sqs:us-east-1:576463325238:PaymentECommerceQueue'
    );



    this.orderHandler = new lambdaNodeJs.NodejsFunction(this, "OrderAppFunction", {
      runtime: lambda.Runtime.NODEJS_22_X,
      functionName: "OrderAppFunction",
      entry: "lambda/orders/orderAppFunction.ts",
      handler: "handler",
      memorySize: 512,
      timeout: cdk.Duration.seconds(2),
      bundling: {
        minify: true,
        sourceMap: false
      },
      environment: {
        ORDERS_DATABASE: props.database_order.tableName,
        PRODUCTS_DATABASE: props.database_product.tableName,
        CUSTOMER_DATABASE: props.database_customer.tableName,
        ORDER_QUEUE_URL: 'https://sqs.us-east-1.amazonaws.com/576463325238/PaymentECommerceQueue'
      }
    });
    props.database_order.grantReadWriteData(this.orderHandler);
    props.database_product.grantReadData(this.orderHandler);
    props.database_customer.grantReadData(this.orderHandler);
    orderQueue.grantSendMessages(this.orderHandler);
  }

}