import * as cdk from 'aws-cdk-lib'
import { Construct } from 'constructs';
import * as dynamoDb from 'aws-cdk-lib/aws-dynamodb'


export class CustomerDb extends cdk.Stack {
    readonly customerDb : dynamoDb.Table;
    constructor(scope: Construct, id: string, props: cdk.StackProps) {
        super(scope, id, props);
        this.customerDb = new dynamoDb.Table( this , "CustomerDb" ,{
                       tableName: "customer_database" ,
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