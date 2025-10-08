import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { Context } from "vm";
import { SQSClient, ReceiveMessageCommand, DeleteMessageCommand } from "@aws-sdk/client-sqs";
import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";
import { Order } from "ordersLayer/orderRepository";


const sqs = new SQSClient({ region: "us-east-1" });
const ses = new SESClient({ region: "us-east-1" });

const queueUrl = process.env.QUEUE_URL!;
const sourceEmail = process.env.SOURCE_EMAIL!;

export async function handler(event: APIGatewayProxyEvent, context: Context) {

    const messages = await sqs.send(new ReceiveMessageCommand({
        QueueUrl: queueUrl,
        MaxNumberOfMessages: 5,
        WaitTimeSeconds: 2
    }));

    if (!messages.Messages) {
        return;
    }

    for (const msg of messages.Messages) {
        if (!msg.Body) {
            continue;
        }
        const body = msg.Body;
        const order: Order = JSON.parse(body!);
        let value : string = ''; 
        for ( const bodyMensage of order.itens ){
           value = value + `${bodyMensage.productId} Quantity:${bodyMensage.quantity} \n`; 
        }


        await ses.send(new SendEmailCommand({
            Destination: { ToAddresses: [sourceEmail] },
            Message: {
                Body: { Text: { Data: value } },
                Subject: { Data: `Compra: ${order.description}` }
            },
            Source: sourceEmail
        }));

        await sqs.send(new DeleteMessageCommand({
            QueueUrl: queueUrl,
            ReceiptHandle: msg.ReceiptHandle!
        }));
    }



}