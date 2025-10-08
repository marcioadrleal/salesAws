import * as cdk from 'aws-cdk-lib'
import { Construct } from 'constructs'
import * as sqs from "aws-cdk-lib/aws-sqs"
import * as lambdaNodeJs from 'aws-cdk-lib/aws-lambda-nodejs'
import * as lambda from 'aws-cdk-lib/aws-lambda'
import * as iam from "aws-cdk-lib/aws-iam";
import * as events from "aws-cdk-lib/aws-events";
import * as targets from "aws-cdk-lib/aws-events-targets";

export class ConsumerQueueStack extends cdk.Stack {

    readonly consumerQueue: lambdaNodeJs.NodejsFunction;
    constructor(scope: Construct, id: string, props?: cdk.StackProps) {
        super(scope, id, props);
        const orderQueue = sqs.Queue.fromQueueArn(
            this,
            'ImportedOrderQueue',
            'arn:aws:sqs:us-east-1:576463325238:PaymentECommerceQueue'
        );

        this.consumerQueue = new lambdaNodeJs.NodejsFunction(this, "ConsumerAppFunction", {
            runtime: lambda.Runtime.NODEJS_22_X,
            functionName: "ConsumerAppFunction",
            entry: "lambda/consumer/consumerAppFunction.ts",
            handler: "handler",
            memorySize: 512,
            timeout: cdk.Duration.seconds(30),
            bundling: {
                minify: true,
                sourceMap: false
            },
            environment: {
                QUEUE_URL: orderQueue.queueUrl,
                SOURCE_EMAIL: "marcioadrleal@gmail.com",
            }
        });

        orderQueue.grantConsumeMessages(this.consumerQueue);
        this.consumerQueue.addToRolePolicy(
            new iam.PolicyStatement({
                actions: ["ses:SendEmail", "ses:SendRawEmail"],
                resources: ["*"],
            })
        );

        // 🔸 Scheduler EventBridge (executa a cada 1 minuto)
        new events.Rule(this, "ConsumerScheduleRule", {
            schedule: events.Schedule.rate(cdk.Duration.minutes(1)),
            targets: [new targets.LambdaFunction(this.consumerQueue)],
        });

        new cdk.CfnOutput(this, "OrderQueueURL", { value: orderQueue.queueUrl });

    }

}