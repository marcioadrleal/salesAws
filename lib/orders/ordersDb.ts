import * as cdk from 'aws-cdk-lib'
import { Construct } from 'constructs';
import * as dynamoDb from 'aws-cdk-lib/aws-dynamodb'


export class OrdersDb extends cdk.Stack {
    readonly ordersDb : dynamoDb.Table;
    constructor(scope: Construct, id: string, props: cdk.StackProps) {
        super(scope, id, props);
        this.ordersDb = new dynamoDb.Table( this , "Ordersdb" ,{
                       tableName: "order_database" ,
                       removalPolicy : cdk.RemovalPolicy.DESTROY ,
                       partitionKey: {
                           name: "id" ,
                           type: dynamoDb.AttributeType.STRING
                       },
                       billingMode: dynamoDb.BillingMode.PROVISIONED , 
                       readCapacity: 1,
                       writeCapacity: 1
                     }); 


    }
}